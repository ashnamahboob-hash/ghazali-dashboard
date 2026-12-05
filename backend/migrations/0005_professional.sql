CREATE TABLE IF NOT EXISTS app_professional_details (
 account_id TEXT PRIMARY KEY REFERENCES app_accounts(id) ON DELETE CASCADE,
 details_json TEXT NOT NULL CHECK(json_valid(details_json)),
 submitted_at INTEGER NOT NULL DEFAULT (unixepoch())
);
INSERT OR IGNORE INTO schema_migrations(version) VALUES(5);
