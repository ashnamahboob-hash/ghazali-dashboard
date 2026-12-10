const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export async function manage(request,env,actor){
 const u=new URL(request.url),p=u.pathname;
 if(request.method==='GET'){
 if(p.endsWith('/feedback')){const r=await env.DB.prepare("SELECT f.id,f.entry_code,f.kind,f.body,f.language,f.status,f.created_at,a.email,a.display_name FROM app_feedback f JOIN app_accounts a ON a.id=f.account_id ORDER BY f.created_at DESC LIMIT 100").all();return json({records:r.results,canDelete:actor.role==='owner'})}
 if(p.endsWith('/accounts')){const r=await env.DB.prepare("SELECT id,email,display_name,email_verified,disabled,created_at FROM app_accounts ORDER BY created_at DESC LIMIT 200").all();return json({records:r.results.map(x=>({...x,owner:x.email.toLowerCase()===actor.id}))})}
 if(p.endsWith('/professionals')){const r=await env.DB.prepare("SELECT g.account_id,g.status,g.updated_at,a.email,a.display_name,d.details_json FROM app_professional_access g JOIN app_accounts a ON a.id=g.account_id LEFT JOIN app_professional_details d ON d.account_id=g.account_id ORDER BY g.updated_at DESC LIMIT 100").all();return json({records:r.results.map(({details_json,...x})=>({...x,details:JSON.parse(details_json||'{}')}))})}
 }
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==u.origin)return json({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let b;try{const t=await request.text();if(t.length>4096)throw Error();b=JSON.parse(t)}catch{return json({error:'invalid_request'},400)}
 if(typeof b.id!=='string'||!/^[a-f0-9-]{36}$/.test(b.id))return json({error:'invalid_id'},400);
 if(p.endsWith('/accounts')){
  if(typeof b.disabled!=='boolean'||typeof b.expected!=='boolean')return json({error:'invalid_status'},400);
  const r=await env.DB.prepare('UPDATE app_accounts SET disabled=?,updated_at=unixepoch() WHERE id=? AND disabled=? AND email<>?').bind(b.disabled?1:0,b.id,b.expected?1:0,actor.id).run();
  if(r.meta.changes===1&&b.disabled)await env.DB.batch([env.DB.prepare('DELETE FROM app_sessions WHERE account_id=?').bind(b.id),env.DB.prepare('DELETE FROM app_service_tokens WHERE account_id=?').bind(b.id)]);
  return json({ok:r.meta.changes===1},r.meta.changes===1?200:409);
 }
 if(p.endsWith('/feedback')){
 if(b.action==='delete'){
  if(actor.role!=='owner')return json({error:'permission_denied'},403);
  if(!['new','reviewed','approved','rejected'].includes(b.expected))return json({error:'invalid_status'},400);
  const r=await env.DB.prepare('DELETE FROM app_feedback WHERE id=? AND status=?').bind(b.id,b.expected).run();
  return json({ok:r.meta.changes===1},r.meta.changes===1?200:409);
 }
 if(!['new','reviewed','approved','rejected'].includes(b.status))return json({error:'invalid_status'},400);
 const r=await env.DB.prepare('UPDATE app_feedback SET status=? WHERE id=? AND status=?').bind(b.status,b.id,b.expected).run();return json({ok:r.meta.changes===1},r.meta.changes===1?200:409);
 }
 if(p.endsWith('/professionals')){
 if(!['approved','rejected','revoked'].includes(b.status))return json({error:'invalid_status'},400);
 const r=await env.DB.prepare("UPDATE app_professional_access SET status=?,approved_by=?,updated_at=unixepoch() WHERE account_id=? AND status=? AND EXISTS(SELECT 1 FROM app_accounts WHERE id=? AND email_verified=1 AND disabled=0)").bind(b.status,actor.id,b.id,b.expected,b.id).run();return json({ok:r.meta.changes===1},r.meta.changes===1?200:409);
 }
 return json({error:'not_found'},404);
}
export const page=`<!doctype html><html lang="ps" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>غزالي — د کاروونکو اداره</title><style>body{font:16px system-ui;background:#eff5ef;color:#173e30;max-width:1000px;margin:30px auto;padding:16px}article{background:white;border:1px solid #cadace;border-radius:14px;padding:18px;margin:12px 0}button,a{padding:9px 12px;margin:4px;color:#174a38}button{cursor:pointer}p{white-space:pre-wrap;overflow-wrap:anywhere}</style><a href="/dashboard">اصلي ډشبورډ</a><h1>د کاروونکو اداره</h1><button id="f">نظرونه</button><button id="p">مسلکي غوښتنلیکونه</button><button id="a">حسابونه</button><main id="out"></main><script type="module">
const out=document.getElementById('out');let mode='feedback';
async function load(){out.textContent='...';try{const r=await fetch('/v1/admin/'+mode,{cache:'no-store'});if(!r.ok)throw Error(r.status);const j=await r.json();out.replaceChildren();if(!j.records.length)out.textContent='تر اوسه ثبت نسته';for(const x of j.records){const a=document.createElement('article');if(mode==='accounts'){for(const v of [x.display_name,x.email,x.email_verified?'ایمیل تایید سوی':'ایمیل ناتایید',x.disabled?'بند':'فعال']){const p=document.createElement('p');p.textContent=v;a.append(p)}if(!x.owner){const b=document.createElement('button');b.textContent=x.disabled?'حساب فعال کړه':'حساب بند کړه';b.onclick=async()=>{if(!confirm(b.textContent+'؟'))return;b.disabled=true;try{const r=await fetch('/v1/admin/accounts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:x.id,disabled:!x.disabled,expected:!!x.disabled})});if(!r.ok)throw Error(r.status);await load()}catch{alert('بدلون خوندي نه سو');b.disabled=false}};a.append(b)}out.append(a);continue}for(const v of [x.display_name,x.email,x.status,x.entry_code,x.kind,x.body,...Object.values(x.details||{})]){if(v){const p=document.createElement('p');p.textContent=v;a.append(p)}}for(const s of mode==='feedback'?['reviewed','approved','rejected']:['approved','rejected','revoked']){const b=document.createElement('button');b.textContent=({reviewed:'وکتل سو',approved:'تایید',rejected:'رد',revoked:'اجازه لغوه'})[s];b.onclick=async()=>{if(!confirm(b.textContent+'؟'))return;b.disabled=true;try{const r=await fetch('/v1/admin/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:x.id||x.account_id,status:s,expected:x.status})});if(!r.ok)throw Error(r.status);await load()}catch(e){alert('بدلون خوندي نه سو');b.disabled=false}};a.append(b)}out.append(a)}}catch(e){out.textContent='اتصال ناکام: '+e.message}}
document.getElementById('f').onclick=()=>{mode='feedback';load()};document.getElementById('p').onclick=()=>{mode='professionals';load()};document.getElementById('a').onclick=()=>{mode='accounts';load()};load();
</script></html>`;
