const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const allowed=new Set(['afghan_plants','mufrad_aza_recipes']);
const validId=(section,id)=>typeof id==='string'&&(section==='afghan_plants'?/^p[a-z0-9]{1,60}$/.test(id):(/^(qanun|sabir)-0[1-6]-[0-9]{3}$/.test(id)||/^qarabadin-(?:0[1-9]|[12][0-9]|3[0-6])-[0-9]{3}$/.test(id)));
const enc=new TextEncoder();
const text=v=>typeof v==='string'&&v.trim().length>0;
function validate(section,id,data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('invalid_record');
 if(section==='afghan_plants'){
  if(!text(data.name_ps))throw Error('pashto_name_required');
  if(data.thumb||!([0,1,undefined].includes(data.photoCount)))throw Error('invalid_regional_photo');
  if(data.source_links!==undefined&&(!Array.isArray(data.source_links)||data.source_links.some(s=>typeof s!=='string'||!/^https?:\/\//i.test(s))))throw Error('invalid_source_links');
 }else{
  if(!text(data.title)||!['qanun','sabir','qarabadin'].includes(data.book)||!Number.isInteger(data.chapter)||data.chapter<1||data.chapter>(data.book==="qarabadin"?36:6)||!Number.isInteger(data.number)||data.number<1||data.number>999||id!==data.book+'-'+String(data.chapter).padStart(2,'0')+'-'+String(data.number).padStart(3,'0'))throw Error('invalid_recipe');
  if(!['draft','reviewed','approved'].includes(data.status))throw Error('invalid_recipe_status');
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
   const record={...data,updatedAt:Date.now(),updatedBy:actor.id};if(section==='mufrad_aza_recipes'){
    const previous=prior?JSON.parse(prior.record_json):null;
    if(record.status==='approved'){
     if(actor.role!=='owner'||!['qanun','qarabadin'].includes(record.book))throw Error('owner_publication_required');
     if(record.publicationConfirmed!==true)throw Error('publication_confirmation_required');
    }
    if(previous?.status==='approved'&&actor.role!=='owner')throw Error('owner_publication_required');
    record.professionalApproved=record.status==='approved';
    delete record.publicationConfirmed;
   }if(section==='afghan_plants'){const old=prior?JSON.parse(prior.record_json).photo:null;delete record.photo;delete record.thumb;record.photoCount=0;if(afStoredPhoto(old,id)){record.photo=old;record.photoCount=1;}}const raw=validate(section,id,record);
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

/* History articles use a separate table, never the medicinal-entry tables. */
const historySlug='[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?';
const historySlugRE=new RegExp('^'+historySlug+'$');
const historyUuid='[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
const historyUuidRE=new RegExp('^'+historyUuid+'$');
const historyPublicBase='/v1/history';
const historyAdminPath='/v1/admin/history-articles';
const historyOwnerHost='admin.ghazalikhazana.com';
const historyHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const historyReply=(data,status=200,head=false)=>new Response(head?null:JSON.stringify(data),{status,headers:{...historyHeaders,'Content-Type':'application/json; charset=utf-8'}});
const coverKey=(slug,id)=>'unani-history-covers/'+slug+'/'+id+'.webp';
const maxHistoryCover=1024*1024;
function publicHistoryArticle(slug,data,publishedAt,full){
 const a={slug,order:data.order,title:data.title,lang:'ps',coverId:data.coverId??null,publishedAt};
 return full?{...a,body:data.body,references:data.references}:a;
}
function readHistoryContent(data,coverId=null){
 if(!data||!Number.isInteger(data.order)||data.order<0||data.order>9999||
  typeof data.title!=='string'||!data.title.trim()||data.title.length>180||/[\r\n]/.test(data.title)||
  typeof data.body!=='string'||!data.body.trim()||data.body.length>140000||
  typeof data.references!=='string'||data.references.length>24000)
  throw Error('invalid_article');
 return {order:data.order,title:data.title.trim(),body:data.body.replace(/\r\n?/g,'\n'),references:data.references.replace(/\r\n?/g,'\n'),coverId};
}
function readHistoryWebp(b64){
 if(typeof b64!=='string'||b64.length>Math.ceil(maxHistoryCover/3)*4||
  !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length%4!==0)throw Error('invalid_cover');
 const b=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
 const tag=(i)=>String.fromCharCode(...b.subarray(i,i+4));
 if(b.length<24||b.length>maxHistoryCover||tag(0)!=='RIFF'||tag(8)!=='WEBP')throw Error('invalid_cover');
 const v=new DataView(b.buffer);
 if(v.getUint32(4,true)!==b.length-8)throw Error('invalid_cover');
 let at=12,image=0,extended=false;
 while(at+8<=b.length){
  const kind=tag(at),len=v.getUint32(at+4,true),start=at+8;
  const next=start+len+(len%2);
  if(!len||next>b.length)throw Error('invalid_cover');
  if(kind==='ANIM'||kind==='ANMF')throw Error('animated_cover');
  if(kind==='VP8X'){
   if(at!==12||extended||len!==10||b[start]&2)throw Error('invalid_cover');
   extended=true;
   const dim=(i)=>1+b[i]+(b[i+1]<<8)+(b[i+2]<<16);
   if(dim(start+4)>4096||dim(start+7)>4096)throw Error('invalid_cover');
  }
  if(kind==='VP8 '||kind==='VP8L'){
   if(++image!==1)throw Error('invalid_cover');
   if(kind==='VP8 '){
    if(len<10||b[start]&1||b[start+3]!==157||b[start+4]!==1||b[start+5]!==42||
     (v.getUint16(start+6,true)&16383)>4096||(v.getUint16(start+8,true)&16383)>4096)throw Error('invalid_cover');
   }else{
    if(len<5||b[start]!==47)throw Error('invalid_cover');
    const d=v.getUint32(start+1,true);
    if((d&16383)>=4096||((d>>>14)&16383)>=4096||(d>>>29)>0)throw Error('invalid_cover');
   }
  }
  at=next;
 }
 if(at!==b.length||image!==1)throw Error('invalid_cover');
 return b;
}
const publicHistoryDetailRE=new RegExp('^'+historyPublicBase+'/articles/('+historySlug+')$');
const publicHistoryCoverRE=new RegExp('^'+historyPublicBase+'/cover/('+historySlug+')/('+historyUuid+')$');
export async function unaniHistoryPublic(request,env){
 const u=new URL(request.url),p=u.pathname,head=request.method==='HEAD',say=(x,s=200)=>historyReply(x,s,head);
 if(u.protocol!=='https:'||u.hostname!==historyOwnerHost||u.port)return say({error:'not_found'},404);
 if(request.method!=='GET'&&!head)return say({error:'method_not_allowed'},405);
 if(p===historyPublicBase+'/articles'){
  // Project only live metadata. Do not fetch draft text or bodies for the index.
  const r=await env.DB.prepare("SELECT slug,json_extract(published_json,'$.order') AS sort_order,json_extract(published_json,'$.title') AS title,json_extract(published_json,'$.coverId') AS cover_id,published_at FROM unani_history_articles WHERE lifecycle='active' AND published_json IS NOT NULL ORDER BY sort_order,slug").all();
  return say({articles:r.results.map(x=>publicHistoryArticle(x.slug,{order:x.sort_order,title:x.title,coverId:x.cover_id},x.published_at,false))});
 }
 const detail=publicHistoryDetailRE.exec(p),cover=publicHistoryCoverRE.exec(p);
 if(detail){
  const row=await env.DB.prepare("SELECT published_json,published_at FROM unani_history_articles WHERE slug=? AND lifecycle='active' AND published_json IS NOT NULL").bind(detail[1]).first();
  return row?say({article:publicHistoryArticle(detail[1],JSON.parse(row.published_json),row.published_at,true)}):say({error:'not_found'},404);
 }
 if(cover){
  const active=await env.DB.prepare("SELECT slug FROM unani_history_articles WHERE slug=? AND lifecycle='active' AND json_extract(published_json,'$.coverId')=?").bind(cover[1],cover[2]).first();
  if(!active)return say({error:'not_found'},404);
  const key=coverKey(cover[1],cover[2]),o=head?await env.MEDIA.head(key):await env.MEDIA.get(key);
  return o?new Response(head?null:o.body,{headers:{...historyHeaders,'Content-Type':'image/webp','Content-Length':String(o.size)}}):say({error:'not_found'},404);
 }
 return say({error:'not_found'},404);
}
async function ownHistoryRecord(db,slug){
 const r=await db.prepare('SELECT slug,version,draft_json,published_json,published_at,lifecycle FROM unani_history_articles WHERE slug=?').bind(slug).first();
 return r?{slug:r.slug,version:r.version,article:{...JSON.parse(r.draft_json),lang:'ps'},archived:r.lifecycle==='archived',publishedAt:r.lifecycle==='active'?r.published_at:null,dirtyPublished:r.lifecycle==='active'&&!!r.published_json&&r.published_json!==r.draft_json}:null;
}
async function readHistoryJson(request){
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw Error('invalid_json');
 const rd=request.body?.getReader();if(!rd)throw Error('invalid_json');
 const chunks=[];let n=0;
 try{for(;;){const {done,value}=await rd.read();if(done)break;n+=value.byteLength;if(n>2300000){await rd.cancel();throw Error('too_large')}chunks.push(value);}}
 finally{rd.releaseLock()}
 const bytes=new Uint8Array(n);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.byteLength;}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export async function unaniHistoryAdmin(request,env,owner){
 const u=new URL(request.url),p=u.pathname,head=request.method==='HEAD',say=(d,s=200)=>historyReply(d,s,head);
 if(u.protocol!=='https:'||u.hostname!==historyOwnerHost||u.port||p!==historyAdminPath)return say({error:'not_found'},404);
 if(!owner||owner.role!=='owner'||typeof owner.email!=='string'||!owner.email)return say({error:'permission_denied'},403);
 if(request.method==='GET'||head){
  const slug=u.searchParams.get('slug');
  if(slug!==null&&!historySlugRE.test(slug))return say({error:'invalid_slug'},422);
  const cover=u.searchParams.get('cover');
  if(cover!==null){
   if(!slug||!historyUuidRE.test(cover))return say({error:'not_found'},404);
   const active=await env.DB.prepare("SELECT slug FROM unani_history_articles WHERE slug=? AND json_extract(draft_json,'$.coverId')=?").bind(slug,cover).first();
   if(!active)return say({error:'not_found'},404);
   const key=coverKey(slug,cover),o=head?await env.MEDIA.head(key):await env.MEDIA.get(key);
   return o?new Response(head?null:o.body,{headers:{...historyHeaders,'Content-Type':'image/webp','Content-Length':String(o.size)}}):say({error:'not_found'},404);
  }
  if(slug){
   const record=await ownHistoryRecord(env.DB,slug);
   return record?say({record}):say({error:'not_found'},404);
  }
  const archived=u.searchParams.get('archived')==='1';
  const r=await env.DB.prepare("SELECT slug,version,json_extract(draft_json,'$.order') AS sort_order,json_extract(draft_json,'$.title') AS title,CASE WHEN lifecycle='active' THEN published_at END AS live_at, CASE WHEN published_json IS NULL OR lifecycle<>'active' THEN 0 ELSE CAST(published_json<>draft_json AS INTEGER) END AS dirty_published FROM unani_history_articles WHERE (lifecycle='archived')=? ORDER BY sort_order,slug").bind(archived?1:0).all();
  return say({canWrite:env.DRAFT_WRITES==='enabled',records:r.results.map(x=>({slug:x.slug,version:x.version,order:x.sort_order,title:x.title,publishedAt:x.live_at,dirtyPublished:!!x.dirty_published}))});
 }
 if(request.method!=='POST')return say({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==u.origin)return say({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return say({error:'writes_disabled'},403);
 let d;try{d=await readHistoryJson(request);}catch(e){return say({error:e.message==='too_large'?'too_large':'invalid_json'},e.message==='too_large'?413:400);}
 if(!d||typeof d.slug!=='string'||!historySlugRE.test(d.slug)||!Number.isInteger(d.expectedVersion)||d.expectedVersion<0||d.expectedVersion>=2147483647||!['save','publish','archive','restore'].includes(d.action))return say({error:'invalid_operation'},422);
 const {slug,expectedVersion,action}=d;
 const before=await ownHistoryRecord(env.DB,slug);
 if((before?.version??0)!==expectedVersion)return say({error:'version_conflict'},409);
 if(action==='archive'||action==='restore'){
  if(!before)return say({error:'not_found'},404);
  if(d[action==='archive'?'confirmArchive':'confirmRestore']!==true||d.article!==undefined||d.coverWebp!==undefined)return say({error:'lifecycle_confirmation_required'},422);
  const archiving=action==='archive';
  if(before.archived===archiving)return say({error:archiving?'article_archived':'article_not_archived'},409);
  const stateGuard=archiving?"lifecycle<>'archived'":"lifecycle='archived'";
  const where='WHERE slug=? AND version=? AND '+stateGuard;
  const eventName=archiving?'unani_history_article_archived':'unani_history_article_restored';
  const detail=archiving
   ?"'slug',slug,'version',version+1,'draft',json(draft_json),'published',json(published_json),'publishedAt',published_at"
   :"'slug',slug,'version',version+1";
  const event=env.DB.prepare('INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,NULL,?,?,json_object('+detail+') FROM unani_history_articles '+where)
   .bind(crypto.randomUUID(),eventName,owner.email,slug,expectedVersion);
  // Clear public columns only after archiving the exact private snapshot in the same transaction.
  // This also keeps the article invisible to an older deployed reader that ignores lifecycle.
  const row=env.DB.prepare('UPDATE unani_history_articles SET lifecycle=?,published_json=NULL,published_at=NULL,version=version+1,updated_at=CURRENT_TIMESTAMP '+where)
   .bind(archiving?'archived':'restored',slug,expectedVersion);
  let changed;try{changed=await env.DB.batch([event,row]);}catch{return say({error:'write_unconfirmed'},503);}
  if(changed[0]?.meta?.changes!==1||changed[1]?.meta?.changes!==1)return say({error:'version_conflict'},409);
  const after=await ownHistoryRecord(env.DB,slug);
  if(after?.version!==expectedVersion+1)return say({error:'version_conflict',currentVersion:after?.version??0},409);
  return say({record:after});
 }
 if(before?.archived)return say({error:'article_archived'},409);
 let data,cover=null,key=null;
 if(action==='save'){
  try{
   data=readHistoryContent(d.article,before?.article.coverId??null);
   if(d.coverWebp!==undefined){cover=readHistoryWebp(d.coverWebp);data.coverId=crypto.randomUUID();key=coverKey(slug,data.coverId);}
  }catch(e){return say({error:e.message==='invalid_article'?'invalid_article':'invalid_cover'},422);}
 }else{
  if(!before||d.confirmPublish!==true||d.article!==undefined||d.coverWebp!==undefined)return say({error:'publication_confirmation_required'},422);
  try{readHistoryContent(before.article,before.article.coverId);}catch{return say({error:'invalid_article'},422);}
  if(before.article.coverId&&!await env.MEDIA.head(coverKey(slug,before.article.coverId)))return say({error:'missing_cover'},422);
 }
 const stale=env.DB.prepare('SELECT version FROM unani_history_articles WHERE slug=?').bind(slug);
 const auditType=action==='publish'?'unani_history_article_published':before?'unani_history_draft_saved':'unani_history_draft_created';
 const audit=env.DB.prepare('INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,NULL,?,?,? WHERE '+(before?'EXISTS(SELECT 1 FROM unani_history_articles WHERE slug=? AND version=?)':'NOT EXISTS(SELECT 1 FROM unani_history_articles WHERE slug=?)'))
  .bind(crypto.randomUUID(),auditType,owner.email,JSON.stringify({slug,version:expectedVersion+1}),slug,...(before?[expectedVersion]:[]));
 const mutation=action==='publish'
  ?env.DB.prepare('UPDATE unani_history_articles SET published_json=draft_json,published_at=CURRENT_TIMESTAMP,lifecycle=\'active\',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE slug=? AND version=? AND lifecycle<>\'archived\'').bind(slug,expectedVersion)
  :before
   ?env.DB.prepare('UPDATE unani_history_articles SET draft_json=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE slug=? AND version=? AND lifecycle<>\'archived\'').bind(JSON.stringify(data),slug,expectedVersion)
   :env.DB.prepare('INSERT INTO unani_history_articles(slug,version,draft_json) VALUES(?,1,?) ON CONFLICT(slug) DO NOTHING').bind(slug,JSON.stringify(data));
 if(cover)await env.MEDIA.put(key,cover,{httpMetadata:{contentType:'image/webp'}});
 let changed;
 try{changed=await env.DB.batch([audit,mutation]);}
 catch{
  // An ambiguous transport failure may already have committed; never delete a potentially referenced object.
  return say({error:'write_unconfirmed'},503);
 }
 if(changed[0]?.meta?.changes!==1||changed[1]?.meta?.changes!==1){
  if(key&&changed[1]?.meta?.changes===0)await env.MEDIA.delete(key).catch(()=>{});
  return say({error:'version_conflict',currentVersion:(await stale.first())?.version??0},409);
 }
 // Return the exact saved result even if another tab writes between commit and readback.
 const now=await ownHistoryRecord(env.DB,slug);
 if(now?.version!==expectedVersion+1)return say({error:'version_conflict',currentVersion:now?.version??0},409);
 return say({record:now},before?200:201);
}

// Plain text Markdown subset. DOM text nodes, never interpreting article-controlled HTML.
function unaniHistoryEditorClient(root=document,onDirty=null){
 const $=id=>root.querySelector("#"+id);
 const rootForm=$('history-form'),select=$('history-record'),preview=$('history-preview'),notice=$('history-notice'),file=$('history-cover');
 const controls=['history-save','history-publish','history-record','history-new','history-archive','history-restore','history-archive-view'];
 let version=0,slug=null,coverId=null,dirty=false,busy=false,canWrite=false,previewURL=null,archiveView=false,selectedArchived=false;
 const messages={invalid_article:'سرلیک، شمېره او بشپړ متن وګوره.',invalid_slug:'کوډ په انګلیسي تورو یا شمېرو ولیکه.',invalid_cover:'له ۱ مېګابایټ څخه کوچنی، بې‌حرکته WebP انځور وټاکه.',missing_cover:'د خوندي سوي عکس فایل ونه موندل سو.',version_conflict:'دا مقاله په بله کړکۍ کي بدله سوې. خپل متن خوندي کاپي کړه او بیا پاڼه تازه کړه.',write_unconfirmed:'د خوندي کولو پایله لا نه ده روښانه. تر بیا هڅي مخکي پاڼه تازه کړه.',service_unavailable:'برخه لنډ مهال نه خلاصیږي.',writes_disabled:'لیکل اوس بند دي.',permission_denied:'د دې کار اجازه نه لرې.',article_archived:'مقاله په آرشیف کي ده. د سمون لپاره یې لومړی د مسودې په توګه را وګرځوه.',article_not_archived:'مقاله له آرشیف څخه را ګرځېدلې ده.'};
 const say=(message,isError=false)=>{notice.textContent=message;notice.dataset.error=isError?'1':'0';};
 async function api(query='',data){
  const init={cache:'no-store',credentials:'same-origin'};
  if(data)Object.assign(init,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const response=await fetch('/v1/admin/history-articles'+query,init);
  let json;try{json=await response.json();}catch{throw Error('service_unavailable')}
  if(!response.ok)throw Error(json?.error||'service_unavailable');
  return json;
 }
 function buttons(){
  controls.forEach(id=>{$(id).disabled=busy;});
  const frozen=busy||!canWrite||archiveView||selectedArchived;
  for(const el of rootForm.elements)if(el.matches('input,textarea'))el.disabled=frozen;
  $('history-new').hidden=archiveView;
  $('history-save').hidden=archiveView||selectedArchived;
  $('history-save').disabled=frozen;
  $('history-publish').hidden=archiveView||selectedArchived;
  $('history-publish').disabled=frozen||version===0||dirty;
  $('history-archive').hidden=archiveView||selectedArchived||!slug;
  $('history-archive').disabled=frozen||version===0||dirty;
  $('history-restore').hidden=!selectedArchived;
  $('history-restore').disabled=busy||!canWrite||!selectedArchived||version===0;
  $('history-archive-view').textContent=archiveView?'مقالو ته ستنېدل':'آرشیف';
  $('history-archive-view').setAttribute('aria-pressed',String(archiveView));
  $('history-slug').readOnly=version>0;
 }
 function fill(rec){
  slug=rec?.slug??null;version=rec?.version??0;selectedArchived=!!rec?.archived;
  const a=rec?.article;coverId=a?.coverId??null;
  $('history-slug').value=slug??'';
  $('history-order').value=a?.order??'';
  $('history-title').value=a?.title??'';
  $('history-body').value=a?.body??'';
  $('history-references').value=a?.references??'';
  $('history-state').textContent=selectedArchived?'په آرشیف کي':archiveView&&!rec?'له آرشیف څخه مقاله وټاکه':!rec?.publishedAt?'ناخپره مسوده':rec.dirtyPublished?'سمون خوندي دی، خو لا نه دی خپور سوی':'خپره سوې مقاله';
  file.value='';dirty=false;onDirty?.(false);buttons();preview.hidden=true;preview.replaceChildren();
  if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}
  const img=$('history-current-cover');
  img.hidden=!coverId;
  if(coverId)img.src='/v1/admin/history-articles?slug='+encodeURIComponent(slug)+'&cover='+encodeURIComponent(coverId);
  else img.removeAttribute('src');
 }
 async function list(preferred=null){
  const data=await api(archiveView?'?archived=1':'');
  canWrite=data.canWrite;
  select.replaceChildren(new Option(archiveView&&!data.records.length?'آرشیف تش دی':'مقاله وټاکه', ''));
  for(const row of data.records){
   const n=String(row.order).padStart(2,'0');
   select.add(new Option(n+' · '+row.title+' · '+(archiveView?'آرشیف':row.publishedAt?(row.dirtyPublished?'ناخپور سوی سمون':'خپره سوې'):'مسوده'),row.slug));
  }
  select.value=preferred||'';
 }
 function addInline(el,value){
  for(const t of String(value).split(/(\*\*[^*\n]+\*\*)/))if(t){
   if(t.startsWith('**')&&t.endsWith('**')&&t.length>4){const b=document.createElement('strong');b.textContent=t.slice(2,-2);el.append(b);}
   else el.append(document.createTextNode(t));
  }
 }
 function line(el,tag,t){const p=document.createElement(tag);addInline(p,t);el.append(p);return p;}
 function pipeRow(s){
  let x=s.trim();if(!x.startsWith('|')||!x.endsWith('|')||x.length<3)return null;
  const r=x.slice(1,-1).split(/(?<!\\)\|/).map(t=>t.trim().replace(/\\\|/g,'|').replace(/<br\s*\/?>/gi,'\n'));
  return r.length>=2?r:null;
 }
 function render(el,text){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');let i=0;
  while(i<lines.length){
   const s=lines[i++];if(!s.trim())continue;
   const h=/^(#{1,6})\s+(.+)$/.exec(s);
   if(h){line(el,'h'+Math.min(h[1].length+1,6),h[2]);continue;}
   if(/^>\s?/.test(s)){
    const q=document.createElement('blockquote');el.append(q);
    line(q,'p',s.replace(/^>\s?/,''));
    while(i<lines.length&&/^>\s?/.test(lines[i]))line(q,'p',lines[i++].replace(/^>\s?/,''));
    continue;
   }
   const head=pipeRow(s),delim=pipeRow(lines[i]||'');
   if(head&&delim?.length===head.length&&delim.every(x=>/^:?-{3,}:?$/.test(x))){
    i++;const wrap=document.createElement('div');wrap.className='history-table-scroll';el.append(wrap);
    const table=document.createElement('table');wrap.append(table);
    const th=table.createTHead().insertRow();
    for(const c of head)line(th,'th',c).scope='col';
    const tb=table.createTBody();
    while(i<lines.length){const cs=pipeRow(lines[i]);if(!cs||cs.length!==head.length)break;i++;const rr=tb.insertRow();for(const c of cs)line(rr,'td',c);}
    continue;
   }
   if(/^[-*]\s+/.test(s)||/^\d+\.\s+/.test(s)){
    const ordered=/^\d+/.test(s),rule=ordered?/^\d+\.\s+/:/^[-*]\s+/;
    const ul=document.createElement(ordered?'ol':'ul');el.append(ul);line(ul,'li',s.replace(rule,''));
    while(i<lines.length&&rule.test(lines[i]))line(ul,'li',lines[i++].replace(rule,''));
    continue;
   }
   line(el,'p',s);
  }
 }
 function content(){
  return {order:$('history-order').valueAsNumber,title:$('history-title').value,body:$('history-body').value,references:$('history-references').value};
 }
 function refreshPreview(focus=false){
  const a=content();preview.replaceChildren();line(preview,'h2',a.title);
  if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}
  const draftFile=file.files[0],saved=$('history-current-cover');
  if(draftFile&&/\.webp$/i.test(draftFile.name)&&draftFile.size<=1048576)previewURL=URL.createObjectURL(draftFile);
  if(previewURL||(!draftFile&&coverId&&saved.src)){
   const fig=document.createElement('figure'),img=document.createElement('img');img.src=previewURL||saved.src;img.alt='';fig.append(img);
   line(fig,'figcaption','د مقالې انځور');preview.append(fig);
  }
  render(preview,a.body);
  if(a.references.trim()){line(preview,'h3','سرچینې');render(preview,a.references);}
  preview.hidden=false;if(focus)preview.focus();
 }
 function changed(){dirty=true;onDirty?.(true);buttons();if(!preview.hidden)refreshPreview();}
 async function run(job,fallback){
  if(busy)return;busy=true;buttons();
  try{await job();}catch(e){say(messages[e?.message]||fallback,true);}
  finally{busy=false;buttons();}
 }
 async function keepChanges(){
  if(!dirty)return true;
  const message='بدلونونه لا نه دي خوندي سوي. دا مقاله پرېږدې؟';
  return window.ghAdminDialogs?.confirm?await window.ghAdminDialogs.confirm(message):window.confirm(message);
 }
 function selectedImage(){
  const f=file.files[0];if(!f)return Promise.resolve(undefined);
  if(!/\.webp$/i.test(f.name)||f.size>1048576)throw Error('invalid_cover');
  return new Promise((resolve,reject)=>{
   const fr=new FileReader();fr.onerror=()=>reject(Error('invalid_cover'));
   fr.onload=()=>resolve(String(fr.result).split(',',2)[1]);fr.readAsDataURL(f);
  });
 }
 rootForm.addEventListener('input',changed);
 rootForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!canWrite||archiveView||selectedArchived||!rootForm.reportValidity())return;
  run(async()=>{
   const candidate=$('history-slug').value.trim(),a=content(),coverWebp=await selectedImage();
   const data=await api('',{action:'save',slug:candidate,expectedVersion:version,article:a,...(coverWebp?{coverWebp}:{})});
   fill(data.record);await list(candidate);say(data.record.publishedAt?'سمون خوندي سو. پخوانۍ بڼه لا هم خپره ده.':'مسوده خوندي سوه. په وېب او اپ کي لا نه ښکاري.');
  },'مسوده خوندي نه سوه.');
 });
 select.addEventListener('change',async()=>{
  const candidate=select.value;
  if(!await keepChanges()){select.value=slug??'';return;}
  run(async()=>{if(!candidate){fill(null);return;}const data=await api('?slug='+encodeURIComponent(candidate));fill(data.record);say('');},'مقاله خلاصه نه سوه.').then(()=>{select.value=slug??'';});
 });
 $('history-new').addEventListener('click',async()=>{
  if(!await keepChanges())return;
  fill(null);select.value='';say('');$('history-title').focus();
 });
 $('history-archive-view').addEventListener('click',async()=>{
  if(!await keepChanges()||busy)return;
  const old=archiveView;
  run(async()=>{
   archiveView=!old;
   try{await list();}catch(e){archiveView=old;throw e;}
   fill(null);say('');
  },'لړلیک خلاص نه سو.');
 });
 $('history-preview-open').addEventListener('click',()=>refreshPreview(true));
 const lifecycleDialog=$('history-lifecycle-dialog');
 let lifecycleTarget=null;
 function openLifecycle(action){
  if(!canWrite||dirty||!slug||!version||busy||lifecycleDialog.open||selectedArchived!==(action==='restore'))return;
  lifecycleTarget={action,slug,version};
  const archiving=action==='archive';
  $('history-lifecycle-title').textContent=archiving?'مقاله حذف کړې؟':'مقاله له آرشیف څخه را وګرځوې؟';
  $('history-lifecycle-name').textContent=$('history-title').value;
  $('history-lifecycle-question').textContent=archiving?'مقاله او عکس یې له وېب او اپ څخه پټېږي. دلته یې په آرشیف کي ساتو او بېرته یې را ګرځولای سې.':'مقاله به د ناخپرې مسودې په بڼه را وګرځي. تر خپرولو مخکي به یې عام لوستونکي نه ویني.';
  const accept=$('history-lifecycle-accept');
  accept.className=archiving?'history-danger':'primary';
  accept.textContent=archiving?'هو، آرشیف ته یې ولېږه':'هو، مسودې ته یې را وګرځوه';
  lifecycleDialog.returnValue='cancel';
  lifecycleDialog.showModal();
 }
 $('history-archive').addEventListener('click',()=>openLifecycle('archive'));
 $('history-restore').addEventListener('click',()=>openLifecycle('restore'));
 lifecycleDialog.addEventListener('close',()=>{
  const target=lifecycleTarget;lifecycleTarget=null;
  if(lifecycleDialog.returnValue!=='accept'||!target||!canWrite||dirty||busy||slug!==target.slug||version!==target.version)return;
  const archiving=target.action==='archive';
  run(async()=>{
   const data=await api('',{action:target.action,slug:target.slug,expectedVersion:target.version,...(archiving?{confirmArchive:true}:{confirmRestore:true})});
   archiveView=false;
   fill(archiving?null:data.record);await list(archiving?null:target.slug);
   say(archiving?'مقاله آرشیف ته ولاړه او له وېب او اپ څخه پټه سوه.':'مقاله د ناخپرې مسودې په بڼه را وګرځېده.');
  },archiving?'مقاله آرشیف ته ولاړه نه سوه.':'مقاله بېرته را ونه ګرځېده.');
 });
 const publishDialog=$('history-publish-dialog');
 let publishTarget=null;
 $('history-publish').addEventListener('click',()=>{
  if(!canWrite||dirty||!slug||!version||busy||archiveView||selectedArchived||publishDialog.open)return;
  publishTarget={slug,version};
  $('history-publish-name').textContent=$('history-title').value;
  publishDialog.returnValue='cancel';
  publishDialog.showModal();
 });
 publishDialog.addEventListener('close',()=>{
  const target=publishTarget;publishTarget=null;
  if(publishDialog.returnValue!=='publish'||!target||!canWrite||dirty||busy||slug!==target.slug||version!==target.version)return;
  run(async()=>{
   const data=await api('',{action:'publish',slug:target.slug,expectedVersion:target.version,confirmPublish:true});
   fill(data.record);await list(target.slug);say('مقاله خپره سوه.');
  },'مقاله خپره نه سوه.');
 });
 if(!onDirty)window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 run(async()=>{await list();fill(null);say(canWrite?'':'لیکل اوس بند دي.');},'مقالې ونه لوستل سوې.');
}
export const unaniHistoryAdminPage='<!doctype html><html lang="ps" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>د طب یوناني تاریخ | غزالي</title><style>'+
 ':root{color-scheme:light;font:16px/1.8 "Segoe UI",Tahoma,sans-serif;color:#14382e;background:#f0f5f2}*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0}main{width:min(64rem,calc(100% - 32px));margin:24px auto 48px}h1,h2{line-height:1.45}a{color:#075146}button,input,select,textarea{font:inherit}button,select,input,textarea{max-width:100%;border:1px solid #a6beb3;border-radius:10px;padding:6px 10px;color:inherit;background:#fff}button{cursor:pointer}button:disabled,input:disabled{opacity:.65;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #19745a;outline-offset:2px}.primary{background:#075146;color:white;border-color:#075146}.top,.actions{display:flex;align-items:end;gap:12px;flex-wrap:wrap}form,#history-preview{padding:clamp(14px,3vw,26px);border:1px solid #c8d9d0;border-radius:16px;background:#fff;margin-top:16px}label{display:grid;gap:3px;margin:8px 0}textarea,input,select{width:100%}.id-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}#history-body{min-height:14rem}#history-notice{min-height:1.8em}#history-notice[data-error="1"]{color:#842920}#history-preview p,#history-preview td,#history-preview th{white-space:pre-wrap;overflow-wrap:anywhere}#history-preview img,#history-current-cover{max-inline-size:min(100%,310px);margin:10px 0;border-radius:12px}.history-table-scroll{overflow:auto;margin-block:1rem}table{border-collapse:collapse;min-width:48%;border:1px solid #d5e2db}td,th{border:1px solid #d5e2db;padding:5px 7px}th{background:#edf5f1;text-align:start}blockquote{background:#f3f8f5;border-inline-start:4px solid #8fab94;padding:3px 14px;margin-inline:0}@media(max-width:550px){main{width:calc(100% - 20px);margin-top:10px}.id-fields{grid-template-columns:1fr}.top,.actions{align-items:stretch}.actions button{flex:1}h1{font-size:1.45rem}}'+
 ':is(#history-publish-dialog,#history-lifecycle-dialog){width:min(92vw,33rem);max-width:calc(100% - 24px);max-height:85dvh;overflow:auto;border:1px solid #c8d9d0;border-radius:18px;background:white;color:#14382e;padding:clamp(16px,4vw,25px);box-shadow:0 20px 55px #102c2850}:is(#history-publish-dialog,#history-lifecycle-dialog)::backdrop{background:#092e27a6}:is(#history-publish-dialog,#history-lifecycle-dialog) h2{margin:0 0 8px;font-size:1.3rem}:is(#history-publish-dialog,#history-lifecycle-dialog) p{margin:.4rem 0;overflow-wrap:anywhere}:is(#history-publish-dialog,#history-lifecycle-dialog) .actions{padding:0;border:0;margin:18px 0 0;justify-content:flex-end}:is(#history-publish-name,#history-lifecycle-name){font-weight:650}.history-list-actions{display:flex;gap:8px;flex-wrap:wrap}.history-danger{background:#fff5f1;color:#9c3328;border:1px solid #d39a90}</style></head><body><main><a href="/dashboard">ډیشبورډ ته ستنېدل</a><h1>د طب یوناني تاریخ</h1><p>لیکني او عکسونه دلته سم کړه. د مسودې خوندي کول خپره سوې بڼه نه بدلوي.</p><div class="top"><label>مقالې<select id="history-record"><option value="">مقاله وټاکه</option></select></label><div class="history-list-actions"><button type="button" id="history-new">نوې مقاله</button><button type="button" id="history-archive-view" aria-pressed="false">آرشیف</button></div></div><p id="history-notice" role="status" aria-live="polite"></p><form id="history-form"><p id="history-state">ناخپره مسوده</p><label>سرلیک<input id="history-title" required maxlength="180"></label><div class="id-fields"><label>د ترتیب شمېره<input id="history-order" type="number" step="1" min="0" max="9999" required></label><label>د پاڼې کوډ<input id="history-slug" required dir="ltr" placeholder="article-01" maxlength="64" spellcheck="false" pattern="[a-z0-9](?:[a-z0-9\\-]{0,62}[a-z0-9])?"></label></div><label>د مقالې بشپړ متن<textarea id="history-body" required rows="14" maxlength="140000"></textarea></label><label>سرچینې<textarea id="history-references" rows="5" maxlength="24000"></textarea></label><label>د سر عکس (WebP، تر ۱ مېګابایټ پوري)<input type="file" id="history-cover" accept="image/webp,.webp"></label><img id="history-current-cover" alt="د مقالې اوسنی انځور" hidden><div class="actions"><button class="primary" id="history-save">مسوده وساته</button><button type="button" id="history-preview-open">مخکتنه</button><button type="button" id="history-publish" disabled>خپره کړه</button><button type="button" id="history-archive" class="history-danger" hidden>حذف کړه</button><button type="button" id="history-restore" class="primary" hidden>مسودې ته یې را وګرځوه</button></div></form><article id="history-preview" tabindex="-1" hidden></article></main><dialog id="history-publish-dialog" aria-labelledby="history-publish-title" aria-describedby="history-publish-question"><h2 id="history-publish-title">مقاله خپروې؟</h2><p id="history-publish-name"></p><p id="history-publish-question">دا خوندي سوې بڼه به په وېب او اپ کي لوستونکو ته ښکاره سي.</p><form method="dialog" class="actions"><button value="cancel" autofocus>لغوه کړه</button><button class="primary" value="publish">هو، خپره یې کړه</button></form></dialog><dialog id="history-lifecycle-dialog" aria-labelledby="history-lifecycle-title" aria-describedby="history-lifecycle-question"><h2 id="history-lifecycle-title"></h2><p id="history-lifecycle-name"></p><p id="history-lifecycle-question"></p><form method="dialog" class="actions"><button value="cancel" autofocus>لغوه کړه</button><button id="history-lifecycle-accept" value="accept">آرشیف ته یې ولېږه</button></form></dialog><script>('+unaniHistoryEditorClient.toString()+')();</script></body></html>';

// The dashboard loads this owner-only module into its existing work area.
const gkHistoryEditorPanel=unaniHistoryAdminPage.slice(unaniHistoryAdminPage.indexOf('<main>')+6,unaniHistoryAdminPage.indexOf('<script>')).replace('</main>','')
 .replace('<a href="/dashboard">ډیشبورډ ته ستنېدل</a><h1>د طب یوناني تاریخ</h1><p>لیکني او عکسونه دلته سم کړه. د مسودې خوندي کول خپره سوې بڼه نه بدلوي.</p><div class="top">',
 '<header class="ghe-heading"><span class="ghe-icon" aria-hidden="true">▤</span><div><h1>د طب یوناني تاریخ</h1><p>مقاله وټاکه، متن او عکس یې سم کړه، یا نوې مقاله جوړه کړه.</p></div></header><div class="ghe-select">');
export const unaniHistoryDashboardModule='const editor='+unaniHistoryEditorClient.toString()+';const markup='+JSON.stringify(
"<style>\n.gk-history-embedded{max-width:72rem;margin-inline:auto;color:var(--pro-text,var(--text,#183a32));padding:0 clamp(8px,2vw,14px) 24px;min-width:0}\n.gk-history-embedded .ghe-heading{display:flex;align-items:center;gap:13px;margin:0 0 14px}\n.gk-history-embedded .ghe-heading h1{margin:0;font-size:clamp(1.33rem,2.5vw,1.78rem);color:inherit}\n.gk-history-embedded .ghe-heading p{margin:.12rem 0 0;color:var(--pro-muted,var(--muted,#526e62))}\n.gk-history-embedded .ghe-icon{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--gk-dialog-soft,#eaf3ef);color:var(--gk-dialog-info,#13634d);font-size:1.3rem;flex:none}\n.gk-history-embedded .ghe-select,.gk-history-embedded #history-form,.gk-history-embedded #history-preview{background:var(--pro-card,var(--card,#fff));border:1px solid var(--pro-edge,var(--line,#dce7e3));border-radius:14px;padding:clamp(12px,2.5vw,22px);margin:0 0 12px;min-width:0}\n.gk-history-embedded .ghe-select{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:12px}\n.gk-history-embedded label{display:grid;gap:.28rem;margin:.45rem 0 0;min-width:0;font-weight:650}\n.gk-history-embedded input,.gk-history-embedded select,.gk-history-embedded textarea{width:100%;min-width:0;max-width:100%;font:inherit;color:inherit;background:var(--gk-dialog-input,#fff);border:1px solid var(--pro-edge,var(--line,#dce7e3));border-radius:9px;padding:7px 11px;box-sizing:border-box}\n.gk-history-embedded textarea{resize:vertical;line-height:1.85}.gk-history-embedded #history-body{min-height:14rem}.gk-history-embedded .id-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n.gk-history-embedded .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.gk-history-embedded button{min-height:38px;border-radius:9px;cursor:pointer}.gk-history-embedded button:disabled{opacity:.65;cursor:default}\n.gk-history-embedded button.primary{background:var(--gk-dialog-primary,#08745d);color:var(--gk-dialog-primary-text,#fff);border:1px solid var(--gk-dialog-primary,#08745d)}\n.gk-history-embedded #history-state{display:inline-block;margin:0 0 5px;padding:3px 9px;border-radius:999px;background:var(--gk-dialog-soft,#eaf3ef);color:var(--gk-dialog-info,#10634e);font-weight:650}\n.gk-history-embedded #history-notice:empty{display:none}.gk-history-embedded #history-notice{border-radius:9px;background:var(--gk-dialog-info-bg,#e1f4ed);color:var(--gk-dialog-info,#10634e);padding:.5rem .7rem}\n.gk-history-embedded #history-notice[data-error=\"1\"]{background:var(--gk-dialog-error-bg,#fae8e5);color:var(--gk-dialog-error,#a1362c)}\n.gk-history-embedded #history-current-cover{max-width:min(100%,18rem);height:auto;border-radius:9px;margin:.65rem 0 0}\n.gk-history-embedded #history-preview{overflow-wrap:anywhere}.gk-history-embedded #history-preview figure{margin-inline:0}.gk-history-embedded #history-preview img{max-width:100%;max-height:26rem;border-radius:8px}.gk-history-embedded #history-preview blockquote{margin-inline:0;border-inline-start:3px solid var(--pro-edge,#a6beb3);padding-inline:12px}\n.gk-history-embedded [hidden]{display:none!important}.gk-history-embedded .history-table-scroll{overflow-x:auto}.gk-history-embedded table{border-collapse:collapse;min-width:26rem;width:100%}.gk-history-embedded :is(th,td){padding:6px 8px;text-align:start;border:1px solid var(--pro-edge,#c8d9d0)}\n.gk-history-embedded :is(#history-publish-dialog,#history-lifecycle-dialog){width:min(92vw,33rem);max-height:85dvh;border:1px solid var(--gk-dialog-edge,#cdded7);border-radius:17px;padding:clamp(14px,3vw,24px);background:var(--gk-dialog-bg,#fbfdfc);color:var(--gk-dialog-text,#183a32);box-shadow:var(--gk-dialog-shadow,0 20px 70px #102d2b40)}\n.gk-history-embedded :is(#history-publish-dialog,#history-lifecycle-dialog)::backdrop{background:#092e27a6}.gk-history-embedded :is(#history-publish-dialog,#history-lifecycle-dialog) .actions{justify-content:flex-end}.gk-history-embedded :is(#history-publish-name,#history-lifecycle-name){font-weight:700;overflow-wrap:anywhere}\n.gk-history-embedded .history-list-actions{display:flex;gap:8px;flex-wrap:wrap}\n.gk-history-embedded .history-danger{background:var(--gk-dialog-error-bg,#fff5f1);color:var(--gk-dialog-error,#9c3328);border:1px solid var(--gk-dialog-error-border,#d39a90)}\n@media(max-width:640px){.gk-history-embedded .ghe-select{grid-template-columns:1fr}.gk-history-embedded .ghe-select button{justify-self:start}.gk-history-embedded .id-fields{grid-template-columns:1fr}.gk-history-embedded .actions button{flex:1}}\n</style>\n"+gkHistoryEditorPanel)+';export function mount(pane,onDirty){const root=document.createElement("section");root.className="gk-history-embedded";root.lang="ps";root.dir="rtl";root.innerHTML=markup;pane.replaceChildren(root);editor(root,value=>{if(root.isConnected)onDirty(value)});return root}';

