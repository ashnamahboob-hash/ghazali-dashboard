import {oauthAccess,oauthConfigured,oauthReady} from './gsc-oauth.mjs';
const HOST='https://ghazalikhazana.com';
const BASE='sc-domain:ghazalikhazana.com';
const CONSOLE='https://search.google.com/search-console?resource_id=sc-domain%3Aghazalikhazana.com';
const PUBLIC_HOSTS=new Set(['ghazalikhazana.com','www.ghazalikhazana.com']);
const opts={headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}};
const response=(x,status=200)=>Response.json(x,{...opts,status});
const LS=['ps','fa','ur','en'];
const DAY=86400;
const id='website-google-search-v1';
const AGE=DAY;
const hostRe='^https://(www\\.)?ghazalikhazana\\.com/';
let auth=null;
const limit=(n,max=1e9)=>typeof n==='number'&&Number.isFinite(n)&&n>=0?Math.min(max,n):null;
export function perfRow(row){return row?{clicks:limit(row.clicks),impressions:limit(row.impressions),ctr:limit(row.ctr,1),position:limit(row.position)}:{clicks:0,impressions:0,ctr:null,position:null};}
export function safePublic(raw){try{const u=new URL(raw);return u.protocol==='https:'&&PUBLIC_HOSTS.has(u.hostname)&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash?u.href:null}catch{return null}}
function dayFrom(n){return new Date(n).toISOString().slice(0,10);}
export function windowFor(days,now=new Date()){
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const o=Object.fromEntries(today.map(x=>[x.type,x.value]));
 const d=Date.UTC(+o.year,+o.month-1,+o.day);
 return {startDate:dayFrom(d-(days+2)*86400000),endDate:dayFrom(d-3*86400000)};
}
function b64url(bytes){return btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');}
async function googleToken(env,doFetch){
 const email=String(env.GSC_SERVICE_ACCOUNT_EMAIL||'').trim(), secret=String(env.GSC_SERVICE_ACCOUNT_KEY||'').replace(/\\n/g,'\n').trim();
 if(!email||!secret)throw Error('not_configured');
 const now=Math.floor(Date.now()/1000);
 if(auth?.email===email&&auth.exp>now+60)return auth.token;
 if(!/^[A-Za-z0-9_.-]+@[A-Za-z0-9.-]+\.iam\.gserviceaccount\.com$/.test(email)||!/^-----BEGIN PRIVATE KEY-----[\s\S]+-----END PRIVATE KEY-----$/.test(secret))throw Error('google_auth');
 const raw=Uint8Array.from(atob(secret.replace(/-----[A-Z ]+-----|\s/g,'')),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey('pkcs8',raw,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const enc=new TextEncoder();
 const tok='https://oauth2.googleapis.com/token';
 const unsigned=[{alg:'RS256',typ:'JWT'},{iss:email,scope:'https://www.googleapis.com/auth/webmasters.readonly',aud:tok,iat:now,exp:now+300}].map(x=>b64url(enc.encode(JSON.stringify(x)))).join('.');
 const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(unsigned));
 const r=await doFetch(tok,{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:unsigned+'.'+b64url(new Uint8Array(sig))}),redirect:'manual',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('google_auth');
 const data=await r.json();if(!data.access_token||!Number.isFinite(+data.expires_in))throw Error('google_auth');
 auth={email,token:data.access_token,exp:now+Math.min(3600,+data.expires_in)};return auth.token;
}
const pathFor=l=>hostRe+l+'(/|$)';
const entriesSource=async(db)=>{
 const q=await db.prepare("SELECT code FROM public_entries WHERE publication_kind='full' AND (code LIKE 'TM-%' OR code LIKE 'IB-%' OR code LIKE 'IB%' OR code LIKE 'MD%') ORDER BY published_at DESC, code LIMIT 8").all();
 return q.results.map(r=>r.code).filter(c=>/^(?:TM-[A-Z]{2}-[0-9]{4,}|IB(?:-[A-Z]+)?[0-9]{4,}|MD[0-9]{4,})$/.test(c));
};
async function sitemapSnapshot(env,doFetch){
 const r=await doFetch(HOST+'/sitemap.xml',{redirect:'manual',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('site_map');
 const reader=r.body?.getReader();if(!reader)throw Error('site_map');
 let len=0,xml='';const d=new TextDecoder();while(true){const {value,done}=await reader.read();if(done)break;len+=value.length;if(len>3500000){await reader.cancel();throw Error('site_map');}xml+=d.decode(value,{stream:true});}xml+=d.decode();
 if(!/<urlset(?:\s|>)/i.test(xml)||!/<\/urlset>\s*$/i.test(xml))throw Error('site_map');
 const addresses=new Set(Array.from(xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi),m=>safePublic(m[1].replace(/&amp;/g,'&'))).filter(Boolean));
 if(!addresses.size)throw Error('site_map');
 const byLanguage={ps:0,fa:0,ur:0,en:0};
 for(const url of addresses){const part=new URL(url).pathname.split('/')[1];byLanguage[LS.includes(part)?part:'en']++;}
 let codes=[];try{codes=await entriesSource(env.DB)}catch{}
 const preferred=[];
 for(const code of codes){
  const suffix='/library/'+code+'/';for(const l of LS){const x=HOST+(l==='en'?'':'/'+l)+suffix;if(addresses.has(x))preferred.push({code,l,url:x});}
 }
 return {count:addresses.size,byLanguage,sitemap:HOST+'/sitemap.xml',preferred:preferred.slice(0,24)};
}
export function indexRow(inspected,result){
 const d=result?.indexStatusResult;
 if(!d)return {...inspected,status:'unknown',lastCrawl:null,reason:'',canonical:null};
 return {...inspected,status:d.verdict==='PASS'?'indexed':d.verdict==='FAIL'||(d.verdict==='NEUTRAL'&&typeof d.coverageState==='string'&&/not indexed|excluded|alternate|redirect|duplicate|discovered|blocked|noindex/i.test(d.coverageState))?'not_indexed':'unknown',
  lastCrawl:typeof d.lastCrawlTime==='string'&&Number.isFinite(Date.parse(d.lastCrawlTime))?d.lastCrawlTime:null,reason:typeof d.coverageState==='string'?d.coverageState.slice(0,180):'',canonical:safePublic(d.googleCanonical)};
}
async function withGoogle(env,doFetch,preferred){
 const token=await oauthAccess(env,doFetch)||await googleToken(env,doFetch);
 const post=async(url,body)=>{const r=await doFetch(url,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},redirect:'manual',signal:AbortSignal.timeout(9500)});if(!r.ok)throw Error(r.status===401||r.status===403?'google_permission':r.status===429?'google_quota':'google_unavailable');return r.json();};
 const search='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(BASE)+'/searchAnalytics/query';
 const range={7:windowFor(7),28:windowFor(28)};
 const find=async (days,expression=hostRe,top=false)=>{const data=await post(search,{...range[days],type:'web',dataState:'final',...top?{dimensions:['page'],rowLimit:8}:{rowLimit:1},dimensionFilterGroups:[{filters:[{dimension:'page',operator:'includingRegex',expression}]}]});return data.rows||[];};
 const settled=await Promise.allSettled([find(7),find(28),find(28,hostRe,true),...LS.slice(0,3).map(l=>find(28,pathFor(l)))]);
 const result=i=>settled[i].status==='fulfilled'?settled[i].value:null;
 if(!result(0)&&!result(1)&&!result(2))throw settled[0].reason||Error('google_unavailable');
 const total=(i,days)=>result(i)?{...perfRow(result(i)[0]),...range[days]}:null;
 // RE2 disallows lookahead. English is measured by its own exclusion filter, never subtraction.
 const en=await post(search,{...range[28],type:'web',dataState:'final',rowLimit:1,dimensionFilterGroups:[{filters:[
  {dimension:'page',operator:'includingRegex',expression:hostRe},
  {dimension:'page',operator:'excludingRegex',expression:hostRe+'(ps|fa|ur)(/|$)'}
 ]}]}).then(x=>perfRow(x.rows?.[0])).catch(()=>null);
 const rows=[];const chosen=[{code:'home',l:'en',url:HOST+'/'},...preferred.slice(0,12)];
 for(let i=0;i<chosen.length;i+=4){
  const batch=chosen.slice(i,i+4);
  rows.push(...await Promise.all(batch.map(async c=>{try{const r=await post('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{inspectionUrl:c.url,siteUrl:BASE,languageCode:'en-US'});return indexRow(c,r.inspectionResult);}catch{return indexRow(c,null)}})));
 }
 return {state:'ready',periods:{7:total(0,7),28:total(1,28)},top:(result(2)||[]).map(r=>({url:safePublic(r.keys?.[0]),...perfRow(r)})).filter(x=>x.url),byLanguage:Object.fromEntries(LS.map((l,i)=>[l,l==='en'?en:result(i+3)?perfRow(result(i+3)[0]):null])),inspections:rows};
}
export async function siteSearchStats(request,env,doFetch=fetch,now=Math.floor(Date.now()/1000)){
 let stored,cache='database';
 try{stored=await env.DB.prepare('SELECT payload, fetched_at FROM admin_site_search_stats WHERE key=?').bind(id).first();}
 catch{cache='unavailable';}
 const configured=!!(env.GSC_SERVICE_ACCOUNT_EMAIL&&env.GSC_SERVICE_ACCOUNT_KEY)||(oauthConfigured(env)&&await oauthReady(env));
 if(stored&&now-stored.fetched_at<AGE){try{const cached=JSON.parse(stored.payload);if(configured===(cached.google.state!=='not_configured'))return response({...cached,fromCache:true});}catch{}}
 if(cache!=='database')return response({error:'stats_storage_unavailable'},503);
 // Atomic short lease prevents multiple admins (or refreshes) from requesting the same Google data.
 const claim=await env.DB.prepare("INSERT INTO admin_site_search_stats(key,payload,fetched_at,lease_until) VALUES(?,'{}',0,?) ON CONFLICT(key) DO UPDATE SET lease_until=excluded.lease_until WHERE lease_until<=?").bind(id,now+120,now).run();
 if(!claim.meta?.changes){if(stored?.fetched_at)try{return response({...JSON.parse(stored.payload),fromCache:true});}catch{}return response({error:'stats_updating'},503);}
 let sitemap=null,google={state:configured?'google_unavailable':'not_configured'};
 try{
  try{sitemap=await sitemapSnapshot(env,doFetch);}catch{}
  if(configured){
   try{google=await withGoogle(env,doFetch,sitemap?.preferred||[]);}
   catch(e){google={state:['google_auth','google_permission','google_quota','google_reconnect'].includes(e.message)?e.message:'google_unavailable'};}
  }
  if(sitemap)delete sitemap.preferred;
  if(!sitemap&&stored?.fetched_at&&google.state!=='ready'){try{return response({...JSON.parse(stored.payload),fromCache:true,stale:true});}catch{}}
  const payload={updatedAt:new Date(now*1000).toISOString(),sitemap,google,links:{console:CONSOLE}};
  await env.DB.prepare('UPDATE admin_site_search_stats SET payload=?, fetched_at=?, lease_until=0 WHERE key=? AND lease_until=?').bind(JSON.stringify(payload),now,id,now+120).run();
  return response(payload);
 }finally{await env.DB.prepare('UPDATE admin_site_search_stats SET lease_until=0 WHERE key=? AND lease_until=?').bind(id,now+120).run().catch(()=>{});}
}

export const searchStatsCSS=`<style id="gk-search-stats-style">
#gk-search-stats{margin:12px 0;min-width:0;padding:clamp(12px,2vw,20px);--gks-accent:var(--pro-accent,#087b61);--gks-edge:var(--pro-edge,#dbe8e4);--gks-soft:var(--pro-bg,#f4f8f6)}
#gk-search-stats .gks-head,#gk-search-stats .gks-links{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap}
#gk-search-stats .gks-head{justify-content:space-between}#gk-search-stats .gks-links{font-size:.82rem}#gk-search-stats .gks-head a{color:inherit;text-underline-offset:3px}#gk-search-stats h2{margin:0;font-size:1.12rem}
#gk-search-stats .gks-overview{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);gap:12px;margin:10px 0}
#gk-search-stats .gks-pane{border:1px solid var(--gks-edge);border-radius:12px;padding:10px 12px;min-width:0}
#gk-search-stats .gks-caption{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:.85rem;font-weight:700}
#gk-search-stats select{background:var(--gks-soft);color:inherit;border:1px solid var(--gks-edge);border-radius:8px;padding:4px 7px;font:inherit}
#gk-search-stats .gks-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:7px 0}
#gk-search-stats .gks-metric{padding:5px 7px;min-width:0;border-radius:8px;background:var(--gks-soft);overflow-wrap:anywhere}
#gk-search-stats .gks-metric b{display:block;font-size:1.12rem}#gk-search-stats small,#gk-search-stats .gks-note{color:var(--pro-muted,#596f68);line-height:1.55;font-size:.79rem}#gk-search-stats .gks-note{margin:5px 0}
#gk-search-stats .gks-barline{display:grid;grid-template-columns:4.4em minmax(0,1fr) 3.3em;align-items:center;gap:6px;font-size:.83rem;margin-top:3px}#gk-search-stats .gks-barline b{text-align:end}
#gk-search-stats meter{display:block;width:100%;height:.76rem;min-width:0;accent-color:var(--gks-accent)}#gk-search-stats meter::-webkit-meter-bar{background:var(--gks-soft);border:0;border-radius:20px}#gk-search-stats meter::-webkit-meter-optimum-value{background:var(--gks-accent);border-radius:20px}#gk-search-stats meter::-moz-meter-bar{background:var(--gks-accent);border-radius:20px}
#gk-search-stats .gks-folds{display:grid;gap:4px;margin:6px 0}#gk-search-stats .gks-folds details{background:var(--gks-soft);border-radius:8px;min-width:0}
#gk-search-stats summary{cursor:pointer;padding:6px 9px;font-size:.84rem;font-weight:650}#gk-search-stats .gks-detail{padding:0 9px 8px}#gk-search-stats .gks-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 0;border-bottom:1px solid var(--gks-edge);overflow-wrap:anywhere}#gk-search-stats .gks-row a{color:inherit}#gk-search-stats .gks-row b{font-size:.82rem}
#gk-search-stats .gks-state{margin:5px 0 0;color:var(--pro-muted,#596f68);font-size:.76rem}#gk-search-stats .gks-state:empty{display:none}
@media(max-width:720px){#gk-search-stats .gks-overview{grid-template-columns:1fr;gap:7px}}
@media(max-width:450px){#gk-search-stats .gks-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`;
export function gkSearchMarkup(){
 return '<section class="pa-card" id="gk-search-stats" aria-labelledby="gk-search-title"><div class="gks-head"><div class="gk-report-title"><span class="gk-report-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/></svg></span><div><span class="gk-report-kicker">په لټون کي شتون</span><h2 id="gk-search-title">د ګوګل لټون او د پاڼو ثبت</h2></div></div><nav class="gks-links" aria-label="د ګوګل د راپور پتي"><a href="https://search.google.com/search-console?resource_id=sc-domain%3Aghazalikhazana.com" target="_blank" rel="noopener noreferrer">د ګوګل کنسول ↗</a><a href="/v1/admin/google-search/connect">د اړیکې تنظیم</a></nav></div><p class="gks-note">یوازې د ګوګل لټون، نه د وېبپاڼې ټولې لیدنې.</p><div data-gks="body"></div><p class="gks-state" data-gks="state" role="status"></p></section>';
}
export async function gkSearchBind(){
 const root=document.getElementById('gk-search-stats');
 if(!root||root.dataset.bound)return;
 root.dataset.bound='1';
 const main=root.querySelector('[data-gks="body"]'),status=root.querySelector('[data-gks="state"]');
 const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
 const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—';
 const langs={ps:'پښتو',fa:'دري',ur:'اردو',en:'انګلیسي'};
 const counter=(group,label,v)=>{let t=el('div',undefined,'gks-metric');t.append(el('small',label),el('b',v));group.append(t);};
 const grid=()=>el('div',undefined,'gks-grid');
 const line=(to,label,value,link)=>{const l=el('div',undefined,'gks-row'),a=el(link?'a':'span',label);if(link){try{let u=new URL(link);if(u.protocol==='https:'&&['ghazalikhazana.com','www.ghazalikhazana.com'].includes(u.hostname)){a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';}}catch{}}l.append(a,el('b',value));to.append(l);};
 const note=t=>main.append(el('p',t,'gks-note'));
 const date=s=>{try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kabul',dateStyle:'medium',timeStyle:'short'}).format(new Date(s));}catch{return '—';}};
 status.textContent='شمېرې لوستل کېږي…';
 try{
  const r=await fetch('/v1/admin/site-search-stats',{credentials:'same-origin',redirect:'error',cache:'no-store'});const d=await r.json();
  if(!root.isConnected)return;
  if(!r.ok){status.textContent=d.error==='stats_updating'?'شمېرې تازه کېږي؛ لږ وروسته بیا راګرځه.':'احصایه اوس نه لوستل کېږي.';return;}
  const m=d.sitemap,g=d.google;
  const folds=el('div',undefined,'gks-folds');
  const fold=label=>{const section=el('details'),contents=el('div',undefined,'gks-detail');section.append(el('summary',label),contents);folds.append(section);return contents;};
  if(g?.state==='ready'){
   const overview=el('div',undefined,'gks-overview'), metrics=el('div',undefined,'gks-pane'), chart=el('div',undefined,'gks-pane');
   const head=el('div',undefined,'gks-caption'), label=el('label','د لټون شمېرې'), range=el('select');
   range.id='gks-period';label.htmlFor=range.id;
   for(const n of [28,7]){const op=el('option',n+' ورځي');op.value=String(n);range.append(op);}
   if(!g.periods?.[28]&&g.periods?.[7])range.value='7';
   const a=grid();a.setAttribute('aria-live','polite');const dates=el('small');dates.dir='ltr';
   head.append(label,range);metrics.append(head,a,dates);
   const render=()=>{const p=g.periods?.[range.value];a.replaceChildren();
    counter(a,'ښکاره کېدنې',fmt(p?.impressions));counter(a,'کلیکونه',fmt(p?.clicks));
    counter(a,'د کلیک کچه',Number.isFinite(p?.ctr)?(100*p.ctr).toFixed(1)+'٪':'—');
    counter(a,'اوسط ځای',Number.isFinite(p?.position)?p.position.toFixed(1):'—');
    dates.textContent=p?p.startDate+' – '+p.endDate:'';};
   range.addEventListener('change',render);render();
   const chartTitle=el('div','د ژبو ښکاره کېدنې · ۲۸ ورځي','gks-caption');
   chartTitle.id='gks-language-title';chart.setAttribute('role','group');chart.setAttribute('aria-labelledby',chartTitle.id);chart.append(chartTitle);
   const names=Object.keys(langs), cap=Math.max(1,...names.map(k=>g.byLanguage?.[k]?.impressions??0)), langGrid=el('div',undefined,'gks-language-grid');
   for(const k of names){
    const x=g.byLanguage?.[k], total=x?.impressions, tile=el('div',undefined,'gks-language-tile'), bar=el('meter');
    tile.dataset.lang=k;
    const name=el('span',langs[k],'gks-tile-label'), number=el('b',fmt(total),'gks-tile-number'), clicks=el('small',fmt(x?.clicks)+' کلیکونه','gks-tile-clicks');
    tile.append(name,number,clicks);
    if(Number.isFinite(total)){bar.max=cap;bar.value=total;bar.setAttribute('aria-label',langs[k]+' ښکاره کېدنې');tile.append(bar);}else tile.append(el('span',undefined,'gks-tile-empty'));
    langGrid.append(tile);
   }
   chart.append(langGrid);
   overview.append(metrics,chart);main.append(overview);
   const rows=Array.isArray(g.inspections)?g.inspections:[], checked=rows.filter(x=>x.status!=='unknown'), missing=checked.filter(x=>x.status==='not_indexed');
   const indexed=checked.length-missing.length, home=rows.find(x=>x.code==='home');
   const index=fold('د پاڼو ثبت: '+fmt(indexed)+' له '+fmt(rows.length)+' کتنو'+(home?.status==='indexed'?' · کورپاڼه ثبت ده':''));
   const counts=grid();counter(counts,'څرګند حالت',fmt(checked.length));counter(counts,'ثبت سوي',fmt(indexed));counter(counts,'نه دي ثبت',fmt(missing.length));counter(counts,'نامعلوم',fmt(rows.length-checked.length));index.append(counts);
   index.append(el('p','دا یوازې د کتل سوو پتو شمېر دی. نامعلوم حالت د نه ثبتېدو مانا نه لري.','gks-note'));
   for(const x of [...missing,...rows.filter(x=>x.status!=='not_indexed')]){
    const group=el('div');line(group,(x.code==='home'?'کورپاڼه':x.code)+' · '+(langs[x.l]||''),{indexed:'ثبت سوې',not_indexed:'نه ده ثبت',unknown:'نامعلوم'}[x.status]||'نامعلوم',x.url);
    if(x.reason||x.lastCrawl)group.append(el('small',(x.reason||'')+(x.lastCrawl?' · وروستۍ کتنه: '+date(x.lastCrawl):'')));
    index.append(group);
   }
   const details=fold('فعالې پاڼې او د ژبو د کلیکونو تفصیل');
   for(const k of names){const x=g.byLanguage?.[k];line(details,langs[k],fmt(x?.clicks)+' کلیکونه · '+fmt(x?.impressions)+' ښکاره کېدنې');}
   for(const x of g.top||[])line(details,x.url.replace(/^https:\/\/[^/]+/,''),fmt(x.clicks)+' کلیکونه',x.url);
  }
  if(m){
   const map=fold('د وېبپاڼې نقشه: '+fmt(m.count)+' پتي'), a=grid();
   for(const k of Object.keys(langs))counter(a,langs[k],fmt(m.byLanguage?.[k]));map.append(a);
   map.append(el('p','دا د وېبپاڼې د نقشې شمېر دی، نه په ګوګل کي د ثبت سوو پاڼو شمېر.','gks-note'));
  }else note('د وېبپاڼې نقشه دا ځل ونه لوستل سوه.');
  if(folds.childElementCount)main.append(folds);
  if(typeof gkReportDialogs==='function')gkReportDialogs(root);
  const warnings={not_configured:'د ګوګل شمېرې لا نه دي نښلول سوي. د وېبپاڼې د نقشې شمېر جلا ښکاري.',google_permission:'د ګوګل د لوستلو اجازه یا د اړوندې وېبپاڼې لاسرسی نسته.',google_auth:'د ګوګل ننوتلو تنظیمات ونه منل سول.',google_reconnect:'د ګوګل اجازه پای ته رسېدلې؛ حساب بیا ونښلوه.',google_quota:'د ګوګل د غوښتنو حد پوره سوی دی.',google_unavailable:'له ګوګل څخه شمېرې دا ځل ونه لوستل سوې.'};
  status.textContent=(warnings[g?.state]||'')+(d.updatedAt?' وروستی تازه‌والی: '+date(d.updatedAt)+' (کابل).':'')+(d.stale?' پخوانۍ شمېرې ښودل کېږي.':'');
 }catch{if(root.isConnected)status.textContent='شمېرې اوس نه لوستل کېږي.';}
}
