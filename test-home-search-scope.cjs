const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const load = (path) => fs.readFileSync(path, 'utf8');
const core = load('app/js/core.js');
const home = core.slice(core.indexOf('const HOME_SCENES='), core.indexOf('const settingsLabels='));
let update, timerCount=0;
const hero={dataset:{scene:''},style:{setProperty(k,v){this[k]=v}},querySelector:()=>credit};
const credit={};
const langs = ['ps', 'fa', 'ur', 'en'];
const local = Object.fromEntries(langs.map(l => [l, [l]]));
const ctx = vm.createContext({
  lang: 'ps', t: () => ({tag: 'د طبي بوټو نړیوال علمي کتابتون', lib: 'Library'}),
  ui: Object.fromEntries(langs.map(l => [l, {health: ['Health']}])),
  regionText: local, homeLabels: local, feedbackLabels: local, identBannerTitle: local,
  referenceSections: Object.fromEntries(langs.map(l => [l, {pharmacopoeia:['Pharmacopoeia'], qanun:['Qanun']}])),
  document:{addEventListener:(k,fn)=>{update=fn},querySelector:()=>hero,visibilityState:'visible'},
  setTimeout:()=>++timerCount,clearTimeout:()=>{},
  esc: s => String(s).replace(/&/g, '&amp;'),
  homeHeroImage: () => 'landscape.jpg', appEmblem: () => '<img alt="">',
  ic: () => '<svg></svg>', libraryCover: () => '<img alt="">',
  discoveryCards: () => '<aside>recent entries</aside>'
});
vm.runInContext(home, ctx);
const ids=vm.runInContext("Array.from({length:7},(_,i)=>currentHomeScene(new Date(2026,11,5+i,18)).id)",ctx);
assert.equal(new Set(ids.slice(0,3)).size,3);
assert.equal(ids[0],ids[3]);
assert.equal(ids[3],ids[6]);
assert.equal(vm.runInContext("currentHomeScene(new Date(2026,11,7,0)).id === currentHomeScene(new Date(2026,11,7,23,59)).id",ctx),true);
update();
assert(hero.style['background-image'].includes('hero-scenes/'));
assert.equal(timerCount,1);
assert(credit.href.includes(hero.dataset.scene));

for (const lang of langs) {
  ctx.lang = lang;
  const html = ctx.homePage();
  assert.doesNotMatch(html, /<form|type="search"|id="hs"/);
  assert.match(html, /class="home-hero" data-scene="(?:paryan|bamyan|parun)" style="background-image:url\(hero-scenes\//);
  assert.match(html, /class="home-scene-credit" href="hero-scenes\/credits.html#/);
  const title = {"ps":"د طبیعت او طب کتابتون","fa":"کتابخانۀ طبیعت و طب","ur":"قدرت اور طب کی کتب گاہ","en":"Nature & Medicine Library"}[lang].replace(/&/g, "&amp;");
  assert(html.includes('<h1 class="home-brand-tag">'+title+'</h1>'), lang + ' home title');
  assert.doesNotMatch(html, /home-feedback|photo-shortcut/);
  assert(html.indexOf('class="library-hero"') < html.indexOf('class="id-banner"'));
  for (const control of ["go('lib')", "go('id')", "go('regions')", "go('health')", "go('pharmacopoeia')", 'mufrad-aza/index.html', 'recent entries'])
    assert(html.includes(control), lang + ' lost ' + control);
  assert.equal((html.match(/class="tile"/g) || []).length, 4);
}
const nav = {innerHTML:''};
const navSource = core.slice(core.indexOf('var NV='), core.indexOf('var FT='));
Object.assign(ctx, {esc: String, document:{getElementById:()=>nav}});
vm.runInContext(navSource, ctx);
for (const lang of langs) {
  ctx.lang = lang;
  ctx.view = 'feedback';
  ctx.renderNav();
  const order = Array.from(nav.innerHTML.matchAll(/go\('([^']+)'\)/g), m => m[1]);
  assert.deepEqual(order, ['home','fav','feedback','set']);
  assert.equal((nav.innerHTML.match(/aria-label="/g)||[]).length, 4);
  assert.equal((nav.innerHTML.match(/aria-current="page"/g)||[]).length, 1);
  assert.equal((nav.innerHTML.match(/<span aria-hidden="true" class="nav-icon"><svg><\/svg><\/span>/g)||[]).length,4);
}
assert.match(core, /id="category-search" type="search"/);
assert.match(core, /id="ls" type="search"/);
assert.doesNotMatch(load('app/js/improvements-v2.js'), /homeLive|homeQuery|hs-res/);
const app = load('app/app.html'), sw = load('app/sw.js');
for (const asset of ['css/base.css?v=10', 'js/core.js?v=38', 'js/improvements-v2.js?v=4'])
  assert(app.includes(asset) && sw.includes(asset), asset + ' must match the offline cache');
console.log('Passed in four languages: home has no search, library comes first, links and section search remain, offline asset references match.');

assert.match(load("app/css/base.css"), /\.ho \.home-hero \.brand\{grid-template-columns:minmax\(0,1fr\);justify-items:center/);
