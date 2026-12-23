import {detailSEO} from './detail-seo.mjs';

const locales={
ps:{brand:'غزالي خزانه',back:'د بوټو فهرست ته',contents:'د بوټي منځپانګه',scientific:'علمي نوم',location:'د ودې ځای',mizaj:'طبي مزاج',benefits:'خواص او ګټي',warning:'احتیاط',source:'سرچینه',credit:'د عکس سرچینه',missing:'خپور سوی بوټی ونه موندل سو.',unavailable:'د بوټو معلومات اوس نه شي اخیستل کېدای.'},
en:{brand:'Ghazali Khazana',back:'Back to plants',contents:'On this page',scientific:'Scientific name',location:'Habitat',mizaj:'Traditional temperament',benefits:'Properties and benefits',warning:'Precautions',source:'Source',credit:'Photo credit',missing:'Published plant not found.',unavailable:'Plant records are temporarily unavailable.'},
fa:{brand:'غزالی خزانه',back:'بازگشت به فهرست گیاهان',contents:'محتوای گیاه',scientific:'نام علمی',location:'زیستگاه',mizaj:'مزاج',benefits:'خواص و فواید',warning:'احتیاط',source:'منبع',credit:'منبع تصویر',missing:'گیاه منتشرشده یافت نشد.',unavailable:'اطلاعات گیاهان موقتاً در دسترس نیست.'},
ur:{brand:'غزالی خزانہ',back:'پودوں کی فہرست میں واپس',contents:'پودے کے مندرجات',scientific:'علمی نام',location:'مسکن',mizaj:'مزاج',benefits:'خواص اور فوائد',warning:'احتیاط',source:'حوالہ',credit:'تصویر کا ماخذ',missing:'شائع شدہ پودا نہیں ملا۔',unavailable:'پودوں کی معلومات عارضی طور پر دستیاب نہیں۔'}
};
const str=x=>typeof x==='string'?x.trim():'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=l=>(l==='en'?'':'/'+l)+'/herbs/';
const path=(l,id)=>base(l)+encodeURIComponent(id)+'/';
const backIcon=l=>'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(l==='en'?'M19 12H5m6 6-6-6 6-6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg>';
function safeLink(x){try{const u=new URL(x);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
function visible(v){v=str(v);return v&&!/^(?:[-—–]+|not (?:stated|mentioned|recorded|specified|written|provided)(?: in the (?:original |source )?book)?|په (?:اصلي )?کتاب کي نه (?:دي|دی) (?:ذکر سوي|لیکلي|لیکل سوی)|در کتاب ذکر نشده است|کتاب میں ذکر نہیں کیا گیا)[.!۔]?$/.test(v);}
let gallery;
function photos(pages){if(gallery)return gallery;try{const s=pages['/plant-gallery.js'];const start=s.indexOf('Object.freeze(')+14;gallery=JSON.parse(s.slice(start,s.lastIndexOf(');')));}catch{gallery={}}return gallery}
async function getPlant(request,env,id){let after='',seen=new Set();for(;;){
 const u=new URL('/v1/afghan-plants',request.url);if(after)u.searchParams.set('after',after);
 const r=await env.APP.fetch(new Request(u,{headers:{Accept:'application/json'}}));if(!r.ok)throw Error('public API unavailable');
 const d=await r.json();if(!Array.isArray(d.plants)||!(d.next===null||typeof d.next==='string'&&d.next&&!seen.has(d.next)))throw Error('invalid page');
 const p=d.plants.find(x=>String(x.id)===id);if(p)return p;if(d.next===null)return null;seen.add(d.next);after=d.next;
}}
export async function servePlantEntry(request,env,pages,match){
 const l=match[1]||'en',id=match[2],t=locales[l],u=new URL(request.url),canonical=path(l,id);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if(!u.pathname.endsWith('/'))return Response.redirect(new URL(canonical+u.search,u),301);
 let p,status=200;try{p=await getPlant(request,env,id);if(!p)status=404;}catch{status=503}
 const title=p?(str(p['name_'+l])||str(p.name_ps)||str(p.scientific_name)||id):(status===404?t.missing:t.unavailable);
 const back='<a class="gk-entry-back" href="'+base(l)+'" aria-label="'+esc(t.back)+'" title="'+esc(t.back)+'">'+backIcon(l)+'</a>';
 let main='<main id="main" class="shell gk-library gk-entry-page" tabindex="-1"><section class="gk-entry-hero"><div><h1>'+esc(title)+'</h1>'+(p&&str(p.scientific_name)?'<p class="gk-entry-scientific"><bdi lang="la" dir="ltr">'+esc(p.scientific_name)+'</bdi></p>':'')+'</div>'+back+'</section>';
 if(p){
 const sections=[];
 for(const k of ['location','mizaj','benefits','warning']){const v=str(p[k+'_'+l]);if(visible(v))sections.push({id:k,title:t[k],body:'<p class="gk-entry-text">'+esc(v)+'</p>'});}
 const links=(Array.isArray(p.source_links)?p.source_links:[]).map(safeLink).filter(Boolean);
 if(visible(p.source)||links.length)sections.push({id:'source',title:t.source,body:(visible(p.source)?'<p class="gk-entry-text">'+esc(p.source)+'</p>':'')+links.map((url,i)=>'<a class="gk-source-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.source)+' '+(i+1)+'</a>').join('<br>')});
 const photo=photos(pages)[str(p.scientific_name)];let image='';
 if(photo&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(photo.photo)&&safeLink(photo.source)&&safeLink(photo.licenseURL)){
 image='<div class="gk-entry-gallery"><figure><img alt="'+esc(title)+'" src="'+esc(photo.photo)+'"><figcaption>'+esc(t.credit)+': <a href="'+esc(safeLink(photo.source))+'" rel="noopener noreferrer">'+esc(photo.author)+'</a> · <a href="'+esc(safeLink(photo.licenseURL))+'" rel="license noopener">'+esc(photo.license)+'</a></figcaption></figure></div>';
 }else if(/^p[a-z0-9]{1,60}$/.test(p.photoId||"")){
   const credit=typeof p.photo_credit==="string"?p.photo_credit.trim():"";
   image='<div class="gk-entry-gallery"><figure><img alt="'+esc(title)+'" src="/v1/afghan-plants/'+encodeURIComponent(p.photoId)+'/photo">'+(credit?'<figcaption>'+esc(credit)+'</figcaption>':'')+'</figure></div>';
 }
 const body=sections.map(s=>'<section class="gk-entry-section'+(s.id==='warning'?' gk-entry-caution':'')+'" id="plant-'+s.id+'"><h2>'+esc(s.title)+'</h2>'+s.body+'</section>').join('');
 const toc=sections.length?'<nav class="gk-entry-toc" aria-label="'+esc(t.contents)+'"><h2>'+esc(t.contents)+'</h2>'+sections.map(s=>'<a href="#plant-'+s.id+'">'+esc(s.title)+'</a>').join('')+'</nav>':'';
 main+='<div class="gk-entry-layout"'+(!toc?' style="grid-template-columns:1fr"':'')+'><article class="gk-entry-article">'+image+body+'</article>'+toc+'</div>';
 }
 main+='</main>';
 let h=pages[base(l)+'index.html'].replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main);
 h=h.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title+' | '+t.brand)+'</title>');
 const desc=esc([title,p&&str(p.scientific_name)].filter(Boolean).join(' · '));
 h=h.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,(_,a,b)=>a+desc+b).replace(/(<meta property="og:title" content=")[^"]*(")/g,(_,a,b)=>a+esc(title+' | '+t.brand)+b);
 h=h.replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]*(")/g,(_,a,b)=>a+'https://ghazalikhazana.com'+canonical+b);
 h=h.replace(/(<link rel="alternate" hreflang="(en|ps|fa|ur|x-default)" href=")[^"]*(")/g,(_,a,x,b)=>a+'https://ghazalikhazana.com'+path(x==='x-default'?'en':x,id)+b);
 h=h.replace(/(<a href=")\/(?:ps\/|fa\/|ur\/)?herbs\/(" hreflang="(en|ps|fa|ur)")/g,(_,a,b,x)=>a+path(x,id)+b);
 const seo=detailSEO(h,{section:'herbs',language:l,id,record:p,status,title,description:[title,p&&str(p.scientific_name)].filter(Boolean).join(' \u00b7 '),source:p&&visible(p.source)?str(p.source):'',scientific:p?str(p.scientific_name):''});
 h=seo.html;
 return new Response(request.method==='HEAD'?null:h,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(!seo.indexable?{'X-Robots-Tag':'noindex, follow'}:{}),...(status===503?{'Retry-After':'30'}:{})}});
}
