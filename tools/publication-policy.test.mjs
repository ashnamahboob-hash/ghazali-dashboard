// Run with: node --test tools/publication-policy.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const sandbox={window:{}};
vm.runInNewContext(readFileSync(new URL('../app/js/publication-policy.js',import.meta.url),'utf8'),sandbox);
const p=sandbox.window.GKPublication;
const langs=['ps','fa','ur','en'];
const make=(code,keys)=>({code,status:'approved',pages:'11, 12',names:Object.fromEntries(langs.map(l=>[l,'name'])),fields:Object.fromEntries(langs.map(l=>[l,Object.fromEntries(keys.map(k=>[k,'source text']))]))});
for(const [input,want] of [['11',true],['11-12',true],['11, 12',true],['۱۱، ۱۲–۱۴',true],['11; 12',true],['767',true],['768',false],['0',false],['12-11',false],['11,',false],['11, 900',false],['11x',false],['',false],['11—13, 16',true]])test('pages '+input,()=>assert.equal(p.validTajPages(input),want));
const tm=make('TM-PL-0001',['mzj','mhy','khs','use','mzr']),ib=make('IB0001',['full_text']),md=make('MD0001',['mhy','part','use','mzr','refs']);
test('approved TM text',()=>assert.equal(p.complete(tm),true));
test('index only',()=>{const h={...tm,status:'index',fields:{}};assert.equal(p.publicTajIndex(h),true);assert.equal(p.complete(h),false);});
test('draft invisible',()=>{const h={...tm,status:'draft'};assert.equal(p.publicTajIndex(h),false);assert.equal(p.complete(h),false);});
test('incomplete TM stays index',()=>{const h={...tm,fields:{}};assert.equal(p.publicTajIndex(h),true);assert.equal(p.complete(h),false);});
test('IB full text in four languages',()=>{assert.equal(p.complete(ib),true);assert.equal(p.complete({...ib,fields:{}}),false);});
test('modern completeness',()=>{assert.equal(p.complete(md),true);assert.equal(p.complete({...md,fields:{}}),false);});
test('TM name must be a string',()=>{const h={...tm,names:{ur:['name']}};assert.ok(p.quality(h).red);assert.equal(p.complete(h),false);});
