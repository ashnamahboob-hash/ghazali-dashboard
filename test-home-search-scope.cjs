const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const load = (path) => fs.readFileSync(path, 'utf8');
const core = load('app/js/core.js');
const home = core.slice(core.indexOf('const HOME_SCENES='), core.indexOf('const settingsLabels='));
let onVisibility, nextTimer=0, holdNext=false, held;
const broken=new Set(), lifecycle={};
const pending=new Map(), credit={};
let currentPhoto={replaceWith:function(el){currentPhoto=el},remove(){}};
const hero={dataset:{scene:''},isConnected:true,querySelector:s=>s==='.home-scene-credit'?credit:currentPhoto};
const doc={addEventListener:(k,fn)=>{onVisibility=fn},querySelector:()=>hero,hidden:false,activeElement:null};
class MockImage {
 set src(v){this.path=v;if(holdNext){holdNext=false;held=this;return;}if(broken.has(v))this.onerror();else this.onload();}
 setAttribute(){}
 replaceWith(el){currentPhoto=el;}
 remove(){}
}
function tick(){
 assert.equal(pending.size,1,'one timer while Home is visible');
 const [id,timer]=pending.entries().next().value;
 assert.equal(timer.ms,60000);
 pending.delete(id);
 timer.fn();
}
const langs = ['ps', 'fa', 'ur', 'en'];
const local = Object.fromEntries(langs.map(l => [l, [l]]));
const ctx = vm.createContext({
  lang: 'ps', t: () => ({tag: 'د طبي بوټو نړیوال علمي کتابتون', lib: 'Library'}),
  ui: Object.fromEntries(langs.map(l => [l, {health: ['Health']}])),
  regionText: local, homeLabels: local, feedbackLabels: local, identBannerTitle: local,
  referenceSections: Object.fromEntries(langs.map(l => [l, {pharmacopoeia:['Pharmacopoeia'], qanun:['Qanun']}])),
  view:'home',document:doc,Image:MockImage,window:{addEventListener:(k,fn)=>lifecycle[k]=fn},
  setTimeout:(fn,ms)=>{const id=++nextTimer;pending.set(id,{fn,ms});return id},
  clearTimeout:id=>pending.delete(id),
  esc: s => String(s).replace(/&/g, '&amp;'),
  homeHeroImage: () => 'landscape.jpg', appEmblem: () => '<img alt="">',
  ic: () => '<svg></svg>', libraryCover: () => '<img alt="">',
  discoveryCards: () => '<aside>recent entries</aside>'
});
vm.runInContext(home, ctx);
ctx.homePage();ctx.homePage();
const initial=ctx.currentHomeScene().id, ids=[initial];
for(let i=0;i<5;i++){tick();ids.push(hero.dataset.scene);assert(credit.href.endsWith('#'+hero.dataset.scene));}
assert.equal(new Set(ids.slice(0,5)).size,5);
assert.equal(ids.at(-1),initial);
assert(currentPhoto.path.includes('hero-scenes/'));
doc.activeElement=credit;const stable=credit.href;tick();assert.notEqual(credit.href,stable);
assert.equal(doc.activeElement,credit,'photo changes without taking keyboard focus');
doc.activeElement=null;
const prior=hero.dataset.scene;
broken.add('hero-scenes/'+ids[2]+'.webp');
tick();assert.equal(hero.dataset.scene,ids[3],'skips an unreadable photo immediately');
assert.notEqual(prior,hero.dataset.scene);
broken.clear();
holdNext=true;tick();
assert.equal(hero.dataset.scene,ids[3],'keeps the current photo while loading');
const [deadline,wait]=Array.from(pending.entries()).find(([,t])=>t.ms===7500);
pending.delete(deadline);wait.fn();
assert.equal(held.onload,null,'ignores late arrivals after timeout');
assert.equal(hero.dataset.scene,ids[0],'a slow photo cannot block subsequent scenes');
holdNext=true;tick();lifecycle.pagehide();
assert.equal(pending.size,0);assert.equal(held.onload,null,'abort load on departure');
lifecycle.pageshow();assert.equal(pending.size,1);
tick();assert.equal(hero.dataset.scene,ids[1],'resumes on returning to a cached page');
ctx.setHomeSceneAuto(false);assert.equal(pending.size,0);
assert.doesNotMatch(ctx.homeScenePreferenceMarkup(),/ checked/);
ctx.setHomeSceneAuto(true);assert.equal(pending.size,1);
assert.match(ctx.homeScenePreferenceMarkup(),/ checked/);
doc.hidden=true;onVisibility();assert.equal(pending.size,0);
doc.hidden=false;onVisibility();assert.equal(pending.size,1);
ctx.view='lib';ctx.stopHomeScene();onVisibility();assert.equal(pending.size,0);
ctx.view='home';

for (const lang of langs) {
  ctx.lang = lang;
  const html = ctx.homePage();
  assert.doesNotMatch(html, /<form|type="search"|id="hs"/);
  assert.match(html, /class="home-hero" data-scene="(?:paryan|bamyan|parun|arghandab|wakhan)">/);
  assert.match(html, /class="home-scene-photo" src="hero-scenes\//);
  assert.match(html, /class="home-scene-info"><h1 class="home-brand-tag">[^<]+<\/h1><\/div><a class="home-scene-credit" href="hero-scenes\/credits.html#/);
  assert.doesNotMatch(html, /home-scene-toggle/);
  const title = {"ps":"د طبیعت او طب کتابتون","fa":"کتابخانۀ طبیعت و طب","ur":"قدرت اور طب کی کتب گاہ","en":"Nature & Medicine Library"}[lang].replace(/&/g, "&amp;");
  assert(html.includes('<h1 class="home-brand-tag">'+title+'</h1>'), lang + ' home title');
  assert.doesNotMatch(html, /home-feedback|photo-shortcut/);
  assert(html.indexOf('class="library-hero"') < html.indexOf('class="id-banner"'));
  for (const control of ["go('lib')", "go('id')", "go('regions')", "go('health')", "go('pharmacopoeia')", 'mufrad-aza/index.html', 'recent entries'])
    assert(html.includes(control), lang + ' lost ' + control);
  assert.equal((html.match(/class="tile"/g) || []).length, 4);
}
// Android WebView refresh creates a new JS context while keeping sessionStorage.
let now=100000;
class SceneClock extends Date { static now(){return now;} }
const session=new Map();
const reload=()=>{
 const timers=new Map();let last=0;
 const sandbox={...ctx,Date:SceneClock,document:doc,view:'home',
  sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
  matchMedia:()=>({matches:true}),
  localStorage:{getItem:()=>'0',setItem(){}},
  setTimeout:(fn,ms)=>{const id=++last;timers.set(id,{fn,ms});return id},
  clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(home,sandbox);
 sandbox.homePage();
 return {sandbox,timers};
};
const first=reload();
const firstScene=first.sandbox.currentHomeScene().id;
assert.equal([...first.timers.values()][0].ms,60000);
now+=43000;
const resumed=reload();
assert.equal(resumed.sandbox.currentHomeScene().id,firstScene,'reload keeps the active photo');
const [rid,rotate]=[...resumed.timers.entries()][0];
assert.equal(rotate.ms,17000,'WebView reload does not restart the 60s interval');
// Explicitly enabled rotation still works with the system reduced-motion preference.
now+=17000;resumed.timers.delete(rid);rotate.fn();
assert.notEqual(hero.dataset.scene,firstScene);
assert.equal(reload().sandbox.currentHomeScene().id,hero.dataset.scene,'subsequent reload keeps the new photo');
resumed.sandbox.setHomeSceneAuto(false);
assert.equal(resumed.timers.size,0);assert.equal(session.size,0);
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
for (const asset of ['css/base.css?v=18', 'js/core.js?v=45', 'js/improvements-v2.js?v=4'])
  assert(app.includes(asset) && sw.includes(asset), asset + ' must match the offline cache');
console.log('Passed in four languages: home has no search, library comes first, links and section search remain, offline asset references match.');

assert.match(load("app/css/base.css"), /\.home-hero\[data-scene\]::before\{display:none\}/);
assert.match(load("app/js/settings-modern.js"), /homeScenePreferenceMarkup\(\)/);
assert.match(load("app/css/base.css"), /\.home-scene-credit\{[^}]*font-size:10px/);
assert.match(load("app/css/base.css"), /\.home-hero\[data-scene\] \.brand \.app-emblem::before\{[^}]*inset:-5px;[^}]*background:rgba\(255,255,255,\.82\)/);

assert.match(load("app/css/base.css"), /\.home-hero\[data-scene\] \.brand \.app-emblem::before\{[^}]*border:1px solid rgba\(23,74,56,\.70\)/);
