// Public detail SEO. Only published values already rendered by the website are used.
import {entryLanguages,plantLanguages} from './sitemap.mjs';
const origin='https://ghazalikhazana.com';
const site={
 en:{brand:'Ghazali Khazana',home:'Home',library:'Materia Medica Library',herbs:'Plants of Afghanistan'},
 ps:{brand:'غزالي خزانه',home:'کور',library:'د مفرداتو علمي کتابتون',herbs:'د افغانستان بوټي'},
 fa:{brand:'غزالي خزانه',home:'خانه',library:'کتابخانۀ علمی مفردات',herbs:'گیاهان افغانستان'},
 ur:{brand:'غزالي خزانہ',home:'صفحۂ اول',library:'مفردات کا علمی کتب خانہ',herbs:'افغانستان کے پودے'}
};
const str=x=>typeof x==='string'?x.trim():'';
const flat=x=>str(x).replace(/\s+/gu,' ');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unique=xs=>[...new Set(xs.map(flat).filter(Boolean))];
const path=(l,section,id='')=>origin+(l==='en'?'':'/'+l)+'/'+(section?section+'/':'')+(id?encodeURIComponent(id)+'/':'');
const json=x=>JSON.stringify(x).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
function clip(s,max=185){
 const chars=Array.from(s);
 if(chars.length<=max)return s;
 const cut=chars.slice(0,max-1).join(''),i=cut.lastIndexOf(' ');
 return (i>max*.7?cut.slice(0,i):cut).trim()+'…';
}
function headOnly(html,fn){return html.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i,(_,a,h,b)=>a+fn(h)+b);}
function clear(h){
 return h.replace(/<link\b[^>]*\bhreflang\s*=\s*["'][^"']*["'][^>]*>\s*/gi,'')
 .replace(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>\s*/gi,'')
 .replace(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi,'');
}
function setMeta(h,key,value,property=false){
 const attr=property?'property':'name';
 const tag='<meta '+attr+'="'+key+'" content="'+esc(value)+'">';
 const re=new RegExp('<meta\\b[^>]*\\b'+attr+'\\s*=\\s*["\\\']'+key+'["\\\'][^>]*>','gi');
 return h.replace(re,'')+'\n'+tag;
}
function setCanonical(h,url){
 return h.replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi,'')+'\n<link rel="canonical" href="'+esc(url)+'">';
}
export function detailSEO(html,{section,language,id,record,status,title,description,source='',scientific='',otherNames=''}){
 const l=language,t=site[l],url=path(l,section,id),eligible=section==='library'?entryLanguages(record):plantLanguages(record);
 const indexable=status===200&&eligible.includes(l);
 if(!indexable)return {indexable,html:headOnly(html,h=>setCanonical(clear(h),url)+'\n<meta name="robots" content="noindex,follow">\n')};
 const name=flat(title),sci=flat(scientific),distinct=sci&&sci.toLowerCase()!==name.toLowerCase();
 const displayTitle=unique([name,distinct?sci:'']).join(' – ')+' | '+t.brand;
 // DefinedTerm is used for entries in the reference library; Thing for plants without inventing taxonomy.
 const entity={'@type':section==='library'?'DefinedTerm':'Thing','@id':url+'#entry',name,identifier:String(id)};
 if(section==='library')entity.termCode=String(id);
 const localAliases=section==='herbs'?name.split(/\s*\/\s*/u):[];
 const alternates=unique([distinct?sci:'',...localAliases,...str(otherNames).split(/\r?\n/).map(s=>s.replace(/^[^:\n]{1,40}:\s*/u,''))]).filter(s=>s.toLowerCase()!==name.toLowerCase());
 const namesForSearch=alternates.filter(x=>x.toLowerCase()!==sci.toLowerCase()&&!name.toLowerCase().includes(x.toLowerCase())&&!flat(description).toLowerCase().includes(x.toLowerCase()));
 const aliasLabel={en:'Also known as',ps:'نور نومونه',fa:'نام‌های دیگر',ur:'دیگر نام'}[l];
 const aliasText=namesForSearch.length?aliasLabel+': '+namesForSearch.slice(0,2).join(' / '):'';
 const desc=clip(unique([description||name,aliasText,t[section]]).join(' · '));
 if(alternates.length)entity.alternateName=alternates;
 const webpage={'@type':'WebPage','@id':url+'#webpage',url,name:displayTitle,description:desc,inLanguage:l,mainEntity:{'@id':entity['@id']},isPartOf:{'@type':'WebSite',name:t.brand,url:path(l,'')},breadcrumb:{'@id':url+'#breadcrumb'}};
 if(flat(source))webpage.citation=flat(source);
 const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
  {'@type':'ListItem',position:1,name:t.home,item:path(l,'')},
  {'@type':'ListItem',position:2,name:t[section],item:path(l,section)},
  {'@type':'ListItem',position:3,name,item:url}
 ]};
 const schema={'@context':'https://schema.org','@graph':[webpage,entity,breadcrumb]};
 return {indexable,html:headOnly(html,h=>{
  h=setCanonical(clear(h),url).replace(/<title>[\s\S]*?<\/title>/i,()=>'<title>'+esc(displayTitle)+'</title>');
  h=setMeta(h,'description',desc);
  h=setMeta(h,'og:title',displayTitle,true);
  h=setMeta(h,'og:description',desc,true);
  h=setMeta(h,'og:url',url,true);
  h=setMeta(h,'og:type','website',true);
  for(const x of eligible)h+='\n<link rel="alternate" hreflang="'+x+'" href="'+esc(path(x,section,id))+'">';
  if(eligible.includes('en'))h+='\n<link rel="alternate" hreflang="x-default" href="'+esc(path('en',section,id))+'">';
  return h+'\n<script type="application/ld+json">'+json(schema)+'</script>\n';
 })};
}
