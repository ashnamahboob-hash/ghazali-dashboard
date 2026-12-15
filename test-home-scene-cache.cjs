const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let handler,network=0;const saved=new Map();
const cache={match:async r=>saved.get(typeof r==='string'?r:r.url)?.clone(),put:async(r,data)=>saved.set(r.url,data)};
const scope='https://example.test/';
const ctx={URL,Set,Response,self:{registration:{scope},location:new URL(scope),addEventListener(k,fn){if(k==='fetch')handler=fn}},caches:{open:async()=>cache},fetch:async()=>{network++;return new Response('photo');}};
vm.runInNewContext(fs.readFileSync('app/sw.js','utf8'),ctx);
async function request(path){
 let promise;const pending=[];
 handler({request:{url:scope+path,method:'GET',mode:path==='app'?'navigate':'cors'},respondWith:r=>{promise=r;},waitUntil:r=>pending.push(r)});
 const result=await promise;await Promise.all(pending);return result;
}
(async()=>{for(const photo of ['paryan','bamyan','parun','arghandab','wakhan']){const path='hero-scenes/'+photo+'.webp';assert.equal(await(await request(path)).text(),'photo');assert.equal(await(await request(path)).text(),'photo');}
assert.equal(network,5,'repeat images are served by the cache');
assert.equal(await request('v1/afghan-plants'),undefined,'API routing unchanged');
saved.set(scope+'app.html',new Response('cached application'));
assert.equal(await (await request('app')).text(),'cached application');
saved.set(scope+'js/core.js?v=50',new Response('cached core'));
assert.equal(await (await request('js/core.js?v=50')).text(),'cached core');
assert.equal(network,5,'warm app and critical assets do not wait for network');
console.log('Five scenes tested: repeated image requests use the cache; API requests untouched.');})().catch(e=>{console.error(e);process.exitCode=1;});
