import {prepareRecord} from './import-validation.mjs';

const codeOk=c=>typeof c==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(c);
const hashOk=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const notArchived='NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code)';
const guard="code=? AND status=? AND record_json=? AND "+notArchived+" AND EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code AND p.publication_kind=? AND p.payload_json=? AND p.published_at=?)";
const fingerprint=async row=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([row.publication_kind,row.payload_json,row.published_at])))),x=>x.toString(16).padStart(2,'0')).join('');

export async function bulkUnpublish(request,env,actor,readJson,action){
 if(request.method!=='POST')return response({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return response({error:'origin_not_allowed'},403);
 if(action==='commit'&&env.DRAFT_WRITES!=='enabled')return response({error:'writes_disabled'},403);
 let input;
 try{input=await readJson(request,100000);}catch{return response({error:'invalid_batch'},400);}
 if(action==='list'){
  if(!Array.isArray(input)||input.length>500||input.some(c=>!codeOk(c)))return response({error:'invalid_batch'},400);
  if(!input.length)return response({codes:[]});
  const result=await env.DB.prepare("SELECT p.code FROM public_entries p JOIN entries e ON e.code=p.code WHERE p.code IN (SELECT value FROM json_each(?)) AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=e.code) ORDER BY p.code").bind(JSON.stringify(input)).all();
  return response({codes:result.results.map(x=>x.code)});
 }
 const commit=action==='commit';
 const items=commit?input?.items:input;
 if(commit&&input?.confirm!==true||!Array.isArray(items)||!items.length||items.length>25)return response({error:'invalid_batch'},400);
 const seen=new Set();
 for(const item of items){
  if(!codeOk(item?.code)||seen.has(item.code)||!Number.isSafeInteger(item.expectedVersion)||item.expectedVersion<0||(commit&&!hashOk(item.publicToken)))return response({error:'invalid_batch'},400);
  seen.add(item.code);
 }
 const read=env.DB.prepare("SELECT e.code,e.status,e.record_json,p.publication_kind,p.payload_json,p.published_at FROM entries e JOIN public_entries p ON p.code=e.code WHERE e.code=? AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=e.code)");
 const found=await env.DB.batch(items.map(x=>read.bind(x.code)));
 const rows=[],plans=[];
 const now=Date.now();
 for(const [i,item] of items.entries()){
  const row={code:item.code,state:'not_public'};rows.push(row);
  const old=found[i]?.results?.[0];if(!old)continue;
  const previous=JSON.parse(old.record_json);
  if((previous.version??0)!==item.expectedVersion){row.state='changed';continue;}
  const publicToken=await fingerprint(old);
  if(commit&&item.publicToken!==publicToken){row.state='changed';continue;}
  const version=item.expectedVersion+1;
  const next=prepareRecord({...previous,code:item.code,status:'draft',version,approvedAt:null,approvedBy:null,updatedAt:now,updatedBy:actor.id});
  Object.assign(row,{state:'ready',kind:old.publication_kind,publicToken});
  plans.push({row,old,previous,version,raw:next.raw});
 }
 if(!commit||!plans.length)return response({rows,eligible:plans.length,converted:0});
 const mutations=plans.flatMap(({old,previous,raw})=>{
  const keys=[old.code,old.status,old.record_json,old.publication_kind,old.payload_json,old.published_at];
  return [
   env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'bulk_unpublished',?,? FROM entries WHERE "+guard)
    .bind(crypto.randomUUID(),actor.id,JSON.stringify({previous:{status:old.status,record:previous},public:{kind:old.publication_kind,payload:JSON.parse(old.payload_json),publishedAt:old.published_at}}),...keys),
   env.DB.prepare("UPDATE entries SET status='draft',record_json=?,updated_at=CURRENT_TIMESTAMP WHERE "+guard).bind(raw,...keys),
   env.DB.prepare("DELETE FROM public_entries WHERE code=? AND publication_kind=? AND payload_json=? AND published_at=? AND EXISTS(SELECT 1 FROM entries e WHERE e.code=public_entries.code AND e.status='draft' AND e.record_json=?)")
    .bind(old.code,old.publication_kind,old.payload_json,old.published_at,raw)
  ];
 });
 const results=await env.DB.batch(mutations);let converted=0;
 plans.forEach(({row,version},i)=>{
  delete row.publicToken;
  if(results[i*3+1].meta.changes===1&&results[i*3+2].meta.changes===1){Object.assign(row,{state:'draft',version,at:now});converted++;}
  else row.state='changed';
 });
 return response({rows,eligible:plans.length,converted});
}
