const out=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
async function derive(password,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256)));
}
const SECONDARY_EMAIL='habibrm18@gmail.com';
const page=`<!doctype html><html lang="ps" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>د غزالي مستقل حساب</title><style>body{font:16px system-ui;max-width:520px;margin:8vh auto;padding:20px;background:#f1f6f0;color:#173e30}main{background:white;border:1px solid #cddccc;border-radius:16px;padding:24px}label{display:block;margin:18px 0}input{display:block;box-sizing:border-box;width:100%;padding:12px;margin-top:6px;font:inherit}button{padding:12px;background:#176047;color:white;border:0;border-radius:8px;font:inherit}p{line-height:1.7}</style><main><h1>مستقل حساب جوړول</h1><p>تاسې د Cloudflare Access له لارې تایید سوي یاست. پاسورډ دلته خپله وټاکئ؛ یوازې خوندي hash یې ساتل کېږي.</p><form id="setup"><label>نوم<input name="name" autocomplete="name" maxlength="60" required></label><label>نوی پاسورډ<input name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><label>پاسورډ بیا ولیکئ<input name="confirm" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><button>حساب جوړ کړه</button></form><p id="message" role="status"></p><p><a href="/dashboard">اډمین ډشبورډ</a> · <a href="/owner-account?secondary=1">دوهم ایمیل حساب</a></p></main><script>const f=document.querySelector('#setup'),m=document.querySelector('#message');fetch('/v1/admin/owner-account',{cache:'no-store'}).then(r=>r.json()).then(x=>{const secondary=new URL(location.href).searchParams.get('secondary')==='1';if(secondary){if(!x.exists){f.hidden=true;m.textContent='لومړی د مالک اصلي حساب جوړ کړئ.';return}document.querySelector('h1').textContent='دوهم مستقل حساب';f.dataset.action=x.secondaryExists?'reset_secondary':'create_secondary';f.querySelector('button').textContent=x.secondaryExists?'د دوهم حساب پاسورډ بیا وټاکه':'دوهم حساب جوړ کړه';m.textContent='دوهم ایمیل: habibrm18@gmail.com · پاسورډ دلته خپله وټاکئ.';return}if(x.exists){f.dataset.action='reset';f.querySelector('button').textContent='پاسورډ بیا وټاکه';m.textContent='مستقل حساب جوړ سوی. که پاسورډ مو هېر کړی وي، دلته یې د Cloudflare Access له تایید وروسته بیا ټاکلای سئ.'}}).catch(()=>m.textContent='اتصال ناکام سو');f.onsubmit=async e=>{e.preventDefault();const d=new FormData(f);if(d.get('password')!==d.get('confirm')){m.textContent='پاسورډونه برابر نه دي';return}const password=d.get('password'),name=d.get('name');f.querySelector('button').disabled=true;try{const r=await fetch('/v1/admin/owner-account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password,name,action:f.dataset.action||'create'}),cache:'no-store',credentials:'same-origin'});const x=await r.json();if(!r.ok)throw Error(x.error||'خطا');f.reset();f.hidden=true;m.textContent='پاسورډ خوندي ثبت سو. په موبایل اپ کې د خپل تایید سوي ایمیل او ټاکلي پاسورډ په وسیله ننوتل وکړئ.'}catch(err){m.textContent='حساب جوړ نه سو: '+err.message;f.querySelector('button').disabled=false}};</script></html>`;
export async function ownerAccount(request,env,actor){
 const url=new URL(request.url);
 if(!env.DB||!env.ADMIN_EMAIL||!emailPattern.test(env.ADMIN_EMAIL)||actor?.id!==env.ADMIN_EMAIL.toLowerCase())return out({error:'unauthorized'},401);
 if(request.method==='GET'){
  if(url.pathname==='/owner-account')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'"}});
  const [user,secondary]=await Promise.all([env.DB.prepare('SELECT id FROM app_accounts WHERE email=?').bind(actor.id).first(),env.DB.prepare('SELECT id FROM app_accounts WHERE email=?').bind(SECONDARY_EMAIL).first()]);
  return out({exists:!!user,secondaryExists:!!secondary,email:actor.id});
 }
 if(request.method!=='POST'||url.pathname!=='/v1/admin/owner-account')return out({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return out({error:'origin_not_allowed'},403);
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return out({error:'invalid_content_type'},415);
 if(Number(request.headers.get('Content-Length')||0)>1024)return out({error:'body_too_large'},413);
 let body;try{const raw=await request.text();if(raw.length>1024)return out({error:'body_too_large'},413);body=JSON.parse(raw)}catch{return out({error:'invalid_json'},400)}
 const password=body?.password,name=typeof body?.name==='string'?body.name.trim():null;
 if(typeof password!=='string'||password.length<8||password.length>128||typeof name!=='string'||name.length<1||name.length>60)return out({error:'invalid_input'},400);
 const salt=crypto.getRandomValues(new Uint8Array(16)),passwordHash=await derive(password,salt),id=crypto.randomUUID();
 if(body.action==='create_secondary'||body.action==='reset_secondary'){
  const owner=await env.DB.prepare('SELECT id FROM app_accounts WHERE email=? AND disabled=0').bind(actor.id).first();
  if(!owner)return out({error:'owner_account_required'},403);
  if(body.action==='create_secondary'){
   const created=await env.DB.prepare('INSERT INTO app_accounts(id,email,display_name,password_hash,password_salt,password_iterations,email_verified) SELECT ?,?,?,?,?,100000,1 WHERE NOT EXISTS (SELECT 1 FROM app_accounts WHERE email=?)').bind(id,SECONDARY_EMAIL,name,passwordHash,hex(salt),SECONDARY_EMAIL).run();
   return out({ok:created.meta.changes===1},created.meta.changes===1?201:409);
  }
  const second=await env.DB.prepare('SELECT id FROM app_accounts WHERE email=? AND disabled=0').bind(SECONDARY_EMAIL).first();
  if(!second)return out({error:'account_not_found'},404);
  const reset=await env.DB.batch([
   env.DB.prepare('UPDATE app_accounts SET password_hash=?,password_salt=?,password_iterations=100000,updated_at=unixepoch() WHERE id=? AND email=? AND disabled=0').bind(passwordHash,hex(salt),second.id,SECONDARY_EMAIL),
   env.DB.prepare('DELETE FROM app_sessions WHERE account_id=?').bind(second.id),
   env.DB.prepare('DELETE FROM app_service_tokens WHERE account_id=?').bind(second.id)
  ]);
  return out({ok:reset[0].meta.changes===1},reset[0].meta.changes===1?200:409);
 }
 if(body.action==='reset'){
  const existing=await env.DB.prepare('SELECT id FROM app_accounts WHERE email=? AND disabled=0').bind(actor.id).first();
  if(!existing)return out({error:'account_not_found'},404);
  const updated=await env.DB.batch([
   env.DB.prepare('UPDATE app_accounts SET password_hash=?,password_salt=?,password_iterations=100000,updated_at=unixepoch() WHERE id=? AND email=? AND disabled=0').bind(passwordHash,hex(salt),existing.id,actor.id),
   env.DB.prepare('DELETE FROM app_sessions WHERE account_id=?').bind(existing.id),
   env.DB.prepare('DELETE FROM app_service_tokens WHERE account_id=?').bind(existing.id)
  ]);
  return out({ok:updated[0].meta.changes===1},updated[0].meta.changes===1?200:409);
 }
 if(body.action&&body.action!=='create')return out({error:'invalid_action'},400);
 const result=await env.DB.batch([
  env.DB.prepare("INSERT INTO app_accounts(id,email,display_name,password_hash,password_salt,password_iterations,email_verified) SELECT ?,?,?,?,?,100000,1 WHERE NOT EXISTS (SELECT 1 FROM app_accounts WHERE email=?)").bind(id,actor.id,name,passwordHash,hex(salt),actor.id),
  env.DB.prepare("INSERT INTO app_professional_access(account_id,status,approved_by) SELECT id,'approved',? FROM app_accounts WHERE email=? ON CONFLICT(account_id) DO NOTHING").bind(actor.id,actor.id)
 ]);
 if(result[0].meta.changes!==1)return out({error:'account_exists_use_login'},409);
 return out({ok:true},201);
}
