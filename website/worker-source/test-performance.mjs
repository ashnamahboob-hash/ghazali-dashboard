import assert from 'node:assert/strict';
import worker from './worker.mjs';
import pages from './pages.mjs';
import originals from './emerald-assets.mjs';
import copies from './responsive-assets.mjs';
const origin='https://ghazalikhazana.com';
const env={APP:{fetch:async req=>new Response(new URL(req.url).pathname.startsWith('/v1/')?'{}':'img',{headers:{'Content-Type':'image/webp','Cache-Control':'public, max-age=0, must-revalidate'}})}};
const get=(p,opts)=>worker.fetch(new Request(origin+p,opts),env);
for(const l of ['','/ps','/fa','/ur']){
 const r=await get(l+'/');assert.equal(r.status,200);const h=await r.text();
 assert.match(h,/imagesrcset="\/emerald-assets\/hero-(rtl|ltr)-1100-v1\.webp 1100w/);
 assert.match(h,/srcset="\/emerald-assets\/hero-(rtl|ltr)-1100-v1\.webp 1100w/);
 assert.match(h,/<img[^>]*src="\/emerald-assets\/historical-library\.webp"[^>]*loading="lazy"/);
 const refs=[...h.matchAll(/href="(\/website-[^"]+\.css\?v=[a-f0-9]{20})"/g)].map(x=>x[1]);assert(refs.length>=3);
 for(const p of refs){
  const r=await get(p);assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/immutable/);assert(r.headers.get('ETag'));
  const c=await get(p,{headers:{'If-None-Match':r.headers.get('ETag')}});assert.equal(c.status,304);assert.equal(await c.text(),'');
 }
}
for(const [p,b64] of Object.entries(copies)){
 const r=await get(p);assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),'image/webp');assert.match(r.headers.get('Cache-Control'),/immutable/);assert.deepEqual(Buffer.from(await r.arrayBuffer()),Buffer.from(b64,'base64'));
}
for(const [p,b64] of Object.entries(originals))assert.deepEqual(Buffer.from(await(await get(p)).arrayBuffer()),Buffer.from(b64,'base64'));
const unversioned=await get('/website-i18n.css');assert.equal(unversioned.headers.get('Cache-Control'),'no-cache');
const old=await get('/website-i18n.css?v=34');assert.equal(old.headers.get('Cache-Control'),'no-cache');
assert(!(await unversioned.text()).includes('/website-assets/noto-sans-latin-v33.woff2'));
const logo=await get('/ghazali-logo-128-v1.webp');assert.equal(logo.headers.get('Cache-Control'),'public, max-age=3600');
const auth=await get('/ghazali-logo-128-v1.webp',{headers:{Authorization:'Bearer test'}});assert.equal(auth.headers.get('Cache-Control'),'public, max-age=0, must-revalidate');
console.log('Responsive images, original image bytes, four-language preload, hashed caching, ETag, no-cache fallback and auth bypass: PASS');
