# Ghazali Khazana | غزالي خزانه

Ghazali's reference app brings together the Unani works, Afghan medicinal plants and modern food entries. This README is the starting point for maintainers and coding agents.

> **Release safeguard:** For the public app, this checkout records the verified Worker #714, its recovered public app files, and matching routing. Cloudflare does not expose the complete original asset manifest, so this is not proof of whole-release parity; the website and dashboard are separate. The app build watches only app paths and can upload a candidate, not publish it automatically. Do not deploy this checkout wholesale. See [Release safety](docs/production-release-safety.md).

## Which surface are you changing?

| Surface | Live entry point | Repository area | Cloudflare Worker |
| --- | --- | --- | --- |
| Public app / PWA | https://app.ghazalikhazana.com/app | `app/`, `backend/worker.js`, root `wrangler.jsonc` | `ghazali-herbs` |
| Editorial dashboard | https://admin.ghazalikhazana.com/dashboard | `admin-live-source/` | `ghazali-admin-staging` (live dashboard despite the name) |
| Public website | https://ghazalikhazana.com/ | `website/worker-source/` and its own configuration | `ghazali-website` |
| Older helper code | Not an app replacement | `backend/service-workers/`, `mail-receiver/`, `admin-bridge/` | Check live routes and bindings before touching any helper |

App, website and dashboard are separate surfaces. A CSS or reader change in one is not automatically a change in another. Do not create an extra Worker to fix an existing route. Do not rename or delete an existing Worker just because its name says “staging.” Treat the deployed configuration, not the filename in Git, as proof of which Worker owns a route.

## Keep one place for the work

For an ordinary fix, modify the existing canonical files in place, keep GitHub work on the existing `main` branch, and release to the existing Cloudflare Worker for that surface. Do **not** create extra files, duplicate copies, scratch backups in the repository, helper Workers, or new branches just to land a fix. Use the existing README, tooling, repository history, and Cloudflare version history; keep temporary local checks out of the repository.

Only create a new tracked file, branch, or Worker if the owner explicitly requests or approves that exception. If an existing file or route cannot safely handle the change, report the specific blocker rather than creating an alternate implementation or overwriting the current one.

## Before editing

1. Define the exact page, behavior, and languages affected. Read the existing behavior and latest deployed configuration. Check git status and preserve unrelated work.
2. Record the active Cloudflare version and Git commit in a private release record. Compare the source, routes, binding names and types, and complete asset manifest. If those differ, reconcile from the active version into a reviewable update first; do not overwrite live code with an older checkout.
3. Work in a small diff in the existing files. Reuse the existing UI and deployment layout. Do not publish content to test the dashboard and do not touch media, credentials, user accounts, or the database for a visual fix.
4. Keep a verified recovery point for every affected surface. Worker rollback is not a database or media rollback.

## Data and editorial rules

- Keep editorial drafts private. Respect the existing approval and publication gates.
- Keep the content families and stable entry codes separate: Taj al-Mufradat, Ibn al-Baytar, Afghanistan medicinal plants, and modern food entries. Do not replace original texts or user-reviewed translations with another source.
- Protect the four languages (Pashto, Dari, Urdu, English), directional layout, and user font settings. Do not fill a missing scientific name or historical identification by guessing.
- For public photos, preserve the original media and licensing information. An app image, a detail image, and a website image may have different approved behavior.
- Do not add API keys, tokens, database exports, account information or private content to this public repository. Keep credentials in the deployment platform.

## Same change in GitHub and Cloudflare

GitHub is the versioned source; Cloudflare runs the tested release from that source. The reviewable commit should contain the exact functional change and scoped build instructions. Record **Git commit → Worker version → test results** for each release. If an emergency live change is unavoidable, first save the active state, then reconcile the exact change back into GitHub and verify it before closing the work. Never report “synced” when only one side changed.

1. Commit or review the scoped source change and run the relevant existing tests.
2. Upload a candidate only, with no user traffic. Compare the asset manifest and bindings with the expected release; for a code-only change run [the metadata gate](docs/production-release-safety.md#metadata-gate).
3. Test the preview at the actual entry point. For the PWA, check navigation, a catalogue card and its reader, an image, online refresh and offline reopen. For the editor, test the relevant controls without publishing test records. For localized UI, check a small screen, RTL and English.
4. Confirm the active version has not changed, deploy, then check the live entry point again. If checks fail, restore the recorded prior release. If any prerequisite is missing, stop before switching traffic and report exactly what remains.

Run local tests from the appropriate project directory, for example `node test-pwa-shell.cjs`, `node test-publication.cjs`, or `node website/worker-source/test-i18n.mjs` (follow surface-specific setup where required). A passing test on an old checkout is not proof that it is safe to deploy.

See [Release safety](docs/production-release-safety.md), [website source notes](website/worker-source/README.md), and [account setup](ACCOUNT-SETUP.md).
