-- 0003 sport on tournaments (ADR-0008)
-- A tournament records which sport profile governs its results. NULL means a tournament created
-- before profiles existed; it keeps the original generic rules. The id is checked for shape here;
-- the API checks it against the engine's list of profiles.
-- Rollback: ALTER TABLE tournaments DROP COLUMN sport;

ALTER TABLE tournaments
  ADD COLUMN sport text CHECK (sport IS NULL OR sport ~ '^[a-z][a-z-]{1,30}$');
