// Sitemap: public full-text records only; no dates inferred from publication state.
const origin='https://ghazalikhazana.com';
const languages=['en','ps','fa','ur'];
const xml=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function meaningful(v){
 if(typeof v!=='string')return false;
 const t=v.normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200b-\u200f]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'').trim().toLowerCase();
 return !!t&&!/^(?:n\/a|null|none|not (?:stated|mentioned|recorded|specified|written|provided)(?: in the .*)?|په (?:اصلي |اصلی )?کتاب (?:کی|کې|کي) نه (?:دی|دي|دئ|ده) (?:ذکر|لیک?ل) (?:سوی|سوي|شوی|شوي)|در .*کتاب.*(?:ذکر|نوشته|ثبت) نشده(?: است)?|(?:اصل )?کتاب میں .*(?:نہیں|نہيں).*)$/u.test(t);
}
const hasText=v=>Array.isArray(v)?v.some(b=>meaningful(typeof b==='string'?b:b?.text)):meaningful(v);
export function entryLanguages(r){
 if(r?.kind!=='full'||!r.data||!/^[-A-Za-z0-9_]{1,128}$/.test(r.code||'')||! /^[A-Za-z0-9]/.test(r.code))return [];
 return languages.filter(l=>meaningful(r.data.names?.[l])&&Object.values(r.data.fields?.[l]||{}).some(hasText));
}
export function plantLanguages(p){
 if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(p?.id||''))return [];
 return languages.filter(l=>meaningful(p['name_'+l])&&['location','mizaj','benefits','warning'].some(k=>meaningful(p[k+'_'+l])));
}
function group(section,id,langs){
 const url=l=>origin+(l==='en'?'':'/'+l)+'/'+section+'/'+encodeURIComponent(id)+'/';
 const alternates=langs.map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+xml(url(l))+'"/>').join('')+(langs.includes('en')?'<xhtml:link rel="alternate" hreflang="x-default" href="'+xml(url('en'))+'"/>':'');
 return langs.map(l=>'<url><loc>'+xml(url(l))+'</loc>'+alternates+'</url>').join('\n');
}
async function collect(env,endpoint,key,visit){
 let after='',seen=new Set(),ids=new Set();
 for(let page=0;page<200;page++){
  const u=new URL(endpoint,origin);
  if(key==='entries')u.searchParams.set('limit','64');
  if(after)u.searchParams.set('after',after);
  const r=await env.APP.fetch(new Request(u,{headers:{Accept:'application/json'}}));
  if(!r.ok)throw Error('public API unavailable');
  const d=await r.json();
  if(!Array.isArray(d[key]))throw Error('invalid public API page');
  if(key==='entries'){
   if(d.version!==1||d.entries.length>64)throw Error('invalid sitemap projection');
   let prev=after;
   for(const item of d.entries){
    if(!item||typeof item.code!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(item.code)||item.code<=prev||
      !Array.isArray(item.languages)||item.languages.join(',')!==languages.filter(l=>item.languages.includes(l)).join(',')||
      !item.languages.every(l=>typeof l==='string'&&languages.includes(l)))throw Error('invalid sitemap entry');
    prev=item.code;
   }
   if(d.next!==null&&(d.entries.length!==64||d.next!==prev))throw Error('invalid sitemap cursor');
  }
  for(const item of d[key]){
   const id=String(key==='entries'?item?.code:item?.id);
   if(ids.has(id))continue;
   ids.add(id);visit(item);
  }
  if(d.next===null)return;
  if(typeof d.next!=='string'||!d.next||seen.has(d.next)||d.next===after)throw Error('invalid cursor');
  seen.add(d.next);after=d.next;
 }
 throw Error('pagination safety limit');
}
export async function serveSitemap(request,env,staticXml){
 const headers={'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 try{
  if(typeof staticXml!=='string'||!staticXml.includes('</urlset>'))throw Error('missing base sitemap');
  const chunks=[];
  await collect(env,'/v1/sitemap-library','entries',r=>{if(r.languages.length)chunks.push(group('library',r.code,r.languages));});
  await collect(env,'/v1/afghan-plants','plants',p=>{const ls=plantLanguages(p);if(ls.length)chunks.push(group('herbs',p.id,ls));});
  const body=staticXml.replace('</urlset>',()=>chunks.join('\n')+'\n</urlset>');
  if((body.match(/<url>/g)||[]).length>50000||new TextEncoder().encode(body).length>50000000)throw Error('sitemap size limit');
  return new Response(request.method==='HEAD'?null:body,{headers});
 }catch{return new Response(request.method==='HEAD'?null:'Sitemap temporarily unavailable',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Retry-After':'60'}});}
}

