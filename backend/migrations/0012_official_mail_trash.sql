CREATE TABLE IF NOT EXISTS official_mail_trash (
 mail_id TEXT PRIMARY KEY REFERENCES official_mail(id) ON DELETE CASCADE,
 deleted_at INTEGER NOT NULL DEFAULT (unixepoch()),
 purging INTEGER NOT NULL DEFAULT 0 CHECK(purging IN (0,1))
);
