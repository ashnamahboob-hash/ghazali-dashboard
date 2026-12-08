const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const prefix='app/mufrad-aza/';
const files={palette:read('app/css/theme-palette.css'),main:read('app/app.html'),shell:read('app/sw.js'),html:read(prefix+'index.html'),css:read(prefix+'styles.css')};
for(const name of ['theme-palette.css?v=1','styles.css?v=8','theme-init.js?v=1','gate.js?v=1']){
 assert.ok(files.html.includes(name)&&files.shell.includes(name),name);
}
assert.ok(files.main.includes('theme-palette.css?v=1'));
assert.ok(files.shell.includes('mufrad-aza/app.js?v=30'));
assert.doesNotMatch(files.css,/:root\[data-theme=[^\]]+\][^{]*\{[^}]*--bg:/);
const markup=files.html.match(/<div id="ph-wait"[^>]*>([\s\S]+?)<\/div>/)[1].trim();
assert.match(markup,/^<img [^>]+ghazali-logo\.png[^>]+>$/);
assert.match(files.css,/#ph-wait\{[^}]*inset:0[^}]*place-items:center[^}]*background:var\(--bg\)/);
assert.match(files.css,/data-pharma-loading[^}]+visibility:hidden/);
assert.match(files.css,/prefers-reduced-motion:reduce\)\{#ph-wait img\{animation:none/);
for(const [theme,hex] of Object.entries({green:'#e9f0e4',night:'#101d18',light:'#e7f1f5',sand:'#f5ead9'})){
 let selected=theme,toolbar='',events={};
 const root={dataset:{}};
 const ctx={document:{documentElement:root,addEventListener:(_,fn)=>fn(),querySelector:()=>({setAttribute:(k,v)=>toolbar=v})},
 localStorage:{getItem:()=>selected},window:{addEventListener:(e,f)=>events[e]=f},
 getComputedStyle:()=>({getPropertyValue:()=>root.dataset.theme===theme?' '+hex:' #e9f0e4'})};
 vm.runInNewContext(read(prefix+'theme-init.js'),ctx);
 assert.equal(root.dataset.theme,theme);
 assert.equal(toolbar,hex);
 selected='invalid';events.storage({key:'gk_th'});assert.equal(root.dataset.theme,'green');
}
const pause=()=>new Promise(resolve=>setImmediate(resolve));
function gate(protect){
 let a=[],calls=[],events={},roots={},script, reloads=0;
 const fake=()=>({hidden:true,inert:true,setAttribute(k,v){this[k]=v},addEventListener(k,v){this[k]=v},remove(){}});
 for(const id of ['professional-gate','professional-library','professional-status','professional-form','professional-login','ph-wait'])roots[id]=fake();
 const root={loading:false,toggleAttribute(k,v){assert.equal(k,'data-pharma-loading');this.loading=v}};
 const ctx={
  document:{documentElement:root,hidden:false,getElementById:id=>roots[id],querySelectorAll:()=>[],addEventListener(){},createElement:()=>fake(),body:{append(s){script=s}}},
  localStorage:{getItem:()=> 'en'}, window:{addEventListener:(k,f)=>events[k]=f,removeEventListener:k=>delete events[k]},
  location:{reload:()=>reloads++},AbortSignal,fetch:(u,opts)=>new Promise(resolve=>{calls.push([u,opts]);a.push(resolve)}),
  setInterval(){},setTimeout,clearTimeout
 };
 vm.runInNewContext(read(prefix+'gate.js'),ctx);
 return {root,roots,events,calls,get script(){return script},get reloads(){return reloads},done(data){a.shift()({ok:true,json:async()=>data})},fail(){a.shift()({ok:false,json:async()=>({error:'offline'})})}};
}
(async()=>{
 const guest=gate();
 assert.equal(guest.root.loading,true);assert.equal(guest.roots['ph-wait'].hidden,false);
 assert.equal(guest.roots['professional-gate'].inert,true);
 assert.equal(guest.roots['professional-library'].hidden,true);
 guest.done({user:null});await pause();
 assert.equal(guest.root.loading,false);assert.equal(guest.roots['professional-login'].hidden,false);
 assert.equal(guest.script,undefined);assert.equal(guest.calls.length,1);
 const pending=gate();pending.done({user:{id:'test'}});await pause();assert.ok(pending.root.loading);
 pending.done({status:'pending'});await pause();
 assert.equal(pending.root.loading,false);
 assert.match(pending.roots['professional-status'].textContent,/awaiting administrator review/);
 assert.equal(pending.script,undefined);
 const approved=gate();approved.done({user:{id:'test'}});await pause();
 approved.done({status:'approved'});await pause();
 assert.equal(approved.script.src,'./app.js?v=30');assert.ok(approved.root.loading);
 assert.equal(approved.roots['professional-library'].hidden,true);
 approved.events['gk:pharma-reader-ready']();await pause();
 assert.equal(approved.roots['professional-library'].inert,false);assert.equal(approved.roots['ph-wait'].hidden,true);
 approved.events.focus();assert.equal(approved.root.loading,false);
 approved.done({user:{id:'test'}});await pause();approved.done({status:'revoked'});await pause();
 assert.equal(approved.roots['professional-library'].hidden,true);assert.equal(approved.reloads,1);
 const offline=gate();offline.fail();await pause();
 assert.equal(offline.root.loading,false);assert.match(offline.roots['professional-status'].textContent,/verification failed/);
 console.log('Pharmacopoeia: four shared palettes, logo-only wait, guest, pending, approved-ready, access loss, and offline recovery passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
