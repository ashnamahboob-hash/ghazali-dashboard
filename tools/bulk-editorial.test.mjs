import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../backend/admin-worker.mjs';
import {withBulkEditorial} from '../backend/bulk-editorial-ui.mjs';

test('bulk editorial: private preview, protected commit and audit',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const f of ['0001_library.sql','0002_archive.sql'])sql.exec(readFileSync(new URL('../backend/migrations/'+f,import.meta.url),'utf8'));
 const stmt=(s,a=[])=>({bind(...b){return stmt(s,b)},exec(){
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
 sql.close();
});

test('dashboard adds one selection hook only inside the book editor',()=>{
 const raw=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.throws(()=>withBulkEditorial(raw),/boundary changed/);
 const mock=raw.replace('function plTable(rows){','function gkNotice(){}\nfunction plTable(rows){');
 const html=withBulkEditorial(mock);
 assert.equal((html.match(/gkBulkEditorial\.draw\(\)/g)||[]).length,1);
 assert.match(html,/یوازې داخلي تایید ثبت کړه/);
 assert.throws(()=>withBulkEditorial('function gkNotice(){}'),/boundary changed/);
});
