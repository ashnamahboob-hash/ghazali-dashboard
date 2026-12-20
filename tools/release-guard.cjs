'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
function normalized(x) {
  if (Array.isArray(x)) return x.map(normalized);
  if (x && typeof x === 'object') return Object.fromEntries(Object.keys(x).sort().map(k => [k, normalized(x[k])]));
  return x;
}
function settings(r) {
  const x = r.result || r;
  assert.ok(x.id && x.main_module && x.compatibility_date, 'Invalid Worker version metadata');
  assert.ok(Array.isArray(x.bindings), 'Version response did not contain binding inventory');
  return normalized({
    main: x.main_module,
    date: x.compatibility_date,
    flags: (x.compatibility_flags || []).slice().sort(),
    bindings: Object.fromEntries(x.bindings.map(b => [b.name, b.type])),
    assets: x.assets ? x.assets.config || {} : null
  });
}
function manifest(x, withAssets) {
  assert.ok(x && typeof x === 'object' && !Array.isArray(x));
  const row = Object.entries(x);
  assert.equal(row.length > 0, withAssets, 'Missing complete asset manifest or assets present for a code-only Worker');
  for (const [path, a] of row) {
    assert.ok(path.startsWith('/') && a && /^(?:[0-9a-f]{2}){1,32}$/i.test(a.hash) && Number.isSafeInteger(a.size) && a.size >= 0, 'Invalid asset manifest row');
  }
  return normalized(x);
}
function verify(active, candidate, activeFiles, candidateFiles) {
  const a = settings(active), b = settings(candidate);
  for (const k of Object.keys(a)) assert.deepEqual(b[k], a[k], 'Candidate changed ' + k);
  assert.deepEqual(manifest(candidateFiles, !!b.assets), manifest(activeFiles, !!a.assets), 'Candidate asset manifest differs');
}
module.exports = {verify};
if (require.main === module) {
  try {
    const paths = process.argv.slice(2);
    assert.equal(paths.length, 4, 'Usage: node tools/release-guard.cjs active.json candidate.json active-assets.json candidate-assets.json');
    verify(...paths.map(p => JSON.parse(fs.readFileSync(p,'utf8'))));
    console.log('Worker configuration and complete asset manifest match. Preview tests are still required.');
  } catch (e) {
    console.error('Release blocked: ' + e.message.split('\n')[0]);
    process.exitCode = 1;
  }
}
