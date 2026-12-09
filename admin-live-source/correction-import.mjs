import {normalizeIndex,prepareRecord} from './import-validation.mjs';

const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const blank=(v,depth=0)=>v==null||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&depth<10&&v.every(x=>plain(x)?Object.values(x).every(y=>blank(y,depth+1)):blank(x,depth+1)));
const banned=new Set(['__proto__','prototype','constructor']);
const codeOk=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(v);
const editable="status IN ('index','draft','reviewed') AND NOT EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code) AND NOT EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code)";
const guard="code=? AND record_json=? AND "+editable;
const reply=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

function copy(value,depth=0){
 if(depth>10)throw Error('invalid_field');
 if(Array.isArray(value))return value.map(x=>copy(x,depth+1));
 if(!plain(value))return value;
 return Object.fromEntries(Object.entries(value).map(([k,v])=>{
  if(banned.has(k)||k.length>120)throw Error('unsafe_field');
  return [k,copy(v,depth+1)];
 }));
}
const short=value=>{
 if(blank(value))return '';
 const s=typeof value==='string'?value:JSON.stringify(value);
 return s.length>100?s.slice(0,100)+'…':s;
};

export function prepareCorrections(previous,incoming){
 if(!plain(previous)||!plain(incoming)||previous.code!==incoming.code)throw Error('invalid_record');
 const record=normalizeIndex(previous),source=normalizeIndex(incoming),changes=[];
 if(incoming.sourceBook&&incoming.sourceBook!==record.sourceBook)throw Error('book_mismatch');
 const merge=(old,next,path,depth=0)=>{
  if(depth>8)throw Error('invalid_field');
  if(blank(next))return old;
  if(plain(next)){
   if(old!=null&&!blank(old)&&!plain(old))throw Error('invalid_field');
   const result=plain(old)?{...old}:{};
   for(const [k,value] of Object.entries(next)){
    if(banned.has(k)||!k||k.length>120)throw Error('unsafe_field');
    const merged=merge(result[k],value,path+'.'+k,depth+1);
    if(merged!==undefined)result[k]=merged;
   }
   return result;
  }
  // Non-empty values in the submitted file can replace the corresponding text.
  // Omitted and blank values never erase existing content.
  if(plain(old)||!(typeof next==='string'||Array.isArray(next)))throw Error('invalid_field');
  const safe=copy(next);
  if(JSON.stringify(safe)===JSON.stringify(old))return old;
  changes.push({path,before:short(old),after:short(safe)});
  if(changes.length>300)throw Error('too_many_fields');
  return safe;
 };
 for(const key of ['names','otherNames','fields','scholarLabels']){
  if(blank(source[key]))continue;
  if(key!=='scholarLabels'&&!plain(source[key]))throw Error('invalid_field');
  record[key]=merge(record[key],source[key],key);
 }
 for(const key of ['scientific','family','pages','type','link','note']){
  if(blank(source[key]))continue;
  if(typeof source[key]!=='string')throw Error('invalid_field');
  record[key]=merge(record[key],source[key],key);
 }
 return {record,changes};
}

export async function correctionImport(request,env,actor,readJson,commit){
 if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply({error:'origin_not_allowed'},403);
 if(commit&&env.DRAFT_WRITES!=='enabled')return reply({error:'writes_disabled'},403);
 let items;
 try{
  const input=await readJson(request);
  if(commit&&input?.confirm!==true)throw Error();
  items=commit?input.items:input;
  if(!Array.isArray(items)||!items.length||items.length>25)throw Error();
 }catch{return reply({error:'invalid_batch'},400);}
 const rows=[],plans=[],seen=new Set();
 const counts=new Map();
 for(const x of items){const c=x?.record?.code;if(codeOk(c))counts.set(c,(counts.get(c)??0)+1);}
 for(const item of items){
  const incoming=item?.record,code=codeOk(incoming?.code)?incoming.code:null;
  const row={code,state:'invalid',changes:[],fieldCount:0};rows.push(row);
  if(!code||!plain(incoming)||!Number.isSafeInteger(item?.expectedVersion)||item.expectedVersion<0)continue;
  if(counts.get(code)>1||seen.has(code)){row.state='duplicate';continue;}
  seen.add(code);
  const old=await env.DB.prepare("SELECT code,status,record_json,EXISTS(SELECT 1 FROM archived_entries a WHERE a.code=entries.code) AS archived,EXISTS(SELECT 1 FROM public_entries p WHERE p.code=entries.code) AS published FROM entries WHERE code=?").bind(code).first();
  if(!old){row.state='missing';continue;}
  if(old.archived||old.published||!['index','draft','reviewed'].includes(old.status)){row.state='protected';continue;}
  const previous=JSON.parse(old.record_json);
  if((previous.version??0)!==item.expectedVersion){row.state='changed';continue;}
  try{
   const {record,changes}=prepareCorrections(previous,incoming);
   if(!changes.length){row.state='unchanged';continue;}
   const next=prepareRecord({...record,code,status:'draft',version:item.expectedVersion+1,updatedAt:Date.now(),updatedBy:actor.id});
   row.state='ready';row.fieldCount=changes.length;row.changes=changes.slice(0,18);
   plans.push({old,previous,next,row,paths:changes.map(x=>x.path)});
  }catch(e){row.state=String(e.message==='book_mismatch'?'book_mismatch':'invalid');}
 }
 if(!commit||!plans.length)return reply({rows,eligible:plans.length,updated:0,published:0});
 const ops=plans.flatMap(({old,previous,next,paths})=>[
  env.DB.prepare("INSERT INTO audit_events(id,entry_code,event_type,actor_id,detail_json) SELECT ?,code,'correction_imported',?,? FROM entries WHERE "+guard)
   .bind(crypto.randomUUID(),actor.id,JSON.stringify({previous,paths}),old.code,old.record_json),
  env.DB.prepare("UPDATE entries SET status='draft',pages=?,record_json=?,updated_at=CURRENT_TIMESTAMP WHERE "+guard)
   .bind(next.pages,next.raw,old.code,old.record_json)
 ]);
 const result=await env.DB.batch(ops);let updated=0;
 plans.forEach(({row},i)=>{if(result[i*2+1].meta.changes===1){row.state='updated';updated++;}else row.state='changed';});
 return reply({rows,eligible:plans.length,updated,published:0});
}
