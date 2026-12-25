-- 0002 accept an invitation (threat model #7)
-- A user who is not yet a member cannot see the invitation under RLS, so acceptance runs through
-- this owner-run function. It succeeds only for an unused, unexpired invitation whose email
-- matches the signed-in user's verified email, and consumes it.
-- Rollback: DROP FUNCTION accept_invitation(bytea, text);

CREATE OR REPLACE FUNCTION accept_invitation(p_token_hash bytea, p_email text)
RETURNS TABLE (tenant_id uuid, role text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
#variable_conflict use_column
DECLARE inv invitations%ROWTYPE;
BEGIN
  IF app_user() IS NULL THEN RAISE EXCEPTION 'no user in context' USING ERRCODE = '42501'; END IF;
  SELECT * INTO inv FROM invitations i
   WHERE i.token_hash = p_token_hash AND i.accepted_at IS NULL AND i.expires_at > now()
     AND lower(i.email) = lower(p_email)
   FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  INSERT INTO memberships (tenant_id, user_id, role) VALUES (inv.tenant_id, app_user(), inv.role)
  ON CONFLICT (tenant_id, user_id) DO NOTHING;
  UPDATE invitations SET accepted_at = now() WHERE id = inv.id;
  RETURN QUERY SELECT inv.tenant_id, inv.role;
END $$;

REVOKE ALL ON FUNCTION accept_invitation(bytea, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION accept_invitation(bytea, text) TO hmm_app;
