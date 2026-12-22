import {enhancePage} from './public-seo.mjs';
// Performance helpers: static public assets only. All dynamic records stay live.
const images={
 'hero-rtl':{small:1100,full:1774,sizes:'(max-width: 767px) 132vw, 100vw',hero:true},
 'hero-ltr':{small:1100,full:1774,sizes:'(max-width: 767px) 132vw, 100vw',hero:true},
 'botanical-leaves':{small:700,full:1341,sizes:'(max-width: 767px) 50vw, 36vw'},
 'herbal-oil':{small:650,full:1133,sizes:'(max-width: 767px) 50vw, 26vw'},
 'historical-library':{small:1000,full:1500,sizes:'(max-width: 767px) 94vw, 40vw'}
};
const imagePath=n=>'/emerald-assets/'+n+'.webp';
const imageSet=(name,x)=>'/emerald-assets/'+name+'-'+x.small+'-v1.webp '+x.small+'w, '+imagePath(name)+' '+x.full+'w';
const textAsset=/^\/(?:website-[a-z0-9-]+|plant-gallery)\.(?:css|js)$/;
const proxiedStatic=new Map([
 ['/ghazali-logo-128-v1.webp','image/webp'],['/icon-192.png','image/png'],
 ['/website-assets/spring-grape.webp','image/webp'],['/website-assets/spring-chamomile.webp','image/webp'],
 ['/website-assets/spring-buckthorn.webp','image/webp'],['/website-assets/spring-balm.webp','image/webp'],
 ['/website-assets/noto-sans-arabic-v33.woff2','font/woff2'],['/website-assets/noto-sans-latin-v33.woff2','font/woff2']
]);
function setAttr(tag,name,value){
 const re=new RegExp('\\s'+name+'="[^"]*"','i');
 const a=' '+name+'="'+value+'"';
 return re.test(tag)?tag.replace(re,()=>a):tag.replace(/>$/,a+'>');
}
function responsiveHome(html){
 return html.replace(/<(?:link|img)\b[^>]*>/gi,tag=>{
  for(const [name,x] of Object.entries(images)){
   const isImg=tag.startsWith('<img')&&tag.includes('src="'+imagePath(name)+'"');
   const isPreload=x.hero&&tag.startsWith('<link')&&tag.includes('rel="preload"')&&tag.includes('href="'+imagePath(name)+'"');
   if(isPreload)return setAttr(setAttr(tag,'imagesrcset',imageSet(name,x)),'imagesizes',x.sizes);
   if(isImg){
    let t=setAttr(setAttr(tag,'srcset',imageSet(name,x)),'sizes',x.sizes);
    if(!x.hero)t=setAttr(setAttr(setAttr(t,'loading','lazy'),'decoding','async'),'fetchpriority','low');
    return t;
   }
  }return tag;
 });
}
function withoutListScripts(html){
 return html.replace(/<script\b[^>]*\bsrc="\/(?:website-catalog|website-library|plant-gallery)\.js(?:\?[^"]*)?"[^>]*>\s*<\/script>/gi,'');
}
const encoder=new TextEncoder();
export function performanceHelpers(original){
 const pages={...original};
 // Same SHA-256 font bytes verified; one URL prevents duplicate Latin downloads.
 for(const k of ['/website-i18n.css','/website-font.css'])if(typeof pages[k]==='string')pages[k]=pages[k].replaceAll('/website-assets/noto-sans-latin-v33.woff2','/site-fonts/noto-sans-latin.woff2');
 const hashes=new Map(),prepared=new Map();
 function hash(k){
  if(!hashes.has(k))hashes.set(k,crypto.subtle.digest('SHA-256',encoder.encode(pages[k])).then(x=>Array.from(new Uint8Array(x),b=>b.toString(16).padStart(2,'0')).join('')));
  return hashes.get(k);
 }
 async function page(k,detail=false){
  const key=k+(detail?'#detail':'');
  if(prepared.has(key))return prepared.get(key);
  const job=(async()=>{
   let h=pages[k];
   if(typeof h!=='string')throw Error('missing page');
   h=enhancePage(k,h,detail);
   if(detail)h=withoutListScripts(h);
   if(/^\/(?:(?:ps|fa|ur)\/)?index\.html$/.test(k))h=responsiveHome(h);
   if(/^\/(?:(?:ps|fa|ur)\/)?about\/index\.html$/.test(k)) {
    const name='botanical-leaves';
    h=h.replace(/<img\b[^>]*>/gi,tag=>tag.includes('src="'+imagePath(name)+'"')?
      setAttr(setAttr(tag,'srcset',imageSet(name,images[name])),'sizes','(max-width: 420px) calc(100vw - 55px), (max-width: 760px) calc(100vw - 24px), (max-width: 850px) 220px, (max-width: 1200px) 27vw, 320px'):tag);
   }
   const refs=[...h.matchAll(/(?:href|src)="(\/(?:website-[a-z0-9-]+|plant-gallery)\.(?:css|js))(?:\?[^"]*)?"/g)].map(x=>x[1]).filter(x=>Object.hasOwn(pages,x));
   const versions=new Map(await Promise.all([...new Set(refs)].map(async p=>[p,(await hash(p)).slice(0,20)])));
   h=h.replace(/((?:href|src)=")(\/(?:website-[a-z0-9-]+|plant-gallery)\.(?:css|js))(?:\?[^"]*)?(")/g,(m,a,p,b)=>versions.has(p)?a+p+'?v='+versions.get(p)+b:m);
   return h;
  })();
  prepared.set(key,job);try{return await job}catch(e){prepared.delete(key);throw e;}
 }
 async function detailPages(k){
  const local=Object.create(pages);local[k]=await page(k,true);return local;
 }
 async function textResponse(request,p,type){
  if(!textAsset.test(p)||!Object.hasOwn(pages,p))return null;
  const u=new URL(request.url),digest=await hash(p),etag='W/"'+digest+'"';
  const versioned=u.searchParams.get('v')===digest.slice(0,20)&&[...u.searchParams].length===1;
  const headers={'Content-Type':type,'Cache-Control':versioned?'public, max-age=31536000, immutable':'no-cache','ETag':etag,'X-Content-Type-Options':'nosniff'};
  const tags=(request.headers.get('If-None-Match')||'').split(',').map(s=>s.trim().replace(/^W\//,''));
  if(tags.includes('*')||tags.includes(etag.slice(2)))return new Response(null,{status:304,headers});
  return new Response(request.method==='HEAD'?null:pages[p],{headers});
 }
 async function proxyStatic(request,env,p){
  if(!proxiedStatic.has(p)||!['GET','HEAD'].includes(request.method)||new URL(request.url).search||request.headers.has('Authorization')||request.headers.has('Cookie'))return null;
  const response=await env.APP.fetch(request);
  const expected=proxiedStatic.get(p);
  if(![200,304].includes(response.status)||response.headers.has('Set-Cookie')||(response.status===200&&!response.headers.get('Content-Type')?.includes(expected)))return response;
  const h=new Headers(response.headers);
  if(/(?:private|no-store)/i.test(h.get('Cache-Control')||''))return response;
  h.set('Cache-Control','public, max-age=3600');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});
 }
 return {pages,page,detailPages,textResponse,proxyStatic};
}

