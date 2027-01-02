-- Sign-in sessions for the website, so a hosted copy with many short-lived servers can share them.
-- The id is stored only as a SHA-256 hash and the payload is encrypted by the website, so a copy of
-- this table signs nobody in. Only hmm_web may touch it: the API role has no access, and hmm_web has
-- no access to any other table. It holds no club data, so it has no tenant.
-- Rollback: DROP TABLE web_sessions; (everyone signs in again)
CREATE TABLE web_sessions (
  id_hash    bytea PRIMARY KEY CHECK (octet_length(id_hash) = 32),
  payload    text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX web_sessions_expiry ON web_sessions (expires_at);
GRANT USAGE ON SCHEMA public TO hmm_web;
GRANT SELECT, INSERT, DELETE ON web_sessions TO hmm_web;
-- PostgreSQL lets every role run new functions unless told otherwise, which would include hmm_web.
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
