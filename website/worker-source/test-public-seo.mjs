import assert from 'node:assert/strict';
import worker from './worker.mjs';
import pages from './pages.mjs';
import {detailSEO} from './detail-seo.mjs';
const origin='https://ghazalikhazana.com';
const env={APP:{fetch:async()=>new Response('not found',{status:404})}};
const get=(p,opts)=>worker.fetch(new Request(origin+p,opts),env);
let staticCount=0;
for(const lang of ['','/ps','/fa','/ur']){
 for(const section of ['','/library','/herbs','/research']){
  const p=lang+section+'/',r=await get(p);assert.equal(r.status,200,p);
  const h=await r.text(),o=pages[p+'index.html'];
  const head=h.slice(0,h.indexOf('</head>'));
  assert.equal([...head.matchAll(/<title>/g)].length,1,p);
  assert(head.includes('<link rel="canonical" href="'+origin+p+'">'),p);
  assert(head.includes('<meta name="description" content="'),p);
  assert(!head.includes('name="robots"'),p);
  assert(!h.includes('href="/hero-scenes/credits.html'),p);
  // Asset URLs are already fingerprinted by performance.mjs; normalize those for body comparison.
  const norm=x=>x.slice(x.indexOf('<body')).replace(/((?:href|src)="\/(?:website-[a-z0-9-]+|plant-gallery)\.(?:css|js))(?:\?[^"]*)?"/g,'$1"').replace(/href="\/hero-scenes\/credits\.html(?=["#?])/g,'href="/hero-scenes/credits');
  if(section!=='')assert.equal(norm(h),norm(o),p+' body changed');
  const alias=await get(p+'index.html');assert.equal(alias.status,301,p);assert.equal(alias.headers.get('location'),origin+p);
  staticCount++;
 }
 const p=lang+'/account/',r=await get(p);
 assert.equal(r.status,200,p);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, follow',p);assert.equal(r.headers.get('Cache-Control'),'private, no-store',p);
 const html=await r.text(),head=html.slice(0,html.indexOf('</head>'));
 assert(head.includes('name="robots" content="noindex,follow"'),p);
 assert(!head.includes('hreflang='),p);
 for(const alias of [p.slice(0,-1),p+'index.html']){
  const r=await get(alias);assert.equal(r.status,301);assert.equal(r.headers.get('Location'),origin+p);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, follow');
 }
 const h=await get(p,{method:'HEAD'});assert.equal(h.headers.get('X-Robots-Tag'),'noindex, follow');assert.equal(await h.text(),'');
}
assert(!pages['/robots.txt'].includes('Disallow: /account'));
const record={code:'T1',kind:'full',data:{names:{en:'Silk'},fields:{en:{mhy:'Published text'}}}};
const base='<html><head><title>Silk</title></head><body><main>Visible scientific content</main></body></html>';
const seo=detailSEO(base,{section:'library',language:'en',id:'T1',record,status:200,title:'Silk',scientific:'Bombyx mori',description:'Silk · Bombyx mori',otherNames:'Arabic: Hareer\nEnglish: Cocoon Silk'});
assert(seo.indexable);assert(seo.html.includes('Also known as: Hareer / Cocoon Silk'));assert(seo.html.endsWith('<body><main>Visible scientific content</main></body></html>'));
console.log(JSON.stringify({staticCount,privatePages:4,canonicalRedirects:24,actualAliasKeywords:true,visibleBodyPreserved:true}));
