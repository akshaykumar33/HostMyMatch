-- 0001 tenancy foundation (ADR-0003, ADR-0004, threat model docs/security/threat-models/tenancy-and-identity.md)
--
-- Runs as hmm_migrator, which owns every table. The API connects as hmm_app, which is not an
-- owner and cannot bypass row-level security. Tenant context is set per transaction with
--   SET LOCAL app.tenant_id = '<uuid>'; SET LOCAL app.user_id = '<uuid>';
-- current_setting(..., true) returns NULL when unset, so every policy denies by default.
--
-- Rollback: this is the first migration; roll back by dropping the schema objects it creates
-- (DROP TABLE ... CASCADE in reverse order). No data exists before it.

CREATE OR REPLACE FUNCTION app_tenant() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.tenant_id', true), '')::uuid $$;
CREATE OR REPLACE FUNCTION app_user() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;

-- ---------- identities (global, not tenant-owned) ----------
CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  subject       text NOT NULL UNIQUE,          -- OIDC "sub" from the identity provider
  email         text NOT NULL,
  display_name  text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ---------- tenants ----------
CREATE TABLE organizations (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$'),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memberships (
  tenant_id   uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role        text NOT NULL CHECK (role IN ('owner', 'admin', 'organizer', 'scorer')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, user_id)
);
CREATE INDEX memberships_user ON memberships (user_id);

CREATE TABLE invitations (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id    uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email        text NOT NULL,
  role         text NOT NULL CHECK (role IN ('admin', 'organizer', 'scorer')),
  token_hash   bytea NOT NULL UNIQUE,          -- sha-256 of a 32-byte random token; the token itself is never stored
  invited_by   uuid NOT NULL REFERENCES users(id),
  expires_at   timestamptz NOT NULL,
  accepted_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX invitations_tenant ON invitations (tenant_id);

-- ---------- competitions ----------
CREATE TABLE tournaments (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id   uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 160),
  game        text NOT NULL DEFAULT '',
  format      text NOT NULL CHECK (format IN ('single', 'double', 'roundRobin', 'groups', 'swiss')),
  settings    jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by  uuid NOT NULL REFERENCES users(id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tournaments_tenant ON tournaments (tenant_id, created_at DESC);

CREATE TABLE entrants (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id      uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tournament_id  uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  seed           integer NOT NULL CHECK (seed >= 1),
  name           text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  code           text NOT NULL CHECK (length(code) BETWEEN 1 AND 4),
  color          text NOT NULL CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  UNIQUE (tournament_id, seed),
  UNIQUE (tournament_id, name)
);
CREATE INDEX entrants_tenant ON entrants (tenant_id, tournament_id);

-- Append-only: a correction is a new row that supersedes an earlier one. The app role has no
-- UPDATE or DELETE on this table (threat model #8, #9).
CREATE TABLE results (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id      uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tournament_id  uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  match_key      text NOT NULL,                -- engine match id (R1M2, W2M1, GF1, or league/swiss pairing key)
  payload        jsonb NOT NULL,               -- the score as the engine expects it
  supersedes     uuid REFERENCES results(id),
  reason         text,
  reported_by    uuid NOT NULL REFERENCES users(id),
  reported_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX results_tenant ON results (tenant_id, tournament_id, reported_at);

-- ---------- row-level security ----------
-- Membership check used by every policy. SECURITY DEFINER (runs as the owner) so a policy on
-- memberships can call it without recursing into its own policy. A tenant setting alone is never
-- enough: the user in context must be a member, so a wrong tenant id from a buggy or tampered
-- request still sees nothing (threat model #1).
CREATE OR REPLACE FUNCTION is_member() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
  $$ SELECT EXISTS (SELECT 1 FROM memberships WHERE tenant_id = app_tenant() AND user_id = app_user()) $$;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations FORCE ROW LEVEL SECURITY;
CREATE POLICY org_visible ON organizations FOR SELECT USING (id = app_tenant() AND is_member());
CREATE POLICY org_update ON organizations FOR UPDATE USING (id = app_tenant() AND is_member()) WITH CHECK (id = app_tenant());

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
-- You see yourself, and the people in the organization you are acting in.
CREATE POLICY users_visible ON users FOR SELECT USING (
  id = app_user() OR (is_member() AND id IN (SELECT user_id FROM memberships WHERE tenant_id = app_tenant()))
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['memberships', 'invitations', 'tournaments', 'entrants', 'results'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY tenant_isolation ON %I USING (tenant_id = app_tenant() AND is_member()) WITH CHECK (tenant_id = app_tenant() AND is_member())', t);
  END LOOP;
END $$;

-- ---------- controlled entry points (run as owner, so they work before a tenant exists) ----------
CREATE OR REPLACE FUNCTION ensure_user(p_subject text, p_email text, p_name text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid;
BEGIN
  INSERT INTO users (subject, email, display_name) VALUES (p_subject, p_email, p_name)
  ON CONFLICT (subject) DO UPDATE SET email = EXCLUDED.email, display_name = EXCLUDED.display_name
  RETURNING id INTO uid;
  RETURN uid;
END $$;

-- Creates an organization with the calling user as its owner.
CREATE OR REPLACE FUNCTION create_organization(p_name text, p_slug text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE org uuid;
BEGIN
  IF app_user() IS NULL THEN RAISE EXCEPTION 'no user in context' USING ERRCODE = '42501'; END IF;
  INSERT INTO organizations (name, slug) VALUES (p_name, p_slug) RETURNING id INTO org;
  INSERT INTO memberships (tenant_id, user_id, role) VALUES (org, app_user(), 'owner');
  RETURN org;
END $$;

-- Organizations the calling user belongs to (for the organization switcher).
CREATE OR REPLACE FUNCTION my_organizations() RETURNS TABLE (id uuid, name text, slug text, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.id, o.name, o.slug, m.role FROM memberships m JOIN organizations o ON o.id = m.tenant_id
  WHERE m.user_id = app_user() ORDER BY o.name
$$;

-- ---------- grants: least privilege for the app role ----------
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO hmm_app;
GRANT SELECT, UPDATE ON organizations TO hmm_app;
GRANT SELECT ON users TO hmm_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON memberships, invitations, tournaments, entrants TO hmm_app;
GRANT SELECT, INSERT ON results TO hmm_app;                  -- append-only
GRANT EXECUTE ON FUNCTION app_tenant(), app_user(), is_member(), ensure_user(text, text, text),
  create_organization(text, text), my_organizations() TO hmm_app;
