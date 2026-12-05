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
 const result=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM entries WHERE code NOT IN (SELECT code FROM archived_entries)) AS entries, (SELECT COUNT(*) FROM public_entries) AS published, (SELECT MAX(version) FROM schema_migrations) AS schema').first();
 return json({ok:true,environment:'staging',authentication:'access_verified',draftWrites:env.DRAFT_WRITES==='enabled',...result});
 }
 if(request.method==='POST'){
 if(request.headers.get('Origin')!==url.origin)return json({error:'origin_not_allowed'},403);
 if(url.pathname==='/v1/admin/validate'){
 let rows;try{rows=inspectImport(await readJson(request));}catch{return json({error:'invalid_import'},400);}
 return json({rows,valid:rows.filter(r=>!r.error).length,invalid:rows.filter(r=>r.error).length,writes:0});
 }
 if(url.pathname==='/v1/admin/archive-draft'||url.pathname==='/v1/admin/restore-draft'){
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let d;try{d=await readJson(request);if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(d.code)||!Number.isSafeInteger(d.expectedVersion)||d.expectedVersion<0)throw Error('input')}catch{return json({error:'invalid_record'},400)}
 const old=await env.DB.prepare('SELECT e.*,a.code AS archived FROM entries e LEFT JOIN archived_entries a ON a.code=e.code WHERE e.code=?').bind(d.code).first();
 if(!old)return json({error:'not_found'},404);
 const prev=JSON.parse(old.record_json);
 if(old.status!=='draft'||prev.added!==true||(prev.version??0)!==d.expectedVersion)return json({error:'protected_or_changed_record'},409);
 const archive=url.pathname.endsWith('archive-draft');
 if(archive===!!old.archived)return json({error:'state_conflict'},409);
 const condition="code=? AND status='draft' AND record_json=? AND NOT EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code)";
 const audit=env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,?,?,? FROM entries WHERE "+condition+" AND "+(archive?"NOT EXISTS":"EXISTS")+"(SELECT 1 FROM archived_entries a WHERE a.code=entries.code)").bind(crypto.randomUUID(),archive?'draft_archived':'draft_restored',actor.id,JSON.stringify({version:d.expectedVersion}),d.code,old.record_json);
 const change=archive?env.DB.prepare("INSERT INTO archived_entries(code,actor_id) SELECT code,? FROM entries WHERE "+condition+" AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code)").bind(actor.id,d.code,old.record_json):env.DB.prepare("DELETE FROM archived_entries WHERE code=? AND EXISTS(SELECT 1 FROM entries WHERE "+condition+")").bind(d.code,d.code,old.record_json);
 const result=await env.DB.batch([audit,change]);if(result[1].meta.changes!==1)return json({error:'state_conflict'},409);
 return json({code:d.code,archived:archive});
 }
 if(['/v1/admin/import','/v1/admin/draft-update'].includes(url.pathname)){
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 if(url.pathname==='/v1/admin/import'){
 let list,rows;try{list=await readJson(request);rows=inspectImport(list);if(!list.length||list.length>25)throw Error('batch_size');}catch{return json({error:'invalid_import'},400);}
 if(rows.some(r=>r.error)||list.some(r=>!['draft','index'].includes(r.status)))return json({error:'invalid_batch',rows},422);
 const prepared=list.map(prepareRecord);
 for(const p of prepared)if(await env.DB.prepare('SELECT code FROM entries WHERE code=?').bind(p.code).first())return json({error:'duplicate_code',code:p.code},409);
 const statements=prepared.flatMap(p=>[
 env.DB.prepare('INSERT INTO entries(code,pages,status,record_json) VALUES(?,?,?,?)').bind(p.code,p.pages,p.status,p.raw),
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id) VALUES(?,?,'import_created',?)").bind(crypto.randomUUID(),p.code,actor.id)]);
 try{await env.DB.batch(statements)}catch(e){if(/unique|constraint/i.test(String(e)))return json({error:'import_conflict'},409);throw e}
 return json({created:prepared.length,published:0},201);
 }
 let data,p;try{data=await readJson(request);p=prepareRecord(data.record);if(!Number.isSafeInteger(data.expectedVersion)||data.expectedVersion<0)throw Error('version');}catch{return json({error:'invalid_record'},400)}
 if(p.status!=='draft')return json({error:'draft_only'},422);
 const old=await env.DB.prepare('SELECT code,status,record_json FROM entries WHERE code=? AND code NOT IN (SELECT code FROM archived_entries)').bind(p.code).first();
 if(!old)return json({error:'not_found'},404);
 if(!['draft','index'].includes(old.status))return json({error:'protected_status'},409);
 const prev=JSON.parse(old.record_json);if((prev.version??0)!==data.expectedVersion)return json({error:'version_conflict'},409);
 const next=prepareRecord({...data.record,code:old.code,status:'draft',version:data.expectedVersion+1});
 const result=await env.DB.batch([
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'draft_updated',?,? FROM entries WHERE code=? AND record_json=? AND status IN ('draft','index') AND code NOT IN (SELECT code FROM archived_entries)").bind(crypto.randomUUID(),actor.id,JSON.stringify({previous:prev}),p.code,old.record_json),
 env.DB.prepare("UPDATE entries SET pages=?,status='draft',record_json=?,updated_at=CURRENT_TIMESTAMP WHERE code=? AND record_json=? AND status IN ('draft','index') AND code NOT IN (SELECT code FROM archived_entries)").bind(next.pages,next.raw,p.code,old.record_json)
 ]);
 if(result[1].meta.changes!==1)return json({error:'version_conflict'},409);
 return json({code:p.code,status:'draft',version:data.expectedVersion+1,published:false});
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
