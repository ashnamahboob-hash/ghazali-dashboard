const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const core=read('app/js/core.js'), modern=read('app/js/settings-modern.js'), base=read('app/css/theme-palette.css');
const ctx={I:{},view:'home',lang:'ps',accountSignedIn:false,showRecent:true,window:{gkProTitle:()=> 'Professional',gkProDesc:()=> 'Apply for access'},provinces:['کابل'],
 localStorage:{getItem:()=>'',setItem:(k,v)=>{if(k==='gk_area')ctx.saved=v}}, ic:()=>'<svg></svg>', bar:t=>'<h2>'+t+'</h2>',render(){},
 navigator:{onLine:false}, location:{reload(){throw new Error('offline refresh must not reload')}},
 document:{querySelector:()=>({querySelectorAll:()=>[{id:'appearance'},{id:'area'}]}),getElementById:id=>elements[id]},
 homeScenePreferenceMarkup:()=>'<input id="home-scene-auto" type="checkbox">',settingsLabels:{ps:['','','ps'],fa:['','','fa'],ur:['','','ur'],en:['','','en']}}
const elements={'area-province':{value:'کابل'},'area-district':{value:'District'},'area-status':{},'refresh-status':{},'setting-theme-1':{focus(){ctx.focused=true}}};
ctx.esc=s=>String(s).replace(/"/g,'&quot;').replace(/</g,'&lt;');
vm.createContext(ctx);
vm.runInContext(core.slice(0,core.indexOf('\nvar ')),ctx);
vm.runInContext(core.match(/var TH=.*?;\n/)[0],ctx);
vm.runInContext('function setTh(i){th=TH[i]} function setFz(i){fz=FZ[i]} function setLang(k){lang=k} function settingsPage(){}',ctx);
vm.runInContext(modern,ctx);
for(const l of ['ps','fa','ur','en']){
 const html=vm.runInContext(`lang='${l}';settingsPage(L[lang])`,ctx);
 assert.match(html,/id="appearance" class="setting-fold" open/);
 assert.equal((html.match(/class="setting-theme"/g)||[]).length,4);
 for(const label of ctx.L[l].th)assert.ok(html.includes(label));
 for(const id of ['language','area','photo-guide','sources','privacy','home-scene-auto','area-status','refresh-status'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.equal(new Set(ctx.L[l].th).size,4);
 assert.ok(html.indexOf("openProfessionalAccount")<html.indexOf("setting-theme-0"));
 assert.match(html,/settingsAccount\('login'\)/);
 assert.match(html,/settingsAccount\('signup'\)/);
 assert.match(html,/setRecent\(this.checked\)/);
}
vm.runInContext("window.settingsChoose('theme',1,'setting-theme-1')",ctx);
assert.equal(ctx.th,'night');assert.ok(ctx.focused);
assert.match(vm.runInContext('settingsPage(L[lang])',ctx),/id="setting-theme-1" class="setting-theme" aria-pressed="true"/);
assert.match(vm.runInContext('settingsPage(L[lang])',ctx),/id="area" class="setting-fold" open/);
ctx.window.saveArea();assert.equal(JSON.parse(ctx.saved).district,'District');
ctx.window.refreshSettingsData();assert.match(elements['refresh-status'].textContent,/offline/);
const contrast=(x,y)=>{
 const lum=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
 const a=lum(x),b=lum(y);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
};
for(const theme of ctx.TH){
 const style=base.match(new RegExp(':root\\[data-theme='+theme+'\\]\\{([^}]+)\\}'))[1];
 const v=key=>style.match(new RegExp('--'+key+':(#[a-f0-9]{6})'))[1];
 assert.ok(style.includes('color-scheme:'+(theme==='night'?'dark':'light')));
 for(const k of ['ink','soft','gold'])for(const b of ['bg','paper','tile'])assert.ok(contrast(v(k),v(b))>=4.5,`${theme}: ${k} on ${b}`);
}
const html=read('app/app.html'),worker=read('app/sw.js');
for(const path of ['css/base.css','css/settings.css','js/core.js','js/settings-modern.js']){
 const version=html.match(new RegExp(path.replace('.','\\.')+'\\?v=\\d+'))?.[0];
 assert.ok(version && worker.includes("'"+version+"'"),path);
}
console.log('Settings passed in four languages: theme choices, keyboard focus, area and offline controls, readable palettes and matching app cache.');
