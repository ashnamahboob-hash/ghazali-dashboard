const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const core=fs.readFileSync('app/js/core.js','utf8'),firebase=fs.readFileSync('app/js/firebase-dashboard.js','utf8');
const helper=core.slice(core.indexOf('function publicTajIndex('),core.indexOf('function openHerb('));
const apply=firebase.slice(firebase.indexOf('function applyHerbs(list)'),firebase.indexOf('/* moved to data/lst45.js */'));
const context={H:[],view:'lib',wordDetailLayout:{order:['mhy','mzj','khs','use','mzr'],records:{}},tajRecords:[],LG:['ps','fa','ur','en'],norm:x=>String(x??'').replace(/\s+/g,''),blocks:x=>x?[{text:x}]:[],flat:xs=>(xs||[]).map(x=>x.text).join('\n'),parseOther:()=>[],otherFlat:()=>'',pickFt(){},build(){},render(){},console};
vm.createContext(context);vm.runInContext(helper+apply,context);
const record=(code,status='approved')=>({code,status,pages:'20',names:Object.fromEntries(context.LG.map(l=>[l,code])),fields:Object.fromEntries(context.LG.map(l=>[l,Object.fromEntries(context.wordDetailLayout.order.map(k=>[k,'Source text']))]))});
for(const status of ['index','draft','reviewed',undefined])assert.equal(context.publicEntryComplete({...record('T100'),status}),false,status);
assert(context.publicEntryComplete(record('T100')));
const incomplete=record('T101');incomplete.fields.en.mzr='';assert.equal(context.publicEntryComplete(incomplete),false);
const missingName=record('T102');missingName.names.fa='';assert.equal(context.publicEntryComplete(missingName),false);
context.H.push({taj:['T001'],nm:{},publicationApproved:true});
context.applyHerbs([record('T100'),record('T200','index'),incomplete]);
assert.deepEqual(context.H.filter(context.isPublished).map(p=>p.taj[0]),['T100']);
assert(!context.H.some(p=>p.taj[0]==='T200'),'index-only row must not be imported');
context.applyHerbs([record('T100','draft')]);assert.equal(context.H.filter(context.isPublished).length,0,'approval withdrawal hides existing content');
context.applyHerbs([record('T100')]);assert.equal(context.H.filter(context.isPublished).length,1,'approval republishes complete content');
context.applyHerbs([]);assert.equal(context.H.filter(context.isPublished).length,0,'removed records hidden');
console.log('Passed: approval, four-language completeness, index exclusion, old cache filtering, withdrawal and republication.');

const worker=fs.readFileSync('backend/worker.js','utf8');
const catalogueDeclaration=worker.split('\n').find(line=>line.startsWith('const GK_INCREMENTAL_CATALOGUE='));
assert(catalogueDeclaration, 'Worker serves the current incremental catalogue bundle');
const catalogue=JSON.parse(catalogueDeclaration.slice(catalogueDeclaration.indexOf('=')+1).replace(/;\s*$/, ''));
const syncCode=catalogue.slice(catalogue.indexOf('function decodeCataloguePage'),catalogue.indexOf('function openCatalogueDB'));
const shown=[],downloads=[];
let fail=false;
const sync=vm.createContext({
 AbortSignal,publicEntryComplete:()=>true,publicTajIndex:()=>false,
 useCatalogue:data=>shown.push(data.list.map(x=>[x.code,x.names.ps])),
 catalogueStore:async()=>{},
 fetch:async url=>{
   const codes=new URL(url,'https://example.test').searchParams.get('codes').split(',');
   downloads.push(...codes);
   return fail?{ok:false,status:503}:{ok:true,json:async()=>({entries:codes.map(code=>({code,kind:'full',data:record(code)}))})};
 },
});
vm.runInContext(syncCode+'\nthis.seed=(data,versions,revision)=>{currentCatalogue=data;currentVersions=versions;lastRevision=revision};',sync);
(async()=>{
 const old=['MD0001','2026-12-01 10:00:00','full:55',[]];
 const edit=['MD0337','2026-12-20 16:20:49','full:90',[]];
 const newest=['MD0341','2026-12-20 16:20:49','full:80',[]];
 const oldRecord=record(old[0]);oldRecord.names.ps='Offline original';
 const editRecord=record(edit[0]);editRecord.names.ps='Before the new diagram';
 sync.seed({list:[oldRecord,editRecord],images:{}},null,'2:2026-12-19 10:00:00');
 await sync.refreshChanges([old,edit,newest]);
 assert.deepEqual(downloads,[edit[0],newest[0]]);
 assert.equal(shown.at(-1)[0][1],'Offline original');
 assert.equal(shown.at(-1)[2][0],newest[0]);
 downloads.length=0;
 await sync.refreshChanges([old,edit,newest]);
 assert.equal(downloads.length,0,'unchanged catalogue must not re-download records');
 fail=true;
 const editedAgain=[edit[0],'2026-12-21 08:00:00','full:96',[]];
 const paintCount=shown.length;
 await assert.rejects(sync.refreshChanges([old,editedAgain,newest]),/catalogue changes 503/);
 assert.equal(shown.length,paintCount,'on network failure preserve the saved catalogue');
 fail=false;
 await sync.refreshChanges([old,editedAgain]);
 assert(!shown.at(-1).some(([code])=>code===newest[0]),'confirmed withdrawal must not leave the entry public');
 console.log('Passed: legacy snapshot migration, additive update, no unchanged downloads, failure retention and withdrawal.');
})().catch(e=>{console.error(e);process.exitCode=1;});
