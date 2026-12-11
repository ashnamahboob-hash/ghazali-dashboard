// Independent owner sign-in, staged behind existing Cloudflare Access until verified.
// Existing password hashes remain compatible. TOTP follows RFC 6238, with replay protection.
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const hash=async v=>hex(await crypto.subtle.digest('SHA-256',enc.encode(v)));
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
const out=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff',...headers}});
const name='__Host-gk-admin-secure';
const sessionCookie=(token,age)=>name+'='+token+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Lax';
const tokenOf=req=>{const c=(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(name+'='));const v=c.length===1?c[0].slice(name.length+1):'';return /^[a-f0-9]{64}$/.test(v)?v:null};
// A trusted browser is an opt-in, 30-day second-factor credential, never a session.
const trustedName='__Host-gk-admin-trusted',trustedAge=30*24*60*60;
const trustedCookie=(token,age)=>trustedName+'='+token+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict';
const trustedTokenOf=req=>{const matches=(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(trustedName+'='));return matches.length===1?matches[0].slice(trustedName.length+1):''};
async function deviceMac(env,email,passwordHash,encryptedSecret,payload){
 const key=await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_LOCAL_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,enc.encode(JSON.stringify(['gk-trusted-browser-v1',email,passwordHash,encryptedSecret,payload]))));
}
async function issueDevice(env,email,passwordHash,encryptedSecret,now){
 const payload=String(now+trustedAge)+'.'+hex(random(32));return payload+'.'+await deviceMac(env,email,passwordHash,encryptedSecret,payload);
}
async function validDevice(req,env,email,passwordHash,encryptedSecret,now){
 if(new URL(req.url).hostname!=='admin.ghazalikhazana.com')return false;
 const token=trustedTokenOf(req);if(!/^\d{10}\.[a-f0-9]{64}\.[a-f0-9]{64}$/.test(token))return false;
 const [exp,nonce,mac]=token.split('.');const expires=Number(exp);if(expires<=now||expires>now+trustedAge)return false;
 return equal(mac,await deviceMac(env,email,passwordHash,encryptedSecret,exp+'.'+nonce));
}
function loginResponse(token,device=null){const headers=new Headers({'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'});headers.append('Set-Cookie',sessionCookie(token,28800));if(device)headers.append('Set-Cookie',trustedCookie(device,trustedAge));return Response.json({ok:true},{headers})}
const ownerEmail=env=>typeof env.ADMIN_EMAIL==='string'?env.ADMIN_EMAIL.toLowerCase():null;
const validPassword=p=>typeof p==='string'&&p.length>=8&&p.length<=128;
export async function nativeAdminIdentity(env,ctx){try{if(!env.ACCESS_AUD||!ownerEmail(env)||ctx?.access?.aud!==env.ACCESS_AUD)return null;const a=await ctx.access.getIdentity();if(typeof a?.email!=='string'||a.email.toLowerCase()!==ownerEmail(env))return null;return {email:a.email.toLowerCase(),role:'owner',method:'access'}}catch{return null}}
export async function secureAdminIdentity(req,env){const token=tokenOf(req),owner=ownerEmail(env);if(!token||!owner)return null;const r=await env.DB.prepare("SELECT s.email,s.expires_at,a.role,CASE WHEN f.full_access=1 THEN 'full' ELSE f.permission END AS permission FROM admin_secure_sessions s JOIN admin_totp t ON t.email=s.email AND t.confirmed=1 JOIN admin_local_roles a ON a.email=s.email AND a.enabled=1 JOIN admin_local_accounts c ON c.email=s.email LEFT JOIN admin_staff_settings f ON f.email=s.email WHERE s.token_hash=? AND s.expires_at>unixepoch() AND ((a.role='owner' AND s.email=?) OR (a.role='editor' AND s.email<>? AND f.permission IN ('read','draft') AND NOT EXISTS(SELECT 1 FROM admin_staff_invites i WHERE i.email=s.email)))").bind(await hash(token),owner,owner).first();return r?{email:r.email,role:r.role,permission:r.role==='owner'?'owner':r.permission,method:'local',expiresAt:r.expires_at}:null}
export async function resolveAdminIdentity(req,env,ctx){const u=new URL(req.url);if(u.hostname==='admin.ghazalikhazana.com'){if(['/owner-account','/v1/admin/owner-account'].includes(u.pathname))return nativeAdminIdentity(env,ctx);try{return await secureAdminIdentity(req,env)}catch{return null}}return nativeAdminIdentity(env,ctx)}
async function derive(password,salt,pepper){const h=await crypto.subtle.importKey('raw',enc.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);const v=await crypto.subtle.sign('HMAC',h,enc.encode(password));const k=await crypto.subtle.importKey('raw',v,'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:100000},k,256))}
async function verifyPassword(env,email,password){if(!validPassword(password)||!env.ADMIN_LOCAL_PEPPER)return false;const r=await env.DB.prepare("SELECT a.password_hash,a.salt FROM admin_local_accounts a JOIN admin_local_roles r ON r.email=a.email AND r.role='owner' AND r.enabled=1 WHERE a.email=?").bind(email).first();return r&&equal(await derive(password,r.salt,env.ADMIN_LOCAL_PEPPER),r.password_hash)?r.password_hash:null}
export function base32(bytes){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let n=0,bits=0,s='';for(const v of bytes){n=(n<<8)|v;bits+=8;while(bits>=5){bits-=5;s+=alphabet[(n>>>bits)&31]}}if(bits)s+=alphabet[(n<<(5-bits))&31];return s}
export async function totpAt(secret,counter){const data=new Uint8Array(8);new DataView(data.buffer).setBigUint64(0,BigInt(counter));const key=await crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-1'},false,['sign']);const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,data));const i=mac[mac.length-1]&15;const v=((mac[i]&127)<<24)|(mac[i+1]<<16)|(mac[i+2]<<8)|mac[i+3];return String(v%1000000).padStart(6,'0')}
export async function matchCounter(secret,code,now,last=-1){if(typeof code!=='string'||!/^\d{6}$/.test(code))return null;const c=Math.floor(now/30);for(const n of [c,c-1,c+1])if(n>last&&n>=0&&equal(await totpAt(secret,n),code))return n;return null}
async function encryptionKey(pepper){return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('gk-admin-totp-v1:'+pepper)),'AES-GCM',false,['encrypt','decrypt'])}
async function encryptSecret(env,email,bytes){const iv=random(12);return hex(iv)+':'+hex(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(email)},await encryptionKey(env.ADMIN_LOCAL_PEPPER),bytes))}
async function decryptSecret(env,email,stored){const [iv,cipher]=stored.split(':');return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(iv),additionalData:enc.encode(email)},await encryptionKey(env.ADMIN_LOCAL_PEPPER),unhex(cipher)))}
async function limited(env,req,action){const window=Math.floor(Date.now()/900000);const ip=req.headers.get('CF-Connecting-IP')||'unknown';const bucket=action+':'+await hash(env.ADMIN_LOCAL_PEPPER+':'+ip);const limit=action==='login'?10:5;await env.DB.prepare('DELETE FROM admin_local_limits WHERE window<?').bind(window-1).run();const r=await env.DB.batch([env.DB.prepare('INSERT INTO admin_local_limits(bucket,window,attempts) VALUES (?,?,1) ON CONFLICT(bucket,window) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(bucket,window),env.DB.prepare('INSERT INTO admin_local_limits(bucket,window,attempts) VALUES (?,?,1) ON CONFLICT(bucket,window) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(action+':owner',window)]);return r[0].results[0].attempts>limit||r[1].results[0].attempts>25}
async function readBody(req){const reader=req.body?.getReader();if(!reader)throw Error('missing');const pieces=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2048){await reader.cancel();throw Error('oversize')}pieces.push(value)}}finally{reader.releaseLock()}const data=new Uint8Array(total);let pos=0;for(const p of pieces){data.set(p,pos);pos+=p.byteLength}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data))}
export async function secureAdminApi(req,env,ctx){try{
 const u=new URL(req.url),email=ownerEmail(env);if(!email||!env.ADMIN_LOCAL_PEPPER)return out({error:'unavailable'},503);
 if(req.method==='GET'){const who=await secureAdminIdentity(req,env);if(!who)return out({error:'unauthorized'},401);return out({verified:true,method:'local'})}
 if(req.method!=='POST')return out({error:'method_not_allowed'},405);
 if(u.protocol!=='https:'||req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return out({error:'origin_not_allowed'},403);
 let b;try{b=await readBody(req)}catch{return out({error:'invalid_request'},400)}if(!b||typeof b!=='object'||Array.isArray(b))return out({error:'invalid_request'},400);
 if((u.pathname==='/v1/admin/secure-recovery')!==['begin','confirm','recover'].includes(b.action))return out({error:'invalid_action'},400);
 if(b.action==='logout'){const t=tokenOf(req);if(t)await env.DB.prepare('DELETE FROM admin_secure_sessions WHERE token_hash=?').bind(await hash(t)).run();return out({ok:true},200,{'Set-Cookie':sessionCookie('',0)})}
 if(b.action==='forget_device')return out({ok:true},200,{'Set-Cookie':trustedCookie('',0)});
 if(b.action==='profile'){const who=await secureAdminIdentity(req,env);if(!who)return out({error:'unauthorized'},401);const displayName=typeof b.name==='string'?b.name.trim():'';if(!displayName||displayName.length>100||/[\u0000-\u001f\u007f]/.test(displayName))return out({error:'invalid_name'},400);await env.DB.prepare('INSERT INTO admin_local_profile(email,display_name) VALUES (?,?) ON CONFLICT(email) DO UPDATE SET display_name=excluded.display_name').bind(who.email,displayName).run();return out({ok:true,displayName})}
 if(b.action==='login'&&typeof b.email==='string'&&b.email.toLowerCase()!==email)return await staffLogin(req,env,b);
 if(!['begin','confirm','login','recover'].includes(b.action)||typeof b.email!=='string'||b.email.toLowerCase()!==email||!validPassword(b.password))return out({error:'invalid_credentials'},401);
 if(b.action!=='login'&&!await nativeAdminIdentity(env,ctx))return out({error:'unauthorized'},401);
 if(await limited(env,req,b.action))return out({error:'too_many_attempts'},429);
 if(b.action==='recover'){
  if(b.password!==b.confirm)return out({error:'invalid_credentials'},400);
  const salt=hex(random(16)),passwordHash=await derive(b.password,salt,env.ADMIN_LOCAL_PEPPER);
  await env.DB.batch([env.DB.prepare('UPDATE admin_local_accounts SET password_hash=?,salt=? WHERE email=?').bind(passwordHash,salt,email),env.DB.prepare('DELETE FROM admin_secure_sessions WHERE email=?').bind(email),env.DB.prepare('DELETE FROM admin_local_sessions WHERE email=?').bind(email),env.DB.prepare('DELETE FROM admin_totp WHERE email=?').bind(email)]);
  return out({ok:true},200,{'Set-Cookie':sessionCookie('',0)});
 }
 const verifiedHash=await verifyPassword(env,email,b.password);if(!verifiedHash)return out({error:'invalid_credentials'},401);
 const t=await env.DB.prepare('SELECT encrypted_secret,confirmed,pending_expires,last_counter FROM admin_totp WHERE email=?').bind(email).first();
 if(b.action==='begin'){
  if(t?.confirmed)return out({error:'already_enrolled'},409);
  const secret=random(20),encrypted=await encryptSecret(env,email,secret);
  const r=await env.DB.prepare('INSERT INTO admin_totp(email,encrypted_secret,confirmed,pending_expires) VALUES (?,?,0,unixepoch()+600) ON CONFLICT(email) DO UPDATE SET encrypted_secret=excluded.encrypted_secret,pending_expires=excluded.pending_expires,last_counter=-1,updated_at=unixepoch() WHERE admin_totp.confirmed=0').bind(email,encrypted).run();
  if(r.meta.changes!==1)return out({error:'already_enrolled'},409);
  const key=base32(secret);return out({secret:key,uri:'otpauth://totp/'+encodeURIComponent('Ghazali Khazana:'+email)+'?secret='+key+'&issuer='+encodeURIComponent('Ghazali Khazana')+'&algorithm=SHA1&digits=6&period=30'});
 }
 const now=Math.floor(Date.now()/1000);if(!t||(b.action==='confirm'&&(t.confirmed||t.pending_expires<=now))||(b.action==='login'&&!t.confirmed))return out({error:'expired'},409);
 if(b.action==='login'){
  if(!b.code&&await validDevice(req,env,email,verifiedHash,t.encrypted_secret,now)){
   const token=hex(random(32)),guard="EXISTS(SELECT 1 FROM admin_totp t JOIN admin_local_accounts a ON a.email=t.email JOIN admin_local_roles r ON r.email=t.email WHERE t.email=? AND t.confirmed=1 AND t.encrypted_secret=? AND a.password_hash=? AND r.role='owner' AND r.enabled=1)",args=[email,t.encrypted_secret,verifiedHash];
   const issue=await env.DB.batch([env.DB.prepare('DELETE FROM admin_secure_sessions WHERE expires_at<=unixepoch()'),env.DB.prepare('INSERT INTO admin_secure_sessions(token_hash,email,expires_at) SELECT ?,?,unixepoch()+28800 WHERE '+guard).bind(await hash(token),email,...args),env.DB.prepare('INSERT INTO admin_local_profile(email,last_login) SELECT ?,unixepoch() WHERE '+guard+' ON CONFLICT(email) DO UPDATE SET last_login=excluded.last_login').bind(email,...args)]);
   if(issue[1].meta.changes!==1)return out({error:'invalid_credentials'},401);
   return loginResponse(token);
  }
  if(!b.code)return out({error:'code_required',rememberEligible:u.hostname==='admin.ghazalikhazana.com'},409);
 }
 const secret=await decryptSecret(env,email,t.encrypted_secret),counter=await matchCounter(secret,b.code,now,t.last_counter);
 if(counter===null)return out({error:'invalid_credentials'},401);
 const sql=b.action==='confirm'?'UPDATE admin_totp SET confirmed=1,last_counter=?,updated_at=unixepoch() WHERE email=? AND encrypted_secret=? AND confirmed=0 AND pending_expires>unixepoch() AND last_counter<?':'UPDATE admin_totp SET last_counter=?,updated_at=unixepoch() WHERE email=? AND encrypted_secret=? AND confirmed=1 AND last_counter<?';
 const claim=await env.DB.prepare(sql).bind(counter,email,t.encrypted_secret,counter).run();if(claim.meta.changes!==1)return out({error:'invalid_credentials'},401);
 if(b.action==='confirm')return out({ok:true});
 const token=hex(random(32));const issue=await env.DB.batch([env.DB.prepare('DELETE FROM admin_secure_sessions WHERE expires_at<=unixepoch()'),env.DB.prepare('INSERT INTO admin_secure_sessions(token_hash,email,expires_at) SELECT ?,?,unixepoch()+28800 WHERE EXISTS(SELECT 1 FROM admin_totp WHERE email=? AND encrypted_secret=? AND confirmed=1 AND last_counter=?)').bind(await hash(token),email,email,t.encrypted_secret,counter),env.DB.prepare('INSERT INTO admin_local_profile(email,last_login) SELECT ?,unixepoch() WHERE EXISTS(SELECT 1 FROM admin_totp WHERE email=? AND encrypted_secret=? AND confirmed=1 AND last_counter=?) ON CONFLICT(email) DO UPDATE SET last_login=excluded.last_login').bind(email,email,t.encrypted_secret,counter)]);if(issue[1].meta.changes!==1)return out({error:'invalid_credentials'},401);
 const device=b.remember===true&&u.hostname==='admin.ghazalikhazana.com'?await issueDevice(env,email,verifiedHash,t.encrypted_secret,now):null;
 return loginResponse(token,device);
 }catch{return out({error:'unavailable'},503)}}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function renderSecureLogin(source,env,ctx,mode,ready=false){
 const native=await nativeAdminIdentity(env,ctx);if(mode!=='login'&&!native)return out({error:'unauthorized'},401);
 const start=source.indexOf('<div id="login">'),end=source.indexOf('<div id="app">',start);if(start<0||end<0)throw Error('login form missing');
 let form=source.slice(start,end);const em='<input id="em" type="email" placeholder="Email" dir="ltr">',pw='<input id="pw" type="password" placeholder="Password" dir="ltr">';if(!form.includes(em)||!form.includes(pw))throw Error('login fields missing');
 form=form.replace(/<svg class="lg"[\s\S]*?<\/svg>/,'<img class="lg" src="https://ghazalikhazana.com/ghazali-logo.png" alt="غزالي خزانه">').replace(/<div style="text-align:center;margin:12px 0[^>]*>یا<\/div><button id="google-go"[\s\S]*?<\/button>/,'');
 form=form.replace(em,'<input id="em" type="email" dir="ltr" autocomplete="username" placeholder="ایمیل" aria-label="ایمیل" '+(native&&mode!=='login'?'readonly value="'+esc(native.email)+'"':'')+' required>').replace(pw,'<input id="pw" type="password" dir="ltr" aria-label="پټ نوم" placeholder="'+(mode==='recover'?'نوی پټ نوم':'پټ نوم')+'" autocomplete="'+(mode==='recover'?'new-password':'current-password')+'" minlength="8" maxlength="128" required>');
 const row=mode==='enroll'?await env.DB.prepare('SELECT confirmed FROM admin_totp WHERE email=?').bind(native.email).first():null;
 const note=mode==='enroll'?'په Google Authenticator یا بل Authenticator کي یو ځل امنیت تنظیم کړه.':mode==='recover'?'نوی پټ نوم وټاکئ. پخوانۍ ناستې او Authenticator به لغوه سي.':ready?'Authenticator تایید سو؛ د راتلونکي نوي کوډ په وسیله ننوځئ.':'ایمیل، پټ نوم او د Authenticator شپږ رقمي کوډ ولیکئ.';
 if(mode==='enroll'&&row?.confirmed)form='<div id="login"><img class="lg" src="https://ghazalikhazana.com/ghazali-logo.png" alt="غزالي خزانه"><h2>غزالي خزانه</h2><p>Authenticator مخکي تنظیم سوی دی.</p><p><a href="/dashboard?secure-login=1">مستقل ننوتل</a></p><p><a href="/admin-recovery?mode=recover">د حساب بېرته ترلاسه کول</a></p></div>';
 else{const code='<input id="otp" inputmode="numeric" autocomplete="one-time-code" dir="ltr" placeholder="۶ رقمي امنیتي کوډ" maxlength="6" aria-label="امنیتي کوډ">';
 const extra=mode==='enroll'?'<section id="gk-enrollment" hidden><p>په Authenticator کي دا کلید د نوي حساب په توګه اضافه کړئ. Time based انتخاب کړئ.</p><strong dir="ltr" id="gk-key"></strong><a id="gk-otp-link" href="#">Authenticator خلاص کړه</a>'+code+'</section>':mode==='recover'?'<input id="pw2" type="password" autocomplete="new-password" placeholder="پټ نوم بیا ولیکئ" minlength="8" maxlength="128" dir="ltr">':code.replace('<input','<input hidden')+'<label id="gk-trust" hidden><input id="remember-device" type="checkbox"> دا وسیله د ۳۰ ورځو لپاره باوري وساته</label>';
 form=form.replace('<button class="p" id="go"',extra+'<button class="p" id="go"').replace('>ننوتل</button>','>'+(mode==='enroll'?'امنیت تنظیم کړه':mode==='recover'?'نوی پټ نوم خوندي کړه':'ننوتل')+'</button>').replace('<p class="tg">ایډمین ننوتنه</p>','<p class="tg">'+(mode==='enroll'?'د حساب امنیت':mode==='recover'?'د حساب بېرته ترلاسه کول':'مستقل اداري ننوتنه')+'</p>').replace('<p id="lerr"',(mode==='login'&&!ready?'':'<p class="login-note">'+note+'</p>')+'<p id="lerr"').replace(/<\/div>\s*$/,(mode==='login'?'<div class="gk-forgot"><a href="/admin-recovery?mode=recover" lang="en" dir="ltr">Forgot password?</a><button type="button" id="gk-forget-device">د دې وسیلې باور ختم کړه</button></div>':'<div class="gk-forgot"><a href="/dashboard">بېرته ډیشبورډ ته</a></div>')+'</div>');
 }

 form=form.replace(/<input id="(pw|pw2)"(?=\s|>)[^>]*>/g,(field,id)=>'<div class="gk-password">'+field+"<button type=\"button\" class=\"gk-password-toggle\" aria-label=\"پټ نوم ښکاره کړه\" aria-pressed=\"false\""+' aria-controls="'+id+'" data-password-target="'+id+'">'+"<svg class=\"gk-eye-open\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg><svg class=\"gk-eye-closed\" viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A12 12 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-2.2 3.1M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a11 11 0 0 0 5.2-1.3\"/></svg>"+'</button></div>');

 const toggleScript="document.querySelectorAll('.gk-password-toggle').forEach(toggle=>{toggle.addEventListener('click',()=>{const field=document.getElementById(toggle.getAttribute('data-password-target'));if(!field)return;const visible=field.type==='password';field.type=visible?'text':'password';toggle.setAttribute('aria-pressed',String(visible));toggle.setAttribute('aria-label',visible?'پټ نوم پټ کړه':'پټ نوم ښکاره کړه');});});";
 const script='const mode='+JSON.stringify(mode)+';'+"const $=id=>document.getElementById(id),button=$('go'),message=$('lerr');let pending=false;function setMessage(t){message.textContent=t}async function submit(){if(button.disabled)return;const email=$('em').value.trim(),password=$('pw').value,code=$('otp')?.value.trim(),confirm=$('pw2')?.value;const action=mode==='enroll'?(pending?'confirm':'begin'):mode==='recover'?'recover':'login';if(!email||password.length<8){setMessage('ایمیل او لږ تر لږه اته توری پټ نوم ولیکئ.');return}if((action==='confirm'||(action==='login'&&!$('otp')?.hidden))&&!/^\\d{6}$/.test(code||'')){setMessage('د Authenticator شپږ رقمي کوډ ولیکئ.');return}if(mode==='recover'&&password!==confirm){setMessage('دواړه پټ نومونه برابر نه دي.');return}if(mode==='recover'&&!window.confirm('پخوانۍ ناستې به لغوه سي او Authenticator به بیا تنظیمېږي. تایید؟'))return;button.disabled=true;setMessage('تصدیق کېږي…');try{const r=await fetch(mode==='login'?'/v1/admin/secure-login':'/v1/admin/secure-recovery',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,email,password,code,confirm,remember:$('remember-device')?.checked===true})});const x=await r.json();if(!r.ok){if(x.error==='code_required'&&action==='login'){$('otp').hidden=false;$('gk-trust').hidden=x.rememberEligible!==true;$('otp').focus();setMessage('د Authenticator شپږ رقمي کوډ ولیکئ.');return}const errors={invalid_credentials:'ایمیل، پټ نوم یا امنیتي کوډ سم نه دی.',too_many_attempts:'ډېري هڅې وسوې. لږ وروسته بیا هڅه وکړئ.',already_enrolled:'Authenticator لا مخکي تنظیم سوی دی.',expired:'د تنظیم وخت ختم سو؛ پاڼه تازه کړئ.',unavailable:'سیستم موقتي ستونزه لري.'};setMessage(errors[x.error]||'عملیه بشپړه نه سوه.');return}if(action==='begin'){pending=true;$('gk-enrollment').hidden=false;$('gk-key').textContent=x.secret;$('gk-otp-link').href=x.uri;$('otp').focus();button.textContent='امنیتي کوډ تایید کړه';setMessage('په Authenticator کي غزالي خزانه اضافه او کوډ ولیکئ.');return}if(action==='confirm'){$('pw').value='';$('otp').value='';$('gk-key').textContent='';$('gk-enrollment').hidden=true;location.replace('/dashboard?secure-login=1&ready=1');return}if(action==='recover'){location.replace('/dashboard?admin-security=1');return}$('pw').value='';$('otp').value='';location.replace('/dashboard')}catch{setMessage('اتصال ناکام سو.')}finally{button.disabled=false}}button.onclick=submit;if(mode==='login'){const reset=()=>{$('otp').hidden=true;$('otp').value='';$('gk-trust').hidden=true;$('remember-device').checked=false};$('em').addEventListener('input',reset);$('pw').addEventListener('input',reset);$('gk-forget-device')?.addEventListener('click',async()=>{try{const r=await fetch('/v1/admin/secure-login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({action:'forget_device'})});if(r.ok){reset();setMessage('د دې وسیلې باور ختم سو.')}}catch{setMessage('اتصال ناکام سو.')}})}document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['em','pw','pw2','otp'].includes(e.target.id)){e.preventDefault();submit()}});";
 return new Response('<!doctype html><html lang="ps" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>غزالي خزانه — اداري ننوتنه</title><link rel="manifest" href="/dashboard.webmanifest"><meta name="theme-color" content="#174a38"><style>'+"*{box-sizing:border-box}html,body{margin:0;background:#f5f6f1;color:#174a38;font:16px/1.8 \"Noto Naskh Arabic\",\"Segoe UI\",Tahoma,sans-serif}#login{max-width:430px;padding:30px;margin:7vh auto;border:1px solid #e0e6d8;border-top:4px solid #b58e42;border-radius:16px;background:#fff;box-shadow:0 18px 55px #14382b0b;text-align:center}#login .lg{width:70px;height:auto;object-fit:contain}#login h2{font-size:24px;margin:12px 0 4px}#login .tg{font-size:14px;color:#8b7951;margin:5px 0 18px}#login input{display:block;width:100%;border:1px solid #dfe6da;border-radius:9px;padding:12px 16px;font:inherit;margin:9px 0;color:#222;background:#fff}#login input[readonly]{background:#f3f6f3}#go{min-height:47px;border-radius:9px;background:#174b3c;color:white;border:0;font:inherit;font-weight:700;cursor:pointer}#go:disabled{opacity:.6}.login-note,a{color:#526b60;font-size:13px}#lerr{color:#a83b31!important;min-height:24px}#gk-enrollment{margin:14px 0;padding:12px;background:#f3f6f3;border-radius:9px}#gk-key{display:block;overflow-wrap:anywhere;user-select:all;font-size:14px;font-weight:bold}#gk-enrollment[hidden]{display:none!important}@media(max-width:480px){#login{margin:5vh 14px;padding:22px 18px}}"+".gk-password{position:relative;margin:9px 0;direction:ltr}#login .gk-password input{margin:0;padding-right:50px}#login .gk-password-toggle{position:absolute;right:2px;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;border:0;border-radius:8px;background:transparent;color:#64776d;display:grid;place-items:center;cursor:pointer}#login .gk-password-toggle:focus-visible{outline:2px solid #b58e42;outline-offset:-3px}#login .gk-password-toggle svg{grid-area:1/1;pointer-events:none}#login .gk-password-toggle .gk-eye-closed,#login .gk-password-toggle[aria-pressed=\"true\"] .gk-eye-open{display:none}#login .gk-password-toggle[aria-pressed=\"true\"] .gk-eye-closed{display:block}#login #lerr{min-height:0;margin:12px 0 0;font-size:14px;overflow-wrap:anywhere}#login #lerr:empty{display:none}#login .gk-forgot{margin:20px 0 0;text-align:center}#login .gk-forgot a{font:500 14px/1.5 \"Segoe UI\",Tahoma,sans-serif;color:#174b3c;text-decoration:none}#login .gk-forgot a:hover,#login .gk-forgot a:focus-visible{text-decoration:underline}#login #otp[hidden],#login #gk-trust[hidden]{display:none!important}#login #gk-trust{display:flex;gap:8px;align-items:center;text-align:start;font-size:14px;margin:12px 0}#login #gk-trust input{width:18px;height:18px;margin:0;accent-color:#174b3c}#gk-forget-device{display:block;margin:10px auto 0;border:0;background:none;color:#526b60;font:inherit;font-size:12px;cursor:pointer}#login #otp:placeholder-shown{direction:rtl;text-align:left}"+'</style></head><body>'+form+(row?.confirmed&&mode==='enroll'?'':'<script>'+script+toggleScript+'</script>')+'</body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private,no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; img-src https://ghazalikhazana.com; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}});
}


const staffEmail=v=>typeof v==='string'&&v.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v.trim())?v.trim().toLowerCase():null;
const staffName=v=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=100&&!/[\u0000-\u001f\u007f]/.test(v)?v.trim():null;
const staffPermission=v=>['read','draft','full'].includes(v)?v:null;
const staffError=()=>out({error:'invalid_credentials'},401);
const staffOrigin=req=>{const u=new URL(req.url);return u.protocol==='https:'&&u.hostname==='admin.ghazalikhazana.com'&&req.headers.get('Origin')===u.origin&&req.headers.get('Content-Type')?.split(';')[0]==='application/json'};
async function staffRate(env,req,scope,key){
 const w=Math.floor(Date.now()/900000),ip=req.headers.get('CF-Connecting-IP')||'unknown';
 const bucket=await Promise.all([hash(env.ADMIN_LOCAL_PEPPER+':staff:'+scope+':ip:'+ip),hash(env.ADMIN_LOCAL_PEPPER+':staff:'+scope+':key:'+key)]);
 await env.DB.prepare('DELETE FROM admin_local_limits WHERE window<?').bind(w-1).run();
 const r=await env.DB.batch(bucket.map(x=>env.DB.prepare('INSERT INTO admin_local_limits(bucket,window,attempts) VALUES(?,?,1) ON CONFLICT(bucket,window) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind('staff:'+x,w)));
 return r[0].results[0].attempts>25||r[1].results[0].attempts>8;
}
async function staffLogin(req,env,b){
 const email=staffEmail(b.email);if(!email||email===ownerEmail(env)||!validPassword(b.password))return staffError();
 if(await staffRate(env,req,'login',email))return out({error:'too_many_attempts'},429);
 const r=await env.DB.prepare("SELECT a.password_hash,a.salt,t.encrypted_secret,t.last_counter FROM admin_local_accounts a JOIN admin_local_roles r ON r.email=a.email AND r.role='editor' AND r.enabled=1 JOIN admin_staff_settings f ON f.email=a.email JOIN admin_totp t ON t.email=a.email AND t.confirmed=1 WHERE a.email=? AND NOT EXISTS(SELECT 1 FROM admin_staff_invites i WHERE i.email=a.email)").bind(email).first();
 if(!r||!equal(await derive(b.password,r.salt,env.ADMIN_LOCAL_PEPPER),r.password_hash))return staffError();
 if(!b.code)return out({error:'code_required',rememberEligible:false},409);if(!/^\d{6}$/.test(b.code))return staffError();
 const counter=await matchCounter(await decryptSecret(env,email,r.encrypted_secret),b.code,Math.floor(Date.now()/1000),r.last_counter);if(counter===null)return staffError();
 const active="EXISTS(SELECT 1 FROM admin_local_roles r JOIN admin_staff_settings f ON f.email=r.email JOIN admin_local_accounts a ON a.email=r.email WHERE r.email=? AND r.role='editor' AND r.enabled=1 AND a.password_hash=? AND NOT EXISTS(SELECT 1 FROM admin_staff_invites i WHERE i.email=r.email))";
 const claim=await env.DB.prepare("UPDATE admin_totp SET last_counter=?,updated_at=unixepoch() WHERE email=? AND encrypted_secret=? AND confirmed=1 AND last_counter<? AND "+active).bind(counter,email,r.encrypted_secret,counter,email,r.password_hash).run();if(claim.meta.changes!==1)return staffError();
 const token=hex(random(32)),guard=active+" AND EXISTS(SELECT 1 FROM admin_totp WHERE email=? AND encrypted_secret=? AND confirmed=1 AND last_counter=?)",args=[email,r.password_hash,email,r.encrypted_secret,counter];
 const issue=await env.DB.batch([env.DB.prepare('DELETE FROM admin_secure_sessions WHERE expires_at<=unixepoch()'),env.DB.prepare('INSERT INTO admin_secure_sessions(token_hash,email,expires_at) SELECT ?,?,unixepoch()+28800 WHERE '+guard).bind(await hash(token),email,...args),env.DB.prepare('INSERT INTO admin_local_profile(email,last_login) SELECT ?,unixepoch() WHERE '+guard+' ON CONFLICT(email) DO UPDATE SET last_login=excluded.last_login').bind(email,...args)]);
 return issue[1].meta.changes===1?out({ok:true},200,{'Set-Cookie':sessionCookie(token,28800)}):staffError();
}
export function staffAllowed(req,who){
 if(who?.role!=='editor'||!['read','draft','full'].includes(who.permission))return false;
 const p=new URL(req.url).pathname;
 if(req.method==='GET')return ["/","/dashboard","/staging-adapter.mjs","/app/js/publication-policy.js","/qanun-admin.css","/v1/admin/session","/v1/admin/status","/v1/admin/entries","/v1/admin/entry","/v1/admin/history","/v1/admin/images","/v1/admin/image"].includes(p)||(who.permission==='full'&&["/archive","/mail","/mailbox-panel.mjs","/users","/user-admin-panel.mjs","/translator","/qanun-admin.js","/app/ghazali_all_100_plants_final.json","/v1/admin/archived","/v1/admin/mail","/v1/admin/translator","/v1/admin/accounts","/v1/admin/feedback","/v1/admin/professionals","/v1/admin/sections"].includes(p));
 if(req.method!=='POST')return false;
 if(who.permission==='full')return ["/v1/admin/drafts","/v1/admin/draft-update","/v1/admin/accounts","/v1/admin/archive-draft","/v1/admin/complete-import","/v1/admin/complete-preview","/v1/admin/correction-import","/v1/admin/correction-preview","/v1/admin/editorial-approve","/v1/admin/editorial-preview","/v1/admin/editorial-public-preview","/v1/admin/editorial-publish","/v1/admin/editorial-unpublish","/v1/admin/editorial-unpublish-list","/v1/admin/editorial-unpublish-preview","/v1/admin/feedback","/v1/admin/image","/v1/admin/image-archive","/v1/admin/image-update","/v1/admin/image-upload","/v1/admin/images","/v1/admin/import","/v1/admin/index-preview","/v1/admin/index-publish","/v1/admin/professionals","/v1/admin/publication","/v1/admin/restore-draft","/v1/admin/sections","/v1/admin/validate","/v1/admin/mail","/v1/admin/translator"].includes(p);
 return who.permission==='draft'&&['/v1/admin/drafts','/v1/admin/draft-update'].includes(p);
}
export async function staffProfile(env,identity){
 const r=await env.DB.prepare("SELECT a.created_at,COALESCE(NULLIF(p.display_name,''),f.display_name) AS display_name,p.last_login FROM admin_staff_settings f JOIN admin_local_accounts a ON a.email=f.email LEFT JOIN admin_local_profile p ON p.email=a.email WHERE a.email=?").bind(identity.email).first();
 return {exists:!!r,displayName:r?.display_name||'',emailVerified:false,localVerified:true,secureVerified:true,creationTime:r?.created_at?new Date(r.created_at*1000).toISOString():null,lastSignInTime:r?.last_login?new Date(r.last_login*1000).toISOString():null,role:'editor',permission:identity.permission};
}
export async function staffManagerApi(req,env,ctx){try{
 if(new URL(req.url).hostname!=='admin.ghazalikhazana.com')return out({error:'unauthorized'},401);
 const who=await secureAdminIdentity(req,env);if(!who||who.role!=='owner'||who.email!==ownerEmail(env))return out({error:'unauthorized'},403);
 if(req.method==='GET'){
 const rows=await env.DB.prepare("SELECT f.email,COALESCE(NULLIF(p.display_name,''),f.display_name) AS displayName,CASE WHEN f.full_access=1 THEN 'full' ELSE f.permission END AS permission,r.enabled,f.created_at,p.last_login AS lastLogin,CASE WHEN i.email IS NOT NULL THEN CASE WHEN i.expires_at>unixepoch() THEN 'invited' ELSE 'expired' END WHEN a.email IS NOT NULL AND t.confirmed=1 THEN 'ready' ELSE 'pending' END AS status FROM admin_staff_settings f JOIN admin_local_roles r ON r.email=f.email AND r.role='editor' LEFT JOIN admin_local_accounts a ON a.email=f.email LEFT JOIN admin_local_profile p ON p.email=f.email LEFT JOIN admin_totp t ON t.email=f.email LEFT JOIN admin_staff_invites i ON i.email=f.email ORDER BY f.created_at DESC,f.email LIMIT 500").all();
 return out({owner:who.email,accounts:rows.results});
 }
 if(req.method!=='POST')return out({error:'method_not_allowed'},405);
 if(!staffOrigin(req))return out({error:'origin_not_allowed'},403);
 let b;try{b=await readBody(req)}catch{return out({error:'invalid_request'},400)}
 const email=staffEmail(b?.email);if(!email||email===ownerEmail(env))return out({error:'invalid_account'},400);
 const action=b.action,existing=await env.DB.prepare("SELECT r.role,r.enabled,CASE WHEN f.full_access=1 THEN 'full' ELSE f.permission END AS permission FROM admin_local_roles r LEFT JOIN admin_staff_settings f ON f.email=r.email WHERE r.email=?").bind(email).first();
 const audit=(detail='')=>env.DB.prepare('INSERT INTO admin_staff_audit(id,actor_email,target_email,action,detail) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),who.email,email,action,detail);
 if(action==='create'){
 const display=staffName(b.name),permission=staffPermission(b.permission);if(!display||!permission)return out({error:'invalid_request'},400);
 if(existing||await env.DB.prepare('SELECT 1 FROM admin_local_accounts WHERE email=?').bind(email).first())return out({error:'account_exists'},409);
 const token=hex(random(32));await env.DB.batch([env.DB.prepare("INSERT INTO admin_local_roles(email,role,enabled) VALUES(?,'editor',1)").bind(email),env.DB.prepare('INSERT INTO admin_staff_settings(email,display_name,permission,created_by,full_access) VALUES(?,?,?,?,?)').bind(email,display,permission==='full'?'draft':permission,who.email,permission==='full'?1:0),env.DB.prepare('INSERT INTO admin_staff_invites(email,token_hash,expires_at) VALUES(?,?,unixepoch()+86400)').bind(email,await hash(token)),audit(permission)]);
 return out({ok:true,invitation:'/admin-invite#'+token},201);
 }
 if(!existing||existing.role!=='editor'||!staffPermission(existing.permission))return out({error:'not_found'},404);
 if(action==='permission'){
 const permission=staffPermission(b.permission);if(!permission)return out({error:'invalid_request'},400);
 await env.DB.batch([env.DB.prepare('UPDATE admin_staff_settings SET permission=?,full_access=? WHERE email=?').bind(permission==='full'?'draft':permission,permission==='full'?1:0,email),env.DB.prepare('DELETE FROM admin_secure_sessions WHERE email=?').bind(email),audit(permission)]);return out({ok:true});
 }
 if(action==='disable'||action==='enable'){
 const enabled=action==='enable'?1:0;
 await env.DB.batch([env.DB.prepare("UPDATE admin_local_roles SET enabled=? WHERE email=? AND role='editor'").bind(enabled,email),env.DB.prepare('DELETE FROM admin_secure_sessions WHERE email=?').bind(email),...(enabled?[]:[env.DB.prepare('DELETE FROM admin_staff_invites WHERE email=?').bind(email)]),audit()]);return out({ok:true});
 }
 if(action==='reinvite'){
 if(!existing.enabled)return out({error:'account_disabled'},409);
 const token=hex(random(32));await env.DB.batch([env.DB.prepare('DELETE FROM admin_secure_sessions WHERE email=?').bind(email),env.DB.prepare('DELETE FROM admin_totp WHERE email=?').bind(email),env.DB.prepare('DELETE FROM admin_local_sessions WHERE email=?').bind(email),env.DB.prepare('INSERT INTO admin_staff_invites(email,token_hash,expires_at) VALUES(?,?,unixepoch()+86400) ON CONFLICT(email) DO UPDATE SET token_hash=excluded.token_hash,expires_at=excluded.expires_at,pending_password_hash=NULL,pending_salt=NULL,pending_secret=NULL,pending_expires=NULL,created_at=unixepoch()').bind(email,await hash(token)),audit()]);return out({ok:true,invitation:'/admin-invite#'+token});
 }
 return out({error:'invalid_action'},400)
 }catch{return out({error:'unavailable'},503)}}
export async function staffEnrollmentApi(req,env){try{
 if(req.method!=='POST')return out({error:'method_not_allowed'},405);
 if(!staffOrigin(req))return out({error:'origin_not_allowed'},403);
 if(!env.ADMIN_LOCAL_PEPPER)return out({error:'unavailable'},503);
 let b;try{b=await readBody(req)}catch{return out({error:'invalid_request'},400)}
 if(!b||!/^[a-f0-9]{64}$/.test(b.token||'')||!['begin','confirm'].includes(b.action)||typeof b.password!=='string'||b.password.length<8||b.password.length>128)return out({error:'invalid_request'},400);
 const tokenHash=await hash(b.token);
 if(await staffRate(env,req,'enroll-'+b.action,tokenHash))return out({error:'too_many_attempts'},429);
 const i=await env.DB.prepare("SELECT i.*,f.display_name FROM admin_staff_invites i JOIN admin_staff_settings f ON f.email=i.email JOIN admin_local_roles r ON r.email=i.email AND r.role='editor' AND r.enabled=1 WHERE i.token_hash=? AND i.expires_at>unixepoch()").bind(tokenHash).first();if(!i||i.email===ownerEmail(env))return out({error:'expired'},410);
 if(b.action==='begin'){
 if(b.password!==b.confirm)return out({error:'invalid_request'},400);
 const salt=hex(random(16)),ph=await derive(b.password,salt,env.ADMIN_LOCAL_PEPPER),secret=random(20),encrypted=await encryptSecret(env,i.email,secret);
 const r=await env.DB.prepare("UPDATE admin_staff_invites SET pending_password_hash=?,pending_salt=?,pending_secret=?,pending_expires=unixepoch()+600 WHERE token_hash=? AND expires_at>unixepoch() AND EXISTS(SELECT 1 FROM admin_local_roles WHERE email=admin_staff_invites.email AND role='editor' AND enabled=1)").bind(ph,salt,encrypted,tokenHash).run();
 if(r.meta.changes!==1)return out({error:'expired'},410);
 const key=base32(secret);return out({secret:key,uri:'otpauth://totp/'+encodeURIComponent('Ghazali Khazana:'+i.email)+'?secret='+key+'&issuer='+encodeURIComponent('Ghazali Khazana')+'&algorithm=SHA1&digits=6&period=30'});
 }
 const now=Math.floor(Date.now()/1000);if(!i.pending_secret||!i.pending_salt||!i.pending_password_hash||i.pending_expires<=now)return out({error:'expired'},410);
 if(!equal(await derive(b.password,i.pending_salt,env.ADMIN_LOCAL_PEPPER),i.pending_password_hash))return staffError();
 const count=await matchCounter(await decryptSecret(env,i.email,i.pending_secret),b.code,now);if(count===null)return staffError();
 const guard="EXISTS(SELECT 1 FROM admin_staff_invites i JOIN admin_local_roles r ON r.email=i.email AND r.role='editor' AND r.enabled=1 WHERE i.email=? AND i.token_hash=? AND i.pending_password_hash=? AND i.pending_secret=? AND i.expires_at>unixepoch() AND i.pending_expires>unixepoch())",args=[i.email,tokenHash,i.pending_password_hash,i.pending_secret],session=hex(random(32));
 const result=await env.DB.batch([
 env.DB.prepare('INSERT INTO admin_local_accounts(email,password_hash,salt) SELECT ?,?,? WHERE '+guard+' ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash,salt=excluded.salt').bind(i.email,i.pending_password_hash,i.pending_salt,...args),
 env.DB.prepare('INSERT INTO admin_local_profile(email,display_name,last_login) SELECT ?,?,unixepoch() WHERE '+guard+" ON CONFLICT(email) DO UPDATE SET display_name=CASE WHEN admin_local_profile.display_name='' THEN excluded.display_name ELSE admin_local_profile.display_name END,last_login=excluded.last_login").bind(i.email,i.display_name,...args),
 env.DB.prepare('INSERT INTO admin_totp(email,encrypted_secret,confirmed,pending_expires,last_counter) SELECT ?,?,1,0,? WHERE '+guard+' ON CONFLICT(email) DO UPDATE SET encrypted_secret=excluded.encrypted_secret,confirmed=1,pending_expires=0,last_counter=excluded.last_counter,updated_at=unixepoch()').bind(i.email,i.pending_secret,count,...args),
 env.DB.prepare('DELETE FROM admin_secure_sessions WHERE email=? AND '+guard).bind(i.email,...args),
 env.DB.prepare('INSERT INTO admin_secure_sessions(token_hash,email,expires_at) SELECT ?,?,unixepoch()+28800 WHERE '+guard).bind(await hash(session),i.email,...args),
 env.DB.prepare("INSERT INTO admin_staff_audit(id,actor_email,target_email,action) SELECT ?,?,?,'activated' WHERE "+guard).bind(crypto.randomUUID(),i.email,i.email,...args),
 env.DB.prepare('DELETE FROM admin_staff_invites WHERE token_hash=? AND '+guard).bind(tokenHash,...args)]);
 if(result[4].meta.changes!==1||result[6].meta.changes!==1)return out({error:'expired'},410);
 return out({ok:true},200,{'Set-Cookie':sessionCookie(session,28800)});
 }catch{return out({error:'unavailable'},503)}}

// Refresh the persistent cookie attributes without extending the server-side session.
export function existingSecureCookie(req,identity,now=Math.floor(Date.now()/1000)){
 const t=tokenOf(req),age=Number(identity?.expiresAt)-now;
 if(!t||identity?.method!=='local'||!Number.isSafeInteger(age)||age<=0||age>28800)return null;
 return sessionCookie(t,age);
}
