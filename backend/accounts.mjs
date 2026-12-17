import {googleAccount} from './google-account.mjs';
const enc = new TextEncoder();
const decoder = new TextDecoder();
const TTL = 60*60*24*14;
const COOKIE = '__Host-gk_session';
const ITERATIONS = 100000;
const reply = (body,status=200,extra={}) => Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff',...extra}});
const hex = b => Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const unhex = s => Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const hash = async s => hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const now = () => Math.floor(Date.now()/1000);
const validEmail = e => typeof e==='string'&&e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const clean = (s,n) => typeof s==='string'?s.trim().slice(0,n):'';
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

const MAIL_COPY={
en:{verify:'Verify your Ghazali Khazana email',reset:'Reset your Ghazali Khazana password',body:'Open the link to set your password. It expires in 30 minutes. If you did not request this, ignore this message.'},
ps:{verify:'د غزالي خزانې ایمیل تایید',reset:'د غزالي خزانې نوی پاسورډ',body:'لینک خلاص کړئ او خپل پاسورډ وټاکئ. لینک تر ۳۰ دقیقو پوري اعتبار لري. که مو غوښتنه نه وي کړې، دا ایمیل له پامه وغورځوئ.'},
fa:{verify:'تأیید ایمیل غزالی خزانه',reset:'بازیابی رمز غزالی خزانه',body:'پیوند را باز کنید و رمز خود را تعیین کنید. اعتبار پیوند ۳۰ دقیقه است. اگر درخواست نکرده‌اید، این پیام را نادیده بگیرید.'},
ur:{verify:'غزالی خزانہ ای میل کی تصدیق',reset:'غزالی خزانہ پاس ورڈ کی بازیابی',body:'لنک کھول کر پاس ورڈ مقرر کریں۔ لنک ۳۰ منٹ تک کارآمد ہے۔ اگر آپ نے درخواست نہیں کی تو اس پیغام کو نظر انداز کریں۔'}
};
async function mailLimit(env,kind,subject,max,seconds){
 const key=await hash('mail-global|'+kind+'|'+subject),t=now();
 const row=await env.DB.prepare('INSERT INTO app_auth_throttle(bucket,attempts,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts').bind(key,t+seconds,t,t).first();
 return row.attempts<=max;
}
async function requestMail(env,req,b,purpose){
 const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
 if(!validEmail(email)||/[<>,;\r\n]/.test(email))return reply({error:'invalid_email'},400);
 if(!await throttle(env,req,'mail-ip','',5,3600)||!await mailLimit(env,'address',email,3,3600))return reply({error:'too_many_requests'},429);
 const verify=purpose==='verify_email';
 let u=await env.DB.prepare('SELECT id,email,email_verified,password_hash,legacy_uid,disabled FROM app_accounts WHERE email=?').bind(email).first();
 if(verify&&!u){
  await env.DB.prepare("INSERT INTO app_accounts(id,email,display_name) VALUES (?,?,'') ON CONFLICT(email) DO NOTHING").bind(crypto.randomUUID(),email).run();
  u=await env.DB.prepare('SELECT id,email,email_verified,password_hash,legacy_uid,disabled FROM app_accounts WHERE email=?').bind(email).first();
 }
 // Never modify a verified, disabled, legacy, or password-bearing account during signup.
 if(!u||u.disabled||(verify?(u.email_verified||u.password_hash||u.legacy_uid):(!u.email_verified||!u.password_hash)))return reply({ok:true});
 if(!await mailLimit(env,'daily','all',80,86400))return reply({error:'too_many_requests'},429);
 const token=random(32),digest=await hash(token),expires=now()+1800;
 await env.DB.batch([
  env.DB.prepare('DELETE FROM app_account_tokens WHERE account_id=? AND (expires_at<=? OR used_at IS NOT NULL)').bind(u.id,now()),
  env.DB.prepare('INSERT INTO app_account_tokens(token_hash,account_id,purpose,expires_at) VALUES (?,?,?,?)').bind(digest,u.id,purpose,expires)
 ]);
 const l=Object.hasOwn(MAIL_COPY,b.lang)?b.lang:'en',t=MAIL_COPY[l],link='https://ghazalikhazana.com'+(l==='en'?'':'/'+l)+'/account/#'+(verify?'verify':'reset')+'='+token;
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':digest},body:JSON.stringify({from:'Ghazali Khazana <accounts@mail.ghazalikhazana.com>',to:[email],reply_to:'info@ghazalikhazana.com',subject:verify?t.verify:t.reset,text:t.body+'\n\n'+link}),signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('mail_failed');const result=await r.json();if(!result.id)throw Error('mail_failed');
 }catch{await env.DB.prepare('DELETE FROM app_account_tokens WHERE token_hash=?').bind(digest).run();return reply({error:'email_delivery_failed'},503)}
 return reply({ok:true});
}
async function completeMail(env,req,b,purpose){
 const token=b.token,pass=b.password,name=clean(b.displayName,60),verify=purpose==='verify_email';
 if(!/^[a-f0-9]{64}$/.test(typeof token==='string'?token:'')||typeof pass!=='string'||pass.length<12||pass.length>128||(verify&&!name))return reply({error:'invalid_fields'},400);
 if(!await throttle(env,req,'mail-complete','',10,900))return reply({error:'too_many_requests'},429);
 const digest=await hash(token),t=now();
 const u=await env.DB.prepare('SELECT a.id,a.email_verified,a.password_hash,a.disabled,a.legacy_uid FROM app_account_tokens k JOIN app_accounts a ON a.id=k.account_id WHERE k.token_hash=? AND k.purpose=? AND k.used_at IS NULL AND k.expires_at>?').bind(digest,purpose,t).first();
 if(!u||u.disabled||(verify?(u.email_verified||u.password_hash||u.legacy_uid):(!u.email_verified||!u.password_hash)))return reply({error:'invalid_token'},400);
 const salt=random(16),ph=await derive(pass,salt);
 const guard=" AND EXISTS(SELECT 1 FROM app_account_tokens WHERE token_hash=? AND account_id=app_accounts.id AND purpose=? AND used_at IS NULL AND expires_at>?)";
 const update=verify?env.DB.prepare("UPDATE app_accounts SET password_hash=?,password_salt=?,password_iterations=?,display_name=?,email_verified=1,updated_at=? WHERE id=? AND disabled=0 AND email_verified=0 AND password_hash IS NULL AND legacy_uid IS NULL"+guard).bind(ph,salt,ITERATIONS,name,t,u.id,digest,purpose,now()):env.DB.prepare("UPDATE app_accounts SET password_hash=?,password_salt=?,password_iterations=?,updated_at=? WHERE id=? AND disabled=0 AND email_verified=1 AND password_hash IS NOT NULL"+guard).bind(ph,salt,ITERATIONS,t,u.id,digest,purpose,now());
 const result=await env.DB.batch([
  update,
  env.DB.prepare('UPDATE app_account_tokens SET used_at=? WHERE account_id=? AND used_at IS NULL AND EXISTS(SELECT 1 FROM app_accounts WHERE id=? AND password_hash=?)').bind(t,u.id,u.id,ph),
  env.DB.prepare('DELETE FROM app_sessions WHERE account_id=? AND EXISTS(SELECT 1 FROM app_accounts WHERE id=? AND password_hash=?)').bind(u.id,u.id,ph)
 ]);
 if(result[0].meta.changes!==1)return reply({error:'invalid_token'},400);
 return reply({ok:true});
}

export async function accountRequest(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 try{
 if(path.startsWith('/v1/account/google/'))return await googleAccount(request,env,{throttle,issueSession:newSession});
 if(method==='POST'){
  if(request.headers.get('Origin')!==url.origin)return reply({error:'origin_not_allowed'},403);
  if(!await throttle(env,request,'write','',80,900))return reply({error:'too_many_requests'},429);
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
 if(path==='/v1/account/signup'&&['app.ghazalikhazana.com','ghazali-herbs.ghazalikhazana.workers.dev'].includes(url.hostname))return reply({error:'signup_use_google'},405);
 if(path==='/v1/account/signup'||path==='/v1/account/reset'){
  if(method!=='POST')return reply({error:'method_not_allowed'},405);
  if(!env.RESEND_API_KEY)return reply({error:'email_delivery_not_configured'},503);
  const b=await readBody(request);
  return await requestMail(env,request,b,path.endsWith('/signup')?'verify_email':'reset_password');
 }
 if(path==='/v1/account/verify'||path==='/v1/account/reset/complete'){
  if(method!=='POST')return reply({error:'method_not_allowed'},405);
  return await completeMail(env,request,await readBody(request),path.endsWith('/verify')?'verify_email':'reset_password');
 }
 const u=await session(env,request);if(!u)return reply({error:'sign_in_required'},401);
 if(path==='/v1/account/delete'&&method==='POST'){
  if(url.hostname!=='app.ghazalikhazana.com')return reply({error:'not_found'},404);
  const b=await readBody(request);if(b.confirm!==true)return reply({error:'delete_confirm_required'},400);
  const proof=await hash(readCookie(request)), cutoff=now()-900;
  const protectedName=await env.DB.prepare("SELECT 1 AS protected FROM admin_local_roles WHERE lower(email)=lower(?) UNION ALL SELECT 1 FROM app_professional_access WHERE account_id=? AND lower(approved_by)=lower(?) LIMIT 1").bind(u.email,u.id,u.email).first();
  if(protectedName)return reply({error:'delete_protected'},403);
  const current=await env.DB.prepare('SELECT 1 FROM app_sessions WHERE account_id=? AND token_hash=? AND created_at>=? AND expires_at>?').bind(u.id,proof,cutoff,now()).first();
  if(!current)return reply({error:'delete_sign_in_again'},403);
  const hasMedia=await env.DB.prepare("SELECT 1 FROM app_feedback WHERE account_id=? AND COALESCE(media_key,'')<>'' LIMIT 1").bind(u.id).first();if(hasMedia)return reply({error:'delete_media_support'},409);
  const target="SELECT a.id FROM app_accounts a JOIN app_sessions s ON s.account_id=a.id WHERE a.id=? AND s.token_hash=? AND s.created_at>=? AND s.expires_at>? AND a.disabled=0 AND NOT EXISTS(SELECT 1 FROM admin_local_roles r WHERE lower(r.email)=lower(a.email)) AND NOT EXISTS(SELECT 1 FROM app_professional_access p WHERE p.account_id=a.id AND lower(p.approved_by)=lower(a.email)) AND NOT EXISTS(SELECT 1 FROM app_feedback f WHERE f.account_id=a.id AND COALESCE(f.media_key,'')<>'')";
  const args=[u.id,proof,cutoff,now()];
  const done=await env.DB.batch([
   env.DB.prepare('DELETE FROM app_feedback WHERE account_id IN ('+target+')').bind(...args),
   env.DB.prepare('UPDATE official_mail SET account_id=NULL WHERE account_id IN ('+target+')').bind(...args),
   env.DB.prepare('DELETE FROM app_accounts WHERE id IN ('+target+')').bind(...args)
  ]);
  if(!done[2]?.meta?.changes)return reply({error:'delete_sign_in_again'},403);
  return reply({ok:true},200,{'Set-Cookie':cookie('',0)});
 }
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
 if(path==='/v1/account/contact-email'&&method==='POST'){
  if(!u.email_verified)return reply({error:'email_verification_required'},403);
  const b=await readBody(request),subject=clean(b.subject,120).replace(/[\r\n]+/g,' '),body=clean(b.text,2000);
  if(!subject||!body)return reply({error:'invalid_fields'},400);
  if(!await mailLimit(env,'contact-account',u.id,3,3600)||!await mailLimit(env,'contact-daily','all',20,86400))return reply({error:'too_many_requests'},429);
  const id=crypto.randomUUID();
  await env.DB.prepare("INSERT INTO official_mail(id,direction,state,sender,recipient,subject,body,account_id) VALUES (?,'in','new',?,'info@ghazalikhazana.com',?,?,?)").bind(id,u.email,subject,body,u.id).run();
  return reply({ok:true,id},201);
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
export {derive,equal,session};



function mailEscape(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function officialMailContent(body){
 const message=String(body||''),site='https://ghazalikhazana.com/',logo=site+'ghazali-logo.png',address='info@ghazalikhazana.com';
 const paragraphs=message.replace(/\r\n?/g,'\n').split('\n').map(line=>'<div dir="auto" style="unicode-bidi:plaintext;white-space:pre-wrap;overflow-wrap:break-word;min-height:1em;">'+(line?mailEscape(line):'&nbsp;')+'</div>').join('');
 const signature='\n\n—\nGhazali Khazana | غزالي خزانه\n'+address+'\n'+site;
 const html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f4f7f4;color:#203b32;font-family:Arial,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f7f4;"><tr><td align="center" style="padding:20px 10px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background:#ffffff;border:1px solid #dbe6dc;border-radius:12px;overflow:hidden;"><tr><td style="height:5px;background:#064e3b;font-size:0;line-height:0;">&nbsp;</td></tr><tr><td style="padding:22px 26px;border-bottom:1px solid #e2eae2;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding-right:14px;vertical-align:middle;"><a href="'+site+'" style="text-decoration:none;"><img src="'+logo+'" width="64" height="71" alt="Ghazali Khazana" style="display:block;width:64px;height:71px;border:0;"></a></td><td style="vertical-align:middle;"><div lang="ps" dir="rtl" style="font-size:23px;font-weight:bold;color:#064e3b;text-align:left;">غزالي خزانه</div><div style="font-size:13px;letter-spacing:.5px;color:#526b60;margin-top:4px;">GHAZALI KHAZANA</div></td></tr></table></td></tr><tr><td style="padding:26px;font-size:16px;line-height:1.85;color:#203b32;">'+paragraphs+'</td></tr><tr><td style="padding:18px 26px 22px;border-top:1px solid #e2eae2;background:#f8faf7;font-size:13px;line-height:1.7;color:#526b60;"><strong style="font-size:14px;color:#064e3b;">Ghazali Khazana | <span lang="ps" dir="rtl">غزالي خزانه</span></strong><br><a href="mailto:'+address+'" style="color:#064e3b;text-decoration:none;">'+address+'</a><br><a href="'+site+'" style="color:#064e3b;text-decoration:none;">ghazalikhazana.com</a></td></tr></table></td></tr></table></body></html>';
 return {text:message+signature,html};
}

export async function sendOfficialMail(env,id){
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return {ok:false,error:'invalid_id'};
 if(!env.RESEND_API_KEY)return {ok:false,error:'mail_unavailable'};
 const m=await env.DB.prepare("SELECT * FROM official_mail WHERE id=? AND direction='out' AND state='sending'").bind(id).first();
 if(!m||!validEmail(m.recipient)||/[<>,;\r\n]/.test(m.recipient)||!m.subject||!m.body)return {ok:false,error:'invalid_message'};
 if(!await mailLimit(env,'owner-daily','all',20,86400)||!await mailLimit(env,'daily','all',80,86400))return {ok:false,error:'too_many_requests'};
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'official-mail/'+id},body:JSON.stringify({from:'Ghazali Khazana <info@mail.ghazalikhazana.com>',to:[m.recipient],reply_to:'info@ghazalikhazana.com',subject:m.subject,...officialMailContent(m.body)}),signal:AbortSignal.timeout(10000)});
  if(!r.ok)return {ok:false,error:'mail_rejected'};
  const d=await r.json();if(!d.id)return {ok:false,error:'mail_uncertain'};
  await env.DB.prepare("UPDATE official_mail SET state='sent',provider_id=?,updated_at=unixepoch() WHERE id=? AND state='sending'").bind(d.id,id).run();
  return {ok:true,id:d.id};
 }catch{return {ok:false,error:'mail_uncertain'};}
}
