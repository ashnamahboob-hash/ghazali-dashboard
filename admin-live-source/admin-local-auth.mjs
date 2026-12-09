// Phase one: separate owner-only enrollment and local session verification behind Access.
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const unhex=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
const hash=async v=>hex(await crypto.subtle.digest('SHA-256',enc.encode(v)));
const equal=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0};
const out=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...extra}});
const cookieName='__Host-gk-admin-local';
const cookie=(token,maxAge)=>cookieName+'='+token+'; Path=/; Max-Age='+maxAge+'; Secure; HttpOnly; SameSite=Strict';
function owner(env,identity){return typeof env.ADMIN_EMAIL==='string'&&typeof identity?.email==='string'&&identity.email.toLowerCase()===env.ADMIN_EMAIL.toLowerCase()?identity.email.toLowerCase():null}
async function derive(password,salt,pepper){const h=await crypto.subtle.importKey('raw',enc.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);const input=await crypto.subtle.sign('HMAC',h,enc.encode(password));const k=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:100000},k,256))}
const validPassword=p=>typeof p==='string'&&p.length>=8&&p.length<=128;
const escapeHtml=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sessionToken=req=>{const values=(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(cookieName+'='));const t=values.length===1?values[0].slice(cookieName.length+1):'';return /^[a-f0-9]{64}$/.test(t)?t:null};
export async function localAdminSession(req,env,identity){const email=owner(env,identity),token=sessionToken(req);if(!email||!token)return false;return !!await env.DB.prepare('SELECT 1 AS valid FROM admin_local_sessions WHERE token_hash=? AND email=? AND expires_at>unixepoch()').bind(await hash(token),email).first()}
export async function localAdminProfile(req,env,identity){
 const email=owner(env,identity);if(!email)return null;
 const row=await env.DB.prepare('SELECT a.created_at,p.display_name,p.last_login FROM admin_local_accounts a LEFT JOIN admin_local_profile p ON p.email=a.email WHERE a.email=?').bind(email).first();
 return {exists:!!row,displayName:row?.display_name||'',emailVerified:true,localVerified:await localAdminSession(req,env,identity),creationTime:row?.created_at?new Date(row.created_at*1000).toISOString():null,lastSignInTime:row?.last_login?new Date(row.last_login*1000).toISOString():null,role:'owner'};
}
export async function localAdminApi(req,env,identity){try{
 const email=owner(env,identity);if(!email)return out({error:'unauthorized'},401);
 if(req.method==='GET'){const exists=await env.DB.prepare('SELECT email FROM admin_local_accounts WHERE email=?').bind(email).first();return out({exists:!!exists,verified:await localAdminSession(req,env,identity)})}
 if(req.method!=='POST')return out({error:'method_not_allowed'},405);
 const url=new URL(req.url);if(req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return out({error:'origin_not_allowed'},403);
 if(!env.ADMIN_LOCAL_PEPPER)return out({error:'unavailable'},503);
 if(Number(req.headers.get('Content-Length')||0)>2048)return out({error:'invalid_request'},400);
 let b;try{const raw=await req.text();if(raw.length>2048)return out({error:'invalid_request'},400);b=JSON.parse(raw)}catch{return out({error:'invalid_request'},400)}
 if(b.action==='profile'){
  if(!await localAdminSession(req,env,identity))return out({error:'لومړی په مستقل اداري حساب ننوځئ.'},403);
  const name=typeof b.name==='string'?b.name.trim():'';
  if(!name||name.length>100||/[\u0000-\u001f\u007f]/.test(name))return out({error:'invalid_name'},400);
  await env.DB.prepare("INSERT INTO admin_local_profile(email,display_name) VALUES (?,?) ON CONFLICT(email) DO UPDATE SET display_name=excluded.display_name").bind(email,name).run();
  return out({ok:true,displayName:name});
 }
 if(b.action==='logout'){const t=sessionToken(req);if(t)await env.DB.prepare('DELETE FROM admin_local_sessions WHERE token_hash=? AND email=?').bind(await hash(t),email).run();return out({ok:true},200,{'Set-Cookie':cookie('',0)})}
 if(!['setup','login'].includes(b.action)||typeof b.email!=='string'||b.email.toLowerCase()!==email||!validPassword(b.password))return out({error:'invalid_credentials'},400);
 const window=Math.floor(Date.now()/900000);
 await env.DB.prepare('DELETE FROM admin_local_attempts WHERE window<?').bind(window-1).run();
 const attempt=await env.DB.prepare('INSERT INTO admin_local_attempts(email,window,attempts) VALUES (?,?,1) ON CONFLICT(email,window) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(email,window).first();
 if(attempt.attempts>5)return out({error:'too_many_attempts'},429);
 const row=await env.DB.prepare('SELECT password_hash,salt FROM admin_local_accounts WHERE email=?').bind(email).first();
 if(b.action==='setup'){
  if(row)return out({error:'account_exists'},409);
  if(b.password!==b.confirm)return out({error:'password_mismatch'},400);
  const salt=rand(16),passwordHash=await derive(b.password,salt,env.ADMIN_LOCAL_PEPPER);
  const r=await env.DB.prepare('INSERT INTO admin_local_accounts(email,password_hash,salt) VALUES (?,?,?) ON CONFLICT(email) DO NOTHING').bind(email,passwordHash,salt).run();
  return out({ok:r.meta.changes===1},r.meta.changes===1?201:409);
 }
 if(!row||!equal(await derive(b.password,row.salt,env.ADMIN_LOCAL_PEPPER),row.password_hash))return out({error:'invalid_credentials'},401);
 const token=rand(32);
 await env.DB.batch([env.DB.prepare('DELETE FROM admin_local_sessions WHERE expires_at<=unixepoch()'),env.DB.prepare('INSERT INTO admin_local_sessions(token_hash,email,expires_at) VALUES (?,?,unixepoch()+28800)').bind(await hash(token),email),env.DB.prepare('INSERT INTO admin_local_profile(email,last_login) VALUES (?,unixepoch()) ON CONFLICT(email) DO UPDATE SET last_login=excluded.last_login').bind(email)]);
 return out({ok:true},200,{'Set-Cookie':cookie(token,28800)});
 }catch{return out({error:'unavailable'},503)}}
export async function renderLocalAdminLogin(source,env,identity){
 const email=owner(env,identity);if(!email)return out({error:'unauthorized'},401);
 const row=await env.DB.prepare('SELECT email FROM admin_local_accounts WHERE email=?').bind(email).first(),setup=!row;
 const start=source.indexOf('<div id="login">'),end=source.indexOf('<div id="app">',start);if(start<0||end<0)throw Error('login form unavailable');
 let form=source.slice(start,end);
 const em='<input id="em" type="email" placeholder="Email" dir="ltr">';
 const pw='<input id="pw" type="password" placeholder="Password" dir="ltr">';
 if(!form.includes(em)||!form.includes(pw))throw Error('login inputs unavailable');
 form=form.replace(/<svg class="lg"[\s\S]*?<\/svg>/,'<img class="lg" src="https://ghazalikhazana.com/ghazali-logo.png" alt="غزالي خزانه">');
 form=form.replace(em,'<input id="em" type="email" autocomplete="username" aria-label="ایمیل" dir="ltr" readonly value="'+escapeHtml(email)+'">').replace(pw,'<input id="pw" type="password" placeholder="'+(setup?'نوی پټ نوم':'پټ نوم')+'" aria-label="پټ نوم" autocomplete="'+(setup?'new-password':'current-password')+'" dir="ltr" minlength="8" maxlength="128" required>'+(setup?'<input id="pw2" type="password" placeholder="پټ نوم بیا ولیکئ" aria-label="پټ نوم بیا ولیکئ" autocomplete="new-password" dir="ltr" minlength="8" maxlength="128" required>':''));
 form=form.replace(/<div style="text-align:center;margin:12px 0[^>]*>یا<\/div><button id="google-go"[\s\S]*?<\/button>/,'');
 form=form.replace('>ننوتل</button>',setup?'>حساب جوړ کړه</button>':'>ننوتل</button>').replace('<p class="tg">ایډمین ننوتنه</p>','<p class="tg">'+(setup?'مستقل اداري حساب جوړول':'مستقل اداري ننوتنه')+'</p>');
 form=form.replace('<p id="lerr"','<p class="login-note">'+(setup?'لږ تر لږه ۸ توري یا اوږده ځانګړې پاسفریز وټاکئ.':'د خپل مستقل اداري حساب پټ نوم ولیکئ.')+'</p><p id="lerr"');
 form=form.replace(/<\/div>\s*$/,'<a class="back-link" href="/dashboard">بېرته ډیشبورډ ته</a></div>');
 const client='const setup='+JSON.stringify(setup)+';'+"const $=id=>document.getElementById(id),b=$('go'),p=$('pw'),m=$('lerr');async function submit(){if(b.disabled)return;const password=p.value,confirm=$('pw2')?.value;if(password.length<8){m.textContent='پټ نوم باید لږ تر لږه ۸ توري ولري.';return}if(setup&&password!==confirm){m.textContent='دواړه پټ نومونه برابر نه دي.';return}b.disabled=true;m.textContent='تصدیق کېږي…';try{const r=await fetch('/v1/admin/independent-login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action:setup?'setup':'login',email:$('em').value,password,confirm})});const x=await r.json();if(!r.ok){m.textContent=x.error==='too_many_attempts'?'ډېرې هڅې وسوې؛ ۱۵ دقیقې وروسته هڅه وکړئ.':x.error==='invalid_credentials'?'پټ نوم سم نه دی.':'عملیه بشپړه نه سوه.';return}p.value='';if($('pw2'))$('pw2').value='';location.replace(setup?'/dashboard?admin-login=1':'/dashboard?admin-session=1')}catch{m.textContent='اتصال ناکام سو.'}finally{b.disabled=false}}b.onclick=submit;document.addEventListener('keydown',e=>{if(e.key==='Enter'&&['pw','pw2'].includes(e.target.id)){e.preventDefault();submit()}});";
 const css="*{box-sizing:border-box}html,body{margin:0;background:#f5f6f1;color:#174a38;font:16px/1.8 \"Noto Naskh Arabic\",\"Segoe UI\",Tahoma,sans-serif}#login{max-width:430px;padding:34px 30px;margin:8vh auto;border:1px solid #e0e6d8;border-top:4px solid #b58e42;border-radius:16px;background:white;box-shadow:0 18px 55px #14382b0b;text-align:center}#login .lg{width:70px;height:auto;object-fit:contain}#login h2{font-size:24px;color:#174b3c;margin:15px 0 4px}#login .tg{font-size:14px;color:#8b7951;margin:5px 0 22px}#login input{display:block;width:100%;border:1px solid #dfe6da;border-radius:9px;padding:12px 16px;font:inherit;margin:9px 0;color:#222;background:#fff}#login input[readonly]{background:#f3f6f3}#go{min-height:47px;border-radius:9px;background:#174b3c;color:white;border:0;font:inherit;font-weight:700;cursor:pointer}#go:disabled{opacity:.6}.login-note,.back-link{color:#526b60;font-size:13px}#lerr{color:#a83b31!important;min-height:24px}@media(max-width:480px){#login{margin:6vh 14px;padding:25px 19px}}";
 return new Response('<!doctype html><html lang="ps" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>غزالي خزانه — اداري ننوتنه</title><style>'+css+'</style></head><body>'+form+'<script>'+client+'</script></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private,no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; img-src https://ghazalikhazana.com; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'"}});
}
