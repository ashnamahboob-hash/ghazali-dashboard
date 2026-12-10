import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import worker from './worker.mjs';
import {serveSitemap,entryLanguages,plantLanguages} from './sitemap.mjs';
const req=new Request('https://ghazalikhazana.com/sitemap.xml');
const base='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>https://ghazalikhazana.com/</loc></url></urlset>';
const entry=(code,kind='full')=>({code,kind,data:{names:{ps:'name',en:'Name',fa:'name'},fields:{ps:{mhy:[{text:'actual text'}]},en:{mhy:'not mentioned in the original book'}}}});
const plant={id:'p1',name_ps:'name',name_en:'Name',benefits_ps:'actual'};
assert.deepEqual(entryLanguages(entry('A')),['ps']);
assert.deepEqual(entryLanguages(entry('B','index')),[]);
assert.deepEqual(plantLanguages(plant),['ps']);
const mock={APP:{async fetch(r){const u=new URL(r.url);if(u.pathname==='/v1/entries')return Response.json(u.searchParams.has('after')?{entries:[entry('A'),entry('C')],next:null}:{entries:[entry('A'),entry('B','index')],next:'A'});return Response.json({plants:[plant],next:null});}}};
let resp=await serveSitemap(req,mock,base);assert.equal(resp.status,200);let body=await resp.text();
assert.equal((body.match(/<loc>/g)||[]).length,4);assert(!body.includes('/library/B/'));assert(!body.includes('/library/A/</loc>')||body.includes('/ps/library/A/'));
assert.equal((await serveSitemap(req,{APP:{fetch:async()=>new Response('',{status:500})}},base)).status,503);
assert.equal((await serveSitemap(new Request(req.url,{method:'POST'}),mock,base)).status,405);
assert.equal(await (await serveSitemap(new Request(req.url,{method:'HEAD'}),mock,base)).text(),'');
console.log('mock pagination, deduplication, language eligibility, failure, HEAD, POST: PASS');
if(process.argv.includes('--live')){
 let calls=0;
 const env={APP:{async fetch(r){calls++;const data=execFileSync('curl.exe',['-fsS','--max-time','30',r.url],{maxBuffer:40*1024*1024});return new Response(data,{headers:{'Content-Type':'application/json'}});}}};
 const res=await worker.fetch(req,env);assert.equal(res.status,200);const xml=await res.text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);assert.equal(new Set(urls).size,urls.length);
 assert(urls.length>64);assert(urls.some(x=>/\/library\/[^/]+\/$/.test(x)));assert(urls.some(x=>/\/herbs\/[^/]+\/$/.test(x)));
 const count={};for(const u of urls){const m=new URL(u).pathname.match(/^\/(?:(ps|fa|ur)\/)?(library|herbs)\/[^/]+\/$/);if(m){const k=m[2]+'-'+(m[1]||'en');count[k]=(count[k]||0)+1;}}
 console.log(JSON.stringify({total:urls.length,apiCalls:calls,detailCounts:count,samples:urls.filter(x=>/\/(library|herbs)\/[^/]+\/$/.test(x)).slice(0,5)}));
}
