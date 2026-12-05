/* Shared publication rules for admin and public app. No record mutations. */
const policy = (function createPolicy(){
  const langs=['ps','fa','ur','en'], legacy=['mzj','mhy','khs','use','mzr'], modern=['mhy','part','use','mzr','refs'];
  const tm=c=>/^TM-(PL|AN|MN|OL|MF)-\d{4}$/.test(c||''),ib=c=>/^IB\d{4,}$/.test(c||''),md=c=>/^MD\d{4,}$/.test(c||'');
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
    if(tm(h.code)?!validTajPages(h.pages):!text(String(h.pages??'')))missing.push('pages');
    if(tm(h.code)&&(typeof h.names?.ur!=='string'||!text(h.names.ur)))missing.push('names.ur');
    for(const l of langs){
      let n=0;
      if(!tm(h.code)&&!text(h.names?.[l])){missing.push('names.'+l);n++;}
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
