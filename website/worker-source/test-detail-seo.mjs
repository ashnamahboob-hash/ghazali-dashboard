import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import worker from './worker.mjs';
import {entryLanguages,plantLanguages} from './sitemap.mjs';
import {detailSEO} from './detail-seo.mjs';
const origin='https://ghazalikhazana.com';
const languages=['en','ps','fa','ur'];
const path=(l,s,id)=>origin+(l==='en'?'':'/'+l)+'/'+s+'/'+id+'/';
const h0='<html><head><title>old</title><meta name="description" content="old"><meta property="og:title" content="old"><link rel="canonical" href="https://example.com/"><link rel="alternate" hreflang="en" href="https://example.com/"><meta name="robots" content="index"></head><body><main>unchanged</main></body></html>';
const fake={code:'A',kind:'full',data:{names:{en:'Test </script><script>',ps:'test'},fields:{en:{mhy:'real text'},ps:{mhy:'real text'}}}};
const opts={section:'library',language:'en',id:'A',record:fake,status:200,title:fake.data.names.en,description:'Test <tag> & text',scientific:'Name',otherNames:'English: Another',source:'Book'};
function check(h,l,s,id,eligible,status=200){
 const head=h.slice(0,h.indexOf('</head>'));
 const url=path(l,s,id);
 assert.equal([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].length,1);
 assert(head.includes('<link rel="canonical" href="'+url+'">'));
 const scripts=[...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 const alts=[...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
 const indexable=status===200&&eligible.includes(l);
 if(!indexable){assert.equal(scripts.length,0);assert.equal(alts.length,0);assert.match(head,/<meta name="robots" content="noindex,follow">/);return;}
 assert.equal(scripts.length,1);assert(!head.includes('name="robots" content="noindex'));
 assert.deepEqual(alts.map(x=>x[1]),[...eligible,...(eligible.includes('en')?['x-default']:[])]);
 for(const a of alts)assert.equal(a[2],path(a[1]==='x-default'?'en':a[1],s,id));
 const j=JSON.parse(scripts[0][1]),[p,e,b]=j['@graph'];
 assert.equal(j['@context'],'https://schema.org');assert.equal(p['@type'],'WebPage');assert.equal(p.url,url);assert.equal(p.inLanguage,l);
 assert.equal(e['@type'],s==='library'?'DefinedTerm':'Thing');assert.equal(e.identifier,id);assert.equal(p.mainEntity['@id'],e['@id']);
 assert.equal(b['@type'],'BreadcrumbList');assert.equal(b.itemListElement[2].item,url);
 assert.equal([...head.matchAll(/<meta name="description"/g)].length,1);
 assert.equal([...head.matchAll(/<meta property="og:title"/g)].length,1);
 assert(head.includes('<meta property="og:url" content="'+url+'">'));
}
let r=detailSEO(h0,opts);assert.equal(r.indexable,true);assert(r.html.endsWith('<body><main>unchanged</main></body></html>'));check(r.html,'en','library','A',['en','ps']);assert(!r.html.includes('</script><script>'));
r=detailSEO(h0,{...opts,language:'fa'});check(r.html,'fa','library','A',['en','ps']);assert.equal(r.indexable,false);
r=detailSEO(h0,{...opts,record:{...fake,kind:'index'}});check(r.html,'en','library','A',[]);assert.equal(r.indexable,false);
console.log('Metadata, graph, language filtering, escaping, body preservation: PASS');
if(process.argv.includes('--live-data')){
 function live(u){return JSON.parse(execFileSync('curl.exe',['-fsS','--max-time','30',u],{maxBuffer:40*1024*1024}).toString('utf8'));}
 const entries=[],plants=[],plantPages=new Map();
 for(const [endpoint,key,list] of [['/v1/entries','entries',entries],['/v1/afghan-plants','plants',plants]]){
  let after='';const seen=new Set();
  for(;;){
   const u=new URL(endpoint,origin);if(key==='entries')u.searchParams.set('limit','100');if(after)u.searchParams.set('after',after);
   const d=live(u.href);assert(Array.isArray(d[key]));list.push(...d[key]);if(key==='plants')plantPages.set(after,d);if(d.next===null)break;assert(!seen.has(d.next));seen.add(d.next);after=d.next;
  }
 }
 const env={APP:{async fetch(req){const u=new URL(req.url),after=u.searchParams.get('after')||'';if(u.pathname==='/v1/afghan-plants')return Response.json(plantPages.get(after));const limit=Number(u.searchParams.get('limit')||100);const found=entries.filter(x=>x.code>after).sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);const part=found.slice(0,limit);return Response.json({entries:part,next:found.length>limit?part.at(-1).code:null});}}};
 let indexed=0,excluded=0,total=0;
 for(const [section,list,eligibleFn] of [['library',entries,entryLanguages],['herbs',plants,plantLanguages]]){
  for(const item of list){
   const id=String(section==='library'?item.code:item.id), eligible=eligibleFn(item);
   if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(id))continue;
   for(const l of languages){
    const response=await worker.fetch(new Request(path(l,section,id)),env);
    assert.equal(response.status,200,section+' '+id+' '+l);
    const h=await response.text();check(h,l,section,id,eligible);
    const valid=eligible.includes(l);assert.equal(response.headers.has('X-Robots-Tag'),!valid);
    if(valid)indexed++;else excluded++;
    total++;
   }
  }
 }
 const sm=await worker.fetch(new Request(origin+'/sitemap.xml'),env);assert.equal(sm.status,200);
 const xml=await sm.text(),detailCount=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].filter(x=>/\/(library|herbs)\/[^/]+\/$/.test(x[1])).length;
 assert.equal(detailCount,indexed);
 for(const s of ['library','herbs']){
  const response=await worker.fetch(new Request(path('ps',s,'not-found-seo-test')),env);assert.equal(response.status,404);check(await response.text(),'ps',s,'not-found-seo-test',[],404);
 }
 console.log(JSON.stringify({entries:entries.length,plants:plants.length,total,eligible:indexed,noindex:excluded,sitemapDetailCount:detailCount}));
}
