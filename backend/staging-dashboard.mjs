import admin from './admin-worker.mjs';
import original from './dashboard.html';
import adapter from './staging-adapter.txt';
import policy from './publication-policy.txt';
import css from './qanun-admin-css.txt';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const json=(data,status=200)=>Response.json(data,{status,headers});
const content=(body,type)=>new Response(body,{headers:{...headers,'Content-Type':type}});
const html=(body)=>new Response(body,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; connect-src 'self'; img-src 'self' data: blob:; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"}});
export function dashboardTemplate(source){
 const start=source.indexOf('import {initializeApp} from "https://www.gstatic.com/firebasejs/');
 const end=source.indexOf('const $=s=>',start);
 if(start<0||end<0)throw Error('Dashboard import boundary changed');
 let s=source.slice(0,start)+`import {initializeApp,getAuth,signInWithEmailAndPassword,signInWithPopup,signInWithRedirect,getRedirectResult,GoogleAuthProvider,onAuthStateChanged,signOut,updateProfile,getFirestore,collection,collectionGroup,doc,getDoc,getDocs,setDoc,deleteDoc,addDoc,query,orderBy,limit,serverTimestamp,writeBatch,deleteField} from "/staging-adapter.mjs";\nconst CFG={apiKey:"STAGING"};\n`+source.slice(end);
 const old="!['qIQhtAaHJveMzMYPW7w0lWeeywo1', '9eZnG5jrvmfrXiVPUYwOaDVI1E82'].includes(u.uid)";
 if(!s.includes(old))throw Error('Dashboard auth boundary changed');
 s=s.replace(old,'!u.accessVerified').replace(":'Firebase';};",":'Cloudflare Access';};").replace('Firebase UID','Access identity').replace('<span>ایډمین ډیشبورډ</span>','<span>ایډمین ډیشبورډ · Staging / یوازې لوستل</span>');
 s=s.replace('function secPage(){','function secPage(){if(sec!=="lib"){const t=$("#ed");t.textContent="دا برخه لا Cloudflare ته نه ده انتقال سوې؛ پخواني معلومات خوندي دي.";return;}');
 s=s.replace("fbLoadAll().then(()=>secBar()).catch(e=>console.error('Secondary dashboard data failed',e))","secBar()");
 s=s.replace('<link rel="manifest" href="dashboard.webmanifest">','');
 s=s.replace('<script type="module">','<script type="module">');
 s=s.replace('</body>',`<script>document.addEventListener('DOMContentLoaded',()=>{for(const id of ['em','pw','go','google-go','new','language-migration','syn','rcb','imp','fixd','clear-book','seedf','imgf']){const e=document.getElementById(id);if(e)e.disabled=true;}document.getElementById('lerr').textContent='Cloudflare Access · یوازې لوستل';});</script></body>`);
 const replaceBetween=(a,b,v)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('Dashboard integration boundary changed: '+a);s=s.slice(0,i)+v+s.slice(j)};
 s=s.replace('deleteField} from "/staging-adapter.mjs"','deleteField,canWrite,createDraft,updateDraft,validateBatch,importBatch,getHistory} from "/staging-adapter.mjs"');
 s=s.replace("if(h.fields)delete h.fields.ar;return h;","return h;");
 replaceBetween('async function save(){','async function hist(){',`async function save(){try{if(!cur||!canWrite())return toast('لیکل بند دي');const old=DB[cur.code];if(!old||!['draft','index'].includes(old.status)||cur.status!=='draft')return toast('یوازې مسوده اصلاح کېدای سي');const data=structuredClone(cur);data.updatedAt=Date.now();data.updatedBy=auth.currentUser.email;const r=await updateDraft(data,old.version||0);data.version=r.version;DB[data.code]=data;cur=structuredClone(data);baseAt=data.updatedAt;dirty=false;render();renderList();toast('ذخیره سو ✓')}catch(e){alert(e.message)}}\n`);
 replaceBetween('async function hist(){','/* ===== عکس + ليسنس',`async function hist(){try{const events=await getHistory(cur.code);$('#hl').innerHTML='<div class="box"><b>تېر بدلونونه</b>'+events.map(x=>'<div class="hrow"><b>'+esc(x.event_type)+'</b><span>'+esc(x.created_at)+' · '+esc(x.actor_id)+'</span></div>').join('')+'</div>';$('#hl').scrollIntoView({behavior:'smooth'})}catch(e){alert(e.message)}}\n`);
 s=s.replace("await setDoc(doc(db,'herbs',code),h);DB[code]=h;renderList();openHerb(code)","try{if(!canWrite())return toast('لیکل بند دي');await createDraft(h);DB[code]=h;renderList();openHerb(code)}catch(e){alert(e.message)}");
 replaceBetween("$('#seedf').onchange=async e=>{","/* خالي مسودې",`$('#seedf').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;let records=JSON.parse(await file.text());if(!Array.isArray(records))records=records.entries||records.herbs||[records];if(!Array.isArray(records)||!records.length)throw Error('JSON خالي یا ناسم دئ');const seen=new Set();for(const r of records){if(!r||!codeBook(r.code)||codeBook(r.code)!==libraryBook||seen.has(r.code))throw Error('ناسم یا تکراري کوډ: '+r?.code);seen.add(r.code);if(DB[r.code])throw Error('موجود کوډ: '+r.code);if(!['draft','index'].includes(r.status))throw Error('یوازې draft/index واردېدای سي: '+r.code)}const chunks=[];let batch=[];for(const r of records){if(new TextEncoder().encode(JSON.stringify([r])).length>590000)throw Error('ثبت ډېر لوی دئ: '+r.code);if(batch.length>=25||new TextEncoder().encode(JSON.stringify([...batch,r])).length>590000){chunks.push(batch);batch=[]}batch.push(r)}if(batch.length)chunks.push(batch);for(const b of chunks){const v=await validateBatch(b);if(v.invalid)throw Error(JSON.stringify(v.rows.filter(x=>x.error)))}if(!canWrite())return alert('تصدیق سول: '+records.length+'؛ لیکل بند دي؛ هېڅ ثبت نه دی داخل سوی.');if(!confirm(records.length+' نوي ثبتونه؛ موجود معلومات نه بدلېږي. دوام؟'))return;let done=0;for(const b of chunks){await importBatch(b);done+=b.length;toast(done+' / '+records.length)}await load();alert('وارد سول: '+done)}catch(err){alert(err.message)}finally{e.target.value=''}};\n`);
 s=s.replace("$('#new').disabled=!libraryBook;$('#imp').disabled=!libraryBook;$('#rcb').disabled=!libraryBook;$('#syn').disabled=true;$('#fixd').disabled=!libraryBook;$('#clear-book').disabled=!['taj','ibn'].includes(libraryBook)","$('#new').disabled=!libraryBook||!canWrite();$('#imp').disabled=!libraryBook;$('#rcb').disabled=true;$('#syn').disabled=true;$('#fixd').disabled=true;$('#clear-book').disabled=true");
 s=s.replace("'new','language-migration','syn','rcb','imp','fixd','clear-book','seedf','imgf'","'language-migration','syn','rcb','fixd','clear-book','imgf'");
 return s;
}
const checkPage=`<!doctype html><html lang="ps" dir="rtl"><meta charset="utf-8"><title>Ghazali security check</title><h2>د غزالي امنیتي ازموینه</h2><pre id="out" dir="ltr">Testing…</pre><a href="/dashboard">ډشبورډ خلاص کړه</a><script type="module">const out=document.querySelector('#out');try{const read=async()=>{const r=await fetch('/v1/admin/status',{cache:'no-store',redirect:'error'});if(!r.ok)throw Error('status '+r.status);return r.json()};const before=await read();if(before.authentication!=='access_verified'||before.draftWrites!==false)throw Error('security precondition failed');const r=await fetch('/v1/admin/drafts',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'error'});const body=await r.json();const after=await read();const pass=r.status===403&&body.error==='writes_disabled'&&before.entries===after.entries&&before.published===after.published;out.textContent=JSON.stringify({pass,http:r.status,error:body.error,before,after},null,2)}catch(e){out.textContent=String(e)}</script></html>`;
export default {async fetch(request,env,ctx){
 const u=new URL(request.url),p=u.pathname;
 if(!['/dashboard','/security-check','/staging-adapter.mjs','/app/js/publication-policy.js','/qanun-admin.css','/v1/admin/session','/v1/admin/entries','/v1/admin/entry','/v1/admin/history'].includes(p))return admin.fetch(request,env,ctx);
 try{if(!env.ACCESS_AUD||!env.ADMIN_EMAIL||!ctx?.access||ctx.access.aud!==env.ACCESS_AUD)return json({error:'unauthorized'},401);const identity=await ctx.access.getIdentity();if(typeof identity?.email!=='string'||identity.email.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase())return json({error:'unauthorized'},401);
 if(request.method!=='GET')return json({error:'method_not_allowed'},405);
 if(!['disabled','enabled'].includes(env.DRAFT_WRITES))return json({error:'invalid_write_configuration'},503);
 if(p==='/dashboard')return html(dashboardTemplate(original).replace('Staging / یوازې لوستل',env.DRAFT_WRITES==='enabled'?'Staging / مسودې':'Staging / یوازې لوستل'));
 if(p==='/security-check')return html(checkPage);
 if(p==='/staging-adapter.mjs')return content(adapter,'text/javascript; charset=utf-8');
 if(p==='/app/js/publication-policy.js')return content(policy,'text/javascript; charset=utf-8');
 if(p==='/qanun-admin.css')return content(css,'text/css; charset=utf-8');
 if(p==='/v1/admin/session')return json({authentication:'access_verified',email:identity.email,draftWrites:env.DRAFT_WRITES==='enabled'});
 if(p==='/v1/admin/history'){const code=u.searchParams.get('code')||'';if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code))return json({error:'invalid_code'},400);const r=await env.DB.prepare('SELECT event_type,actor_id,created_at FROM audit_events WHERE entry_code=? ORDER BY created_at DESC,id DESC LIMIT 50').bind(code).all();return json({events:r.results});}
 const unpack=r=>{const x=JSON.parse(r.record_json);if(x.code!==r.code)throw Error('record code mismatch');return {...x,status:r.status,pages:r.pages}};
 if(p==='/v1/admin/entry'){const r=await env.DB.prepare('SELECT code,record_json,status,pages FROM entries WHERE code=?').bind(u.searchParams.get('code')||'').first();return json({record:r?unpack(r):null})}
 const after=u.searchParams.get('after')||'';if(after.length>128)return json({error:'invalid_cursor'},400);const r=await env.DB.prepare('SELECT code,record_json,status,pages FROM entries WHERE code>? ORDER BY code LIMIT 11').bind(after).all();const page=r.results.slice(0,10);return json({records:page.map(unpack),next:r.results.length>10?page[page.length-1].code:null});
 }catch{return json({error:'service_unavailable'},503)}
}};
