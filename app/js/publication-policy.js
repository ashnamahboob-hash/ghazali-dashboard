/* Shared publication rules for admin and public app. No record mutations. */
window.GKPublication = (function createPolicy(){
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
