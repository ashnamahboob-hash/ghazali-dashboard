CREATE TABLE IF NOT EXISTS app_android_auth(
 ticket_hash TEXT PRIMARY KEY NOT NULL,
 challenge TEXT NOT NULL,
 package_name TEXT NOT NULL CHECK(package_name IN ('com.ghazalikhazana.android','com.ghazalikhazana.android.preview')),
 lang TEXT NOT NULL CHECK(lang IN ('ps','fa','ur','en')),
 status TEXT NOT NULL CHECK(status IN ('new','browser','ready','failed')),
 account_id TEXT,
 result TEXT,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS app_android_auth_expiry ON app_android_auth(expires_at);
