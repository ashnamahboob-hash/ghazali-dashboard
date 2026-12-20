# Release safety
The currently deployed Cloudflare version is the recovery baseline. GitHub main is not a deployable production mirror until the live code, original asset manifest, and build configuration have been reconciled. Do not deploy the old checkout to production.
## One release at a time
1. Record the currently deployed version and traffic split for each Worker in scope. Save its source and the *complete* static asset manifest privately. Do not export credentials, member data, or the database into GitHub. Take a separate data recovery point before any data migration.
2. Check both the active and latest uploaded Cloudflare versions. They are not interchangeable. If they differ, do not inherit from latest blindly. Preserve sensitive binding values inside Cloudflare. Reuse a verified asset bundle or provide the complete manifest, not only changed files.
3. Upload the candidate without assigning traffic. Run the gate below, then check the actual preview with the direct routes and a representative entry. For an app release verify its page, reader, catalogue, one real image, service worker and offline reopen; for the dashboard use the read-only/editor preview and verify that publication validation still agrees with the app. Test the intended change separately.
4. Re-read the deployed version before switching traffic. If it changed while preparing the candidate, rebase/retest first. Verify live routes after deploying. Roll back to the recorded active version if an application check fails. Treat database and media as separate from Worker rollback.
## Metadata gate
Save Cloudflare version GET responses (no modules needed) as active.json and candidate.json, and the complete corresponding asset manifests as active-assets.json and candidate-assets.json (use {} for a Worker with no static assets). Run:
```sh
node tools/release-guard.cjs active.json candidate.json active-assets.json candidate-assets.json
```
This is intentionally fail-closed for a code-only release: the entrypoint, compatibility settings, binding names/types, D1 database and R2 bucket targets, asset routing and complete manifest must match. It does not deploy anything or prove behavioral correctness. If the release is intentionally changing infrastructure or assets, audit and test that change separately rather than weakening the check.
