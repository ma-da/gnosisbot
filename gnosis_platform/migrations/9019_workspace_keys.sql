-- Only the server half of the automatic-unlock mechanism lives here.
-- No workspace content, account private signing keys, or workspace master keys.
CREATE TABLE workspace_unlock_keys (
    account_id TEXT PRIMARY KEY REFERENCES accounts(account_id),
    unlock_secret BLOB NOT NULL CHECK(typeof(unlock_secret) = 'blob' AND length(unlock_secret) = 32),
    key_version INTEGER NOT NULL DEFAULT 1 CHECK(key_version = 1),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
