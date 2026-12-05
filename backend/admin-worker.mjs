import {authenticate} from './admin-auth.mjs';
import {prepareRecord,inspectImport} from './import-validation.mjs';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function readJson(request,max=600000){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw new Error('invalid_content_type');
 const reader=request.body?.getReader();if(!reader)throw new Error('missing_body');
 const chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new Error('body_too_large');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export default {async fetch(request,env){
 const diagnostic={};const actor=await authenticate(request,env,diagnostic);if(!actor)return json({error:'unauthorized',stage:diagnostic.stage||'unknown'},401);
 const url=new URL(request.url);
 try{
 if(request.method==='GET'&&(url.pathname==='/'||url.pathname==='/v1/admin/status')){
 const result=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM entries) AS entries, (SELECT COUNT(*) FROM public_entries) AS published, (SELECT MAX(version) FROM schema_migrations) AS schema').first();
 return json({ok:true,environment:'staging',authentication:'jwt_verified',draftWrites:env.DRAFT_WRITES==='enabled',...result});
 }
 if(request.method==='POST'){
 if(request.headers.get('Origin')!==url.origin)return json({error:'origin_not_allowed'},403);
 if(url.pathname==='/v1/admin/validate'){
 let rows;try{rows=inspectImport(await readJson(request));}catch{return json({error:'invalid_import'},400);}
 return json({rows,valid:rows.filter(r=>!r.error).length,invalid:rows.filter(r=>r.error).length,writes:0});
 }
 if(url.pathname==='/v1/admin/drafts'){
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let p;try{p=prepareRecord(await readJson(request));}catch{return json({error:'invalid_record'},400);}
 if(p.status!=='draft')return json({error:'draft_only'},422);
 if(await env.DB.prepare('SELECT code FROM entries WHERE code=?').bind(p.code).first())return json({error:'duplicate_code'},409);
 try{await env.DB.batch([
 env.DB.prepare("INSERT INTO entries(code,pages,status,record_json) VALUES(?,?,'draft',?)").bind(p.code,p.pages,p.raw),
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id) VALUES(?,?,'draft_created',?)").bind(crypto.randomUUID(),p.code,actor.id)
 ]);}catch(e){if(await env.DB.prepare('SELECT code FROM entries WHERE code=?').bind(p.code).first())return json({error:'duplicate_code'},409);throw e;}
 return json({code:p.code,status:'draft',published:false},201);
 }
 }
 return json({error:'not_found'},404);
 }catch{return json({error:'service_unavailable'},503);}
}};
