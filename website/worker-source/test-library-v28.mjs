
function gkAbsent(value){
 if(typeof value!=='string')return true;
 const v=value.normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200b-\u200f\u202a-\u202e]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/\s+/g,' ').replace(/^[\s.،۔؛:!?…\-–—]+|[\s.،۔؛:!?…\-–—]+$/g,'').trim().toLowerCase();
 if(!v)return true;
 return /^(?:په (?:اصلي |اصلی )?کتاب (?:کی|کې|کي) نه (?:دی|دي|دئ|ده) (?:ذکر|لیک?ل) (?:سوی|سوي|شوی|شوي)|در (?:کتاب اصلی|اصل کتاب|کتاب) (?:ذکر|نوشته|ثبت) نشده(?: است)?|(?:اصل )?کتاب میں (?:مذکور نہیں|ذکر نہیں (?:ہوا|ہے|کیا گیا)|نہیں لکھا گیا|درج نہیں(?: ہے)?)|not (?:stated|mentioned|recorded|specified|written|provided) in the (?:original |source )?book|not mentioned in the original text)$/.test(v);
}
function gkVisibleBlocks(value){
 if(typeof value==='string')return gkAbsent(value)?[]:[{text:value}];
 if(!Array.isArray(value))return [];
 return value.filter(b=>!gkAbsent(typeof b==='string'?b:b?.text)).map(b=>typeof b==='string'?{text:b}:b);
}

import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const rows=JSON.parse(await fs.readFile('qa-install/catalog-all.json','utf8')).entries;
const sorted=[...rows].sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
const env={APP:{async fetch(req){const u=new URL(req.url);assert.equal(u.pathname,'/v1/entries');const after=u.searchParams.get('after')||'',limit=Number(u.searchParams.get('limit')||50);const rs=sorted.filter(x=>x.code>after);return Response.json({entries:rs.slice(0,limit),next:rs.length>limit?rs[limit-1].code:null})}}};
let tested=0,hidden=0;
for(const r of rows){for(const l of ['en','ps','fa','ur']){
 const route=(l==='en'?'':'/'+l)+'/library/'+r.code+'/';
 const response=await worker.fetch(new Request('https://ghazalikhazana.com'+route),env);
 assert.equal(response.status,200,route);
 const html=await response.text();
 assert.ok(html.includes('gk-entry-hero')&&html.includes('id="entry-source"'),route);
 assert.ok(html.includes('href="https://ghazalikhazana.com'+route+'"'),route);
 assert.ok(html.includes('href="/ps/library/'+r.code+'/" hreflang="ps"'),route);
 assert.ok(!html.includes('id="catalog-results"'),route);
 if(r.kind==='full')for(const [key,v] of Object.entries(r.data.fields?.[l]||{})){
  const known=['full_text','mhy','origin','color','source_note','mzj','mzr','msl','bdl','dose','khs','benefit','use','experience','history','notes','chem','chart','compounds','preparation','part','macro','micro','chem_profile','molecular_formulas','chem_reactions','pharmacology','clinical','poison_signs','poison_treatment','excretion','contraindications','interactions','safety','warning','quality','storage','refs'];
  if(known.includes(key)){assert.equal(html.includes('id="field-'+key+'"'),gkVisibleBlocks(v).length>0,route+' '+key);if(!gkVisibleBlocks(v).length)hidden++;}
 }
 assert.ok(!/<(?:p|h2)[^>]*>\s*(?:Historical dosage|Historical properties|تاریخي مقدار خوراک|تاریخي خواص)\s*<\//.test(html),route);
 tested++;
}}
const missing=await worker.fetch(new Request('https://ghazalikhazana.com/ps/library/TM-AN-9999/'),env);
assert.equal(missing.status,404);
assert.ok((await missing.text()).includes('name="robots" content="noindex"'));
const failure=await worker.fetch(new Request('https://ghazalikhazana.com/ps/library/TM-AN-0001/'),{APP:{fetch(){return new Response('',{status:503})}}});
assert.equal(failure.status,503);
const redirect=await worker.fetch(new Request('https://ghazalikhazana.com/ps/library/TM-AN-0001'),env);
assert.equal(redirect.status,301);
assert.equal(redirect.headers.get('location'),'https://ghazalikhazana.com/ps/library/TM-AN-0001/');
console.log('PASS',tested,'entry routes; exact publication check; language links; missing and failure handling; trailing slash redirect.');

console.log('PASS',hidden,'empty or placeholder-only fields omitted; meaningful sections retained');
