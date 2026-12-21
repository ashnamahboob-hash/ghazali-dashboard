const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const appDir = path.join(__dirname, 'app');
const shell = fs.readFileSync(path.join(appDir, 'sw.js'), 'utf8');
const appHtml = fs.readFileSync(path.join(appDir, 'app.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(appDir, 'manifest.webmanifest'), 'utf8'));

assert.match(shell, /const VERSION = 'gk-shell-v\d+(?:-[a-z0-9-]+)?';/);
const precache = shell.match(/const SHELL = \[([\s\S]*?)\];/);
assert.ok(precache, 'service-worker shell list exists');
for (const asset of [
  'index.html', 'app.html', 'accounts.js', 'account-utils.mjs',
  'ghazali-gemini.js?v=10', 'ghazali_all_100_plants_final.json',
  'js/afghan-reader-v3.js', 'data/afghan-embed.js', 'css/afghan-reader-v2.css',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'
]) {
  assert.ok(precache[1].includes(asset), 'precache includes ' + asset);
}
for (const asset of [
  'index.html', 'app.html', 'accounts.js', 'account-utils.mjs',
  'ghazali-gemini.js', 'ghazali_all_100_plants_final.json',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'
]) {
  assert.ok(fs.existsSync(path.join(appDir, asset)), 'deployed asset exists: ' + asset);
}
const worker = fs.readFileSync(path.join(__dirname, 'backend', 'worker.js'), 'utf8');
const wrangler = JSON.parse(fs.readFileSync(path.join(__dirname, 'wrangler.jsonc'), 'utf8'));
for (const route of ['/', '/app', '/app.html', '/sw.js', '/v1/*']) assert(wrangler.assets.run_worker_first.includes(route), route + ' must pass through the app Worker');
for (const marker of ['gk-shell-v176-history-v3', '/v1/app-catalogue?v=172', '/v1/app-core?v=176', '/v1/app-reader?v=171', '/v1/app-refresh']) assert(worker.includes(marker), marker + ' is part of the current app release');
assert.ok(appHtml.includes('src="./ghazali-gemini.js?v=10"'), 'app and service-worker Gemini versions match');
assert.equal(manifest.start_url, 'app.html');
assert.equal(manifest.scope, './');
console.log('Passed: PWA precache references existing app assets, matching Gemini version and offline plant JSON.');
