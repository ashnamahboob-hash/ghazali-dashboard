CREATE TABLE IF NOT EXISTS official_mail_raw (
 mail_id TEXT PRIMARY KEY REFERENCES official_mail(id) ON DELETE CASCADE,
 digest TEXT NOT NULL UNIQUE,
 object_key TEXT NOT NULL,
 attachment_count INTEGER NOT NULL DEFAULT 0,
 raw_size INTEGER NOT NULL
);