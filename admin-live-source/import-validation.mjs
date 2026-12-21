/* Shared publication rules for admin and public app. No record mutations. */
const policy = (function createPolicy(){
  const langs=['ps','fa','ur','en'], legacy=['mzj','mhy','khs','use','mzr'], modern=['mhy','part','use','mzr','refs'];
  const tm=c=>/^TM-(PL|AN|MN|OL|MF)-\d{4}$/.test(c||''),ib=c=>/^IB(?:-[TAMOFS])?\d{4,}$/.test(c||''),md=c=>/^MD\d{4,}$/.test(c||'');
  const text=v=>Array.isArray(v)?v.some(x=>text(typeof x==='string'?x:x&&x.text)):typeof v==='string'&&v.trim().length>0;
  const normalize=v=>String(v??'').trim().replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
  function validTajPages(value){
    const v=normalize(value);
    if(!v)return false;
    return v.split(/[,،;؛]/).every(part=>{
      const m=part.trim().match(/^([1-9]\d{0,2})(?:\s*[-–—]\s*([1-9]\d{0,2}))?$/);
      return !!m&&+m[1]<=767&&(!m[2]||(+m[2]>=+m[1]&&+m[2]<=767));
    });
  }
  const keys=h=>ib(h?.code)?['full_text']:md(h?.code)?modern:legacy;
  function quality(h){
    const per={}, missing=[];
    if(!h)return {red:1,per,missing:['record']};
    if(!md(h.code)&&(tm(h.code)?!validTajPages(h.pages):!text(String(h.pages??''))))missing.push('pages');
    if(tm(h.code)&&(typeof h.names?.ur!=='string'||!text(h.names.ur)))missing.push('names.ur');
    if(ib(h.code)&&!text(h.names?.ar||h.originalName))missing.push('names.ar');
    for(const l of langs){
      let n=0;
      if(!tm(h.code)&&!ib(h.code)&&!text(h.names?.[l])){missing.push('names.'+l);n++;}
      for(const k of keys(h))if(!text(h.fields?.[l]?.[k])){missing.push('fields.'+l+'.'+k);n++;}
      per[l]=n;
    }
    return {red:missing.length,per,missing};
  }
  function publicTajIndex(h){return !!(h&&tm(h.code)&&['index','reviewed','approved'].includes(h.status)&&text(h.names?.ur)&&typeof h.names.ur==='string'&&validTajPages(h.pages));}
  function complete(h){return !!(h&&h.status==='approved'&&quality(h).red===0&&(!tm(h.code)||publicTajIndex(h)));}
  function reasons(h){
    if(complete(h)||publicTajIndex(h))return [];
    if(!h)return ['record'];
    return [...(h.status!=='approved'?['status:'+String(h.status)]:[]),...quality(h).missing];
  }
  return Object.freeze({validTajPages,quality,keys,publicTajIndex,complete,reasons});
})();

export function prepareRecord(record) {
 if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('invalid_record');
 const {code,status}=record;
 if(typeof code!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code)) throw new Error('invalid_code');
 if(!['draft','index','reviewed','approved'].includes(status)) throw new Error('invalid_status');
 const raw=JSON.stringify(record);
 if(new TextEncoder().encode(raw).length>500000) throw new Error('record_too_large');
 return {code,status,pages:String(record.pages??''),raw,quality:policy.quality(record),eligible:policy.complete(record)?'full':policy.publicTajIndex(record)?'index':null};
}
export function inspectImport(records) {
 if(!Array.isArray(records)||records.length>100) throw new Error('invalid_batch');
 const seen=new Set();
 return records.map((r,i)=>{try{const p=prepareRecord(r);if(seen.has(p.code))throw new Error('duplicate_code');seen.add(p.code);return {row:i+1,code:p.code,status:p.status,eligible:p.eligible,missing:p.quality.missing};}catch(e){return {row:i+1,error:e.message};}});
}
export {policy};

export function normalizeIndex(x){
 const book=/^TM-/.test(x.code)||/^[TMAO]\d{3,}$/.test(x.code)?'taj':/^IB/.test(x.code)?'ibn':/^MD/.test(x.code)?'modern':'';
 return {...x,pages:String(x.pages||x.book_page||''),names:{ps:'',fa:'',ur:x.urdu_name??'',en:'',...(x.names||{})},scientific:x.scientific??x.scientific_name??'',family:x.family??'',sourceBook:x.sourceBook??book,otherNames:{ps:'',fa:'',ur:'',en:'',...(x.otherNames||{})},fields:{ps:{},fa:{},ur:{},en:{},...(x.fields||{})},version:x.version??0};
}
export function completeExisting(original,incoming){
 const base=normalizeIndex(original),source=normalizeIndex(incoming),conflicts=[],filled=[];
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const blank=v=>v==null||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length);
 const merge=(old,next,path)=>{
  if(blank(next))return old;
  if(plain(next)){const out=plain(old)?{...old}:{};if(!plain(old)&&!blank(old)){conflicts.push(path);return old;}for(const [k,v] of Object.entries(next)){if(['__proto__','constructor','prototype'].includes(k))throw Error('unsafe_key');out[k]=merge(out[k],v,path+'.'+k)}return out;}
  if(blank(old)){filled.push(path);return next;}
  if(JSON.stringify(old)!==JSON.stringify(next))conflicts.push(path);
  return old;
 };
 for(const key of ['names','otherNames','fields','scientific','family','pages','category','type','link','note','scholarLabels'])base[key]=merge(base[key],source[key],key);
 if(!filled.length&&!conflicts.length)return {record:base,filled,conflicts};
 return {record:base,filled,conflicts};
}
