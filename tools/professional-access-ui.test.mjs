import test from 'node:test';
import assert from 'node:assert/strict';
import {modernizeProfessionalAccess,serveProfessionalAccess,professionalPaths} from '../backend/professional-access-ui.mjs';

const old=`<!doctype html><html lang="ps" dir="rtl"><head><meta charset="utf-8"></head><body>
<section id="professional-gate">Legacy</section>
<div class="shell" id="professional-library" hidden inert><main><p id="original-content">original book shell</p></main></div>
<script type="module">
const gate=document.getElementById("professional-gate");
</script></body></html>`;

test('role gate is replaced without altering original library markup or its default lock',()=>{
 const next=modernizeProfessionalAccess(old);
 assert.match(next,/data-gk-pro-gate/);
 assert.match(next,/id="gk-pro-modern"/);
 assert.match(next,/name="password" type="password"/);
 assert.match(next,/id="professional-library" hidden inert/);
 assert.match(next,/<p id="original-content">original book shell<\/p>/);
 assert.match(next,/let scriptLoaded=false/);
 assert.doesNotMatch(next,/>Legacy</);
 assert.equal(modernizeProfessionalAccess(next),next);
 assert.equal(modernizeProfessionalAccess('<html>unknown source</html>'),'<html>unknown source</html>');
 assert.deepEqual(professionalPaths,['/mufrad-aza','/mufrad-aza/','/mufrad-aza/index.html']);
});

test('live response rewrites only successful HTML; canonical redirects are preserved',async()=>{
 const url='https://example.invalid/mufrad-aza/';
 const asset={fetch:async request=>{
  assert.equal(request.headers.has('if-none-match'),false);
  return new Response(old,{headers:{'content-type':'text/html; charset=utf-8','etag':'"old"'}});
 }};
 const result=await serveProfessionalAccess(new Request(url,{headers:{'if-none-match':'"old"'}}),asset);
 assert.equal(result.headers.get('cache-control'),'no-store');
 assert.equal(result.headers.has('etag'),false);
 assert.match(await result.text(),/data-gk-pro-gate/);
 const redirect=await serveProfessionalAccess(new Request(url),{fetch:async()=>Response.redirect(url,307)});
 assert.equal(redirect.status,307);
 const staticFile=await serveProfessionalAccess(new Request(url),{fetch:async()=>new Response('untouched',{headers:{'content-type':'application/javascript'}})});
 assert.equal(await staticFile.text(),'untouched');
});
