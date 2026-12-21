const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const allowed=new Set(['afghan_plants','mufrad_aza_recipes']);
const validId=(section,id)=>typeof id==='string'&&(section==='afghan_plants'?/^p[a-z0-9]{1,60}$/.test(id):/^(qanun|sabir)-0[1-6]-[0-9]{3}$/.test(id));
const enc=new TextEncoder();
const text=v=>typeof v==='string'&&v.trim().length>0;
function validate(section,id,data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid_record');
 if(section==='afghan_plants'){
  if(!text(data.name_ps))throw Error('pashto_name_required');
  if(data.thumb||!([0,1,undefined].includes(data.photoCount)))throw Error('invalid_regional_photo');
  if(data.source_links!==undefined&&(!Array.isArray(data.source_links)||data.source_links.some(s=>typeof s!=='string'||!/^https?:\/\//i.test(s))))throw Error('invalid_source_links');
 }else{
  if(!text(data.title)||!['qanun','sabir'].includes(data.book)||!Number.isInteger(data.chapter)||data.chapter<1||data.chapter>6||!Number.isInteger(data.number)||data.number<1||data.number>999||id!==data.book+'-'+String(data.chapter).padStart(2,'0')+'-'+String(data.number).padStart(3,'0'))throw Error('invalid_recipe');
  if(!['draft','reviewed'].includes(data.status))throw Error('professional_publication_not_enabled');
 }
 const raw=JSON.stringify(data);if(enc.encode(raw).length>500000)throw Error('record_too_large');return raw;
}

const afStoredPhoto=(p,id)=>p&&typeof p.key==='string'&&p.key.startsWith('afghan-plant-photos/'+id+'/')&&/^afghan-plant-photos\/p[a-z0-9]{1,60}\/[0-9a-f-]{36}\.jpg$/.test(p.key);
async function afStorePhoto(body,env,actor){
 const id=body.id, credit=typeof body.credit==='string'?body.credit.trim():'', kind=body.kind;
 if(!validId('afghan_plants',id)||body.permission!==true||!credit||credit.length>160||!['owner','permission'].includes(kind))return reply({error:'photo_credit_or_permission_required'},422);
 if(!Number.isInteger(body.version)||typeof body.jpeg!=='string'||body.jpeg.length>352000||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.jpeg))return reply({error:'invalid_photo'},422);
 let bytes;try{bytes=Uint8Array.from(atob(body.jpeg),c=>c.charCodeAt(0));}catch{return reply({error:'invalid_photo'},422)}
 if(bytes.length<80||bytes.length>260000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)return reply({error:'invalid_jpeg'},422);
 const row=await env.DB.prepare("SELECT record_json,version FROM section_records WHERE section='afghan_plants' AND id=? AND archived=0").bind(id).first();
 if(!row||row.version!==body.version)return reply({error:'version_conflict'},409);
 const d=JSON.parse(row.record_json),key='afghan-plant-photos/'+id+'/'+crypto.randomUUID()+'.jpg',photo={key,credit,kind};
 const raw=JSON.stringify({...d,photo,photoCount:1});if(enc.encode(raw).length>500000)return reply({error:'record_too_large'},422);
 await env.MEDIA.put(key,bytes,{httpMetadata:{contentType:'image/jpeg'}});
 let changed;try{
   changed=await env.DB.batch([
     env.DB.prepare("INSERT INTO audit_events(id,event_type,actor_id,detail_json) SELECT ?,'afghan_plant_photo_attached',?,? FROM section_records WHERE section='afghan_plants' AND id=? AND archived=0 AND version=?").bind(crypto.randomUUID(),actor.id,JSON.stringify({section:'afghan_plants',id,credit,kind,previous:d.photo||null}),id,row.version),
     env.DB.prepare("UPDATE section_records SET record_json=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE section='afghan_plants' AND id=? AND archived=0 AND version=?").bind(raw,id,row.version)
   ]);
 }catch(e){await env.MEDIA.delete(key).catch(()=>{});return reply({error:'photo_save_failed'},500)}
 if(changed.some(x=>x.meta.changes!==1)){await env.MEDIA.delete(key).catch(()=>{});return reply({error:'version_conflict'},409);}
 return reply({ok:true,photo,version:row.version+1});
}
export async function sectionRequest(request,env,actor,readJson){
 const url=new URL(request.url);
 if(request.method==='GET'){
  const section=url.searchParams.get('section'),id=url.searchParams.get('id'),after=url.searchParams.get('after')||'';
  if(!allowed.has(section)||after.length>100||(id&&!validId(section,id)))return reply({error:'invalid_section'},400);
  if(url.searchParams.get('photo')==='1'){if(section!=='afghan_plants'||!id)return reply({error:'not_found'},404);const row=await env.DB.prepare("SELECT record_json FROM section_records WHERE section='afghan_plants' AND id=? AND archived=0").bind(id).first();const p=row?JSON.parse(row.record_json).photo:null;if(!afStoredPhoto(p,id))return reply({error:'not_found'},404);const obj=await env.MEDIA.get(p.key);return obj?new Response(obj.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}}):reply({error:'not_found'},404);}
  if(id){const row=await env.DB.prepare('SELECT id,record_json,version FROM section_records WHERE section=? AND id=? AND archived=0').bind(section,id).first();return reply({record:row?{id:row.id,data:JSON.parse(row.record_json),version:row.version}:null})}
  if(section==='afghan_plants'&&url.searchParams.get('view')==='index'){
   const result=await env.DB.prepare("SELECT id, json_extract(record_json,'$.name_ps') AS name_ps, json_extract(record_json,'$.name_fa') AS name_fa, json_extract(record_json,'$.name_ur') AS name_ur, json_extract(record_json,'$.name_en') AS name_en, json_extract(record_json,'$.scientific_name') AS scientific_name, json_extract(record_json,'$.code') AS code, json_extract(record_json,'$.book_page') AS book_page, json_extract(record_json,'$.book_profile_order') AS book_profile_order, json_extract(record_json,'$.no') AS no, json_extract(record_json,'$.category_ps') AS category_ps, json_extract(record_json,'$.category') AS category, json_extract(record_json,'$.publicApproved') AS publicApproved, json_extract(record_json,'$.photoCount') AS photoCount FROM section_records WHERE section='afghan_plants' AND archived=0 AND id>? ORDER BY id LIMIT 501").bind(after).all();
   const rows=result.results.slice(0,500).map(({id,...data})=>({id,data:{...data,publicApproved:data.publicApproved===1}}));
   return reply({records:rows,next:result.results.length>rows.length?rows.at(-1).id:null});
  }
  const result=await env.DB.prepare('SELECT id,record_json,version FROM section_records WHERE section=? AND archived=0 AND id>? ORDER BY id LIMIT 101').bind(section,after).all();
  const rows=[];let size=0;for(const r of result.results.slice(0,100)){const n=enc.encode(r.record_json).length;if(rows.length&&size+n>700000)break;rows.push({id:r.id,data:JSON.parse(r.record_json),version:r.version});size+=n;}
  return reply({records:rows,next:result.results.length>rows.length?rows.at(-1).id:null});
 }
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return reply({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return reply({error:'writes_disabled'},403);
 let body;try{body=await readJson(request)}catch{return reply({error:'invalid_batch'},400)}
 if(body?.action==='upload_afghan_photo'){try{return await afStorePhoto(body,env,actor)}catch{return reply({error:'photo_save_failed'},500)}}
 if(!body||!Array.isArray(body.operations)||body.operations.length<1||body.operations.length>25)return reply({error:'invalid_batch'},400);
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
   const record={...data,updatedAt:Date.now(),updatedBy:actor.id};if(section==='afghan_plants'){const old=prior?JSON.parse(prior.record_json).photo:null;delete record.photo;delete record.thumb;record.photoCount=0;if(afStoredPhoto(old,id)){record.photo=old;record.photoCount=1;}}const raw=validate(section,id,record);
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
