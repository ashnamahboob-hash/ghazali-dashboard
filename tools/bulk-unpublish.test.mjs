import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../backend/admin-worker.mjs';

test('bulk unpublish requires confirmation and preserves private content, media, and history',async()=>{
 const sql=new DatabaseSync(':memory:');
 for(const file of ['0001_library.sql','0002_archive.sql'])sql.exec(readFileSync(new URL('../backend/migrations/'+file,import.meta.url),'utf8'));
 const stmt=(s,a=[])=>({bind(...b){return stmt(s,b)},async all(){return this.exec()},async first(){return this.exec().results?.[0]??null},exec(){
  const p=sql.prepare(s);return /^SELECT\b/i.test(s)?{results:p.all(...a)}:{meta:{changes:Number(p.run(...a).changes)}};
 }});
 const DB={prepare:stmt,async batch(stmts){sql.exec('BEGIN');try{const r=stmts.map(s=>s.exec());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}};
 const origin='https://example.invalid',email='owner@example.invalid',env={DB,ACCESS_AUD:'t',ADMIN_EMAIL:email,DRAFT_WRITES:'enabled'},owner={access:{aud:'t',getIdentity:async()=>({email})}};
 const call=async(route,body,ctx=owner,from=origin)=>{
  const r=await worker.fetch(new Request(origin+'/v1/admin/editorial-unpublish'+route,{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)}),env,ctx);
  return [r.status,await r.json()];
 };
 const code=n=>'TM-PL-000'+n;
 for(const [i,s,k] of [[1,'approved','full'],[2,'index','index'],[3,'draft',null],[4,'reviewed','index'],[5,'approved','full']]){
  const rec={code:code(i),status:s,version:1,sourceBook:'taj',pages:'12',names:{ps:'Sample '+i},fields:{ps:{note:'Original '+i}}};
  sql.prepare('INSERT INTO entries(code,status,pages,record_json) VALUES(?,?,?,?)').run(code(i),s,'12',JSON.stringify(rec));
  if(k)sql.prepare('INSERT INTO public_entries(code,publication_kind,payload_json) VALUES(?,?,?)').run(code(i),k,JSON.stringify({title:'Public '+i}));
 }
 sql.exec("INSERT INTO archived_entries(code,actor_id) VALUES('TM-PL-0004','mock')");
 sql.exec("INSERT INTO entry_images(id,entry_code,object_key,media_type,byte_size) VALUES('test-image','TM-PL-0001','test/path','image/webp',12)");
 const entries=()=>sql.prepare('SELECT * FROM entries ORDER BY code').all(),pub=()=>sql.prepare('SELECT * FROM public_entries ORDER BY code').all();
 const all=[1,2,3,4,5].map(code),prev=entries(),pubBefore=pub();
 const [,list]=await call('-list',all);
 assert.deepEqual(list.codes,[code(1),code(2),code(5)]);
 assert.equal((await call('-list',all,{}))[0],401);
 assert.equal((await call('-list',all,owner,'https://other.invalid'))[0],403);
 const items=all.map(code=>({code,expectedVersion:1}));
 const [ps,preview]=await call('-preview',items);assert.equal(ps,200);
 assert.deepEqual(preview.rows.map(r=>r.state),['ready','ready','not_public','not_public','ready']);
 assert.deepEqual(entries(),prev);assert.deepEqual(pub(),pubBefore);
 const rows=items.filter(x=>preview.rows.some(y=>x.code===y.code&&y.state==='ready')).map(x=>({...x,publicToken:preview.rows.find(y=>y.code===x.code).publicToken}));
 assert.equal((await call('',{items:rows}))[0],400);
 assert.equal((await call('',{confirm:true,items:rows.map(({code,expectedVersion})=>({code,expectedVersion}))}))[0],400);
 env.DRAFT_WRITES='disabled';assert.equal((await call('',{confirm:true,items:rows}))[0],403);env.DRAFT_WRITES='enabled';
 sql.prepare("UPDATE public_entries SET payload_json=? WHERE code=?").run('{"title":"Edited after preview"}',code(5));
 const [status,out]=await call('',{confirm:true,items:rows});
 assert.equal(status,200);assert.equal(out.converted,2);assert.deepEqual(out.rows.map(x=>x.state),['draft','draft','changed']);
 assert.deepEqual(pub().map(r=>r.code),[code(4),code(5)]);
 assert.equal(entries().length,prev.length);assert.deepEqual(entries()[2],prev[2]);assert.deepEqual(entries()[3],prev[3]);
 for(const [i,row] of entries().slice(0,2).entries()){
  const rec=JSON.parse(row.record_json);
  assert.equal(rec.status,'draft');assert.equal(rec.version,2);assert.equal(rec.fields.ps.note,'Original '+(i+1));
  assert.equal(rec.code,code(i+1));assert.equal(rec.pages,'12');
 }
 assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM entry_images WHERE entry_code='TM-PL-0001'").get().n,1);
 const history=sql.prepare("SELECT detail_json FROM audit_events WHERE event_type='bulk_unpublished' ORDER BY entry_code").all().map(x=>JSON.parse(x.detail_json));
 assert.equal(history.length,2);assert.equal(history[0].public.kind,'full');assert.equal(history[1].public.kind,'index');assert.equal(history[0].previous.record.fields.ps.note,'Original 1');
 const [,same]=await call('',{confirm:true,items:rows.filter(x=>x.code!==code(5))});assert.equal(same.converted,0);
 const fix=await worker.fetch(new Request(origin+'/v1/admin/correction-preview',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify([{record:{code:code(1),scientific:'Corrected private value'},expectedVersion:2}])}),env,owner);
 assert.equal((await fix.json()).rows[0].state,'ready');
 sql.close();
});
