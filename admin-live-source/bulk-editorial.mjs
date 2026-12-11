import {normalizeIndex, prepareRecord} from './import-validation.mjs';

const limit=25;
const codeOK=code=>typeof code==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code);
const editable="status IN ('draft','reviewed') AND NOT EXISTS (SELECT 1 FROM archived_entries a WHERE a.code=entries.code)";
const guard="code=? AND record_json=? AND "+editable;
const unpublished=" AND NOT EXISTS (SELECT 1 FROM public_entries p WHERE p.code=entries.code AND p.publication_kind='full')";
const locales=['ps','fa','ur','en'];
const str=value=>typeof value==='string'?value:'';
function fullPayload(record,pages){
 const localized=key=>Object.fromEntries(locales.map(l=>[l,str(record[key]?.[l])]));
 const clean=value=>typeof value==='string'?value:Array.isArray(value)?value.map(x=>typeof x==='string'?x:{text:str(x?.text)}):'';
 const originalArabic=record.fields?.ar?.full_text;
 const arabic=record.sourceBook==='ibn'&&/^IB(?:-[TAMOFS])?\d{4,}$/.test(record.code||'')&&record.translationSourceLanguage!=='ps'&&typeof originalArabic==='string'&&originalArabic.trim()?{originalArabic}:{};
 return {...arabic,code:record.code,status:'approved',sourceBook:str(record.sourceBook),category:str(record.category),pages,
  names:localized('names'),otherNames:localized('otherNames'),scientific:str(record.scientific),family:str(record.family),type:str(record.type),link:str(record.link),
  fields:Object.fromEntries(locales.map(l=>[l,Object.fromEntries(Object.entries(record.fields?.[l]||{}).filter(([key])=>/^[a-zA-Z0-9_]{1,80}$/.test(key)).map(([k,v])=>[k,clean(v)]))]))};
}
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

export async function bulkEditorial(request,env,actor,readJson,commit,publish=false){
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return reply({error:'writes_disabled'},403);
 let items;
 try{
  const input=await readJson(request,12000);
  if(commit&&publish&&input?.confirm!==true)throw Error();
  items=commit&&publish?input.items:input;
  if(!Array.isArray(items)||items.length<1||items.length>limit)throw Error();
  const seen=new Set();
  for(const {code,expectedVersion} of items){
   if(!codeOK(code)||seen.has(code)||!Number.isSafeInteger(expectedVersion)||expectedVersion<0)throw Error();
   seen.add(code);
  }
 }catch{return reply({error:'invalid_batch'},400)}

 const select=env.DB.prepare('SELECT code,status,record_json FROM entries WHERE code=? AND '+editable+(publish?unpublished:''));
 const found=await env.DB.batch(items.map(({code})=>select.bind(code)));
 const rows=[],plans=[];
 const approvalTime=Date.now();
 for(const [i,{code,expectedVersion}] of items.entries()){
  const row={code,state:'unavailable'};
  rows.push(row);
  const old=found[i]?.results?.[0];
  if(!old)continue;
  const record=JSON.parse(old.record_json);
  if((record.version??0)!==expectedVersion){row.state='changed';continue;}
  if(!publish&&record.editorialApproval?.version===expectedVersion){row.state='already';continue;}
  const p=prepareRecord({...normalizeIndex(record),code,status:old.status});
  if(p.quality.missing.length){row.state='incomplete';row.missing=p.quality.missing;continue;}
  const version=expectedVersion+1;
  const approval={version,at:approvalTime,by:actor.id};
  const candidate=publish
   ? {...normalizeIndex(record),code,status:'approved',version,approvedAt:approvalTime,approvedBy:actor.id,updatedAt:approvalTime,updatedBy:actor.id}
   : {...record,code,status:old.status,version,editorialApproval:approval};
  const next=prepareRecord(candidate);
  if(publish&&next.eligible!=='full'){row.state='incomplete';row.missing=next.quality.missing;continue;}
  row.state='eligible';
  plans.push({row,old,version,approval,raw:next.raw,payload:publish?JSON.stringify(fullPayload(candidate,next.pages)):null});
 }
 if(!commit||!plans.length)return reply({rows,eligible:plans.length,approved:0,published:0});
 if(publish){
  const pubGuard=guard+unpublished;
  const statements=plans.flatMap(({old,raw,payload})=>[
   env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'bulk_published',?,? FROM entries WHERE "+pubGuard)
    .bind(crypto.randomUUID(),actor.id,JSON.stringify({previousStatus:old.status,kind:'full'}),old.code,old.record_json),
   env.DB.prepare("UPDATE entries SET status='approved',record_json=?,updated_at=CURRENT_TIMESTAMP WHERE "+pubGuard)
    .bind(raw,old.code,old.record_json),
   env.DB.prepare("INSERT INTO public_entries(code,publication_kind,payload_json) SELECT code,'full',? FROM entries WHERE code=? AND status='approved' AND record_json=? ON CONFLICT(code) DO UPDATE SET publication_kind=excluded.publication_kind,payload_json=excluded.payload_json,published_at=CURRENT_TIMESTAMP WHERE public_entries.publication_kind='index'")
    .bind(payload,old.code,raw)
  ]);
  const result=await env.DB.batch(statements);
  let published=0;
  plans.forEach(({row,version},i)=>{
   if(result[i*3+1].meta.changes!==1||result[i*3+2].meta.changes!==1){row.state='changed';return;}
   Object.assign(row,{state:'published',version,at:approvalTime});published++;
  });
  return reply({rows,eligible:plans.length,approved:0,published});
 }
 const actions=plans.flatMap(({old,approval,raw})=>[
  env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'editorial_approved',?,? FROM entries WHERE "+guard)
   .bind(crypto.randomUUID(),actor.id,JSON.stringify({approval}),old.code,old.record_json),
  env.DB.prepare('UPDATE entries SET record_json=?,updated_at=CURRENT_TIMESTAMP WHERE '+guard)
   .bind(raw,old.code,old.record_json)
 ]);
 const result=await env.DB.batch(actions);
 let approved=0;
 plans.forEach(({row,version,approval},i)=>{
  if(result[i*2+1].meta.changes!==1){row.state='changed';return;}
  Object.assign(row,{state:'approved',version,approval});approved++;
 });
 return reply({rows,eligible:plans.length,approved,published:0});
}
