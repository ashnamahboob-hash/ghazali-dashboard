import {resolveAdminIdentity,nativeAdminIdentity} from './admin-secure-login.mjs';
import {bulkUnpublish} from './bulk-unpublish.mjs';
import {correctionImport} from './correction-import.mjs';
import {bulkEditorial} from './bulk-editorial.mjs';
import {manage} from './user-admin.mjs';
import {ownerAccount} from './owner-account.mjs';
// Workers-native Access context is populated only for requests authenticated by Cloudflare.
async function authenticateNative(request,ctx,env){const identity=await resolveAdminIdentity(request,env,ctx);return identity?{id:identity.email,role:identity.role,permission:identity.permission}:null;}
import {sectionRequest} from './section-admin.mjs';
import {prepareRecord,inspectImport,normalizeIndex,completeExisting} from './import-validation.mjs';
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

const validCode=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(x);
const validId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x);
const safeText=(v,max=2000)=>typeof v==='string'&&v.length<=max?v:'';
function imageMetadata(input,previous={}){
 const m={...previous};
 if('label' in input)m.label=safeText(input.label,100);
 if('hide' in input)m.hide=input.hide!==false;
 if('lic' in input){const l=input.lic||{};m.lic=Object.fromEntries(['name','author','source','url','via'].map(k=>[k,safeText(l[k])]));}
 if(!m.lic?.name||!m.lic?.author||(!['Own work','Permission'].includes(m.lic.name)&&!/^https?:\/\//i.test(m.lic.source)))m.hide=true;
 return m;
}
const imageEligible="status IN ('draft','index') AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code)";
const publishedPhotoEligible="status IN ('approved','reviewed') AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code) AND EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code AND p.publication_kind='full')";
function reviewablePhoto(m){const l=m?.lic||{};if(!l.author?.trim())return false;
 if(l.name==='AI-generated (ChatGPT)')return l.via==='ai-generated'&&l.source==='https://help.openai.com/en/articles/11084440-images-in-chatgpt';
 if(l.name==='Own work')return true;
 if(l.name==='Permission')return Boolean(l.source?.trim());
 return /^(CC0 1\.0|Public Domain|CC BY(-SA)? [1-4]\.0)$/i.test(l.name||'')&&/^https?:\/\//i.test(l.source||'');
}
async function mediaRequest(request,env,actor,url){
 const route=url.pathname.split('/').pop(),code=url.searchParams.get('code')||'';
 if(!env.MEDIA)return json({error:'storage_unavailable'},503);
 if(request.method==='GET'){
 if(!validCode(code))return json({error:'invalid_code'},400);
 if(route==='images'){const r=await env.DB.prepare("SELECT id,sort_order,metadata_json FROM entry_images WHERE entry_code=? AND COALESCE(json_extract(metadata_json,'$.archived'),0)=0 ORDER BY sort_order,id LIMIT 100").bind(code).all();return json({images:r.results.map(x=>{const m=JSON.parse(x.metadata_json);return {id:x.id,label:m.label||'',lic:m.lic||{},hide:m.hide!==false,pending:m.mediaReview==='pending',w:m.w,h:m.h,order:x.sort_order,data:'/v1/admin/image?code='+encodeURIComponent(code)+'&id='+x.id}})});}
 if(route==='image'){const id=url.searchParams.get('id');if(!validId(id))return json({error:'invalid_id'},400);const row=await env.DB.prepare("SELECT object_key,media_type FROM entry_images WHERE entry_code=? AND id=? AND COALESCE(json_extract(metadata_json,'$.archived'),0)=0").bind(code,id).first();if(!row)return json({error:'not_found'},404);const o=await env.MEDIA.get(row.object_key);if(!o)return json({error:'not_found'},404);return new Response(o.body,{headers:{'Content-Type':row.media_type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}
 return json({error:'not_found'},404);
 }
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return json({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let d;try{d=await readJson(request,1000000)}catch{return json({error:'invalid_image'},400)}
 if(!validCode(d?.code))return json({error:'invalid_code'},400);
 const ordinary=await env.DB.prepare('SELECT code FROM entries WHERE code=? AND '+imageEligible).bind(d.code).first();
 const owner=actor.role==='owner';
 const published=owner&&!ordinary&&await env.DB.prepare('SELECT code FROM entries WHERE code=? AND '+publishedPhotoEligible).bind(d.code).first();
 if(!ordinary&&!published)return json({error:'protected_record'},409);
 if(route==='image-upload'){
 const i=d.image;if(!i||typeof i.data!=='string'||i.data.length>900000||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(i.data))return json({error:'invalid_webp'},422);
 let bytes;try{bytes=Uint8Array.from(atob(i.data.split(',')[1]),x=>x.charCodeAt(0))}catch{return json({error:'invalid_webp'},422)}
 if(bytes.length<16||String.fromCharCode(...bytes.slice(0,4))!=='RIFF'||String.fromCharCode(...bytes.slice(8,12))!=='WEBP')return json({error:'invalid_webp'},422);
 const id=crypto.randomUUID(),key='entries/'+d.code+'/'+id+'.webp',m=imageMetadata(i);m.w=Number.isInteger(i.w)&&i.w>0&&i.w<=800?i.w:null;m.h=Number.isInteger(i.h)&&i.h>0&&i.h<=800?i.h:null;const order=Number.isInteger(i.order)&&i.order>=0&&i.order<100?i.order:0;
 if(published){m.mediaReview='pending';m.hide=true;}
 const uploadGuard=published?publishedPhotoEligible:imageEligible;
 await env.MEDIA.put(key,bytes,{httpMetadata:{contentType:'image/webp'}});
 try{const result=await env.DB.batch([env.DB.prepare("INSERT INTO entry_images(id,entry_code,object_key,media_type,byte_size,sort_order,metadata_json) SELECT ?,code,?,'image/webp',?,?,? FROM entries WHERE code=? AND "+uploadGuard+" AND (SELECT COUNT(*) FROM entry_images WHERE entry_code=entries.code AND COALESCE(json_extract(metadata_json,'$.archived'),0)=0)<100").bind(id,key,bytes.length,order,JSON.stringify(m),d.code),env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,entry_code,?,?,? FROM entry_images WHERE id=?").bind(crypto.randomUUID(),published?'image_draft_created':'image_created',actor.id,JSON.stringify({id}),id)]);if(result[0].meta.changes!==1){await env.MEDIA.delete(key);return json({error:'protected_record_or_image_limit'},409)}}catch(e){await env.MEDIA.delete(key);throw e}
 return json({id,pending:Boolean(published)},201);
 }
 if(!['image-update','image-archive','image-approve'].includes(route)||!validId(d.id))return json({error:'invalid_image'},400);
 const row=await env.DB.prepare('SELECT metadata_json FROM entry_images WHERE id=? AND entry_code=?').bind(d.id,d.code).first();if(!row)return json({error:'not_found'},404);
 const prior=JSON.parse(row.metadata_json);if(prior.archived)return json({error:'archived_image'},409);
 const pending=prior.mediaReview==='pending',approving=route==='image-approve';
 if((pending&&!owner)||(published&&!pending&&!(owner&&route==='image-archive'))||(approving&&(!owner||!published||!pending)))return json({error:'protected_record'},409);
 if(approving&&!reviewablePhoto(prior))return json({error:'image_credit_required'},422);
 const m=approving?{...prior,mediaReview:'approved',hide:false}:route==='image-archive'?{...prior,archived:true,archivedAt:new Date().toISOString()}:imageMetadata(d.patch||{},prior);
 if(pending&&!approving)m.hide=true;
 const guard="id=? AND entry_code=? AND metadata_json=? AND EXISTS(SELECT 1 FROM entries WHERE code=entry_images.entry_code AND "+(published?publishedPhotoEligible:imageEligible)+")";
 const result=await env.DB.batch([env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,entry_code,?,?,? FROM entry_images WHERE "+guard).bind(crypto.randomUUID(),approving?'image_approved':route==='image-archive'?'image_archived':'image_updated',actor.id,JSON.stringify({id:d.id,previous:prior}),d.id,d.code,row.metadata_json),env.DB.prepare("UPDATE entry_images SET metadata_json=? WHERE "+guard).bind(JSON.stringify(m),d.id,d.code,row.metadata_json)]);
 if(result[1].meta.changes!==1)return json({error:'state_conflict'},409);
 return json({id:d.id,archived:!!m.archived,pending:m.mediaReview==='pending',hide:m.hide!==false});
}

export default {async fetch(request,env,ctx){
 const actor=await authenticateNative(request,ctx,env);if(!actor)return json({error:'unauthorized'},401);
 const url=new URL(request.url);
 if(url.pathname==='/owner-account'||url.pathname==='/v1/admin/owner-account'){if(!await nativeAdminIdentity(env,ctx))return json({error:'unauthorized'},401);return ownerAccount(request,env,actor);}
 try{
 if(['/v1/admin/feedback','/v1/admin/professionals','/v1/admin/accounts'].includes(url.pathname))return await manage(request,env,actor);
 if(url.pathname==='/v1/admin/sections')return await sectionRequest(request,env,actor,readJson);
 if(['/v1/admin/images','/v1/admin/image','/v1/admin/image-upload','/v1/admin/image-update','/v1/admin/image-archive','/v1/admin/image-approve'].includes(url.pathname))return await mediaRequest(request,env,actor,url);
 if(request.method==='GET'&&(url.pathname==='/'||url.pathname==='/v1/admin/status')){
 const result=await env.DB.prepare('SELECT (SELECT COUNT(*) FROM entries WHERE code NOT IN (SELECT code FROM archived_entries)) AS entries, (SELECT COUNT(*) FROM public_entries) AS published, (SELECT MAX(version) FROM schema_migrations) AS schema').first();
 return json({ok:true,environment:'staging',authentication:'access_verified',draftWrites:env.DRAFT_WRITES==='enabled',...result});
 }
 if(request.method==='POST'){
 if(request.headers.get('Origin')!==url.origin)return json({error:'origin_not_allowed'},403);
 const editorial=url.pathname;
 if(editorial==='/v1/admin/editorial-preview'||editorial==='/v1/admin/editorial-approve')return await bulkEditorial(request,env,actor,readJson,editorial.endsWith('-approve'));
 if(editorial==='/v1/admin/editorial-public-preview'||editorial==='/v1/admin/editorial-publish')return await bulkEditorial(request,env,actor,readJson,editorial.endsWith('-publish'),true);
 const unpublishRoute={'/v1/admin/editorial-unpublish-list':'list','/v1/admin/editorial-unpublish-preview':'preview','/v1/admin/editorial-unpublish':'commit'}[url.pathname];
 if(unpublishRoute)return await bulkUnpublish(request,env,actor,readJson,unpublishRoute);
 if(url.pathname==='/v1/admin/correction-preview'||url.pathname==='/v1/admin/correction-import')return await correctionImport(request,env,actor,readJson,url.pathname.endsWith('-import'));
 if(url.pathname==='/v1/admin/validate'){
 let rows;try{rows=inspectImport(await readJson(request));}catch{return json({error:'invalid_import'},400);}
 return json({rows,valid:rows.filter(r=>!r.error).length,invalid:rows.filter(r=>r.error).length,writes:0});
 }
 if(['/v1/admin/complete-preview','/v1/admin/complete-import'].includes(url.pathname)){
 const write=url.pathname.endsWith('complete-import');
 if(write&&env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let list;try{list=await readJson(request);if(!Array.isArray(list)||!list.length||list.length>25)throw Error('batch_size')}catch{return json({error:'invalid_batch'},400)}
 const rows=[],plans=[],seen=new Set();
 for(const item of list){
  const incoming=item?.record,code=incoming?.code;
  if(!validCode(code)||seen.has(code)||!Number.isSafeInteger(item?.expectedVersion)||item.expectedVersion<0){rows.push({code,error:'invalid_or_duplicate_code'});continue}
  seen.add(code);
  const old=await env.DB.prepare("SELECT code,status,record_json FROM entries WHERE code=? AND code NOT IN (SELECT code FROM archived_entries) AND code NOT IN (SELECT code FROM public_entries)").bind(code).first();
  if(!old||!['index','draft'].includes(old.status)){rows.push({code,error:'not_editable_or_published'});continue}
  const previous=JSON.parse(old.record_json);
  if((previous.version??0)!==item.expectedVersion){rows.push({code,error:'version_conflict'});continue}
  try{
   if(incoming.sourceBook&&incoming.sourceBook!==normalizeIndex(previous).sourceBook)throw Error('book_mismatch');
   const m=completeExisting(previous,incoming);
   if(!m.filled.length&&!m.conflicts.length){rows.push({code,filled:[],conflicts:[],unchanged:true});continue}
   if(!m.filled.length){rows.push({code,filled:[],conflicts:m.conflicts,unchanged:true});continue}
   const next=prepareRecord({...m.record,code,status:'draft',version:item.expectedVersion+1,updatedAt:Date.now(),updatedBy:actor.id});
   rows.push({code,filled:m.filled,conflicts:m.conflicts});plans.push({old,next,previous,conflicts:m.conflicts});
  }catch(e){rows.push({code,error:e.message})}
 }
 if(rows.some(r=>r.error))return json({error:'batch_rejected',rows},422);
 if(!write)return json({rows,updated:0,wouldUpdate:plans.length});
 const guard="code=? AND record_json=? AND status IN ('index','draft') AND code NOT IN (SELECT code FROM archived_entries) AND code NOT IN (SELECT code FROM public_entries)";
 const statements=plans.flatMap(({old,next,previous,conflicts})=>[
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'completion_imported',?,? FROM entries WHERE "+guard).bind(crypto.randomUUID(),actor.id,JSON.stringify({previous,conflicts}),old.code,old.record_json),
 env.DB.prepare("UPDATE entries SET status='draft',pages=?,record_json=?,updated_at=CURRENT_TIMESTAMP WHERE "+guard).bind(next.pages,next.raw,old.code,old.record_json)]);
 const result=statements.length?await env.DB.batch(statements):[];
 let updated=0;for(let i=0;i<plans.length;i++){if(result[i*2+1].meta.changes===1)updated++;else rows.find(r=>r.code===plans[i].old.code).error='version_conflict'}
 return json({rows,updated,published:0,conflicts:rows.filter(r=>r.conflicts?.length).length});
 }
 if(['/v1/admin/index-preview','/v1/admin/index-publish'].includes(url.pathname)){
 const write=url.pathname.endsWith('index-publish');
 if(write&&env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let list;try{list=await readJson(request);if(!Array.isArray(list)||!list.length||list.length>25||new Set(list.map(x=>x.code)).size!==list.length||list.some(x=>!/^TM-(PL|AN|MN|OL|MF)-[0-9]{4}$/.test(x.code)||!Number.isSafeInteger(x.expectedVersion)||x.expectedVersion<0))throw Error('invalid')}catch{return json({error:'invalid_batch'},400)}
 const rows=[],plans=[];
 const guard="code=? AND status='index' AND record_json=? AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code) AND NOT EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code)";
 for(const item of list){
 const old=await env.DB.prepare("SELECT e.code,e.status,e.record_json,p.code AS published FROM entries e LEFT JOIN public_entries p ON p.code=e.code WHERE e.code=? AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=e.code)").bind(item.code).first();
 if(!old||old.status!=='index'){rows.push({code:item.code,state:'protected'});continue}
 const raw=JSON.parse(old.record_json);
 if((raw.version??0)!==item.expectedVersion){rows.push({code:item.code,state:'changed'});continue}
 if(old.published){rows.push({code:item.code,state:'already_published'});continue}
 const record=normalizeIndex(raw),p=prepareRecord({...record,status:'index'});
 if(p.eligible!=='index'){rows.push({code:item.code,state:'invalid_index'});continue}
 const payload={code:item.code,status:'index',sourceBook:'taj',pages:p.pages,names:{ur:record.names.ur}};
 rows.push({code:item.code,state:'eligible'});plans.push({old,payload});
 }
 if(!write)return json({rows,eligible:plans.length,published:0});
 const statements=plans.flatMap(({old,payload})=>[
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'index_published',?,? FROM entries WHERE "+guard).bind(crypto.randomUUID(),actor.id,JSON.stringify({kind:'index'}),old.code,old.record_json),
 env.DB.prepare("INSERT INTO public_entries(code,publication_kind,payload_json) SELECT code,'index',? FROM entries WHERE "+guard).bind(JSON.stringify(payload),old.code,old.record_json)]);
 const results=statements.length?await env.DB.batch(statements):[];
 let published=0;plans.forEach(({old},i)=>{const row=rows.find(x=>x.code===old.code);if(results[i*2+1].meta.changes===1){published++;row.state='published'}else row.state='changed'});
 return json({rows,published});
 }
 if(url.pathname==='/v1/admin/publication'){
 if(env.DRAFT_WRITES!=='enabled')return json({error:'writes_disabled'},403);
 let d;try{d=await readJson(request);if(!validCode(d?.code)||!Number.isSafeInteger(d.expectedVersion)||d.expectedVersion<0||!['index','approved','reviewed','draft'].includes(d.status))throw Error('invalid')}catch{return json({error:'invalid_record'},400)}
 const old=await env.DB.prepare('SELECT code,status,record_json FROM entries WHERE code=? AND code NOT IN (SELECT code FROM archived_entries)').bind(d.code).first();if(!old)return json({error:'not_found'},404);
 const previous=JSON.parse(old.record_json);if((previous.version??0)!==d.expectedVersion)return json({error:'version_conflict'},409);
 const record={...normalizeIndex(previous),status:d.status,version:d.expectedVersion+1,updatedAt:Date.now(),updatedBy:actor.id};
 const p=prepareRecord(record);
 if(d.status==='approved'&&p.eligible!=='full')return json({error:'incomplete_record',missing:p.quality.missing},422);
 if(d.status==='index'&&p.eligible!=='index')return json({error:'invalid_index',missing:p.quality.missing},422);
 const kind=d.status==='draft'?null:p.eligible;
 const str=(v)=>typeof v==='string'?v:'';
 const names=Object.fromEntries(['ps','fa','ur','en'].map(l=>[l,str(record.names?.[l])]));
 const payload={code:d.code,status:d.status,sourceBook:str(record.sourceBook),category:str(record.category),pages:p.pages,names:kind==='index'?{ur:names.ur}:names};
 if(kind==='full'){
  for(const k of ['scientific','family','type','link'])payload[k]=str(record[k]);
  const cleanValue=v=>typeof v==='string'?v:Array.isArray(v)?v.map(x=>typeof x==='string'?x:{text:str(x?.text)}):'';
  payload.fields=Object.fromEntries(['ps','fa','ur','en'].map(l=>[l,Object.fromEntries(Object.entries(record.fields?.[l]||{}).filter(([k])=>/^[a-zA-Z0-9_]{1,80}$/.test(k)).map(([k,v])=>[k,cleanValue(v)]))]));
  payload.otherNames=Object.fromEntries(['ps','fa','ur','en'].map(l=>[l,str(record.otherNames?.[l])]));
  const originalArabic=record.fields?.ar?.full_text;
  if(record.sourceBook==='ibn'&&/^IB(?:-[TAMOFS])?\d{4,}$/.test(record.code||'')&&record.translationSourceLanguage!=='ps'&&typeof originalArabic==='string'&&originalArabic.trim())payload.originalArabic=originalArabic;
 }
 const guard='code=? AND record_json=? AND code NOT IN (SELECT code FROM archived_entries)';
 const nextGuard='code=? AND record_json=?';
 const statements=[env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'publication_changed',?,? FROM entries WHERE "+guard).bind(crypto.randomUUID(),actor.id,JSON.stringify({previous,kind}),d.code,old.record_json),env.DB.prepare('UPDATE entries SET status=?,record_json=?,updated_at=CURRENT_TIMESTAMP WHERE '+guard).bind(d.status,p.raw,d.code,old.record_json)];
 if(kind)statements.push(env.DB.prepare('INSERT INTO public_entries(code,publication_kind,payload_json) SELECT code,?,? FROM entries WHERE '+nextGuard+' ON CONFLICT(code) DO UPDATE SET publication_kind=excluded.publication_kind,payload_json=excluded.payload_json,published_at=CURRENT_TIMESTAMP').bind(kind,JSON.stringify(payload),d.code,p.raw));
 else statements.push(env.DB.prepare('DELETE FROM public_entries WHERE code=? AND EXISTS(SELECT 1 FROM entries WHERE '+nextGuard+')').bind(d.code,d.code,p.raw));
 const result=await env.DB.batch(statements);if(result[1].meta.changes!==1)return json({error:'version_conflict'},409);
 return json({record,kind,published:!!kind});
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
 const draftGuard=actor.role==='editor'&&actor.permission!=='full'?' AND NOT EXISTS(SELECT 1 FROM public_entries pub WHERE pub.code=entries.code)':'';
 const old=await env.DB.prepare('SELECT code,status,record_json FROM entries WHERE code=? AND code NOT IN (SELECT code FROM archived_entries)'+draftGuard).bind(p.code).first();
 if(!old)return json({error:'not_found'},404);
 if(!['draft','index'].includes(old.status))return json({error:'protected_status'},409);
 const prev=JSON.parse(old.record_json);if((prev.version??0)!==data.expectedVersion)return json({error:'version_conflict'},409);
 const next=prepareRecord({...data.record,code:old.code,status:'draft',version:data.expectedVersion+1});
 const result=await env.DB.batch([
 env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'draft_updated',?,? FROM entries WHERE code=? AND record_json=? AND status IN ('draft','index') AND code NOT IN (SELECT code FROM archived_entries)"+draftGuard).bind(crypto.randomUUID(),actor.id,JSON.stringify({previous:prev}),p.code,old.record_json),
 env.DB.prepare("UPDATE entries SET pages=?,status='draft',record_json=?,updated_at=CURRENT_TIMESTAMP WHERE code=? AND record_json=? AND status IN ('draft','index') AND code NOT IN (SELECT code FROM archived_entries)"+draftGuard).bind(next.pages,next.raw,p.code,old.record_json),
 ...(actor.role==='editor'&&actor.permission!=='full'?[]:[env.DB.prepare("DELETE FROM public_entries WHERE code=? AND EXISTS(SELECT 1 FROM entries WHERE code=? AND record_json=?)").bind(p.code,p.code,next.raw)])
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
