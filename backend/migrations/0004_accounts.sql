CREATE TABLE IF NOT EXISTS app_accounts (
 id TEXT PRIMARY KEY, email TEXT NOT NULL COLLATE NOCASE UNIQUE,
 display_name TEXT NOT NULL DEFAULT '', password_hash TEXT, password_salt TEXT,
 password_iterations INTEGER, email_verified INTEGER NOT NULL DEFAULT 0 CHECK(email_verified IN (0,1)),
 legacy_uid TEXT UNIQUE, disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1)),
 created_at INTEGER NOT NULL DEFAULT (unixepoch()), updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
 CHECK((password_hash IS NULL AND password_salt IS NULL AND password_iterations IS NULL) OR (password_hash IS NOT NULL AND password_salt IS NOT NULL AND password_iterations>=100000))
);
CREATE TABLE IF NOT EXISTS app_sessions (
 token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES app_accounts(id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL DEFAULT (unixepoch()), expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS app_sessions_expiry ON app_sessions(expires_at);
CREATE INDEX IF NOT EXISTS app_sessions_account ON app_sessions(account_id);
CREATE TABLE IF NOT EXISTS app_account_tokens (
 token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES app_accounts(id) ON DELETE CASCADE,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify_email','reset_password','recovery')), expires_at INTEGER NOT NULL, used_at INTEGER
);
CREATE INDEX IF NOT EXISTS app_tokens_account ON app_account_tokens(account_id,purpose);
CREATE TABLE IF NOT EXISTS app_profiles (
 account_id TEXT PRIMARY KEY REFERENCES app_accounts(id) ON DELETE CASCADE,
 profile_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(profile_json)),
 preferences_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(preferences_json)),
 updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS app_professional_access (
 account_id TEXT PRIMARY KEY REFERENCES app_accounts(id) ON DELETE CASCADE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')),
 approved_by TEXT, updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
 CHECK(status<>'approved' OR approved_by IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS app_feedback (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES app_accounts(id),
 entry_code TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL, body TEXT NOT NULL,
 language TEXT NOT NULL DEFAULT 'ps', media_key TEXT,
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','reviewed','approved','rejected')),
 legacy_id TEXT UNIQUE, created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS app_feedback_status ON app_feedback(status,created_at);
CREATE TABLE IF NOT EXISTS app_auth_throttle (
 bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL
);
INSERT OR IGNORE INTO schema_migrations(version) VALUES(4);
