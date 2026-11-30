import assert from "node:assert/strict";
import {translateDraft} from "./core.mjs";
import {approvedGlossary,draftPatch,createProvider} from "./provider.mjs";
const recipe={status:"draft",title:"نمونہ",originalUrdu:"نمونہ ۱۲ گرام",titles:{},translations:{}};
const glossary=approvedGlossary([{ur:"گرام",ps:"ګرام",status:"approved"},{ur:"نمونہ",ps:"بېلګه",status:"draft"}],recipe.originalUrdu,"ps");
assert.equal(glossary.length,1);
const result=await translateDraft({recipe,lang:"ps",glossary,provider:async()=>({title:"بېلګه",text:"بېلګه ۱۲ ګرام"}),reviewer:async()=>({issues:[]})});
assert.deepEqual(result.flags,[]);
assert.equal(draftPatch(recipe,result)["translations.ps"],result.text);
assert.throws(()=>draftPatch({...recipe,status:"approved"},result));
assert.throws(()=>draftPatch({...recipe,pashto:"existing"},result));
const bad=await translateDraft({recipe,lang:"ps",provider:async()=>({title:"بېلګه",text:"بېلګه ۱۳ ګرام"}),reviewer:async()=>({issues:["unit check"]})});
assert.ok(bad.flags.includes("numeric_mismatch"));
assert.ok(bad.flags.includes("unit check"));
assert.throws(()=>createProvider({endpoint:"http://example.com",apiKey:"test",model:"test"}));
const fake=createProvider({endpoint:"https://example.com",apiKey:"test",model:"test",fetcher:async()=>({ok:true,json:async()=>({choices:[{message:{content:'{"title":"test","text":"test"}'}}]})})});
assert.equal((await fake({lang:"en"})).title,"test");
console.log("Translation engine unit checks passed (mock provider only)");


import {processTranslation} from "./jobs.mjs";
import {createTranslationAPI} from "./api.mjs";
let current=structuredClone(recipe);
let calls=0, writes=0;
const storage={
 getRecipe:async()=>structuredClone(current),
 getGlossary:async()=>[],
 atomicDraftUpdate:async(id,cb)=>{const patch=cb(current);if(!patch)return false;writes++;current.translations.ps=patch["translations.ps"];current.titles.ps=patch["titles.ps"];return true}
};
const provider=async(input,review)=>{calls++;return review?{issues:[]}:{title:"Sample",text:"Sample 12 grams"}};
assert.equal((await processTranslation({id:"sample",lang:"ps",storage,provider})).state,"needs_human_review");
assert.equal(writes,1);
assert.equal((await processTranslation({id:"sample",lang:"ps",storage,provider})).state,"skipped");
assert.equal(calls,2);
current=structuredClone(recipe);
const racingProvider=async(input,review)=>{if(review){current.status="approved";return {issues:[]}}return {title:"Sample",text:"Sample 12 grams"}};
assert.equal((await processTranslation({id:"sample",lang:"ps",storage,provider:racingProvider})).state,"skipped");
assert.equal(writes,1);
current=structuredClone(recipe);
const editingProvider=async(input,review)=>{if(review){current.originalUrdu+=" changed";return {issues:[]}}return {title:"Sample",text:"Sample 12 grams"}};
assert.equal((await processTranslation({id:"sample",lang:"ps",storage,provider:editingProvider})).state,"skipped");
assert.equal(writes,1);
let starts=0;
const handler=createTranslationAPI({auth:{verifyIdToken:async token=>({uid:token})},queue:{start:async()=>{starts++;return "sample-job"}},adminUids:["test-admin"],origin:"https://example.com",glossary:{list:async()=>[],save:async()=> "term"}});
const request=(token,origin="https://example.com")=>new Request("https://api.example.com/translation/jobs",{method:"POST",headers:{Origin:origin,...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify({ids:["sabir-01-001"]})});
assert.equal((await handler(request(null))).status,401);
assert.equal((await handler(request("ordinary-user"))).status,403);
assert.equal((await handler(request("test-admin","https://other.example"))).status,403);
assert.equal(starts,0);
assert.equal((await handler(request("test-admin"))).status,201);
assert.equal(starts,1);
console.log("Draft race protection and API access checks passed (mock storage and auth)");
