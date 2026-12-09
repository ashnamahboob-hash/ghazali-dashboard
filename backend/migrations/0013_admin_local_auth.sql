CREATE TABLE IF NOT EXISTS admin_local_accounts(email TEXT PRIMARY KEY,password_hash TEXT NOT NULL,salt TEXT NOT NULL,created_at INTEGER NOT NULL DEFAULT(unixepoch()));
CREATE TABLE IF NOT EXISTS admin_local_sessions(token_hash TEXT PRIMARY KEY,email TEXT NOT NULL REFERENCES admin_local_accounts(email) ON DELETE CASCADE,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS admin_local_sessions_expiry ON admin_local_sessions(expires_at);
CREATE TABLE IF NOT EXISTS admin_local_attempts(email TEXT NOT NULL,window INTEGER NOT NULL,attempts INTEGER NOT NULL,PRIMARY KEY(email,window));
