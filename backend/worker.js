import {professionalRequest} from './professional.mjs';
import {accountRequest} from './accounts.mjs';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
// Public presentation only: the app already renders field headings.
const tajFieldHeadings={
 mhy:['ماهیت','ماہیت','پېژندنه','پېژندنه او ماهیت','Description','Nature','Identity'],
 origin:['د پیدایښت ځای','د پیدا کېدو ځای','د پیدا کیدو ځای','مبدأ پیدایش','مبدا پیدایش','محل پیدایش','مقام پیدائش','مقامِ پیدائش','Origin','Habitat','Geographical origin'],
 mzj:['مزاج','Temperament'],
 khs:['افعال','افعال و خواص','افعال او خواص','دودیز افعال','خواص','Actions','Properties','Actions and properties','Traditional actions'],
 use:['استعمال','د کتاب له مخې استعمال','دودیز استعمال','کارونه','Uses','Use','Usage','Traditional uses'],
 benefit:['ځانګړې ګټه','نفع خاص','نفعِ خاص','Specific benefit','Special benefit'],
 dose:['د خوړلو اندازه','د خوراک اندازه','د خوراک مقدار','مقدار خوراک','مقدارِ خوراک','مقدار مصرف','Dosage','Dose'],
 mzr:['زیان','زیانونه','مضر','مضر اثرات','Adverse effects','Harmful effects'],
 msl:['مصلح','مصلح (اصلاح کوونکی)','Corrective','Corrective (Muslih)'],
 bdl:['بدل','بدیل','بدل (بدیل)','Substitute','Substitute (Badal)'],
 color:['رنګ او خوند','رنگ و مزه','رنگ و ذائقہ','رنگ','رنګ','Color and taste','Colour and taste'],
 chem:['کیمیاوي اجزا','اجزای کیمیایی','کیمیائی اجزاء','Chemical constituents','Chemical composition'],
 compounds:['مشهور مرکبات','مرکبات مشہور','Compound preparations'],
 experience:['د حکیم تجربه','تجربہ','تجربه','Experience'],
 notes:['نورې یادونې','یادښتونه','یادداشت','Notes'],
 extraction:['استخراج','Extraction'],preparation:['د تیارولو طریقه','ترکیب تیاری','Preparation'],
 chart:['جدول','Table']
};
function tajHeadingKey(s){return s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200C\u200D]/g,'').replace(/[يی]/g,'ی').replace(/[كک]/g,'ک').trim().replace(/\s+/g,' ').toLowerCase()}
function tajDisplayField(k,v){
 if(typeof v!=='string'||!tajFieldHeadings[k])return v;
 const m=v.match(/^\s*([^:\n：]{1,100})[:：]\s*([\s\S]+)$/);
 if(!m||!m[2].trim())return v;
 return tajFieldHeadings[k].some(h=>tajHeadingKey(h)===tajHeadingKey(m[1]))?m[2]:v;
}
function publicEntryDisplay(d){
 if(!d||!/^TM-(PL|AN|MN|OL|MF)-\d{4}$/.test(d.code||'')||!d.fields)return d;
 return {...d,fields:Object.fromEntries(Object.entries(d.fields).map(([l,f])=>[l,f&&typeof f==='object'&&!Array.isArray(f)?Object.fromEntries(Object.entries(f).map(([k,v])=>[k,tajDisplayField(k,v)])):f]))};
}

async function gkHistoryV3Content(request, env, pathname) {
  const match=pathname.match(/^\/v1\/history\/content\/(ps|fa|ur|en)$/);
  const headers=new Headers({
    "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff",
    "Content-Type":"application/json; charset=utf-8",
    "X-Robots-Tag":"noindex"
  });
  const result=(status,body=null)=>new Response(request.method==="HEAD"?null:body,{status,headers});
  if(!match)return result(404);
  if(request.method!=="GET"&&request.method!=="HEAD"){headers.set("Allow","GET, HEAD");return result(405);}
  const key="unani-history-assets/unani_history_"+match[1]+"_complete.json";
  try{
    const file=await (request.method==="HEAD"?env.MEDIA.head(key):env.MEDIA.get(key));
    if(!file||!Number.isSafeInteger(file.size)||file.size<2||file.size>524288){
      headers.set("Retry-After","20");return result(503);
    }
    if(file.httpEtag)headers.set("ETag",file.httpEtag);
    return result(200,file.body??null);
  }catch{
    headers.set("Retry-After","20");return result(503);
  }
}

function gkHistoryPublicRecord(a,detail=false) {
  if(!a||typeof a!=="object"||typeof a.slug!=="string"||!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(a.slug)||a.lang!=="ps"||typeof a.title!=="string"||a.title.length>300||!a.title.trim()||!Number.isInteger(a.order)||a.order<0||a.order>9999)return null;
  const coverId=a.coverId??null;
  if(coverId!==null&&(typeof coverId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(coverId)))return null;
  const record={slug:a.slug,order:a.order,title:a.title,lang:a.lang,coverId};
  if(!detail)return record;
  if(typeof a.body!=="string"||a.body.length>180000||typeof a.references!=="string"||a.references.length>24000)return null;
  return {...record,body:a.body,references:a.references};
}
async function gkHistoryPublicApi(request,pathname) {
  const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
  const slug="[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?", uuid="[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  const detail=pathname.match(new RegExp("^/v1/history/articles/("+slug+")$"));
  const cover=pathname.match(new RegExp("^/v1/history/cover/"+slug+"/"+uuid+"$"));
  if(!detail&&!cover&&pathname!=="/v1/history/articles")return new Response(null,{status:404,headers});
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:"GET, HEAD"}});
  const type=cover?"image/webp":"application/json";
  try{
    const remote=await fetch("https://admin.ghazalikhazana.com"+pathname,{method:cover?request.method:"GET",headers:{Accept:type},redirect:"manual",signal:AbortSignal.timeout(7000)});
    if(remote.status===404)return new Response(null,{status:404,headers});
    if(!remote.ok||remote.headers.get("Content-Type")?.split(";",1)[0].trim().toLowerCase()!==type)throw Error("History upstream unavailable");
    if(cover)return new Response(request.method==="HEAD"?null:remote.body,{headers:{...headers,"Content-Type":type,"Cache-Control":"public, max-age=60, must-revalidate"}});
    if(request.method==="HEAD")return new Response(null,{headers:{...headers,"Content-Type":type}});
    const payload=await remote.json();
    if(detail){
      const article=gkHistoryPublicRecord(payload.article,true);
      if(!article||article.slug!==detail[1])throw Error("Invalid public article");
      return Response.json({article},{headers});
    }
    if(!Array.isArray(payload.articles)||payload.articles.length>500)throw Error("Invalid public history index");
    const articles=payload.articles.map(a=>gkHistoryPublicRecord(a));
    if(articles.some(a=>!a)||new Set(articles.map(a=>a.slug)).size!==articles.length)throw Error("Invalid public history index");
    articles.sort((a,b)=>a.order-b.order||a.slug.localeCompare(b.slug));
    return Response.json({articles},{headers});
  }catch{
    return new Response(null,{status:503,headers:{...headers,"Retry-After":"20"}});
  }
}

const gkHistoryV3AppPath=/^\/(?:(ps|fa|ur|en)\/)?unani-history(?:\/[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)?\/?$/;
const gkHistoryV3RouteIds=["01-origins-of-medicine","02-greek-golden-age","03-alexandria-and-galen","04-early-islam-and-umayyads","05-baghdad-and-al-razi","06-maghrib-andalus-ibn-juljul","07-islamic-golden-peak-ibn-sina","08-iran-afghanistan-india-modern","09-sabir-multani-mufrad-aza"];
const gkHistoryV3ViewPath=/^\/v1\/history\/view\/(ps|fa|ur|en)(?:\/([a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?))?\/?$/;
function gkHistoryV3StageHeaders(request){
 const h={Accept:"application/json"}, raw=request.headers.get("Cloudflare-Workers-Version-Overrides");
 if(!raw||raw.length>512)return h;
 const allowed=new Map();
 for(const entry of raw.split(",")){
  const m=entry.trim().match(/^(ghazali-website|ghazali-herbs)="([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"$/i);
  if(!m)continue;
  const service=m[1].toLowerCase();
  if(allowed.has(service))return h;
  allowed.set(service,m[2].toLowerCase());
 }
 if(allowed.size)h["Cloudflare-Workers-Version-Overrides"]=[...allowed].map(([service,id])=>service+'="'+id+'"').join(", ");
 return h;
}
async function gkHistoryV3AppView(request,url) {
  const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"};
  const match=url.pathname.match(gkHistoryV3ViewPath),era=url.searchParams.get("era");
 let mode=url.searchParams.get("view");
  if(!match)return new Response(null,{status:404,headers});
  let slug=match[2];
  if(slug==="00-overview"||slug==="introduction"){slug="";if(mode===null)mode="overview";}
  const old=/^article-0([1-9])$/.exec(slug||"");
  if(old)slug=gkHistoryV3RouteIds[Number(old[1])-1];
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{...headers,Allow:"GET, HEAD"}});
  if((era!==null&&!["all","ancient","islamic","modern"].includes(era))||url.searchParams.getAll("era").length>1||(mode!==null&&(mode!=="overview"||slug))||url.searchParams.getAll("view").length>1)return new Response(null,{status:400,headers});
  const locale=match[1],dest=new URL("/"+locale+"/unani-history/"+(slug?slug+"/":""),"https://ghazalikhazana.com");
  dest.searchParams.set("gk_embed","1");
  if(era&&era!=="all")dest.searchParams.set("era",era);
  if(mode)dest.searchParams.set("view",mode);
  try{
    const remote=await fetch(dest.href,{method:"GET",headers:gkHistoryV3StageHeaders(request),redirect:"manual",signal:AbortSignal.timeout(8500)});
    if(remote.status===404)return new Response(null,{status:404,headers});
    if(!remote.ok||remote.headers.get("Content-Type")?.split(";",1)[0].trim().toLowerCase()!=="application/json")throw Error("Invalid History view upstream");
    const text=await remote.text();
    if(text.length>550000)throw Error("History view too large");
    const {html,css,title,locale:got,dir}=JSON.parse(text);
    if(got!==locale||dir!==(locale==="en"?"ltr":"rtl")||typeof title!=="string"||!title.trim()||title.length>600||
       typeof html!=="string"||!html.trim()||html.length>400000||typeof css!=="string"||css.length>100000)throw Error("Invalid History view payload");
    if(request.method==="HEAD")return new Response(null,{headers:{...headers,"Content-Type":"application/json"}});
    return Response.json({html,css,title,locale,dir},{headers});
  }catch{return new Response(null,{status:503,headers:{...headers,"Retry-After":"20"}});}
}

async function gkFreshAppShell(request,env,url){
 if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{Allow:"GET, HEAD","Cache-Control":"no-store"}});
 const fresh=new Request(new URL("/app",url),{method:request.method});
 const served=await env.ASSETS.fetch(fresh);
 if(!served.ok||served.redirected)return served;
 const headers=new Headers(served.headers);
 for(const name of ["etag","content-length","content-encoding","last-modified"])headers.delete(name);
 headers.set("Cache-Control","no-store");headers.set("X-Robots-Tag","noindex");
 if(request.method==="HEAD")return new Response(null,{status:served.status,headers});
 const head=url.pathname!=="/v1/app-refresh"?'<base href="/"><meta name="robots" content="noindex">':'<base href="/"><script>if(location.pathname==="/v1/app-refresh"){const h=new URL(location.href).searchParams.get("view")==="history";history.replaceState(history.state,"","/app");if(h)document.addEventListener("DOMContentLoaded",()=>{if(typeof go==="function")go("unaniHistory")},{once:true});}</script><meta name="robots" content="noindex">';
 const re=new HTMLRewriter().on("head",{element(el){el.prepend(head,{html:true})}});
 return re.transform(new Response(served.body,{status:served.status,headers}));
}

export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.hostname==="app.ghazalikhazana.com"&&(url.pathname==="/v1/app-refresh"||gkHistoryV3AppPath.test(url.pathname)))return gkFreshAppShell(request,env,url);
 if(url.hostname==="app.ghazalikhazana.com"&&url.pathname.startsWith("/v1/history/view/"))return gkHistoryV3AppView(request,url);
 if(url.pathname.startsWith("/v1/history/content/"))return gkHistoryV3Content(request,env,url.pathname);
 if(url.pathname.startsWith("/v1/history/"))return gkHistoryPublicApi(request,url.pathname);
 if(!url.pathname.startsWith('/v1/'))return env.ASSETS.fetch(request);
 if(url.pathname.startsWith('/v1/account/')||url.pathname==='/v1/feedback')return accountRequest(request,env);
 if(request.method!=='GET')return json({error:'method_not_allowed'},405);
 try{
 if(url.pathname==='/v1/professional/recipes')return await professionalRequest(request,env);
 if(url.pathname==='/v1/health'){const db=await env.DB.prepare('SELECT MAX(version) AS version FROM schema_migrations').first(); await env.MEDIA.list({limit:1});return json({ok:true,environment:'production',schema:db.version,storage:'ok'});}

 if(url.pathname==='/v1/afghan-plants'){
  const after=url.searchParams.get('after')||'';if(after.length>100)return json({error:'invalid_cursor'},400);
  const result=await env.DB.prepare("SELECT id,record_json,archived FROM section_records WHERE section='afghan_plants' AND id>? AND json_extract(record_json,'$.publicApproved')=1 ORDER BY id LIMIT 51").bind(after).all();
  const rows=result.results.slice(0,50),plants=[],removed=[];
  const keys=['category','scientific_name','source',...['name','mizaj','benefits','location','warning'].flatMap(k=>['ps','fa','ur','en'].map(l=>k+'_'+l))];
  for(const row of rows){const d=JSON.parse(row.record_json),legacy=/^p[0-9]+$/.test(row.id)?Number(row.id.slice(1)):null,id=legacy&&Number.isSafeInteger(legacy)?String(legacy):row.id;if(row.archived){removed.push(id);continue}
   const p={id,no:Number.isSafeInteger(d.no)&&d.no>0?d.no:null,photoCount:0};for(const k of keys)if(typeof d[k]==='string')p[k]=d[k];
   p.source_links=Array.isArray(d.source_links)?d.source_links.filter(x=>typeof x==='string'&&/^https?:\/\//i.test(x)).slice(0,100):[];plants.push(p);
  }
  return json({plants,removed,next:result.results.length>50?rows.at(-1).id:null});
 }
 if(url.pathname==='/v1/entry-original'){
  const code=url.searchParams.get('code')||'';
  if(!/^IB(?:-[TAMOFS])?\d{4,}$/.test(code)||code.length>128)return json({error:'invalid_code'},400);
  const row=await env.DB.prepare("SELECT json_extract(payload_json,'$.originalArabic') AS original FROM public_entries WHERE code=? AND publication_kind='full' AND json_extract(payload_json,'$.sourceBook')='ibn' AND json_type(payload_json,'$.originalArabic')='text'").bind(code).first();
  if(!row||typeof row.original!=='string'||!row.original.trim())return json({error:'not_found'},404);
  return json({code,language:'ar',full_text:row.original});
 }
 if(url.pathname==='/v1/entries'){
 const selection=url.searchParams.get('codes');
 if(url.searchParams.get('manifest')==='1'){
   // Only public entries and publicly visible image metadata; never send drafts.
   const [published,photos]=await env.DB.batch([
     env.DB.prepare("SELECT code,publication_kind AS kind,published_at AS stamp,length(payload_json) AS size FROM public_entries ORDER BY code"),
     env.DB.prepare("SELECT i.entry_code,i.id,i.sort_order,json_extract(i.metadata_json,'$.label') AS label,json_extract(i.metadata_json,'$.lic.name') AS license,json_extract(i.metadata_json,'$.lic.author') AS author FROM entry_images i JOIN public_entries p ON p.code=i.entry_code AND p.publication_kind='full' WHERE COALESCE(json_extract(i.metadata_json,'$.archived'),0)=0 AND json_extract(i.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(i.metadata_json,'$.lic.name'),''))>0 ORDER BY i.entry_code,i.sort_order,i.id")
   ]);
   const byCode=new Map();
   for(const x of photos.results){const list=byCode.get(x.entry_code)||[];list.push([x.id,x.sort_order,x.label,x.license,x.author]);byCode.set(x.entry_code,list)}
   return json({version:1,items:published.results.map(x=>[x.code,x.stamp,x.kind+':'+x.size,byCode.get(x.code)||[]])});
 }
 const codes=selection===null?null:selection.split(',');
 if(codes&&(!codes.length||codes.length>24||new Set(codes).size!==codes.length||codes.some(c=>!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(c))))return json({error:'invalid_codes'},400);
 const raw=url.searchParams.get('limit')||'50';if(!/^\d+$/.test(raw)||+raw<1||+raw>100)return json({error:'invalid_limit'},400);
 const after=url.searchParams.get('after')||'';if(after.length>128)return json({error:'invalid_cursor'},400);
 const result=await env.DB.prepare("SELECT code,publication_kind,json_remove(payload_json,'$.originalArabic') AS payload_json,CASE WHEN publication_kind='full' AND json_extract(payload_json,'$.sourceBook')='ibn' AND json_type(payload_json,'$.originalArabic')='text' AND length(trim(json_extract(payload_json,'$.originalArabic')))>0 THEN 1 ELSE 0 END AS has_original_arabic FROM public_entries WHERE "+(codes?"code IN ("+codes.map(()=>"?").join(",")+") ORDER BY code":"code > ? ORDER BY code LIMIT ?")).bind(...(codes||[after,+raw+1])).all();const rows=codes?result.results:result.results.slice(0,+raw);const imagesByCode=new Map();const full=rows.filter(r=>r.publication_kind==='full').map(r=>r.code);if(full.length){const ims=await env.DB.prepare("SELECT id,entry_code,metadata_json FROM entry_images WHERE entry_code IN ("+full.map(()=>'?').join(',')+") AND COALESCE(json_extract(metadata_json,'$.archived'),0)=0 AND json_extract(metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(metadata_json,'$.lic.name'),''))>0 ORDER BY sort_order,id").bind(...full).all();for(const x of ims.results){const m=JSON.parse(x.metadata_json);const v=imagesByCode.get(x.entry_code)||[];v.push({url:'/v1/media?code='+encodeURIComponent(x.entry_code)+'&id='+encodeURIComponent(x.id),label:m.label||'',license:m.lic?.name||'',author:m.lic?.author||''});imagesByCode.set(x.entry_code,v);}}
 return json({entries:rows.map(r=>({code:r.code,kind:r.publication_kind,data:{...publicEntryDisplay(JSON.parse(r.payload_json)),...(r.has_original_arabic===1?{hasOriginalArabic:true}:{})},images:imagesByCode.get(r.code)||[]})),next:!codes&&result.results.length>+raw?rows[rows.length-1].code:null});}
 if(url.pathname==='/v1/media'){const code=url.searchParams.get('code')||'',id=url.searchParams.get('id')||'';if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code)||!/^([a-f0-9-]{36})$/.test(id))return json({error:'invalid_id'},400);const row=await env.DB.prepare("SELECT i.object_key,i.media_type FROM entry_images i JOIN public_entries p ON p.code=i.entry_code AND p.publication_kind='full' WHERE i.entry_code=? AND i.id=? AND COALESCE(json_extract(i.metadata_json,'$.archived'),0)=0 AND json_extract(i.metadata_json,'$.hide')=0 AND length(COALESCE(json_extract(i.metadata_json,'$.lic.name'),''))>0").bind(code,id).first();if(!row)return json({error:'not_found'},404);const o=await env.MEDIA.get(row.object_key);if(!o)return json({error:'not_found'},404);return new Response(o.body,{headers:{'Content-Type':'image/webp','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}

 return json({error:'not_found'},404);
 }catch(e){return json({error:'service_unavailable'},503);}
}};

export { OwnerMailService } from './admin-mail-service.mjs';
