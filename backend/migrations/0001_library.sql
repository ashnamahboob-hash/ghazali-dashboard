-- Staging only. Preserve existing document IDs and original JSON.
CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS books(id TEXT PRIMARY KEY, title TEXT NOT NULL, metadata_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(metadata_json)));
CREATE TABLE IF NOT EXISTS categories(id TEXT PRIMARY KEY, label_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(label_json)));
CREATE TABLE IF NOT EXISTS entries(code TEXT PRIMARY KEY, book_id TEXT REFERENCES books(id), category_id TEXT REFERENCES categories(id), pages TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','index','reviewed','approved')), record_json TEXT NOT NULL CHECK(json_valid(record_json)), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS entry_images(id TEXT PRIMARY KEY, entry_code TEXT NOT NULL REFERENCES entries(code), object_key TEXT NOT NULL UNIQUE, media_type TEXT NOT NULL, byte_size INTEGER NOT NULL CHECK(byte_size>=0), sort_order INTEGER NOT NULL DEFAULT 0, metadata_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(metadata_json)));
CREATE TABLE IF NOT EXISTS public_entries(code TEXT PRIMARY KEY REFERENCES entries(code), publication_kind TEXT NOT NULL CHECK(publication_kind IN ('index','full')), payload_json TEXT NOT NULL CHECK(json_valid(payload_json)), published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit_events(id TEXT PRIMARY KEY, entry_code TEXT, event_type TEXT NOT NULL, actor_id TEXT NOT NULL, detail_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(detail_json)), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_entries_book_status ON entries(book_id,status,code);
CREATE INDEX IF NOT EXISTS idx_images_entry ON entry_images(entry_code,sort_order);
INSERT OR IGNORE INTO schema_migrations(version) VALUES(1);
