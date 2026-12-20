'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {verify}=require('./release-guard.cjs');
const active={id:'active',main_module:'worker.js',compatibility_date:'2026-11-01',bindings:[{name:'DB',type:'d1',database_id:'db-original'},{name:'MEDIA',type:'r2_bucket',bucket_name:'bucket-original'},{name:'ASSETS',type:'assets'}],assets:{config:{run_worker_first:['/app']}}};
const candidate={...active,id:'candidate'};
const manifest={'/app.html':{hash:'aabb',size:28}};
test('matching release is allowed',()=>verify(active,candidate,manifest,manifest));
test('missing binding is blocked',()=>assert.throws(()=>verify(active,{...candidate,bindings:candidate.bindings.slice(0,1)},manifest,manifest),/bindings/));
test('missing assets is blocked',()=>assert.throws(()=>verify(active,{...candidate,assets:null},manifest,{}),/assets/));
test('different asset content is blocked',()=>assert.throws(()=>verify(active,candidate,manifest,{'/app.html':{hash:'ccee',size:28}}),/manifest/));
test('empty asset inventory is blocked',()=>assert.throws(()=>verify(active,candidate,{},{}),/Missing/));

test('same D1 binding name with a different database is blocked',()=>{
  const wrong=structuredClone(candidate);wrong.bindings[0].database_id='db-other';
  assert.throws(()=>verify(active,wrong,manifest,manifest),/bindings/);
});
test('same MEDIA binding name with a different R2 bucket is blocked',()=>{
  const wrong=structuredClone(candidate);wrong.bindings[1].bucket_name='bucket-other';
  assert.throws(()=>verify(active,wrong,manifest,manifest),/bindings/);
});
test('missing D1 target is blocked even on both sides',()=>{
  const wrong=structuredClone(candidate);delete wrong.bindings[0].database_id;
  assert.throws(()=>verify(wrong,wrong,manifest,manifest),/Missing D1 target/);
});
test('missing R2 target is blocked',()=>{
  const wrong=structuredClone(candidate);delete wrong.bindings[1].bucket_name;
  assert.throws(()=>verify(active,wrong,manifest,manifest),/Missing R2 target/);
});
