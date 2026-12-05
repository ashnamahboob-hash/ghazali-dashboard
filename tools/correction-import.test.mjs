import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../backend/admin-worker.mjs';
import {prepareCorrections} from '../backend/correction-import.mjs';
import {withCorrectionImport} from '../backend/correction-import-ui.mjs';

const original={code:'TM-PL-0001',version:4,sourceBook:'taj',status:'draft',pages:'12',scientific:'Old plant',category:'T',custom:{photo:'retained'},names:{ps:'قديم نوم',ur:'پرانا نام'},fields:{ps:{mhy:'پخوانی',use:'ساتل کېږي'},ar:{full_text:'اصل'}}};
test('replace supplied text by the same code; retain missing and blank fields and metadata',()=>{
 const input={code:original.code,version:99,status:'approved',pages:14,scientific:'New plant',category:'X',names:{ps:'سم نوم',ur:' '},fields:{ps:{mhy:'اصلاح',use:''}},custom:{photo:'ignore'}};
 const {record,changes}=prepareCorrections(original,input);
 assert.equal(record.version,4);assert.equal(record.status,'draft');assert.equal(record.category,'T');assert.equal(record.pages,'14');
 assert.equal(record.names.ps,'سم نوم');assert.equal(record.names.ur,'پرانا نام');assert.equal(record.fields.ps.use,'ساتل کېږي');
 assert.equal(record.fields.ar.full_text,'اصل');assert.equal(record.custom.photo,'retained');
 assert.equal(record.scientific,'New plant');assert.ok(changes.some(x=>x.path==='scientific'&&x.before==='Old plant'&&x.after==='New plant'));
 assert.throws(()=>prepareCorrections(original,{code:original.code,sourceBook:'ibn'}),/book_mismatch/);
 assert.throws(()=>prepareCorrections(original,JSON.parse('{"code":"TM-PL-0001","fields":{"ps":{"__proto__":{"bad":"yes"}}}}')),/unsafe_field/);
});

test('preview is read-only; commit updates eligible private rows, preserves public entries and writes history',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const f of ['0001_library.sql','0002_archive.sql'])sql.exec(readFileSync(new URL('../backend/migrations/'+f,import.meta.url),'utf8'));
 const stmt=(s,args=[])=>({bind(...a){return stmt(s,a)},first:async()=>sql.prepare(s).get(...args),exec:()=>({meta:{changes:Number(sql.prepare(s).run(...args).changes)}})});
 const DB={prepare:stmt,async batch(stmts){sql.exec('BEGIN');try{const r=stmts.map(x=>x.exec());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}};
 const base='https://example.invalid',email='owner@example.invalid';
 const env={DB,ACCESS_AUD:'test',ADMIN_EMAIL:email,DRAFT_WRITES:'enabled'};
 const owner={access:{aud:'test',getIdentity:async()=>({email})}};
 const call=async(path,body,ctx=owner,origin=base)=>{
  const r=await worker.fetch(new Request(base+'/v1/admin/correction-'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)}),env,ctx);
  return [r.status,await r.json()];
 };
 const nums=[1,2,3,4,5],code=n=>'TM-PL-000'+n;
 for(const n of nums){
  const rec={...original,code:code(n),status:n===5?'reviewed':'draft'};
  sql.prepare('INSERT INTO entries(code,status,pages,record_json) VALUES(?,?,?,?)').run(rec.code,rec.status,rec.pages,JSON.stringify(rec));
 }
 sql.exec("INSERT INTO public_entries(code,publication_kind,payload_json) VALUES('TM-PL-0002','index','{}')");
 sql.exec("INSERT INTO archived_entries(code,actor_id) VALUES('TM-PL-0003','owner')");
 const item=(n,version=4)=>({expectedVersion:version,record:{code:code(n),scientific:'Corrected plant'}});
 const items=[item(1),item(2),item(3),item(4,1),item(5),item(9)];
 const snapshot=()=>sql.prepare('SELECT * FROM entries ORDER BY code').all(), live=()=>sql.prepare('SELECT * FROM public_entries ORDER BY code').all();
 const prior=snapshot(),publicBefore=live();
 assert.equal((await call('preview',items,{}))[0],401);
 assert.equal((await call('preview',items,owner,'https://other.invalid'))[0],403);
 const [status,preview]=await call('preview',items);assert.equal(status,200);
 assert.deepEqual(preview.rows.map(x=>x.state),['ready','protected','protected','changed','ready','missing']);
 assert.deepEqual(snapshot(),prior);assert.deepEqual(live(),publicBefore);
 assert.equal((await call('import',{items}))[0],400);
 env.DRAFT_WRITES='disabled';assert.equal((await call('import',{confirm:true,items}))[0],403);env.DRAFT_WRITES='enabled';
 const [ok,out]=await call('import',{confirm:true,items});assert.equal(ok,200);
 assert.equal(out.updated,2);assert.equal(out.published,0);assert.equal(snapshot().length,prior.length);
 const stored=JSON.parse(snapshot()[0].record_json);
 assert.equal(stored.version,5);assert.equal(stored.scientific,'Corrected plant');assert.equal(stored.fields.ar.full_text,'اصل');
 assert.deepEqual(snapshot()[1],prior[1]);assert.equal(snapshot()[4].status,'draft');assert.deepEqual(live(),publicBefore);
 const audits=sql.prepare("SELECT detail_json FROM audit_events WHERE event_type='correction_imported'").all();
 assert.equal(audits.length,2);assert.equal(JSON.parse(audits[0].detail_json).previous.scientific,'Old plant');
 assert.deepEqual((await call('preview',[item(1,5),item(1,5)]))[1].rows.map(r=>r.state),['duplicate','duplicate']);
 assert.equal((await call('import',{confirm:true,items:[item(1)]}))[1].updated,0);
 sql.close();
});

test('the existing-code panel keeps the fill-only option and adds explicit correction',()=>{
 const mock="function mode(){finish('alternate')}\nasync function gkImportFile(file){\n const existing=records.filter(r=>DB[r.code]).length;if(existing<0)throw Error('unreachable');\n const completing=existing>0;}"; 
 const result=withCorrectionImport(mock);
 assert.match(result,/په هماغه کوډ اصلاح کړه/);assert.match(result,/یوازې تش ډګرونه ډک کړه/);
 assert.match(result,/confirm:true,items:part/);
 assert.match(result,/const completing=existing>0/);
 assert.throws(()=>withCorrectionImport(''),/boundary changed/);
});

test('import UI previews only existing rows and makes no write on cancellation',async()=>{
 const mock="function mode(){finish('alternate')}\nasync function gkImportFile(file){let records=file;\n const existing=records.filter(r=>DB[r.code]).length;if(existing<0)throw Error('unreachable');\n const completing=existing>0;}";
 const handler=new Function('gkMessage','gkNotice','DB','fetch','canWrite','load',withCorrectionImport(mock)+'\nreturn gkImportFile;');
 const existing={code:'TM-PL-0001',scientific:'Corrected plant'},novel={code:'TM-PL-9999',scientific:'Not included'};
 for(const confirm of [false,true]){
  const log=[],dialogs=[];
  const popup=async msg=>{dialogs.push(msg);return dialogs.length===1||dialogs.length===2&&confirm;};
  const fetch=async(url,{body})=>{
   const parsed=JSON.parse(body);log.push([url,parsed]);
   const rows=[{code:existing.code,state:'ready',fieldCount:1,changes:[{path:'scientific',before:'Old plant',after:'Corrected plant'}]}];
   return {ok:true,json:async()=>({rows,updated:url.endsWith('import')?1:0})};
  };
  const run=handler(popup,()=>({close(){},update(){}}),{[existing.code]:{version:7}},fetch,()=>true,async()=>{});
  await run([existing,novel]);
  assert.equal(log.length,confirm?2:1);
  assert.deepEqual(log[0],['/v1/admin/correction-preview',[{record:existing,expectedVersion:7}]]);
  assert.match(dialogs[1].detail,/Old plant → Corrected plant/);
  assert.match(dialogs[1].detail,/TM-PL-9999/);
  if(confirm)assert.deepEqual(log[1],['/v1/admin/correction-import',{confirm:true,items:[{record:existing,expectedVersion:7}]}]);
 }
});
