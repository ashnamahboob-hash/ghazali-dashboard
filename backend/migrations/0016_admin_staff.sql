CREATE TABLE IF NOT EXISTS admin_staff_settings (
 email TEXT PRIMARY KEY REFERENCES admin_local_roles(email) ON DELETE CASCADE,
 display_name TEXT NOT NULL,
 permission TEXT NOT NULL CHECK(permission IN ('read','draft')),
 created_by TEXT NOT NULL,
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE TABLE IF NOT EXISTS admin_staff_invites (
 email TEXT PRIMARY KEY REFERENCES admin_staff_settings(email) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE,
 expires_at INTEGER NOT NULL,
 pending_password_hash TEXT,
 pending_salt TEXT,
 pending_secret TEXT,
 pending_expires INTEGER,
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE TABLE IF NOT EXISTS admin_staff_audit (
 id TEXT PRIMARY KEY,
 actor_email TEXT NOT NULL,
 target_email TEXT NOT NULL,
 action TEXT NOT NULL,
 detail TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE INDEX IF NOT EXISTS admin_staff_audit_time ON admin_staff_audit(created_at);
