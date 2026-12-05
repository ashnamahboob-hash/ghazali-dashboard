import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../backend/admin-worker.mjs';

const env={ACCESS_AUD:'test-audience',ADMIN_EMAIL:'owner@example.invalid',DRAFT_WRITES:'disabled',DB:{prepare(){return {first:async()=>({entries:0,published:0,schema:1})}}}};
const base='https://admin.example.invalid';
const owner={access:{aud:env.ACCESS_AUD,getIdentity:async()=>({email:env.ADMIN_EMAIL})}};
const get=ctx=>worker.fetch(new Request(base+'/'),env,ctx);
test('missing trusted context is rejected',async()=>assert.equal((await get({})).status,401));
test('wrong audience is rejected',async()=>assert.equal((await get({access:{...owner.access,aud:'wrong'}})).status,401));
test('wrong identity is rejected',async()=>assert.equal((await get({access:{...owner.access,getIdentity:async()=>({email:'other@example.invalid'})}})).status,401));
test('identity lookup failure is rejected',async()=>assert.equal((await get({access:{...owner.access,getIdentity:async()=>{throw Error('unavailable')}}})).status,401));
test('verified owner gets staging status without writes',async()=>{const r=await get(owner);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true,environment:'staging',authentication:'access_verified',draftWrites:false,entries:0,published:0,schema:1});});
test('owner cannot write while disabled',async()=>{const r=await worker.fetch(new Request(base+'/v1/admin/drafts',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:'{}'}),env,owner);assert.equal(r.status,403);assert.equal((await r.json()).error,'writes_disabled');});
test('foreign origin rejected',async()=>{const r=await worker.fetch(new Request(base+'/v1/admin/validate',{method:'POST',headers:{Origin:'https://other.example.invalid','Content-Type':'application/json'},body:'[]'}),env,owner);assert.equal(r.status,403);});
test('spoofed request headers do not grant access',async()=>{const r=await worker.fetch(new Request(base+'/',{headers:{'Cf-Access-Authenticated-User-Email':env.ADMIN_EMAIL,'Cf-Access-Jwt-Assertion':'fake'}}),env,{});assert.equal(r.status,401);});
