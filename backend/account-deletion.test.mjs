import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accountRequest} from './accounts.mjs';
const db=new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys=ON; CREATE TABLE schema_migrations(version INTEGER PRIMARY KEY)');
for(const f of ['0004_accounts.sql','0005_professional.sql','0006_service_tokens.sql','0010_official_mail.sql','0015_admin_secure_login.sql','0018_google_accounts.sql'])db.exec(readFileSync(new URL('./migrations/'+f,import.meta.url),'utf8'));
const DB={prepare(sql){return {bind(...p){return {first:async()=>db.prepare(sql).get(...p),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...p).changes)}})}}}},async batch(tasks){db.exec('BEGIN');try{const out=[];for(const t of tasks)out.push(await t.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}};
const host='https://app.ghazalikhazana.com';
const hash=async t=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))).toString('hex');
async function insert(id,char,age=0){
 const token=char.repeat(64);
 db.prepare("INSERT INTO app_accounts(id,email,email_verified) VALUES(?,?,1)").run(id,id+'@example.invalid');
 const h=await hash(token);db.prepare('INSERT INTO app_sessions(token_hash,account_id,created_at,expires_at) VALUES(?,?,unixepoch()-?,unixepoch()+3600)').run(h,id,age);
 return {token,h};
}
const person=await insert('person','a'),other=await insert('other','b'),admin=await insert('admin','c'),old=await insert('old','d',920),media=await insert('media','e');
db.exec("INSERT INTO admin_local_roles(email,role) VALUES('admin@example.invalid','owner'); INSERT INTO app_google_accounts(subject,account_id) VALUES('123','person'); INSERT INTO app_profiles(account_id) VALUES('person'); INSERT INTO app_professional_access(account_id,status) VALUES('person','pending'); INSERT INTO app_feedback(id,account_id,kind,body) VALUES('f1','person','feedback','Text'),('f2','other','feedback','Text'); INSERT INTO app_feedback(id,account_id,kind,body,media_key) VALUES('f3','media','feedback','Text','legacy.jpg'); INSERT INTO official_mail(id,direction,state,sender,recipient,subject,body,account_id) VALUES('m1','in','new','person@example.invalid','office@example.invalid','Topic','Body','person')");
db.prepare('INSERT INTO app_service_tokens(token_hash,session_hash,account_id,expires_at) VALUES(?,?,?,unixepoch()+300)').run('testing-service-token',person.h,'person');
async function post(token,body,origin=host){
 return accountRequest(new Request(host+'/v1/account/delete',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:token?'__Host-gk_session='+token:''},body:JSON.stringify(body)}),{DB});
}
assert.equal((await post('',{confirm:true})).status,401);
assert.equal((await post(person.token,{confirm:true},'https://other.invalid')).status,403);
assert.equal((await post(person.token,{confirm:'true'})).status,400);
assert.equal((await post(old.token,{confirm:true})).status,403);
assert.equal((await post(admin.token,{confirm:true})).status,403);
assert.equal((await post(media.token,{confirm:true})).status,409);
assert.equal(db.prepare("SELECT count(*) n FROM app_accounts").get().n,5);
const done=await post(person.token,{confirm:true,account_id:'other'});
assert.equal(done.status,200);assert.match(done.headers.get('Set-Cookie'),/Max-Age=0/);
for(const t of ['app_sessions','app_google_accounts','app_profiles','app_professional_access','app_feedback','app_service_tokens'])assert.equal(db.prepare("SELECT COUNT(*) n FROM "+t+" WHERE account_id='person'").get().n,0,t);
assert.equal(db.prepare("SELECT COUNT(*) n FROM app_accounts WHERE id='person'").get().n,0);
assert.equal(db.prepare("SELECT COUNT(*) n FROM app_accounts WHERE id='other'").get().n,1);
assert.equal(db.prepare("SELECT COUNT(*) n FROM app_feedback WHERE account_id='other'").get().n,1);
assert.equal(db.prepare("SELECT account_id FROM official_mail WHERE id='m1'").get().account_id,null);
assert.equal((await post(person.token,{confirm:true})).status,401);
console.log('PASS: explicit confirmation, sign-in freshness, owner protection, CSRF, own-account isolation and cascading removal');
