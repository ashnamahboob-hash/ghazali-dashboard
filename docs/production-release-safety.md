# Release safety
The currently deployed Cloudflare version is the recovery baseline. GitHub main is not a deployable production mirror until the live code, original asset manifest, and build configuration have been reconciled. Do not deploy the old checkout to production.
## One release at a time
1. Record the currently deployed version and traffic split for each Worker in scope. Save its source and the *complete* static asset manifest privately. Do not export credentials, member data, or the database into GitHub. Take a separate data recovery point before any data migration.
2. Check both the active and latest uploaded Cloudflare versions. They are not interchangeable. If they differ, do not inherit from latest blindly. Preserve sensitive binding values inside Cloudflare. Reuse a verified asset bundle or provide the complete manifest, not only changed files.

   Retrieve the exact active version's modules using Cloudflare's version-specific Workers API (`GET /accounts/{account_id}/workers/workers/{worker_id}/versions/{version_id}?include=modules`). The legacy script content endpoint can return the latest upload instead. The version response describes asset routing but does not supply the complete asset-file manifest. For a Worker that serves static assets, `keep_assets: true` inherits from **latest uploaded**, not active; after a rollback, do not use it as proof of the active bundle. Preserve the active version's asset paths, content and routing. A successful response for a few public URLs does not prove complete manifest parity.
3. Upload the candidate without assigning traffic. Run the gate below, then check the actual preview with the direct routes and a representative entry. For an app release verify its page, reader, catalogue, one real image, service worker and offline reopen; for the dashboard use the read-only/editor preview and verify that publication validation still agrees with the app. Test the intended change separately.
4. Re-read the deployed version before switching traffic. If it changed while preparing the candidate, rebase/retest first. Verify live routes after deploying. Roll back to the recorded active version if an application check fails. Treat database and media as separate from Worker rollback.
## Metadata gate
Save Cloudflare version GET responses (no modules needed) as active.json and candidate.json, and the complete corresponding asset manifests as active-assets.json and candidate-assets.json (use {} for a Worker with no static assets). Run:
```sh
node tools/release-guard.cjs active.json candidate.json active-assets.json candidate-assets.json
```
This is intentionally fail-closed for a code-only release: the entrypoint, compatibility settings, binding names/types, D1 database and R2 bucket targets, asset routing and complete manifest must match. It does not deploy anything or prove behavioral correctness. If the release is intentionally changing infrastructure or assets, audit and test that change separately rather than weakening the check.

## Unani history articles
The existing dashboard editor lives at `/history-articles` (owner only). A saved draft does not change the previously published snapshot. Refreshing or editing the reader does not publish content. The public website reads only published History records; the installed app's History screen opens the same reader with an internet connection. Keep passages, references, cover order, and existing locale routes intact. Cover files stay in the existing private MEDIA bucket and can be served only when the exact cover is in a published snapshot. Do not put drafts or cover binaries in GitHub.

For database recovery/provisioning, the additive migration uses the existing primary Ghazali D1 binding. Do not replace or modify any existing entry table to enable this editor:

```sql
CREATE TABLE IF NOT EXISTS unani_history_articles (
 slug TEXT PRIMARY KEY NOT NULL CHECK(length(slug) BETWEEN 1 AND 64),
 version INTEGER NOT NULL CHECK(version BETWEEN 1 AND 2147483647),
 draft_json TEXT NOT NULL CHECK(json_valid(draft_json)),
 published_json TEXT CHECK(published_json IS NULL OR json_valid(published_json)),
 published_at TEXT,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK((published_json IS NULL) = (published_at IS NULL))
);
```

### History archive
Check `PRAGMA table_info(unani_history_articles)` before adding this column. Apply once, only when `lifecycle` is absent, before enabling the archive-aware dashboard release.

```sql
ALTER TABLE unani_history_articles
  ADD COLUMN lifecycle TEXT NOT NULL DEFAULT 'active'
  CHECK(lifecycle IN ('active','archived','restored'));
```

Archive is an owner action, not a physical deletion. It records the exact former draft and published snapshot in the owner's private audit event, clears the public snapshot, and keeps the draft and R2 covers. Clearing the snapshot protects visibility even if a previous Worker release is restored. Restore brings back an unpublished draft under the same address and order; publishing again always requires an explicit confirmation. Recovery requires both the D1 data and the matching private R2 covers. Test archive, restore, and rollback behavior using fixtures, not live articles.

### Four-language History library
The new History timeline reads the original four locale JSON files supplied for this section. Their shared source is the existing private MEDIA bucket, under `unani-history-assets/unani_history_{ps,fa,ur,en}_complete.json`. Update the affected original JSON object; do not generate or upload a second copy, and do not treat the legacy Pashto dashboard articles as the new library. Keep the nine ordered IDs and fixed English slugs intact. Validate the locale, direction, tables and content before replacing its source file. Do not copy the JSON files into the public repository.

The app Worker exposes only these four exact files as read-only JSON. The website renders the scoped timeline and reader using the same JSON. The installed app embeds the trusted rendering of that same section inside its own shell. Keep existing website chrome, app navigation and older pinned core modules intact. Verify four language prefixes, all nine fixed slugs, mobile tables, locale switches and native app reopening before publishing changes to the existing Workers.

### Public app catalogue revision

The app shell checks the primary D1 catalogue revision before reading a manifest. The v2 check is one primary-key row, not a count, timestamp scan, or joined photo query. The v2 manifest reads the same revision in the same transaction as its public entry and visible photo metadata. Persist the revision only after the whole incremental sync succeeds; a failed request keeps the previous offline snapshot. Do not reset IndexedDB, local storage, or the public photo cache. Keep the older JS and manifest routes intact during rollout.

Deploy to the existing public app Worker only. Before switching traffic to a Worker that serves this shell, record a D1 Time Travel recovery point, apply the following additive D1 schema in a single transaction on the database actually bound to the app, and verify the table and all six triggers. No content backfill is needed: unchanged entries keep their existing manifest tags and acquire a per-entry token only when published data or public photo metadata changes. No dashboard or website release is required; writes to the shared public tables trigger the change even when the app Worker does not handle the write.

```sql
CREATE TABLE IF NOT EXISTS public_catalogue_tokens (code TEXT PRIMARY KEY, token TEXT NOT NULL) WITHOUT ROWID;

INSERT OR IGNORE INTO public_catalogue_tokens (code, token) VALUES ('', lower(hex(randomblob(16))));

CREATE TRIGGER IF NOT EXISTS gk_catalogue_public_entries_insert AFTER INSERT ON public_entries
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT NEW.code) AS affected;
END;

CREATE TRIGGER IF NOT EXISTS gk_catalogue_public_entries_update AFTER UPDATE ON public_entries WHEN OLD.code IS NOT NEW.code OR OLD.publication_kind IS NOT NEW.publication_kind OR OLD.payload_json IS NOT NEW.payload_json OR OLD.published_at IS NOT NEW.published_at
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT OLD.code UNION SELECT NEW.code) AS affected;
  DELETE FROM public_catalogue_tokens WHERE code=OLD.code AND code<>'' AND NOT EXISTS (SELECT 1 FROM public_entries WHERE code=OLD.code);
END;

CREATE TRIGGER IF NOT EXISTS gk_catalogue_public_entries_delete AFTER DELETE ON public_entries
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT OLD.code) AS affected;
  DELETE FROM public_catalogue_tokens WHERE code=OLD.code AND code<>'' AND NOT EXISTS (SELECT 1 FROM public_entries WHERE code=OLD.code);
END;

CREATE TRIGGER IF NOT EXISTS gk_catalogue_entry_images_insert AFTER INSERT ON entry_images WHEN (EXISTS (SELECT 1 FROM public_entries WHERE code=NEW.entry_code AND publication_kind='full') AND COALESCE(json_extract(NEW.metadata_json,'$.archived'),0)=0 AND json_extract(NEW.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(NEW.metadata_json,'$.lic.name'),''))>0)
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT NEW.entry_code) AS affected;
END;

CREATE TRIGGER IF NOT EXISTS gk_catalogue_entry_images_update AFTER UPDATE ON entry_images WHEN (EXISTS (SELECT 1 FROM public_entries WHERE code=OLD.entry_code AND publication_kind='full') AND COALESCE(json_extract(OLD.metadata_json,'$.archived'),0)=0 AND json_extract(OLD.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(OLD.metadata_json,'$.lic.name'),''))>0) OR (EXISTS (SELECT 1 FROM public_entries WHERE code=NEW.entry_code AND publication_kind='full') AND COALESCE(json_extract(NEW.metadata_json,'$.archived'),0)=0 AND json_extract(NEW.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(NEW.metadata_json,'$.lic.name'),''))>0)
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT OLD.entry_code UNION SELECT NEW.entry_code) AS affected;
END;

CREATE TRIGGER IF NOT EXISTS gk_catalogue_entry_images_delete AFTER DELETE ON entry_images WHEN (EXISTS (SELECT 1 FROM public_entries WHERE code=OLD.entry_code AND publication_kind='full') AND COALESCE(json_extract(OLD.metadata_json,'$.archived'),0)=0 AND json_extract(OLD.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(OLD.metadata_json,'$.lic.name'),''))>0)
BEGIN
  INSERT OR REPLACE INTO public_catalogue_tokens (code,token) SELECT code, lower(hex(randomblob(16))) FROM (SELECT '' AS code UNION SELECT OLD.entry_code) AS affected;
END;
```

Preview the release on an installed app and verify an unchanged poll, a one-entry change (including same-size data with the same timestamp), image hide/show, publish/unpublish, and offline reopen. Check a fresh primary-key probe and then compare D1 query volume after installed clients have updated. Do not publish or edit test records in production. If reverting the Worker, roll back traffic first; then remove the six additive triggers only if needed. Leave the auxiliary table intact until no deployed or staged release needs it. Do not use a whole database restore just to undo this feature, as it would roll back unrelated editorial actions.

### First open and publication notices

The app uses the existing public catalogue endpoints and saves the initial download in stages on the device. During first open, related catalogue families are interleaved and each request remains bounded by both record count and estimated payload size. A network error checkpoints any completed stage and leaves the revision incomplete; reconnecting resumes without downloading already matched entries. Do not prefetch the complete image library or clear browser data. Validate slow connections, a retry after a failed batch, offline reopen, and a legacy-installed client upgrading to this shell.

New-publication notices are foreground and device-local. The first sync establishes a baseline without an alert. Later newly public full entries are grouped after three minutes of quiet (with a ten-minute maximum grouping window while the app is active), using the existing manifest and no extra publication polls. Ordinary text or photo updates do not count as new publications. Code updates use a separate service-worker-version prompt, only if there is a confirmed newer worker; a fresh installation already on the current version does not need it. This feature neither requests system notification permission nor provides closed-app push notifications.
