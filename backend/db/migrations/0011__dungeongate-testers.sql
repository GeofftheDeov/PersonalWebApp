-- Who may download DungeonGate (.aws/DUNGEONGATE_DOWNLOADS.md): the accounts an
-- admin has let in, on /dungeongate/download. Admins may without a row.
--
-- A new table that the running code doesn't read, so it can land first.
-- Re-running it changes nothing.

BEGIN;

CREATE TABLE IF NOT EXISTS dungeongate_testers (
  account_id  uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  granted_by  uuid REFERENCES accounts(id) ON DELETE SET NULL,
  granted_at  timestamptz NOT NULL DEFAULT now()
);

COMMIT;
