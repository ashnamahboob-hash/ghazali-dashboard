/* Cloudflare published catalogue and R2 image loading. */
const LG=['ps','fa','ur','en'],CK='gk_cloudflare_library_v1';
const norm=x=>String(x==null?'':x).replace(/\s+/g,'');
const flat=bl=>(bl||[]).map(b=>(b.subtitle?b.subtitle+': ':'')+(b.text||'')).join('\n');
const blocks=t=>(Array.isArray(t)?t.map(v=>typeof v==='string'?v:v?.text||'').join(String.fromCharCode(10)):String(t||'')).split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>({text:x,subtitle:'',source_ref:'dashboard'}));
const parseOther=(t,l)=>gkEntryNameRows(t,l);
const otherFlat=a=>(a||[]).map(x=>x[0]+': '+x[1]).join('\n');
function applyHerbs(list){
  const before=H.filter(isPublished).map(p=>p.taj&&p.taj[0]).join('|');
  H.forEach(p=>{p.publicationApproved=false;});
  let changed=false;
  const legacyKeys=wordDetailLayout.order;
  for(const h of list){
    const code=h&&h.code;if(!code||(!publicEntryComplete(h)&&!publicTajIndex(h)))continue;
    const KEYS=/^IB(?:-[TAMOFS])?\d{4,}$/.test(code)?[...new Set([...legacyKeys,...LG.flatMap(l=>Object.keys(h.fields?.[l]||{}))])]:/^MD\d{4,}$/.test(code)?[...new Set([...legacyKeys,...["mhy","origin","part","macro","micro","chem","chem_profile","molecular_formulas","chem_reactions","pharmacology","clinical","use","dose","mzr","contraindications","interactions","safety","quality","storage","refs","nutrition","nutrition_basis","nutrition_full","nutrition_panel_pending","nutrition_secondary","nutrition_secondary_basis","nutrient_functions","food_forms","cultivation_stats","mzj"]])]:legacyKeys;
    const ibn=/^IB(?:-[TAMOFS])?\d{4,}$/.test(code), nm=h.names||{};if(ibn&&!nm.ar)nm.ar=h.originalName||"";if(h.fields)delete h.fields.ar;
    let p=H.find(x=>x.taj&&x.taj[0]===code),rec=wordDetailLayout.records[code];
    if(!p){
      const row=[code,nm.ur||nm.ps||code,nm.en||'',String(h.pages||''),''];tajRecords.push(row);
      p={nm:{ps:nm.ps||'',fa:nm.fa||nm.ps||'',ur:nm.ur||nm.ps||'',en:nm.en||'',ar:nm.ar||''},s:h.scientific||'',c:'#2d5c4a',img:undefined,taj:row,imported:true};
      H.push(p);changed=true;
    }
    const category=ibn?(/^IB-([TAMOFS])\d{4,}$/.exec(code)?.[1]||(["T","A","M","O","F","S"].includes(h.category)?h.category:["T","A","M","O","F","S"].includes(h.type)?h.type:"")):"";
    if(p.libraryCategory!==category){p.libraryCategory=category;changed=true;}
    if(/^MD\d{4,}$/.test(code)){
      const modernCat=typeof h.category==="string"?h.category:"";
      if(p.modernCategory!==modernCat){p.modernCategory=modernCat;changed=true;}
    }
    p.publicIndexOnly=publicTajIndex(h)&&!publicEntryComplete(h);
    if(p.publicIndexOnly){p.nm.ur=nm.ur;p.taj[1]=nm.ur;p.s=h.scientific||'';p.scientificStatus=h.scientific_status||'';changed=true;}
    p.publicationApproved=true;
    if(p.taj)p.taj[3]=String(h.pages||"");
    if(rec){rec.pages=String(h.pages||"");if(JSON.stringify(rec.scholarLabels||{})!==JSON.stringify(h.scholarLabels||{})){rec.scholarLabels=h.scholarLabels||{};changed=true;}}
    if(nm.ar){p.nm.ar=nm.ar;if(rec)rec.name.ar=nm.ar;}
    if(typeof h.link==='string'&&p.link!==h.link){p.link=h.link;changed=true;}
    const hasArabic=ibn&&h.status==='approved'&&h.hasOriginalArabic===true;
    if(p.hasOriginalArabic!==hasArabic){p.hasOriginalArabic=hasArabic;changed=true;}
    if(p.publicIndexOnly||h.status==='index'||!h.fields)continue;
    if(!rec){
      rec={code,scholarLabels:h.scholarLabels||{},scientific:h.scientific||'',family:h.family||'',name:{},names:{},name_notes:{},fields:{},tables:{},identity_note:{},pages:String(h.pages||'')};
      for(const l of LG){
        rec.name[l]=ibn?(nm[l]||nm.ar||""):(nm[l]||nm.ps||"");
        rec.names[l]=parseOther(h.otherNames&&h.otherNames[l],l);
        rec.fields[l]={};for(const k of KEYS)rec.fields[l][k]=blocks(h.fields[l]&&h.fields[l][k]);
      }
      if(ibn)rec.name.ar=nm.ar||"";
      wordDetailLayout.records[code]=rec;
      for(const l of LG)if(rec.name[l])p.nm[l]=rec.name[l];
      p.s=rec.scientific||p.s;changed=true;continue;
    }
    /* موجود ریکارډ: یوازې هغه څه بدلوو چې ډیشبورډ کې بدل سوي */
    for(const l of LG){
      const chosen=ibn?(nm[l]||nm.ar||""):nm[l];if(chosen&&chosen!==rec.name[l]){rec.name[l]=chosen;p.nm[l]=chosen;changed=true}
      const on=h.otherNames&&h.otherNames[l];
      if(typeof on==='string'&&norm(on)!==norm(otherFlat(rec.names[l]))){rec.names[l]=parseOther(on,l);changed=true}
      for(const k of KEYS){
        const nv=h.fields[l]&&h.fields[l][k];if(nv===undefined)continue;
        if(norm(nv)!==norm(flat(rec.fields[l][k]))){rec.fields[l][k]=blocks(nv);changed=true}
      }
    }
    if(typeof h.scientific==='string'&&h.scientific&&h.scientific!==rec.scientific){rec.scientific=h.scientific;p.s=h.scientific;changed=true}
    if(typeof h.family==='string'&&h.family!==rec.family&&h.family){rec.family=h.family;changed=true}
  }
  if(before!==H.filter(isPublished).map(p=>p.taj&&p.taj[0]).join('|'))changed=true;
  return changed;
}
/* moved to data/lst45.js */
const is45=c=>c[0]==='T'&&+c.slice(1)<=45;
const okS=(c,o,s)=>{if(!s)return false;if(!is45(c))return true;o=(o||'').trim();if(c==='T016'||c==='T023')return false;if(s.split(/\s+/).length<2)return false;if(/\bspp\b/i.test(o))return false;if(o&&o.startsWith(s))return false;return true};
const okF=(c,f)=>!!f&&!(is45(c)&&/^Plant Family/i.test(f));
(function(){let ch=0;for(const [c,x] of Object.entries(LST45)){const p=H.find(y=>y.taj&&y.taj[0]===c),rec=wordDetailLayout.records[c],is45=c[0]==='T'&&+c.slice(1)<=45;
 for(const l of ['ps','fa','ur','en','ar']){if(!x[l])continue;if(p&&p.nm[l]!==x[l]){p.nm[l]=x[l];ch=1}if(rec&&rec.name&&rec.name[l]!==x[l]){rec.name[l]=x[l];ch=1}}
 const t=tajRecords.find(r=>r[0]===c);if(t){t[1]=x.ur;t[2]=x.en}
 const sOk=okS(c,p&&p.s,x.s),fOk=okF(c,x.f);if(p){if(sOk&&p.s!==x.s){p.s=x.s;ch=1}if(fOk)p.fam=x.f;if(x.l)p.link=x.l}if(rec){if(sOk)rec.scientific=x.s;if(fOk)rec.family=x.f}}
 if(ch&&view!=="regions"){try{render()}catch(e){}}})();
function decodeCataloguePage(entries,seen=new Set()){
 const list=[],images={};
 const page={entries};
  for(const x of page.entries){
   if(!x||typeof x.code!=='string'||seen.has(x.code)||!x.data||!['index','full'].includes(x.kind))throw Error('invalid publication record');
   seen.add(x.code);
   const h={...x.data,code:x.code,status:x.kind==='index'?'index':'approved'};
   if(x.kind==='index'?!publicTajIndex(h):!publicEntryComplete(h))continue;
   list.push(h);
   if(x.kind==='full'){
    const slots=['plant','leaf','flower','fruit','used'],labels={'بشپړ بوټی':'plant','پاڼه':'leaf','ګل':'flower','مېوه':'fruit','تخم':'used','ریښه':'used','وچ بوټی':'used','کارېدونکې برخه':'used'};
    const entry={lic:{}};
    if(/^IB/.test(x.code))entry.partKeys={};
    for(const im of Array.isArray(x.images)?x.images:[]){
     if(!im||typeof im.url!=='string'||!im.url.startsWith('/v1/media?')||!im.license)continue;
     if(/^TM-PL-\d{4}$/.test(x.code)&&labels[im.label]==="used"&&entry.used)continue;
     const k=labels[im.label]&&!entry[labels[im.label]]?labels[im.label]:slots.find(v=>!entry[v]);if(!k)break;
     if(entry.partKeys)entry.partKeys[k]=Object.hasOwn(labels,im.label)?labels[im.label]:null;
     entry[k]=im.url;entry.lic[k]=[im.author,im.license].filter(Boolean).join(' — ');
    }
    entry.licCredit=[...new Set(Object.values(entry.lic))].join(' · ');images[x.code]=entry;
   }
  }
 return {list,images};
}
const catalogueOptions=()=>({cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(30000)});
// A manifest is cheap to compare. Fetch only changed public entries in small batches.
let currentCatalogue=null,currentVersions=null;
async function catalogueManifest(){
 const r=await fetch('/v1/entries?manifest=1',catalogueOptions());
 if(!r.ok)throw Error('catalogue manifest '+r.status);
 const m=await r.json();
 if(m.version!==1||!Array.isArray(m.items)||(!m.items.length&&currentCatalogue?.list?.length))throw Error('invalid catalogue manifest');
 const seen=new Set();
 for(const x of m.items){
  if(!Array.isArray(x)||typeof x[0]!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(x[0])||typeof x[1]!=='string'||typeof x[2]!=='string'||!Array.isArray(x[3])||seen.has(x[0]))throw Error('invalid manifest row');
  seen.add(x[0]);
 }
 return m.items;
}
async function refreshChanges(items){
 const previous=currentVersions||{};
 const entries=new Map((currentCatalogue?.list||[]).map(x=>[x.code,x]));
 const images={...(currentCatalogue?.images||{})};
 const versions=Object.create(null);
 const dated=/^\d+:(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})$/.exec(lastRevision)?.[1];
 const work=[];
 const valid=new Set(items.map(x=>x[0]));
 let changed=false;
 for(const code of Object.keys(previous))if(!valid.has(code)){entries.delete(code);delete images[code];changed=true;}
 for(const code of entries.keys())if(!valid.has(code)){entries.delete(code);delete images[code];changed=true;}
 for(const row of items){
  const [code,stamp,kind,photos]=row,tag=JSON.stringify(row.slice(1));
  if(Object.hasOwn(previous,code)&&previous[code]===tag){versions[code]=tag;continue}
  // Migrate old snapshots without re-downloading old entries without visible media.
  if(!currentVersions&&dated&&stamp<dated&&entries.has(code)&&!photos.length&&!Object.values(images[code]||{}).some(v=>typeof v==='string'&&v.startsWith('/v1/media?'))&&(entries.get(code).status==='index')===kind.startsWith('index:')){versions[code]=tag;continue}
  work.push(row);
 }
 const save=async()=>{
  currentCatalogue={list:[...entries.values()].sort((a,b)=>a.code.localeCompare(b.code,'en')),images};
  currentVersions=versions;
  if(changed)useCatalogue(currentCatalogue);
  await catalogueStore('readwrite',{data:currentCatalogue,syncedAt:lastSync,revision:lastRevision,versions});
  changed=false;
 };
 work.sort((a,b)=>String(b[1]).localeCompare(a[1]));
 // Make the most recent updates visible before the remainder of an old snapshot catches up.
 for(let i=0;i<work.length;i+=12){
  const batch=work.slice(i,i+12),codes=batch.map(x=>x[0]);
  const r=await fetch('/v1/entries?codes='+encodeURIComponent(codes.join(',')),catalogueOptions());
  if(!r.ok)throw Error('catalogue changes '+r.status);
  const page=await r.json();
  if(!Array.isArray(page.entries)||page.entries.length!==codes.length||page.entries.some(x=>!codes.includes(x?.code)))throw Error('catalogue changed during sync');
  const decoded=decodeCataloguePage(page.entries);
  for(const code of codes){entries.delete(code);delete images[code]}
  for(const row of decoded.list)entries.set(row.code,row);
  Object.assign(images,decoded.images);
  for(const row of batch)versions[row[0]]=JSON.stringify(row.slice(1));
  changed=true;
  if(i===0)await save();
 }
 await save();
}
// Keep the last complete or partially advanced offline snapshot during any failure.
let loading=false,lastSync=0,lastProbe=0,lastRevision='';
function openCatalogueDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('gk_public_catalogue',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
}
async function catalogueStore(mode,value){
 const db=await openCatalogueDB();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots');
  const req=mode==='readonly'?store.get('library'):store.put(value,'library');
  tx.oncomplete=()=>resolve(req.result);
  tx.onerror=()=>reject(tx.error||req.error);
  tx.onabort=()=>reject(tx.error||Error('catalogue transaction aborted'));
 })}finally{db.close()}
}
function useCatalogue(data){
 window.HERB_PHOTOS=data.images||{};
 for(const p of H){if(p.taj)p.img='';}
 const changed=applyHerbs(data.list);
 try{applyPhotos();if(changed){pickFt();if(typeof build==="function")build()}if(view!=='regions')render()}catch(e){console.warn(e)}
}
async function refreshLibrary(){
 if(loading||navigator.onLine===false||document.hidden||Date.now()-lastProbe<8000)return;
 loading=true;
 lastProbe=Date.now();
 try{
  const manifest=await catalogueManifest();
  await refreshChanges(manifest);
  lastSync=Date.now();lastRevision='';
  const data=currentCatalogue;
  try{
   await catalogueStore('readwrite',{data,syncedAt:lastSync,revision:lastRevision,versions:currentVersions});
   localStorage.setItem('gk_last_sync',new Date(lastSync).toISOString());
  }catch(e){console.warn('Offline catalogue could not be saved',e)}
 }catch(e){console.warn('Cloudflare catalogue unavailable',e)}finally{loading=false}
}
const initialCatalogue=(async()=>{
 try{
  const saved=await catalogueStore('readonly');
  if(saved&&Array.isArray(saved.data?.list)){
   currentCatalogue=saved.data;
   currentVersions=saved.versions&&typeof saved.versions==='object'?saved.versions:null;
   useCatalogue(saved.data);
   lastSync=Math.min(Number(saved.syncedAt)||0,Date.now());lastRevision=typeof saved.revision==='string'?saved.revision:'';
   return;
  }
 }catch(e){console.warn('Offline catalogue could not be read',e)}
 try{const old=JSON.parse(localStorage.getItem(CK)||'null');if(old&&Array.isArray(old.list)){currentCatalogue=old;useCatalogue(old)}}catch{}
})();
const refresh=()=>initialCatalogue.then(refreshLibrary);
if('requestIdleCallback' in window)window.requestIdleCallback(refresh,{timeout:3500});
else setTimeout(refresh,1200);
window.addEventListener('online',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.addEventListener('pageshow',refresh);
setInterval(()=>{if(!document.hidden)refresh()},30000);
