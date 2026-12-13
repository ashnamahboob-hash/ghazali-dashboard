CREATE TABLE IF NOT EXISTS admin_site_search_stats (
  key TEXT PRIMARY KEY,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  fetched_at INTEGER NOT NULL DEFAULT 0,
  lease_until INTEGER NOT NULL DEFAULT 0
);
