import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../backend/admin-worker.mjs';
import publicWorker from '../backend/worker.js';
import {withBulkEditorial} from '../backend/bulk-editorial-ui.mjs';

test('bulk editorial: private preview, protected commit and audit',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const f of ['0001_library.sql','0002_archive.sql'])sql.exec(readFileSync(new URL('../backend/migrations/'+f,import.meta.url),'utf8'));
 const stmt=(s,a=[])=>({bind(...b){return stmt(s,b)},async all(){return this.exec()},async first(){return this.exec().results?.[0]??null},exec(){
  const prepared=sql.prepare(s);
  return /^SELECT\b/i.test(s)?{results:prepared.all(...a)}:{meta:{changes:Number(prepared.run(...a).changes)}};
 }});
 const DB={prepare:stmt,async batch(stmts){sql.exec('BEGIN');try{const res=stmts.map(s=>s.exec());sql.exec('COMMIT');return res;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const email='owner@example.invalid',base='https://example.invalid';
 const env={DB,ACCESS_AUD:'test',ADMIN_EMAIL:email,DRAFT_WRITES:'enabled'};
 const actor={access:{aud:'test',getIdentity:async()=>({email})}};
 const send=async(action,body,origin=base,ctx=actor)=>{
  const r=await worker.fetch(new Request(base+'/v1/admin/editorial-'+action,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)}),env,ctx);return [r.status,await r.json()];
 };
 const put=(code,{status='draft',version=0,complete=true}={})=>{
  const langs=['ps','fa','ur','en'];
  const record={code,version,status,pages:complete?'12':'',names:Object.fromEntries(langs.map(l=>[l,'name '+l])),fields:Object.fromEntries(langs.map(l=>[l,{full_text:'sample'}]))};
  sql.prepare("INSERT INTO entries(code,record_json,status) VALUES(?,?,?)").run(code,JSON.stringify(record),status);
 };
 put('IB0001');put('IB0002',{complete:false});put('IB0003',{status:'approved'});put('IB0004',{version:1});
 put('IB0005');sql.exec("INSERT INTO archived_entries(code,actor_id) VALUES('IB0005','owner')");
 put('IB0006',{status:'reviewed'});
 sql.exec("INSERT INTO public_entries(code,publication_kind,payload_json) VALUES('IB0003','full','{}')");
 const row=code=>({code,expectedVersion:0});
 const batch=[1,2,3,4,5,6].map(n=>row('IB000'+n));
 const snap=()=>sql.prepare('SELECT * FROM public_entries ORDER BY code').all();
 const before=snap();
 const state=code=>sql.prepare('SELECT record_json,status FROM entries WHERE code=?').get(code);
 const original=state('IB0001');
 assert.equal((await send('approve',batch,base,{}))[0],401);
 assert.equal((await send('approve',batch,'https://other.invalid'))[0],403);
 env.DRAFT_WRITES='disabled';assert.equal((await send('approve',batch))[0],403);env.DRAFT_WRITES='enabled';
 assert.equal((await send('preview',[batch[0],batch[0]]))[0],400);
 assert.equal((await send('approve',Array.from({length:26},(_,i)=>row('IB'+i))))[0],400);
 const [preCode,preview]=await send('preview',batch);
 assert.equal(preCode,200);assert.deepEqual(preview.rows.map(x=>x.state),['eligible','incomplete','unavailable','changed','unavailable','eligible']);
 assert.deepEqual(state('IB0001'),original);
 assert.equal(sql.prepare('SELECT count(*) n FROM audit_events').get().n,0);
 const [ok,approved]=await send('approve',batch);
 assert.equal(ok,200);assert.equal(approved.approved,2);assert.equal(approved.published,0);
 assert.deepEqual(snap(),before);
 assert.equal(state('IB0001').status,'draft');assert.equal(state('IB0006').status,'reviewed');
 const saved=JSON.parse(state('IB0001').record_json);assert.equal(saved.version,1);assert.equal(saved.editorialApproval.version,1);assert.equal(saved.editorialApproval.by,email);
 assert.equal(sql.prepare("SELECT count(*) n FROM audit_events WHERE event_type='editorial_approved'").get().n,2);
 assert.equal((await send('approve',[{code:'IB0001',expectedVersion:1}]))[1].rows[0].state,'already');
 assert.deepEqual(snap(),before);
 // Fresh synthetic selection: a private approval, a reviewed record with an
 // existing public index, an incomplete draft, and an already public full row.
 sql.exec("INSERT INTO public_entries(code,publication_kind,payload_json) VALUES('IB0006','index','{}')");
 const selectPublic=[{code:'IB0001',expectedVersion:1},{code:'IB0006',expectedVersion:1},row('IB0002'),row('IB0003'),row('IB0004')];
 const beforePublic=snap();
 const [pubCode,pubPreview]=await send('public-preview',selectPublic);
 assert.equal(pubCode,200);
 assert.deepEqual(pubPreview.rows.map(x=>x.state),['eligible','eligible','incomplete','unavailable','changed']);
 assert.deepEqual(snap(),beforePublic);
 assert.equal((await send('publish',selectPublic))[0],400);
 assert.equal((await send('publish',{confirm:true,items:selectPublic},base,{}))[0],401);
 assert.equal((await send('publish',{confirm:true,items:selectPublic},'https://other.invalid'))[0],403);
 const [pubCommit,pub]=await send('publish',{confirm:true,items:selectPublic});
 assert.equal(pubCommit,200);assert.equal(pub.published,2);
 assert.deepEqual(pub.rows.map(x=>x.state),['published','published','incomplete','unavailable','changed']);
 for(const code of ['IB0001','IB0006']){
  const result=sql.prepare("SELECT * FROM public_entries WHERE code=?").get(code);
  assert.equal(result.publication_kind,'full');
  const payload=JSON.parse(result.payload_json);
  assert.equal(payload.status,'approved');
  assert.equal(payload.fields.ps.full_text,'sample');
  assert.equal('editorialApproval' in payload,false);
  assert.equal('approvedBy' in payload,false);
  assert.equal(state(code).status,'approved');
 }
 assert.deepEqual(sql.prepare("SELECT * FROM public_entries WHERE code='IB0003'").get(),beforePublic.find(x=>x.code==='IB0003'));
 assert.equal(sql.prepare("SELECT count(*) n FROM audit_events WHERE event_type='bulk_published'").get().n,2);
 assert.equal((await send('publish',{confirm:true,items:selectPublic}))[1].published,0);
 const fetched=await publicWorker.fetch(new Request('https://public.example.invalid/v1/entries?limit=20'),env);
 assert.equal(fetched.status,200);
 const catalog=(await fetched.json()).entries;
 assert.equal(catalog.find(x=>x.code==='IB0001').data.fields.ps.full_text,'sample');
 assert.equal(catalog.some(x=>x.code==='IB0002'),false);
 sql.close();
});

test('dashboard adds one selection hook only inside the book editor',()=>{
 const raw=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.throws(()=>withBulkEditorial(raw),/boundary changed/);
 const dialog="function gkNotice({action='بندول',cancel='',progress=null}){yes.onclick=()=>finish(true);foot.append(yes);}";
 const mock=raw.replace('function plTable(rows){',dialog+'\nfunction plTable(rows){');
 const html=withBulkEditorial(mock);
 assert.equal((html.match(/gkBulkEditorial\.draw\(\)/g)||[]).length,1);
 assert.match(html,/یوازې داخلي تایید ثبت کړه/);
 assert.match(html,/عامه اپ ته خپرول/);
 assert.match(html,/هو، په ژوندي اپ کې یې خپاره کړه/);
 assert.throws(()=>withBulkEditorial('function gkNotice(){}'),/boundary changed/);
});
