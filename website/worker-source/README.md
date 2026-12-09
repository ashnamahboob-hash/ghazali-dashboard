Ghazali Khazana - current Cloudflare website worker
Deployable source: worker.mjs, wrangler.jsonc and imported modules. Run Wrangler from this directory.
The app worker and dashboard remain at the repository root.
The full local snapshot is S:\Ghazali-Khazana-Website. The Git working copy is its app-install-source subfolder.
Use website/worker-source for future website changes. Do not edit the parallel root snapshot for new releases.
The historical build.py expects original art outside this directory; the current deployable assets are included.
Run node test-i18n.mjs. The historical test-library-v28.mjs requires a local catalog fixture (qa-install/catalog-all.json); it is deliberately not included in the public repository.
Do not commit deployment caches, credentials, database exports or local backups. Deploy only after testing and explicit release work.
