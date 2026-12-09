const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const allowed=new Set(['afghan_plants','mufrad_aza_recipes']);
const validId=(section,id)=>typeof id==='string'&&(section==='afghan_plants'?/^p[a-z0-9]{1,60}$/.test(id):/^(qanun|sabir)-0[1-6]-[0-9]{3}$/.test(id));
const enc=new TextEncoder();
const text=v=>typeof v==='string'&&v.trim().length>0;
function validate(section,id,data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid_record');
 if(section==='afghan_plants'){
  if(!text(data.name_ps))throw Error('pashto_name_required');
  if(data.photoCount>0||data.thumb)throw Error('regional_photos_not_enabled');
  if(data.source_links!==undefined&&(!Array.isArray(data.source_links)||data.source_links.some(s=>typeof s!=='string'||!/^https?:\/\//i.test(s))))throw Error('invalid_source_links');
 }else{
  if(!text(data.title)||!['qanun','sabir'].includes(data.book)||!Number.isInteger(data.chapter)||data.chapter<1||data.chapter>6||!Number.isInteger(data.number)||data.number<1||data.number>999||id!==data.book+'-'+String(data.chapter).padStart(2,'0')+'-'+String(data.number).padStart(3,'0'))throw Error('invalid_recipe');
  if(!['draft','reviewed'].includes(data.status))throw Error('professional_publication_not_enabled');
 }
 const raw=JSON.stringify(data);if(enc.encode(raw).length>500000)throw Error('record_too_large');return raw;
}
export async function sectionRequest(request,env,actor,readJson){
 const url=new URL(request.url);
 if(request.method==='GET'){
  const section=url.searchParams.get('section'),id=url.searchParams.get('id'),after=url.searchParams.get('after')||'';
  if(!allowed.has(section)||after.length>100||(id&&!validId(section,id)))return reply({error:'invalid_section'},400);
  if(id){const row=await env.DB.prepare('SELECT id,record_json,version FROM section_records WHERE section=? AND id=? AND archived=0').bind(section,id).first();return reply({record:row?{id:row.id,data:JSON.parse(row.record_json),version:row.version}:null})}
  const result=await env.DB.prepare('SELECT id,record_json,version FROM section_records WHERE section=? AND archived=0 AND id>? ORDER BY id LIMIT 101').bind(section,after).all();
  const rows=[];let size=0;for(const r of result.results.slice(0,100)){const n=enc.encode(r.record_json).length;if(rows.length&&size+n>700000)break;rows.push({id:r.id,data:JSON.parse(r.record_json),version:r.version});size+=n;}
  return reply({records:rows,next:result.results.length>rows.length?rows.at(-1).id:null});
 }
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return reply({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return reply({error:'writes_disabled'},403);
 let body;try{body=await readJson(request);if(!body||!Array.isArray(body.operations)||body.operations.length<1||body.operations.length>25)throw Error()}catch{return reply({error:'invalid_batch'},400)}
 const operations=body.operations,statements=[],seen=new Set();
 try{
 for(const op of operations){
  const {section,id,expectedVersion,action,data}=op;
  if(!allowed.has(section)||!validId(section,id)||!Number.isSafeInteger(expectedVersion)||expectedVersion<0||!['set','archive'].includes(action)||seen.has(section+'/'+id))throw Error('invalid_operation');seen.add(section+'/'+id);
  const prior=await env.DB.prepare('SELECT record_json,version,archived FROM section_records WHERE section=? AND id=?').bind(section,id).first();
  if((prior?.version??0)!==expectedVersion||prior?.archived)return reply({error:'version_conflict',id},409);
  if(action==='archive'){
   if(!prior||section!=='afghan_plants')return reply({error:'protected_record',id},409);
   statements.push(env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,NULL,'section_archived',?,? FROM section_records WHERE section=? AND id=? AND version=? AND archived=0").bind(crypto.randomUUID(),actor.id,JSON.stringify({section,id,previous:JSON.parse(prior.record_json)}),section,id,expectedVersion),env.DB.prepare('UPDATE section_records SET archived=1,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE section=? AND id=? AND version=? AND archived=0').bind(section,id,expectedVersion));
  }else{
   const record={...data,updatedAt:Date.now(),updatedBy:actor.id};const raw=validate(section,id,record);
   if(!prior){
    statements.push(env.DB.prepare("INSERT INTO section_records(section,id,record_json) VALUES(?,?,?)").bind(section,id,raw),env.DB.prepare("INSERT INTO audit_events(id,event_type,actor_id,detail_json) VALUES(?,'section_created',?,?)").bind(crypto.randomUUID(),actor.id,JSON.stringify({section,id})));
   }else{
    statements.push(env.DB.prepare("INSERT INTO audit_events(id,event_type,actor_id,detail_json) SELECT ?,'section_updated',?,? FROM section_records WHERE section=? AND id=? AND version=? AND archived=0").bind(crypto.randomUUID(),actor.id,JSON.stringify({section,id,previous:JSON.parse(prior.record_json)}),section,id,expectedVersion),env.DB.prepare('UPDATE section_records SET record_json=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE section=? AND id=? AND version=? AND archived=0').bind(raw,section,id,expectedVersion));
   }
  }
 }
 }catch(e){return reply({error:e.message},422)}
 let result;try{result=await env.DB.batch(statements)}catch(e){return reply({error:'write_conflict'},409)}
 if(result.some(x=>x.meta.changes!==1))return reply({error:'version_conflict',reload:true},409);
 return reply({ok:true,updated:operations.length});
}
