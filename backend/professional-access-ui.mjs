/* Presentation only for the live independent-account pharmacopoeia gate. */
export const professionalPaths=['/mufrad-aza','/mufrad-aza/','/mufrad-aza/index.html'];
const css=String.raw`
html[data-gk-pro-gate] { color-scheme:light; background:#eef3f0!important }
html[data-gk-pro-gate] body { margin:0; min-height:100vh; min-height:100dvh; background:radial-gradient(ellipse at top right,#e0eee7 0,transparent 58%),#f3f6f4!important; color:#17372f!important; color-scheme:light }
#gk-pro-page,#gk-pro-page * { box-sizing:border-box }
#gk-pro-page { width:min(100%,560px); margin:0 auto; padding:max(14px,env(safe-area-inset-top)) 14px max(22px,env(safe-area-inset-bottom)); text-align:start; line-height:1.75; color:#17372f }
#gk-pro-page h1,#gk-pro-page h2,#gk-pro-page p { margin:0 }
#gk-pro-page [hidden],#professional-library[hidden] { display:none!important }
#gk-pro-page .gkp-top { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:15px; color:#456256; font-size:13px }
#gk-pro-page .gkp-top a { display:inline-flex; align-items:center; min-height:44px; padding:5px 2px; color:#155e4b; text-decoration:underline; text-underline-offset:4px }
#gk-pro-page .gkp-card { background:#fff; border:1px solid #d9e6df; border-radius:24px; padding:clamp(16px,4vw,28px); box-shadow:0 14px 40px #183a2e12; min-width:0 }
#gk-pro-page .gkp-head { display:flex; align-items:center; gap:11px; margin-bottom:16px }
#gk-pro-page .gkp-icon { display:grid; place-items:center; flex:0 0 46px; height:46px; border-radius:15px; background:#e6f3ed; color:#17634e }
#gk-pro-page .gkp-icon svg { width:23px;height:23px }
#gk-pro-page .gkp-kicker { color:#426c5c; font-size:12px; font-weight:700 }
#gk-pro-page h1 { font-size:clamp(19px,5.3vw,28px); line-height:1.45; color:#17372f; overflow-wrap:anywhere }
#gk-pro-page .gkp-state { padding:13px; margin-bottom:15px; background:#f2f7f4; border:1px solid #dfebe4; border-radius:14px }
#gk-pro-page .gkp-pill { display:inline-flex; gap:6px; align-items:center; min-height:24px; padding:2px 8px; border-radius:999px; color:#205946; background:#dfeee6; font-weight:700; font-size:12px }
#gk-pro-page .gkp-pill::before { content:''; width:7px; height:7px; border-radius:50%; background:currentColor }
#gk-pro-page [data-tone="pending"] .gkp-pill { color:#73511b; background:#f3e8ce }
#gk-pro-page [data-tone="error"] .gkp-pill { color:#8b3836; background:#f8e6e3 }
#gk-pro-page .gkp-loader { display:none; width:52px; height:52px; border-radius:50%; position:relative; margin:0 auto 8px; color:#19624f }
#gk-pro-page .gkp-loader::before { content:''; position:absolute; inset:0; border:2px solid #daebe2; border-top-color:#2a8a6d; border-inline-end-color:#2a8a6d; border-radius:50%; animation:gkp-spin 0.9s linear infinite }
#gk-pro-page .gkp-loader svg { width:22px; height:22px; position:absolute; inset:15px }
#gk-pro-page .gkp-state[data-loading] { min-height:195px; display:grid; align-content:center; justify-items:center; text-align:center; padding:14px; margin-bottom:0 }
#gk-pro-page .gkp-state[data-loading] .gkp-loader { display:block }
#gk-pro-page .gkp-state[data-loading] .gkp-pill { background:transparent; padding:0; min-height:20px }
#gk-pro-page .gkp-state[data-loading] .gkp-pill::before { display:none }
#gk-pro-page:has(.gkp-state[data-loading]) .gkp-note { display:none }
@keyframes gkp-spin { to { transform:rotate(360deg) } }
@media(prefers-reduced-motion:reduce) { #gk-pro-page .gkp-loader::before { animation:none } }
#gk-pro-page .gkp-state h2 { margin-top:5px; color:#17372f; font-size:18px; line-height:1.55 }
#gk-pro-page .gkp-state p { color:#405c51; font-size:14px; overflow-wrap:anywhere }
#gk-pro-page form { display:grid; gap:10px }
#gk-pro-page label { display:grid; gap:3px; color:#294b40; font-size:13px; font-weight:700 }
#gk-pro-page input { width:100%; min-width:0; min-height:45px; border:1px solid #cbdcd3; border-radius:11px; padding:9px 10px; background:#fbfcfb; color:#17372f; font:inherit; font-size:16px; margin:0 }
#gk-pro-page input:focus { outline:2px solid #27866b; outline-offset:2px }
#gk-pro-page button,.gkp-approved { font:inherit }
#gk-pro-page button { min-height:45px; width:100%; display:block; border:1px solid #17604e; border-radius:11px; padding:8px 11px; background:#17604e; color:#fff; font-weight:700; cursor:pointer; margin:1px 0 0 }
#gk-pro-page button:disabled { opacity:.65; cursor:wait }
#gk-pro-page .gkp-retry { background:#fff; color:#17604e; border-color:#bed6ca }
#gk-pro-page .gkp-notice:not(:empty) { margin-top:10px; padding:8px 10px; background:#faf1ef; color:#803934; border-radius:9px; font-size:14px }
#gk-pro-page .gkp-note { margin-top:13px; color:#436054; font-size:13px }
#professional-library .gkp-approved { display:inline-flex; align-items:center; padding:5px 10px; background:#e6f3ec; color:#155c47; border-radius:999px; font-size:12px; font-weight:700; margin:8px 12px }
@media(max-width:370px) { #gk-pro-page { padding-inline:10px } #gk-pro-page .gkp-card { padding:14px } #gk-pro-page .gkp-top { font-size:12px } #gk-pro-page .gkp-head { gap:8px } }
`;

const gate=String.raw`<main id="gk-pro-page" aria-labelledby="gkp-title">
 <nav class="gkp-top" aria-label="د فارماکوپیا تګ راتګ"><a href="../app">↩ د غزالي کورپاڼه</a><span>خوندي مسلکي لاسرسی</span></nav>
 <section id="professional-gate" class="gkp-card">
  <header class="gkp-head"><span class="gkp-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2"/></svg></span><div><p class="gkp-kicker">غزالي د طبیعت خزانه</p><h1 id="gkp-title">د حکیمانو مسلکي کتابتون</h1></div></header>
  <div class="gkp-state" data-loading role="status" aria-live="polite"><span class="gkp-loader" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2"/></svg></span><span class="gkp-pill" id="gkp-pill">کتنه روانه ده</span><h2 id="gkp-state-title">د حساب حالت کتل کېږي</h2><p id="professional-status">مهرباني وکړه، لږ انتظار وباسه.</p></div>
  <form id="professional-login" hidden aria-label="مسلکي ننوتل"><label>برېښنالیک<input name="email" type="email" dir="ltr" inputmode="email" required autocomplete="username"></label><label>پټ نوم<input name="password" type="password" dir="ltr" required autocomplete="current-password"></label><button type="submit">خپل حساب ته ننوځه</button></form>
  <form id="professional-form" hidden aria-label="د مسلکي لاسرسي غوښتنلیک"><label>بشپړ نوم<input name="name" maxlength="80" required autocomplete="name"></label><label>طبي تخصص<input name="specialty" maxlength="80" required></label><label>د مسلکي جواز شمېره<input name="license" maxlength="80" required></label><label>اداره یا کلینیک (اختیاري)<input name="organization" maxlength="120" autocomplete="organization"></label><button type="submit">غوښتنلیک ثبت کړه</button></form>
  <button type="button" class="gkp-retry" id="gkp-retry" hidden>حالت بیا وګوره</button>
  <div id="gkp-notice" class="gkp-notice" role="alert"></div>
  <p class="gkp-note">د فارماکوپیا مسلکي کتابتون د مدیر له تایید وروسته خلاصېږي.</p>
  <noscript><p class="gkp-note">د خوندي ننوتلو لپاره په خپل براوزر کې JavaScript فعال کړه.</p></noscript>
 </section>
</main>`;

function client(){
 const page=document.getElementById('gk-pro-page'),library=document.getElementById('professional-library');
 const box=page.querySelector('.gkp-state'),pill=document.getElementById('gkp-pill'),title=document.getElementById('gkp-state-title'),text=document.getElementById('professional-status'),notice=document.getElementById('gkp-notice');
 const form=document.getElementById('professional-form'),login=document.getElementById('professional-login'),retry=document.getElementById('gkp-retry');
 const states={
  loading:['loading','خوندي کتنه','د حساب حالت کتل کېږي','د مسلکي لاسرسي حالت ګورو.'],
  signing_in:['loading','خوندي ننوتل','ستا حساب ته ننوځو','تر تایید پورې لږ انتظار وباسه.'],
  sending:['loading','غوښتنلیک','غوښتنلیک ثبتېږي','د ثبت تر پای پورې لږ انتظار وباسه.'],
  opening:['loading','مسلکي حساب تایید سوی','کتابتون خلاصېږي','د فارماکوپیا پاڼه چمتو کېږي.'],
  signed_out:['info','ننوتل اړین دي','خپل غزالي حساب ته ننوځه','د مسلکي کتابتون لپاره د خپل موجود غزالي حساب برېښنالیک او پټ نوم وکاروه.'],
  not_requested:['info','غوښتنلیک نه دی ثبت','د مسلکي لاسرسي غوښتنه وکړه','لاندې خپل نوم، تخصص او د خپل مسلکي جواز شمېره ولیکه.'],
  pending:['pending','د تایید په تمه','غوښتنلیک ثبت سوی دی','مدیر لا ستا غوښتنلیک ارزوي. تر تایید وروسته به کتابتون پخپله خلاص سي.'],
  rejected:['error','غوښتنلیک رد سوی','مسلکي لاسرسی نه دی تایید سوی','د غوښتنلیک په اړه له مدیر سره اړیکه ونیسه.'],
  revoked:['error','لاسرسی بند دی','مسلکي لاسرسی لغوه سوی','د لاسرسي د بېرته کتنې لپاره له مدیر سره اړیکه ونیسه.'],
  unknown:['error','حالت ناڅرګند دی','مسلکي حالت روښانه نه دی','لږ وروسته یې بیا وګوره.'],
  offline:['error','اتصال نه سو','د حساب تایید ونه سو','انټرنېټ او خپل غزالي حساب وګوره، بیا هڅه وکړه.']
 };
 let scriptState='idle',allowed=false,running=null,sending=false,checkGeneration=0;
 const lock=()=>{library.hidden=true;library.inert=true;page.hidden=false;document.documentElement.setAttribute('data-gk-pro-gate','');};
 const reveal=()=>{if(!allowed||scriptState!=='ready')return;library.hidden=false;library.inert=false;page.hidden=true;document.documentElement.removeAttribute('data-gk-pro-gate');};
 const renderState=state=>{
  const [tone,badge,heading,msg]=states[state]??states.unknown;
  box.dataset.tone=tone;box.toggleAttribute('data-loading',tone==='loading');
  pill.textContent=badge;title.textContent=heading;text.textContent=msg;
  login.hidden=state!=='signed_out';form.hidden=state!=='not_requested';
  retry.hidden=!['pending','rejected','revoked','unknown','offline'].includes(state);
 };
 const paint=state=>{
  if(state==='approved'){
   allowed=true;
   if(scriptState==='ready'){reveal();return;}
   lock();renderState('opening');
   if(scriptState==='loading')return;
   scriptState='loading';
   const script=document.createElement('script');script.src='./app.js?v=29';
   script.onload=()=>{scriptState='ready';reveal();};
   script.onerror=()=>{script.remove();scriptState='idle';paint('offline');};
   document.body.append(script);
   return;
  }
  const had=allowed;allowed=false;lock();renderState(state);
  if(had&&scriptState!=='idle')location.reload();
 };
 const api=async(path,data)=>{
  const options={credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)};
  if(data!==undefined)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const res=await fetch('/v1/account/'+path,options);
  if(!res.ok)throw Error('account_request_failed');
  return res.json();
 };
 const check=()=>{
  if(running)return running;
  const currentGeneration=++checkGeneration;
  const currentPaint=state=>{if(currentGeneration===checkGeneration)paint(state);};
  running=(async()=>{
   try{
    const {user}=await api('me');
    if(!user){currentPaint('signed_out');return;}
    const result=await api('professional');currentPaint(result.status??'unknown');
   }catch{currentPaint('offline');}
  })().finally(()=>{running=null;});
  return running;
 };
 async function submit(e,node,path,data,errorText){
  e.preventDefault();if(sending)return;
  sending=true;notice.textContent='';checkGeneration++;
  const button=node.querySelector('button[type="submit"]');button.disabled=true;node.setAttribute('aria-busy','true');
  renderState(path==='login'?'signing_in':'sending');
  try{await api(path,data);if(path==='login')node.reset();if(running)await running;await check();}
  catch{paint(path==='login'?'signed_out':'not_requested');notice.textContent=errorText;node.querySelector('input')?.focus();}
  finally{sending=false;button.disabled=false;node.removeAttribute('aria-busy');}
 }
 login.addEventListener('submit',e=>submit(e,login,'login',{email:login.elements.email.value.trim(),password:login.elements.password.value},'ننوتل ونه سول. برېښنالیک او پټ نوم وګوره، بیا هڅه وکړه.'));
 form.addEventListener('submit',e=>submit(e,form,'professional',Object.fromEntries(['name','specialty','license','organization'].map(k=>[k,form.elements[k].value.trim()])),'غوښتنلیک ثبت نه سو. معلومات او انټرنېټ وګوره، بیا هڅه وکړه.'));
 retry.addEventListener('click',async()=>{retry.disabled=true;notice.textContent='';renderState('loading');try{await check();}finally{retry.disabled=false;}});
 const visibleCheck=()=>{if(!document.hidden&&!sending)check();};
 document.addEventListener('visibilitychange',visibleCheck);window.addEventListener('focus',visibleCheck);
 setInterval(visibleCheck,60000);check();
}

export function modernizeProfessionalAccess(source){
 if(source.includes('id="gk-pro-page"'))return source;
 const gateStart=source.indexOf('<section id="professional-gate"');
 const libraryStart=source.indexOf('<div class="shell" id="professional-library" hidden inert>');
 const codeStart=source.indexOf('<script type="module">\nconst gate=document.getElementById("professional-gate")',libraryStart);
 const codeEnd=source.indexOf('</script>',codeStart);
 if(gateStart<0||libraryStart<=gateStart||codeStart<=libraryStart||codeEnd<=codeStart||!source.includes('<head>')||!source.includes('<html lang="ps" dir="rtl">'))return source;
 const outer=source.slice(0,gateStart)+gate+source.slice(libraryStart,codeStart)+'<script type="module">('+client.toString()+')();</script>'+source.slice(codeEnd+'</script>'.length);
 return outer.replace('<html lang="ps" dir="rtl">','<html lang="ps" dir="rtl" data-gk-pro-gate>')
  .replace('<head>','<head><style id="gk-pro-modern">'+css+'</style>')
  .replace('<main>','<main><span class="gkp-approved" role="status">✓ مسلکي حساب تایید سوی</span>');
}

export async function serveProfessionalAccess(request,assets){
 if(request.method!=='GET')return assets.fetch(request);
 const requestHeaders=new Headers(request.headers);
 for(const k of ['if-none-match','if-modified-since','range','if-range'])requestHeaders.delete(k);
 const upstream=await assets.fetch(new Request(request,{headers:requestHeaders}));
 if(!upstream.ok||!upstream.headers.get('content-type')?.includes('text/html'))return upstream;
 const source=await upstream.text();
 const patched=modernizeProfessionalAccess(source);
 const headers=new Headers(upstream.headers);
 for(const k of ['etag','content-length','content-encoding','last-modified'])headers.delete(k);
 headers.set('Cache-Control','no-store');
 return new Response(patched,{status:upstream.status,headers});
}
