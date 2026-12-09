
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accountRequest,sendOfficialMail} from './accounts.mjs';
import {mailboxRequest,mailboxPage} from '../admin-live-source/mailbox.mjs';
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE schema_migrations(version INTEGER PRIMARY KEY)');
for(const f of ['0004_accounts.sql','0005_professional.sql','0006_service_tokens.sql'])db.exec(readFileSync(new URL('./migrations/'+f,import.meta.url),'utf8'));
db.exec(readFileSync(new URL('./migrations/0010_official_mail.sql',import.meta.url),'utf8'));
db.exec(readFileSync(new URL('./migrations/0011_official_mail_raw.sql',import.meta.url),'utf8'));
const DB={prepare(sql){return {first:async()=>db.prepare(sql).get(),bind(...args){return {first:async()=>db.prepare(sql).get(...args),all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})}}}},async batch(ss){db.exec('BEGIN');try{const results=[];for(const s of ss)results.push(await s.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}};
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

await DB.prepare('SELECT 1').bind().first();
const login2=await req('login',{email,password:'local-new-password'});
assert.equal(login2.status,200);
const cookie2=login2.headers.get('Set-Cookie').split(';')[0];
async function contact(body,cookie=''){return accountRequest(new Request(base+'/v1/account/contact-email',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie,'CF-Connecting-IP':'192.0.2.210'},body:JSON.stringify(body)}),env)}
assert.equal((await contact({subject:'QA',text:'Website message'})).status,401);
let response=await contact({subject:'QA',text:'Website message'},cookie2);
assert.equal(response.status,201);const incoming=(await response.json()).id;
assert.equal(db.prepare("SELECT sender FROM official_mail WHERE id=?").get(incoming).sender,email);
assert.equal(mail.length,2);
const ownerEnv={...env,ADMIN_EMAIL:'owner@example.invalid',ACCESS_AUD:'qa-aud',DRAFT_WRITES:'enabled',MAIL_SERVICE:{sendMail:id=>sendOfficialMail(env,id)}};
const ctx={access:{aud:'qa-aud',getIdentity:async()=>({email:'owner@example.invalid'})}};
async function admin(query='',body,context=ctx,origin=base){return mailboxRequest(new Request(base+'/v1/admin/mail'+query,{method:body?'POST':'GET',headers:body?{Origin:origin,'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined}),ownerEnv,context)}
assert.equal((await admin('',undefined,{})).status,401);
assert.equal((await admin('',undefined,{access:{aud:'qa-aud',getIdentity:async()=>({email:'other@example.invalid'})}})).status,401);
assert.equal((await admin('?box=inbox')).status,200);
assert.equal((await (await admin('?box=inbox')).json()).counts.unread,1);
assert.equal((await admin('?notifications=1',undefined,{})).status,401);
const nc=await (await admin('?notifications=1')).json();
assert.deepEqual(nc,{mail:1,feedback:0});

assert.equal((await admin('',{action:'read',id:incoming},ctx,'https://other.invalid')).status,403);
assert.equal((await admin('',{action:'read',id:incoming})).status,200);
assert.equal((await (await admin('?box=inbox')).json()).counts.unread,0);
assert.equal((await (await admin('?notifications=1')).json()).mail,0);
response=await admin('',{action:'save',recipient:email,subject:'Re: QA',body:'QA reply',parent_id:incoming});
assert.equal(response.status,200);const outgoing=(await response.json()).id;
assert.equal((await admin('',{action:'send',id:outgoing})).status,200);
assert.equal(mail.at(-1).to[0],email);
assert.ok(mail.at(-1).html.includes('https://ghazalikhazana.com/ghazali-logo.png'));
assert.ok(mail.at(-1).html.includes('QA reply')||mail.at(-1).html.includes('Reply')||mail.at(-1).html.includes('reply'));
assert.ok(mail.at(-1).text.includes('info@ghazalikhazana.com'));
const branded=(await import('./accounts.mjs')).officialMailContent('<script>alert("x")</script>\nسلام & test');
assert.ok(branded.html.includes('&lt;script&gt;')&&!branded.html.includes('<script>'));
assert.ok(branded.html.includes('سلام &amp; test')&&branded.html.includes('dir="auto"'));
assert.ok(branded.text.startsWith('<script>alert("x")</script>\nسلام & test'));

assert.equal(db.prepare('SELECT state FROM official_mail WHERE id=?').get(outgoing).state,'sent');
assert.equal((await admin('',{action:'send',id:outgoing})).status,409);
assert.equal((await admin('',{action:'archive',id:incoming})).status,200);
assert.equal((await (await admin('?box=archive')).json()).records.length,1);
assert.equal((await admin('',{action:'restore',id:incoming})).status,200);
assert.equal((await (await admin('?box=inbox')).json()).records.length,1);
assert.ok(mailboxPage.includes('id="compose"')&&mailboxPage.includes('id="search"'));
console.log('PASS mailbox: authentication, CSRF, website intake, read, draft, reply, provider, replay, archive, restore');
