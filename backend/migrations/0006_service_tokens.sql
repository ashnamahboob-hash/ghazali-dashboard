CREATE TABLE IF NOT EXISTS app_service_tokens (
 token_hash TEXT PRIMARY KEY,
 session_hash TEXT NOT NULL REFERENCES app_sessions(token_hash) ON DELETE CASCADE,
 account_id TEXT NOT NULL REFERENCES app_accounts(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS app_service_tokens_expiry ON app_service_tokens(expires_at);
INSERT OR IGNORE INTO schema_migrations(version) VALUES(6);
