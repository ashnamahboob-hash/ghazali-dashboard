CREATE TABLE IF NOT EXISTS official_mail (
 id TEXT PRIMARY KEY,
 direction TEXT NOT NULL CHECK(direction IN ('in','out')),
 state TEXT NOT NULL CHECK(state IN ('new','read','archived','draft','sending','sent')),
 sender TEXT NOT NULL,
 recipient TEXT NOT NULL,
 subject TEXT NOT NULL,
 body TEXT NOT NULL,
 account_id TEXT,
 provider_id TEXT,
 parent_id TEXT,
 created_at INTEGER NOT NULL DEFAULT (unixepoch()),
 updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS official_mail_state_time ON official_mail(state,created_at DESC);
