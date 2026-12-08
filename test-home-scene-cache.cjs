const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let handler,network=0;const saved=new Map();
const cache={match:async r=>saved.get(r.url),put:async(r,data)=>saved.set(r.url,data)};
const scope='https://example.test/';
const ctx={URL,Set,Response,self:{registration:{scope},location:new URL(scope),addEventListener(k,fn){if(k==='fetch')handler=fn}},caches:{open:async()=>cache},fetch:async()=>{network++;return new Response('photo');}};
vm.runInNewContext(fs.readFileSync('app/sw.js','utf8'),ctx);
async function request(path){
 let promise;
 handler({request:{url:scope+path,method:'GET'},respondWith:r=>{promise=r;}});
 return promise;
}
(async()=>{for(const photo of ['paryan','bamyan','parun','arghandab','wakhan']){const path='hero-scenes/'+photo+'.webp';assert.equal(await(await request(path)).text(),'photo');assert.equal(await(await request(path)).text(),'photo');}
assert.equal(network,5,'repeat images are served by the cache');
assert.equal(await request('v1/afghan-plants'),undefined,'API routing unchanged');
console.log('Five scenes tested: repeated image requests use the cache; API requests untouched.');})().catch(e=>{console.error(e);process.exitCode=1;});
