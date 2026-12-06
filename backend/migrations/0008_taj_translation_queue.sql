CREATE TABLE IF NOT EXISTS translator_pending(
 code TEXT PRIMARY KEY, version INTEGER NOT NULL, model TEXT NOT NULL,
 langs_json TEXT NOT NULL, only_missing INTEGER NOT NULL CHECK(only_missing IN (0,1)),
 translation_json TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS translator_control(
 id INTEGER PRIMARY KEY CHECK(id=1), bulk_enabled INTEGER NOT NULL DEFAULT 0 CHECK(bulk_enabled IN (0,1))
);
INSERT OR IGNORE INTO translator_control(id,bulk_enabled) VALUES(1,0);
CREATE TABLE IF NOT EXISTS translator_jobs(
 id INTEGER PRIMARY KEY CHECK(id=1), status TEXT NOT NULL, category TEXT NOT NULL,
 model TEXT NOT NULL, langs_json TEXT NOT NULL, only_missing INTEGER NOT NULL CHECK(only_missing IN (0,1)),
 codes_json TEXT NOT NULL, cursor INTEGER NOT NULL DEFAULT 0,
 generated INTEGER NOT NULL DEFAULT 0, skipped INTEGER NOT NULL DEFAULT 0,
 last_error TEXT NOT NULL DEFAULT '', lock_id TEXT, lock_at INTEGER
);
