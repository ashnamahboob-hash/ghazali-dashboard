const ROOT='https://admin.ghazalikhazana.com';
const CALLBACK=ROOT+'/v1/admin/google-search/callback';
const TOKEN='https://oauth2.googleapis.com/token';
const SCOPE='https://www.googleapis.com/auth/webmasters.readonly';
const enc=new TextEncoder(), dec=new TextDecoder();
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; form-action 'self' https://accounts.google.com; base-uri 'none'; frame-ancestors 'none'; style-src 'unsafe-inline'"};
const no=(code=403)=>new Response(null,{status:code,headers});
const b64=v=>btoa(String.fromCharCode(...v)).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0));
const digest=async s=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))));
const nonce=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const client=env=>String(env.GSC_OAUTH_CLIENT_ID||'').trim();
export const oauthConfigured=env=>/^[a-zA-Z0-9_-]{12,180}\.apps\.googleusercontent\.com$/.test(client(env))&&!!env.GSC_OAUTH_CLIENT_SECRET&&!!env.ADMIN_LOCAL_PEPPER;
const prefix='ghazali:gsc:v1:sc-domain:ghazalikhazana.com:';
const aad=env=>enc.encode(prefix+client(env));
async function cipherKey(env){
 const k=await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_LOCAL_PEPPER),'HKDF',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc.encode(prefix),info:enc.encode('search-console-refresh-token')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function seal(env,token){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(env)},await cipherKey(env),enc.encode(token));
 return b64(iv)+'.'+b64(new Uint8Array(data));
}
export async function unseal(env,data){
 const [iv,cipher]=String(data).split('.');
 return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv),additionalData:aad(env)},await cipherKey(env),from64(cipher)));
}
function sess(req){
 const vals=(req.headers.get('cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith('__Host-gk-admin-secure='));
 const value=vals.length===1?vals[0].split('=')[1]:'';
 return /^[0-9a-f]{64}$/.test(value)?digest(prefix+value):null;
}
function redirect(url){return new Response(null,{status:303,headers:{...headers,Location:url.toString()}});}
function page(msg,button=''){
 return new Response('<!doctype html><html lang="ps" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>د ګوګل کنسول اړیکه</title><style>body{font-family:system-ui,sans-serif;max-width:38rem;margin:12vh auto;padding:1.4rem;background:#eff7f1;color:#163b30;line-height:1.75}main{padding:1.5rem;background:white;border:1px solid #bad2c7;border-radius:18px}button,a{color:#13503c;font:inherit}button{padding:.55rem .9rem}</style><main><h1>د ګوګل کنسول اړیکه</h1><p>'+msg+'</p>'+button+'<p><a href="/dashboard">ډشبورډ ته ستنېدل</a></p></main></html>',{headers:{...headers,'Referrer-Policy':'strict-origin','Content-Type':'text/html; charset=utf-8'}});
}
const connectForm='<form method="post" action="/v1/admin/google-search/connect"><button type="submit">د ګوګل له حساب سره ونښلوه</button></form>';
const disconnectForm='<form method="post" action="/v1/admin/google-search/disconnect"><button type="submit">اړیکه پرې کړه</button></form>';
async function oauthRequest(params,doFetch){
 // Keep secrets on the fixed Google origin, even on older Workers runtimes.
 const r=await doFetch(TOKEN,{method:'POST',body:new URLSearchParams(params),redirect:'manual',signal:AbortSignal.timeout(11000)});
 if(!r.ok){
  const reason=(r.status===400||r.status===401)?(await r.json().catch(()=>null))?.error:null;
  throw Error(reason==='invalid_client'||reason==='unauthorized_client'?'oauth_client':reason==='invalid_grant'?'oauth_grant':r.status===400||r.status===401?'google_reconnect':'google_unavailable');
 }
 const x=await r.json();
 if(typeof x?.access_token!=='string'||!x.access_token||x.access_token.length>8192)throw Error('google_auth');
 // A provider response returning an explicit scope list may not expand the grant.
 if(x.scope&&String(x.scope).split(/\s+/).filter(Boolean).some(s=>s!==SCOPE))throw Error('google_scope');
 return x;
}
export async function oauthReady(env){
 if(!oauthConfigured(env))return false;
 const r=await env.DB.prepare('SELECT 1 AS ok FROM admin_gsc_oauth_token WHERE id=1 AND client=?').bind(client(env)).first();return !!r?.ok;
}
let tokenCache;
export async function oauthAccess(env,doFetch=fetch){
 if(!oauthConfigured(env))return null;
 const row=await env.DB.prepare('SELECT token FROM admin_gsc_oauth_token WHERE id=1 AND client=?').bind(client(env)).first();if(!row)return null;
 const n=Math.floor(Date.now()/1000);
 if(tokenCache?.key===row.token&&tokenCache.exp>n+60)return tokenCache.access;
 const refresh=await unseal(env,row.token);
 const x=await oauthRequest({client_id:client(env),client_secret:env.GSC_OAUTH_CLIENT_SECRET,grant_type:'refresh_token',refresh_token:refresh},doFetch);
 tokenCache={key:row.token,access:x.access_token,exp:n+Math.min(3600,Number(x.expires_in)||300)};
 return tokenCache.access;
}
export async function googleOAuthHandle(req,env,identity,doFetch=fetch){
 const u=new URL(req.url),path=u.pathname;
 if(u.origin!==ROOT||identity?.role!=='owner')return no(401);
 const ok=oauthConfigured(env);
 if(path==='/v1/admin/google-search/connect'&&req.method==='GET'){
  return ok&&await oauthReady(env)?page('د لوستلو اړیکه خوندي ده. که وغواړې، دلته یې پرې کولای سې.',disconnectForm):ok?
   page('دا اړیکه یوازې د ګوګل کنسول د شمېرو لوستلو لپاره ده. ګوګل به د اجازې پاڼه درښکاره کړي.',connectForm):
   page('د ګوګل د اړیکې تنظیمات لا نه دي بشپړ سوي.');
 }
 const browserKey=await sess(req);
 if(!ok||!browserKey)return no();
 if(path==='/v1/admin/google-search/connect'&&req.method==='POST'){
  if(req.headers.get('Origin')!==ROOT)return no();
  const state=nonce(),verifier=nonce(),now=Math.floor(Date.now()/1000);
  await env.DB.prepare('DELETE FROM admin_gsc_oauth_states WHERE expires<? OR browser=?').bind(now,browserKey).run();
  await env.DB.prepare('INSERT INTO admin_gsc_oauth_states(state,browser,verifier,expires) VALUES(?,?,?,?)').bind(await digest(state),browserKey,verifier,now+600).run();
  const to=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  to.search=new URLSearchParams({client_id:client(env),redirect_uri:CALLBACK,response_type:'code',scope:SCOPE,access_type:'offline',prompt:'consent',state,code_challenge:await digest(verifier),code_challenge_method:'S256'}).toString();
  return redirect(to);
 }
 if(path==='/v1/admin/google-search/callback'&&req.method==='GET'){
  const state=u.searchParams.get('state')||'';
  if(!/^[a-zA-Z0-9_-]{43}$/.test(state))return no();
  const now=Math.floor(Date.now()/1000);
  const row=await env.DB.prepare('DELETE FROM admin_gsc_oauth_states WHERE state=? AND browser=? AND expires>=? RETURNING verifier').bind(await digest(state),browserKey,now).first();
  if(!row)return page('د اجازې وخت تېر سوی یا دا هماغه براوزر نه دی. له ډشبورډ څخه بیا پیل کړه.');
  const code=u.searchParams.get('code')||'';
  if(u.searchParams.has('error')||!/^[\x21-\x7e]{1,4096}$/.test(code))return page('د ګوګل اجازه بشپړه نه سوه. بېرته یې پیلولای سې.',connectForm);
  try{
   const x=await oauthRequest({client_id:client(env),client_secret:env.GSC_OAUTH_CLIENT_SECRET,redirect_uri:CALLBACK,grant_type:'authorization_code',code,code_verifier:row.verifier},doFetch);
   if(typeof x.refresh_token!=='string'||!x.refresh_token||x.refresh_token.length>8192)throw Error('google_reconnect');
   const list=await doFetch('https://www.googleapis.com/webmasters/v3/sites',{headers:{Authorization:'Bearer '+x.access_token},redirect:'manual',signal:AbortSignal.timeout(10000)});
   if(!list.ok){
    const err=list.status===403?await list.json().catch(()=>null):null;
    const disabled=err?.error?.details?.some(x=>x?.reason==='SERVICE_DISABLED')||err?.error?.errors?.some(x=>x?.reason==='accessNotConfigured');
    throw Error(disabled?'api_disabled':list.status===403?'api_forbidden':'api_unavailable');
   }
   if(!(await list.json()).siteEntry?.some(x=>x.siteUrl==='sc-domain:ghazalikhazana.com'&&['siteOwner','siteFullUser','siteRestrictedUser'].includes(x.permissionLevel)))throw Error('property_access');
   await env.DB.batch([
    env.DB.prepare('INSERT INTO admin_gsc_oauth_token(id,client,token,created) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET client=excluded.client,token=excluded.token,created=excluded.created').bind(client(env),await seal(env,x.refresh_token),now),
    env.DB.prepare("DELETE FROM admin_site_search_stats WHERE key='website-google-search-v1'")
   ]);
   tokenCache=null;
   return page('د ګوګل کنسول د لوستلو اجازه ثبت سوه. د شمېرو لپاره بېرته ډشبورډ ته ولاړ سه.');
  }catch(e){
   const messages={
    oauth_client:'ګوګل د نښلولو پېژند یا پټ ارزښت ونه مانه. دواړه باید د هماغه یوه ګوګل جوړښت وي. (GSC-CLIENT)',
    oauth_grant:'ګوګل لنډمهالې اجازه ونه منله. له همدې پاڼې بیا پیل کړه. (GSC-GRANT)',
    google_reconnect:'ګوګل د نښلولو غوښتنه ونه منله. (GSC-TOKEN)',
    google_scope:'د ګوګل د لوستلو اجازه له تمې سره برابره نه وه. (GSC-SCOPE)',
    api_disabled:'په همدې ګوګل پروژه کي د سرچ کنسول خدمت فعال نه دی. (GSC-API-OFF)',
    api_forbidden:'ګوګل د سرچ کنسول د وېبپاڼو لست ته اجازه ورنه کړه. (GSC-API-403)',
    api_unavailable:'د ګوګل د سرچ کنسول د وېبپاڼو لست ترلاسه نه سو. (GSC-API)',
    property_access:'د غزالي ډومین د دې ګوګل حساب د سرچ کنسول په لست کي ونه موندل سو. (GSC-DOMAIN)'
   };
   return page(Object.hasOwn(messages,e?.message)?messages[e.message]:'د لوستلو اجازه ثبت نه سوه. (GSC-CONNECT)',connectForm);
  }
 }
 if(path==='/v1/admin/google-search/disconnect'&&req.method==='POST'){
  if(req.headers.get('Origin')!==ROOT)return no();
  const row=await env.DB.prepare('DELETE FROM admin_gsc_oauth_token WHERE id=1 AND client=? RETURNING token').bind(client(env)).first();
  await env.DB.prepare("DELETE FROM admin_site_search_stats WHERE key='website-google-search-v1'").run();tokenCache=null;
  if(row){try{const token=await unseal(env,row.token);const r=await doFetch('https://oauth2.googleapis.com/revoke',{method:'POST',body:new URLSearchParams({token}),redirect:'manual',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();}catch{return page('اړیکه له ډشبورډ څخه لیرې سوه. د ګوګل له حساب څخه پاته اجازه هم کتلای سې.');}}
  return page('د ډشبورډ او ستا د ګوګل حساب اړیکه پرې سوه.');
 }
 return no(405);
}
