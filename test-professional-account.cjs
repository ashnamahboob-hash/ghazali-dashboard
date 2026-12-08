const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'), tasks=[];
const ctx={lang:'en',view:'set',accountReady:true,accountMode:'login',accountSignedIn:false,accountDisplayName:'Example <Name>',
 esc:x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),
 bar:x=>'<h2>'+x+'</h2>',gkLoadingMarkup:x=>'<span role="status">'+x+'</span>',
 a2svg:()=>'<svg></svg>',A2:{job:1},authText:()=>({login:'Sign in'}),
 a2field:(id,n,l,i,a)=>'<label>'+l+'<input id="'+id+'" name="'+n+'" '+a+'></label>',
 render(){},go(v){ctx.view=v},goBack(){ctx.view='pro';return true},
 gkProfessionalRequest(data){return new Promise((resolve,reject)=>tasks.push({data,resolve,reject}))}
};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(read('app/js/professional-account.js'),ctx);
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 ctx.openProfessionalAccount();assert.equal(ctx.view,'pro');
 assert.match(ctx.gkProPage(),/Sign in to your Ghazali account/);assert.equal(tasks.length,0);
 ctx.gkProSignIn();assert.equal(ctx.view,'usr');
 ctx.accountSignedIn=true;ctx.gkCloudflareUser={id:'test-session-a'};
 ctx.gkProSessionChanged();assert.equal(ctx.view,'pro');assert.match(ctx.gkProPage(),/Checking professional/);
 assert.equal(tasks[0].data,undefined);tasks.shift().resolve({status:'not_requested'});await tick();
 for(const lang of ['ps','fa','ur','en']){
  ctx.lang=lang;const html=ctx.gkProPage();assert.ok(html.includes(ctx.gkProTitle()));
  assert.match(html,/onsubmit="gkSubmitProfessional\(event\)"/);
  assert.match(html,/name="name"[^>]+required[^>]+Example &lt;Name>/);
  assert.match(html,/name="license"[^>]+required/);
  assert.doesNotMatch(html,/name="organization"[^>]+required/);
 }
 const values={name:' Example ',specialty:' Trial ',license:'  A12 ',organization:' Lab '};
 const event={preventDefault(){},currentTarget:{elements:{namedItem:k=>({value:values[k]})}}};
 ctx.gkSubmitProfessional(event);ctx.gkSubmitProfessional(event);
 assert.equal(tasks.length,1);assert.equal(JSON.stringify(tasks[0].data),JSON.stringify({name:'Example',specialty:'Trial',license:'A12',organization:'Lab'}));
 assert.match(ctx.gkProPage(),/Sending application/);
 tasks.shift().reject({code:'email_verification_required',status:403});await tick();
 assert.match(ctx.gkProPage(),/email must be verified/);assert.match(ctx.gkProPage(),/value="A12"/);
 ctx.gkSubmitProfessional(event);tasks.shift().resolve({status:'pending'});await tick();
 assert.match(ctx.gkProPage(),/awaiting administrator review/);assert.doesNotMatch(ctx.gkProPage(),/mufrad-aza/);
 ctx.gkRefreshProfessional();tasks.shift().resolve({status:'approved'});await tick();
 assert.match(ctx.gkProPage(),/href="mufrad-aza\/index.html"/);
 ctx.gkRefreshProfessional();const stale=tasks.shift();
 ctx.gkCloudflareUser={id:'test-session-b'};ctx.gkProSessionChanged();stale.resolve({status:'approved'});await tick();
 assert.doesNotMatch(ctx.gkProPage(),/mufrad-aza/);tasks.shift().resolve({status:'not_requested'});await tick();
 assert.doesNotMatch(ctx.gkProPage(),/A12/);
 const css=read('app/css/brand-motion.css'),html=read('app/app.html'),sw=read('app/sw.js');
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/pointer-events:none;animation:gk-boot-fallback/);
 assert.match(html,/id="gk-boot"/);
 for(const required of ['css/brand-motion.css?v=2','js/brand-motion.js?v=1','js/professional-account.js?v=2','js/plantnet-id.js?v=2','accounts.js?v=10','ghazali-gemini.js?v=9'])assert.ok(html.includes(required)&&sw.includes(required),required);
 console.log('Professional account: guest gate, four localized forms, required fields, verified-email response, duplicate prevention, review states, session isolation and offline assets passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
// Wait markup keeps text accessible and startup is removed after app render.
const boot={classList:{add(x){boot.ready=x}},setAttribute(){},querySelector:()=>label,remove(){boot.removed=true}};
const label={},app={},timers=[];
let mutation;
const browser={URL,localStorage:{getItem:()=> 'ur'},document:{
 currentScript:{src:'https://app.test/js/brand-motion.js?v=1'},
 getElementById:id=>id==='gk-boot'?boot:app
},MutationObserver:class{constructor(fn){mutation=fn}observe(){}disconnect(){}},setTimeout(fn){timers.push(fn)}};
browser.window=browser;
vm.runInNewContext(read('app/js/brand-motion.js'),browser);
assert.equal(boot.lang,'ur');assert.match(label.textContent,/ایپ/);
assert.match(browser.gkLoadingMarkup('<Wait>'),/role="status".*&lt;Wait&gt;/);
assert.match(browser.gkLoadingMarkup('Wait'),/https:\/\/app.test\/ghazali-logo.png/);
app.firstElementChild={};mutation();assert.equal(boot.ready,'gk-boot-ready');
timers.at(-1)();assert.equal(boot.removed,true);
for(const lang of ['ps','fa','ur','en']){
 ctx.lang=lang;
 const button=ctx.gkProEntry();
 assert.ok(button.includes(ctx.gkProTitle())&&button.includes(ctx.gkProDesc()));
 assert.match(button,/aria-describedby="gk-pro-caption"/);
}
const account=read('app/js/account-v2.js');
assert.doesNotMatch(account+read('app/accounts.js'), /gkIndependentAccountCard|مستقل غزالي حساب/);
assert.ok(account.indexOf('window.gkProEntry')<account.indexOf('a2profileCard(offline)'));
const copies={ps:{},fa:{},ur:{},en:{}};
const scope={I:{},accountExtra:copies};
vm.runInNewContext(account.slice(account.indexOf('const a2Notes='),account.indexOf('var a2Jobs=')),scope);
for(const copy of Object.values(copies)){
 assert.equal(copy.b.length,4);
 assert.equal(copy.b[3][0],'proAccount');
}
assert.match(copies.en.b[2][2],/written feedback/);
assert.match(copies.en.b[3][2],/verified email and administrator approval/);
