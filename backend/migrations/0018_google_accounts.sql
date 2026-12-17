-- Only explicitly established Google identities; never attach based on email.
CREATE TABLE IF NOT EXISTS app_google_accounts (
 subject TEXT PRIMARY KEY,
 account_id TEXT NOT NULL UNIQUE REFERENCES app_accounts(id) ON DELETE CASCADE
);
