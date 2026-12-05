import {normalizeIndex, prepareRecord} from './import-validation.mjs';

const limit=25;
const codeOK=code=>typeof code==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code);
const editable="status IN ('draft','reviewed') AND NOT EXISTS (SELECT 1 FROM archived_entries a WHERE a.code=entries.code)";
const guard="code=? AND record_json=? AND "+editable;
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

export async function bulkEditorial(request,env,actor,readJson,commit){
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply({error:'origin_not_allowed'},403);
 if(env.DRAFT_WRITES!=='enabled')return reply({error:'writes_disabled'},403);
 let items;
 try{
  items=await readJson(request,12000);
  if(!Array.isArray(items)||items.length<1||items.length>limit)throw Error();
  const seen=new Set();
  for(const {code,expectedVersion} of items){
   if(!codeOK(code)||seen.has(code)||!Number.isSafeInteger(expectedVersion)||expectedVersion<0)throw Error();
   seen.add(code);
  }
 }catch{return reply({error:'invalid_batch'},400)}

 const select=env.DB.prepare('SELECT code,status,record_json FROM entries WHERE code=? AND '+editable);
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
  if(record.editorialApproval?.version===expectedVersion){row.state='already';continue;}
  const p=prepareRecord({...normalizeIndex(record),code,status:old.status});
  if(p.quality.missing.length){row.state='incomplete';row.missing=p.quality.missing;continue;}
  const version=expectedVersion+1;
  const approval={version,at:approvalTime,by:actor.id};
  const next=prepareRecord({...record,code,status:old.status,version,editorialApproval:approval});
  row.state='eligible';
  plans.push({row,old,version,approval,raw:next.raw});
 }
 if(!commit||!plans.length)return reply({rows,eligible:plans.length,approved:0,published:0});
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
