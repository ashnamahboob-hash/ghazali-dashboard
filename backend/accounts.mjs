const enc = new TextEncoder();
const decoder = new TextDecoder();
const TTL = 60*60*24*14;
const COOKIE = '__Host-gk_session';
const PROJECT = 'ghazali-herbs';
const ITERATIONS = 100000;
const reply = (body,status=200,extra={}) => Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff',...extra}});
const hex = b => Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const unhex = s => Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const hash = async s => hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const now = () => Math.floor(Date.now()/1000);
const validEmail = e => typeof e==='string'&&e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const validPassword = p => typeof p==='string'&&p.length>=8&&p.length<=128;
const clean = (s,n) => typeof s==='string'?s.trim().slice(0,n):'';
const decode64 = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const parse64 = s => JSON.parse(decoder.decode(decode64(s)));
const cookie = (token,age) => COOKIE+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
function readCookie(req){const v=req.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return /^[a-f0-9]{64}$/.test(v||'')?v:null}
async function derive(p,s,iterations=ITERATIONS){
 const key=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(s),iterations},key,256));
}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function readBody(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))throw Error('invalid_json');
 const reader=req.body?.getReader();if(!reader)throw Error('invalid_json');
 let length=0,chunks=[];for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>16384){await reader.cancel();throw Error('body_too_large')}chunks.push(value)}
 const bytes=new Uint8Array(length);let pos=0;for(const x of chunks){bytes.set(x,pos);pos+=x.length}
 const data=JSON.parse(decoder.decode(bytes));if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid_json');return data;
}
async function throttle(env,req,kind,subject='',max=8,seconds=900){
 const ip=req.headers.get('CF-Connecting-IP')||'unknown';
 const bucket=await hash(kind+'|'+ip+'|'+subject);
 const t=now();
 const row=await env.DB.prepare('INSERT INTO app_auth_throttle(bucket,attempts,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts').bind(bucket,t+seconds,t,t).first();
 return row.attempts<=max;
}
let keyCache=null,keyExpiry=0;
async function legacyIdentity(token,fetcher=fetch,report=()=>{}){
 const fail=reason=>{report(reason);return null};
 if(typeof token!=='string'||token.length>8192)return fail('invalid_legacy_token');
 let h,p,s,head,c,t=now();
 try{
  const parts=token.split('.');if(parts.length!==3)return fail('invalid_legacy_token');
  [h,p,s]=parts;head=parse64(h);c=parse64(p);
 }catch{return fail('invalid_legacy_token')}
 if(head.alg!=='RS256'||typeof head.kid!=='string'||c.aud!==PROJECT||c.iss!=='https://securetoken.google.com/'+PROJECT||typeof c.sub!=='string'||!c.sub||c.sub.length>128||!validEmail(c.email))return fail('invalid_legacy_token');
 if(!Number.isFinite(c.exp)||c.exp<=t||!Number.isFinite(c.iat)||c.iat>t+60||!Number.isFinite(c.auth_time)||c.auth_time>t+60||t-c.auth_time>600)return fail('legacy_recent_login_required');
 if(c.email_verified!==true)return fail('email_verification_required');
 // Verify the very same token against the project's official account lookup
 // when the public signing key endpoint is temporarily unavailable.
 let jwk;
 try{
  if(!keyCache||keyExpiry<=t||!keyCache.some(k=>k.kid===head.kid)){
   const res=await fetcher('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',{redirect:'error',signal:AbortSignal.timeout(4000)});
   if(!res.ok)throw Error('key service unavailable');
   const data=await res.json();if(!Array.isArray(data.keys))throw Error('invalid key set');
   keyCache=data.keys;keyExpiry=t+600;
  }
  jwk=keyCache.find(k=>k.kid===head.kid&&k.kty==='RSA');
 }catch{}
 if(jwk){
  try{
   const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
   if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode64(s),enc.encode(h+'.'+p)))return fail('invalid_legacy_token');
   return {uid:c.sub,email:c.email.toLowerCase(),name:clean(c.name,60)};
  }catch{}
 }
 try{
  const response=await fetcher('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyAhBekjZhte7rhP2Tbu7h4cEcIsCk5nigY',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),redirect:'error',signal:AbortSignal.timeout(7000)});
  if(response.status===400||response.status===401)return fail('invalid_legacy_token');
  if(!response.ok)return fail('legacy_verifier_unavailable');
  const data=await response.json(),u=Array.isArray(data.users)&&data.users.length===1?data.users[0]:null;
  if(!u||u.disabled===true||u.localId!==c.sub||typeof u.email!=='string'||u.email.toLowerCase()!==c.email.toLowerCase())return fail('invalid_legacy_token');
  if(u.emailVerified!==true)return fail('email_verification_required');
  if(u.validSince&&(!Number.isFinite(Number(u.validSince))||c.auth_time<Number(u.validSince)))return fail('legacy_recent_login_required');
  return {uid:u.localId,email:u.email.toLowerCase(),name:clean(u.displayName||c.name,60)};
 }catch{return fail('legacy_verifier_unavailable')}
}
async function session(env,request){
 const token=readCookie(request);if(!token)return null;
 return env.DB.prepare('SELECT a.id,a.email,a.display_name,a.email_verified,a.legacy_uid FROM app_sessions s JOIN app_accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>? AND a.disabled=0').bind(await hash(token),now()).first();
}
async function newSession(env,user,request){
 const token=random(32),prior=readCookie(request);
 if(prior)await env.DB.prepare('DELETE FROM app_sessions WHERE token_hash=?').bind(await hash(prior)).run();
 await env.DB.prepare('INSERT INTO app_sessions(token_hash,account_id,expires_at) VALUES (?,?,?)').bind(await hash(token),user.id,now()+TTL).run();
 return reply({user:publicUser(user)},200,{'Set-Cookie':cookie(token,TTL)});
}
function publicUser(u){return {id:u.id,email:u.email,displayName:u.display_name,emailVerified:!!u.email_verified,legacyUid:u.legacy_uid||null}}
export async function accountRequest(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 try{
 if(method==='POST'){
  if(request.headers.get('Origin')!==url.origin)return reply({error:'origin_not_allowed'},403);
  if(!await throttle(env,request,'write','',80,900))return reply({error:'too_many_requests'},429);
 }
 if(path==='/v1/account/migrate'&&method==='POST'){
  if(!await throttle(env,request,'migrate','',8,900))return reply({error:'too_many_requests'},429);
  const b=await readBody(request);if(!validPassword(b.password))return reply({error:'weak_password'},400);
  let reason='invalid_legacy_token';const identity=await legacyIdentity(b.idToken,fetch,r=>{reason=r});if(!identity)return reply({error:reason},reason==='legacy_verifier_unavailable'?503:401);
  const salt=random(16),passwordHash=await derive(b.password,salt);
  const id=crypto.randomUUID();
  const r=await env.DB.prepare('INSERT INTO app_accounts(id,email,display_name,password_hash,password_salt,password_iterations,email_verified,legacy_uid) VALUES (?,?,?,?,?,?,1,?) ON CONFLICT DO NOTHING').bind(id,identity.email,identity.name,passwordHash,salt,ITERATIONS,identity.uid).run();
  if(r.meta.changes!==1)return reply({error:'account_exists_use_login_or_recovery'},409);
  // Preserve only existing owner privileges from the previous professional gate.
  if(['qIQhtAaHJveMzMYPW7w0lWeeywo1','9eZnG5jrvmfrXiVPUYwOaDVI1E82'].includes(identity.uid)){
   await env.DB.prepare("INSERT INTO app_professional_access(account_id,status,approved_by) VALUES (?,'approved','legacy-owner-migration') ON CONFLICT(account_id) DO NOTHING").bind(id).run();
  }
  return newSession(env,{id,email:identity.email,display_name:identity.name,email_verified:1,legacy_uid:identity.uid},request);
 }
 if(path==='/v1/account/login'&&method==='POST'){
  const b=await readBody(request),email=clean(b.email,254).toLowerCase();
  if(!validEmail(email)||typeof b.password!=='string'||b.password.length>128)return reply({error:'credentials'},401);
  if(!await throttle(env,request,'login-ip','',20,900)||!await throttle(env,request,'login-account',email,8,900))return reply({error:'too_many_requests'},429);
  const u=await env.DB.prepare('SELECT id,email,display_name,email_verified,password_hash,password_salt,password_iterations,disabled,legacy_uid FROM app_accounts WHERE email=?').bind(email).first();
  const trial=await derive(b.password,u?.password_salt||'00000000000000000000000000000000',ITERATIONS);
  if(!u||u.disabled||!u.email_verified||u.password_iterations!==ITERATIONS||!equal(trial,u.password_hash))return reply({error:'credentials'},401);
  return newSession(env,u,request);
 }
 if(path==='/v1/account/logout'&&method==='POST'){
  const token=readCookie(request);if(token)await env.DB.prepare('DELETE FROM app_sessions WHERE token_hash=?').bind(await hash(token)).run();
  return reply({ok:true},200,{'Set-Cookie':cookie('',0)});
 }
 if(path==='/v1/account/me'&&method==='GET'){
  const u=await session(env,request);return reply({user:u?publicUser(u):null});
 }
 if(path==='/v1/account/signup'||path==='/v1/account/reset')return reply({error:'email_delivery_not_configured'},503);
 const u=await session(env,request);if(!u)return reply({error:'sign_in_required'},401);
 if(path==='/v1/account/service-token'&&method==='POST'){
  if(!u.email_verified)return reply({error:'email_verification_required'},403);
  if(!await throttle(env,request,'service-token',u.id,20,900))return reply({error:'too_many_requests'},429);
  const token=random(32),expires=now()+300,sessionHash=await hash(readCookie(request));
  await env.DB.batch([
   env.DB.prepare('DELETE FROM app_service_tokens WHERE expires_at<=?').bind(now()),
   env.DB.prepare('INSERT INTO app_service_tokens(token_hash,session_hash,account_id,expires_at) VALUES (?,?,?,?)').bind(await hash(token),sessionHash,u.id,expires)
  ]);
  return reply({token:'gk.'+token,expiresAt:expires});
 }
 if(path==='/v1/account/profile'&&method==='GET'){
  const r=await env.DB.prepare('SELECT profile_json,preferences_json FROM app_profiles WHERE account_id=?').bind(u.id).first();
  return reply({profile:JSON.parse(r?.profile_json||'{}'),preferences:JSON.parse(r?.preferences_json||'{}')});
 }
 if(path==='/v1/account/profile'&&method==='POST'){
  const b=await readBody(request);const profile={displayName:clean(b.displayName,60),occupation:clean(b.occupation,80),organization:clean(b.organization,80),province:clean(b.province,40),phone:clean(b.phone,20)};
  if(!profile.displayName)return reply({error:'invalid_name'},400);
  await env.DB.batch([env.DB.prepare('UPDATE app_accounts SET display_name=?,updated_at=unixepoch() WHERE id=?').bind(profile.displayName,u.id),env.DB.prepare('INSERT INTO app_profiles(account_id,profile_json) VALUES (?,?) ON CONFLICT(account_id) DO UPDATE SET profile_json=excluded.profile_json,updated_at=unixepoch()').bind(u.id,JSON.stringify(profile))]);return reply({ok:true,profile});
 }
 if(path==='/v1/account/preferences'&&method==='POST'){
  const b=await readBody(request);const codes=(a,n)=>[...new Set(Array.isArray(a)?a.filter(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v)):[])].slice(0,n);
  const data={favorites:codes(b.favorites,1000),recent:codes(b.recent,3)};
  await env.DB.prepare('INSERT INTO app_profiles(account_id,preferences_json) VALUES (?,?) ON CONFLICT(account_id) DO UPDATE SET preferences_json=excluded.preferences_json,updated_at=unixepoch()').bind(u.id,JSON.stringify(data)).run();return reply({ok:true});
 }
 if(path==='/v1/feedback'&&method==='POST'){
  if(!await throttle(env,request,'feedback',u.id,10,3600))return reply({error:'too_many_requests'},429);
  const b=await readBody(request),body=clean(b.text,2000),kind=clean(b.type,40)||'feedback',entry=clean(b.herbId,128),language=clean(b.lang,5)||'ps';
  if(!body)return reply({error:'text_required'},400);
  const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO app_feedback(id,account_id,entry_code,kind,body,language) VALUES (?,?,?,?,?,?)').bind(id,u.id,entry,kind,body,language).run();return reply({id,status:'new'},201);
 }
 if(path==='/v1/account/professional'&&method==='GET'){
  const r=await env.DB.prepare('SELECT status FROM app_professional_access WHERE account_id=?').bind(u.id).first();return reply({status:r?.status||'not_requested'});
 }
 if(path==='/v1/account/professional'&&method==='POST'){
  if(!u.email_verified)return reply({error:'email_verification_required'},403);
  const b=await readBody(request),details={name:clean(b.name,80),specialty:clean(b.specialty,80),license:clean(b.license,80),organization:clean(b.organization,120)};
  if(!details.name||!details.specialty||!details.license)return reply({error:'professional_details_required'},400);
  await env.DB.batch([
   env.DB.prepare("INSERT INTO app_professional_details(account_id,details_json) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM app_professional_access WHERE account_id=?) ON CONFLICT(account_id) DO NOTHING").bind(u.id,JSON.stringify(details),u.id),
   env.DB.prepare("INSERT INTO app_professional_access(account_id,status) VALUES (?,'pending') ON CONFLICT(account_id) DO NOTHING").bind(u.id)
  ]);
  const r=await env.DB.prepare('SELECT status FROM app_professional_access WHERE account_id=?').bind(u.id).first();return reply({status:r.status});
 }
 return reply({error:'not_found'},404);
 }catch(e){if(e instanceof SyntaxError||['invalid_json','body_too_large'].includes(e?.message))return reply({error:'invalid_json'},400);return reply({error:'service_unavailable'},503)}
}
export {derive,equal,legacyIdentity,session};
