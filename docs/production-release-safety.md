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
