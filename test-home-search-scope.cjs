const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const load = (path) => fs.readFileSync(path, 'utf8');
const core = load('app/js/core.js');
const home = core.slice(core.indexOf('function homePage(){'), core.indexOf('const settingsLabels='));
const langs = ['ps', 'fa', 'ur', 'en'];
const local = Object.fromEntries(langs.map(l => [l, [l]]));
const ctx = vm.createContext({
  lang: 'ps', t: () => ({tag: 'د طبي بوټو نړیوال علمي کتابتون', lib: 'Library'}),
  ui: Object.fromEntries(langs.map(l => [l, {health: ['Health']}])),
  regionText: local, homeLabels: local, feedbackLabels: local, identBannerTitle: local,
  referenceSections: Object.fromEntries(langs.map(l => [l, {pharmacopoeia:['Pharmacopoeia'], qanun:['Qanun']}])),
  homeHeroImage: () => 'landscape.jpg', appEmblem: () => '<img alt="">',
  ic: () => '<svg></svg>', libraryCover: () => '<img alt="">',
  discoveryCards: () => '<aside>recent entries</aside>'
});
vm.runInContext(home, ctx);
for (const lang of langs) {
  ctx.lang = lang;
  const html = ctx.homePage();
  assert.doesNotMatch(html, /<form|type="search"|id="hs"/);
  assert.match(html, /class="home-hero".+class="photo-shortcut home-feedback"/);
  assert(html.indexOf('class="library-hero"') < html.indexOf('class="id-banner"'));
  for (const control of ["go('feedback')", "go('lib')", "go('id')", "go('regions')", "go('health')", "go('pharmacopoeia')", 'mufrad-aza/index.html', 'recent entries'])
    assert(html.includes(control), lang + ' lost ' + control);
  assert.equal((html.match(/class="tile"/g) || []).length, 4);
}
assert.match(core, /id="category-search" type="search"/);
assert.match(core, /id="ls" type="search"/);
assert.doesNotMatch(load('app/js/improvements-v2.js'), /homeLive|homeQuery|hs-res/);
const app = load('app/app.html'), sw = load('app/sw.js');
for (const asset of ['css/base.css?v=6', 'js/core.js?v=34', 'js/improvements-v2.js?v=4'])
  assert(app.includes(asset) && sw.includes(asset), asset + ' must match the offline cache');
console.log('Passed in four languages: home has no search, library comes first, links and section search remain, offline asset references match.');
