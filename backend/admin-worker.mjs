// Workers-native Access context is populated only for requests authenticated by Cloudflare.
async function authenticateNative(ctx,env){
 try{
  if(!env.ACCESS_AUD||!env.ADMIN_EMAIL||!ctx?.access||ctx.access.aud!==env.ACCESS_AUD)return null;
  const identity=await ctx.access.getIdentity();
  if(typeof identity?.email!=='string'||identity.email.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase())return null;
  return {id:identity.email.toLowerCase()};
 }catch{return null;}
}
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
export default {async fetch(request,env,ctx){
 const actor=await authenticateNative(ctx,env);if(!actor)return json({error:'unauthorized'},401);
 const url=new URL(request.url);
 try{
 if(request.method==='GET'&&(url.pathname==='/'||url.pathname==='/v1/admin/status')){
 const result=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM entries) AS entries, (SELECT COUNT(*) FROM public_entries) AS published, (SELECT MAX(version) FROM schema_migrations) AS schema').first();
 return json({ok:true,environment:'staging',authentication:'access_verified',draftWrites:env.DRAFT_WRITES==='enabled',...result});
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
