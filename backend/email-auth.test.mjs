
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accountRequest} from './accounts.mjs';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE schema_migrations(version INTEGER PRIMARY KEY)');
for(const f of ['0004_accounts.sql','0005_professional.sql','0006_service_tokens.sql'])db.exec(readFileSync(new URL('./migrations/'+f,import.meta.url),'utf8'));
const DB={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})}}}},async batch(ss){db.exec('BEGIN');try{const results=[];for(const s of ss)results.push(await s.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}};
const env={DB,RESEND_API_KEY:'mock'},base='https://test.invalid',mail=[];
globalThis.fetch=async(url,opts)=>{mail.push(JSON.parse(opts.body));return Response.json({id:'mock-message'})};
let i=0;
async function req(path,body){return accountRequest(new Request(base+'/v1/account/'+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.'+(++i)},body:JSON.stringify(body)}),env)}
const email='new@example.invalid',password='local-test-password';
let r=await req('signup',{email,lang:'ps'});assert.equal(r.status,200);assert.equal(mail.length,1);
let token=mail[0].text.match(/#verify=([a-f0-9]{64})/)[1];
assert.equal((await req('login',{email,password})).status,401);
assert.equal((await req('verify',{token,password,displayName:'Test'})).status,200);
assert.equal((await req('verify',{token,password,displayName:'Test'})).status,400);
assert.equal((await req('login',{email,password})).status,200);
assert.equal((await req('reset',{email})).status,200);
token=mail[1].text.match(/#reset=([a-f0-9]{64})/)[1];
assert.equal((await req('reset/complete',{token,password:'local-new-password'})).status,200);
assert.equal((await req('login',{email,password})).status,401);
assert.equal((await req('login',{email,password:'local-new-password'})).status,200);
console.log('PASS: local mock mail, verification, single use, login, reset');
