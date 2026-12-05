async function gkCorrectedImport(records,skippedCodes){
 let progress=null,updated=0,writing=false,checked=0;
 const makeChunks=items=>{
  const out=[],enc=new TextEncoder();let part=[];
  for(const item of items){
   if(enc.encode(JSON.stringify([item])).length>580000)throw Error('مدخل ډېر لوی دی: '+item.record.code);
   if(part.length>=25||enc.encode(JSON.stringify([...part,item])).length>580000){out.push(part);part=[];}
   part.push(item);
  }
  if(part.length)out.push(part);return out;
 };
 const request=async(route,body)=>{
  const r=await fetch('/v1/admin/correction-'+route,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',body:JSON.stringify(body)});
  if(!r.ok)throw Error('له سرور سره غوښتنه بشپړه نه سوه ('+r.status+').');
  return r.json();
 };
 const reasons={protected:'خپور یا خوندي سوی مدخل',missing:'کوډ موجود نه دی',duplicate:'تکراري کوډ',changed:'مدخل له کتنې وروسته بدل سوی',unchanged:'بدلون نسته',invalid:'ناسم ډګر یا معلومات',book_mismatch:'د بل کتاب مدخل'};
 const describe=(rows,showValues)=>{
  const displayed=rows.filter(r=>r.state!=='unchanged').slice(0,12).map(r=>{
   const code=r.code??'نامعلوم کوډ';
   if(r.state==='ready'&&showValues)return code+' ('+r.fieldCount+' ډګرونه)\n'+r.changes.slice(0,4).map(c=>'  '+c.path+': '+(c.before||'تش')+' → '+c.after).join('\n');
   return code+': '+(reasons[r.state]??r.state);
  });
  const left=rows.filter(r=>r.state!=='unchanged').length-displayed.length;
  if(left>0)displayed.push('… '+left+' نور ثبتونه');
  if(skippedCodes.length)displayed.push('نوي کوډونه نه واردېږي: '+skippedCodes.slice(0,8).join('، ')+(skippedCodes.length>8?' …':''));
  return displayed.join('\n\n');
 };
 try{
  if(!canWrite())return gkMessage({title:'لیکل بند دي',kind:'warning'});
  const items=records.map(record=>({record,expectedVersion:DB[record.code]?.version??0})),all=[];
  progress=gkNotice({title:'د اصلاحاتو کتنه',description:'اصلاح سوی فایل له موجودو مدخلونو سره پرتله کېږي.',progress:0});
  for(const part of makeChunks(items)){
   const res=await request('preview',part);all.push(...res.rows);checked+=part.length;progress.update(100*checked/items.length,checked+' / '+items.length+' وکتل سول');
  }
  progress.close();progress=null;
  const eligible=new Set(all.filter(r=>r.state==='ready').map(r=>r.code));
  const ready=items.filter(x=>eligible.has(x.record.code));
  const details=describe(all,true);
  if(!ready.length)return gkMessage({title:'د اصلاح وړ بدلون ونه موندل سو',description:'هېڅ مدخل نه دی بدل سوی.',detail:details,kind:'warning'});
  const confirmation=await gkMessage({title:'په هماغه کوډ د اصلاح تایید',description:'یوازې د فایل غیرتش اصلاح سوي ډګرونه بدلېږي. پخوانۍ نسخه په تاریخچه کې ساتل کېږي. په عامه اپ کې هېڅ نه خپرېږي.',stats:[['د اصلاح وړ',ready.length,'good'],['پرېښودل سوي',items.length-ready.length+skippedCodes.length,'warn']],detail:details,kind:'warning',action:'اصلاحات خوندي کړه',cancel:'لغوه کړه'});
  if(confirmation!==true)return;
  writing=true;checked=0;const reported=[];
  progress=gkNotice({title:'اصلاحات خوندي کېږي',description:'د مدخلونو کوډونه پر خپل ځای پاتې کېږي.',progress:0});
  for(const part of makeChunks(ready)){
   const res=await request('import',{confirm:true,items:part});updated+=res.updated;reported.push(...res.rows);
   checked+=part.length;progress.update(100*checked/ready.length,updated+' اصلاح سول');
  }
  const reportRows=all.filter(x=>x.state!=='ready').concat(reported),report=JSON.stringify({updated,published:0,skippedNewCodes:skippedCodes,rows:reportRows},null,2);
  progress.close();progress=null;
  let refreshIssue=false;
  try{await load();}catch{refreshIssue=true;}
  const saveReport=async()=>{
   if(typeof window.showSaveFilePicker!=='function'){
    const href=URL.createObjectURL(new Blob([report],{type:'application/json'}));
    const a=document.createElement('a');a.href=href;a.download='Ghazali-Corrections.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);return;
   }
   const handle=await window.showSaveFilePicker({suggestedName:'Ghazali-Corrections.json',types:[{description:'JSON',accept:{'application/json':['.json']}}]});
   const file=await handle.createWritable();await file.write(report);await file.close();
  };
  await gkMessage({title:updated?'اصلاحات خوندي سول':'اصلاحات ونه ثبتېدل',description:refreshIssue?'لیست په خپله تازه نه سو؛ پاڼه تازه کړه.':'کوډونه هماغه دي او عامه اپ ته څه نه دي خپاره سوي.',stats:[['اصلاح سوي',updated,'good'],['پرېښودل سوي',items.length-updated+skippedCodes.length,'warn']],detail:describe(reportRows.filter(x=>x.state!=='updated'),false),kind:refreshIssue||updated<ready.length?'warning':'success',saveReport});
 }catch(e){progress?.close();await gkMessage({title:'اصلاحات بشپړ نه سول',description:writing?'د بیا واردولو مخکې پاڼه تازه کړه او د مدخلونو حالت وګوره.':'تر تایید مخکې هېڅ بدلون نه دی سوی.',stats:[['تر دې ځایه خوندي سوي',updated]],detail:e.message,kind:'error'});}
}

export function withCorrectionImport(markup){
 const entry='async function gkImportFile(file){';
 const from=' const existing=records.filter(r=>DB[r.code]).length;';
 const end=' const completing=existing>0;';
 if([entry,from,end].some(a=>markup.split(a).length!==2)||!markup.includes("finish('alternate')"))throw Error('Correction Import dashboard boundary changed');
 const first=markup.indexOf(from),last=markup.indexOf(end,first);
 const injected=String.raw` const existingRecords=records.filter(r=>Object.hasOwn(DB,r.code));
 const existing=existingRecords.length,skipped=records.filter(r=>!Object.hasOwn(DB,r.code)).map(r=>r.code);
 if(existing){
  const mode=await gkMessage({title:'په فایل کې موجود کوډونه',description:'اصلاح سوي مدخلونه په هماغه کوډ تازه کړه، یا یوازې تش ډګرونه ډک کړه.',stats:[['موجود کوډونه',existing],['نوي کوډونه',skipped.length]],detail:skipped.length?'په دې پړاو کې نوي کوډونه نه واردېږي؛ د نویو مدخلونو لپاره جلا فایل وکاروه.':'تر کتنې او وروستي تایید مخکې هېڅ بدلون نه کېږي.',action:'په هماغه کوډ اصلاح کړه',alternate:'یوازې تش ډګرونه ډک کړه',cancel:'لغوه کړه'});
  if(mode===true){await gkCorrectedImport(existingRecords,skipped);return;}
  if(mode!=='alternate')return;
  records=existingRecords;
 }
`;
 return (markup.slice(0,first)+injected+markup.slice(last)).replace(entry,gkCorrectedImport.toString()+'\n'+entry);
}
