import assert from 'node:assert/strict';
import {seal,unseal,googleOAuthHandle,oauthAccess,oauthReady} from './gsc-oauth.mjs';
const env={ADMIN_LOCAL_PEPPER:'not-a-real-pepper-sufficient-for-crypto-fixture',GSC_OAUTH_CLIENT_SECRET:'fixture-not-a-secret',GSC_OAUTH_CLIENT_ID:'1234567890-mockfixture.apps.googleusercontent.com'};
const stateRows=new Map();let secretRow;
env.DB={prepare(sql){return {bind(...v){if(sql.startsWith('INSERT INTO admin_gsc_oauth_token'))return {put:()=>secretRow={client:v[0],token:v[1]}};
 if(sql.startsWith('DELETE FROM admin_site_search_stats'))return {put:()=>{}};
 return {run:async()=>{if(sql.startsWith('INSERT INTO admin_gsc_oauth_states')){stateRows.set(v[0],{browser:v[1],verifier:v[2],expires:v[3]});}else if(sql.startsWith('DELETE FROM admin_gsc_oauth_states')){for(const [k,x] of stateRows)if(x.expires<v[0]||x.browser===v[1])stateRows.delete(k);}},
 first:async()=>{if(sql.startsWith('DELETE FROM admin_gsc_oauth_states')){const x=stateRows.get(v[0]);if(x?.browser!==v[1]||x.expires<v[2])return null;stateRows.delete(v[0]);return x;}
 if(sql.startsWith('SELECT 1'))return secretRow?.client===v[0]?{ok:1}:null;
 if(sql.startsWith('SELECT token'))return secretRow?.client===v[0]?{token:secretRow.token}:null;
 if(sql.startsWith('DELETE FROM admin_gsc_oauth_token')){const old=secretRow;secretRow=null;return old;}
 return null;}};} }},batch:async a=>a.forEach(x=>typeof x.put==='function'?x.put():x.bind().put())};
const c='secret-fixture-token';const encrypted=await seal(env,c);assert(!encrypted.includes(c));assert.equal(await unseal(env,encrypted),c);await assert.rejects(()=>unseal({...env,GSC_OAUTH_CLIENT_ID:'another12345.apps.googleusercontent.com'},encrypted));
const root='https://admin.ghazalikhazana.com',start='/v1/admin/google-search/connect',callback='/v1/admin/google-search/callback';
const req=(p,method='GET',session='a',origin=root)=>new Request(root+p,{method,headers:{cookie:'__Host-gk-admin-secure='+session.repeat(64),Origin:origin}});
const user={role:'owner'};let callCount=0,shouldVerifyProperty=true,tokenFailure=false,apiDisabled=false,unexpectedRedirect=false;
const doFetch=async(url,o)=>{
 callCount++;assert.equal(o.redirect,'manual');if(unexpectedRedirect)return new Response(null,{status:302,headers:{Location:'https://unexpected.invalid/'}});if(url==='https://oauth2.googleapis.com/token'){assert.equal(o.body.get('client_secret'),'fixture-not-a-secret');if(o.body.get('grant_type')==='authorization_code'){assert(o.body.get('code_verifier')?.length===43);if(tokenFailure)return Response.json({error:'invalid_client',error_description:'DO_NOT_ECHO'},{status:401});return Response.json({access_token:'access-fixture',refresh_token:c,scope:'https://www.googleapis.com/auth/webmasters.readonly'});}
 assert.equal(o.body.get('refresh_token'),c);return Response.json({access_token:'refresh-fixture',expires_in:3600,scope:'https://www.googleapis.com/auth/webmasters.readonly'});
 }
 if(url==='https://www.googleapis.com/webmasters/v3/sites')return apiDisabled?Response.json({error:{details:[{reason:'SERVICE_DISABLED'}]}},{status:403}):Response.json({siteEntry:[{siteUrl:shouldVerifyProperty?'sc-domain:ghazalikhazana.com':'sc-domain:another.example',permissionLevel:'siteOwner'}]});
 throw Error('unexpected');
};
assert.equal((await googleOAuthHandle(req(start,'POST'),env,{role:'editor'},doFetch)).status,401);
assert.equal((await googleOAuthHandle(req(start,'POST','a','https://elsewhere.example'),env,user,doFetch)).status,403);
async function startOAuth(){const x=await googleOAuthHandle(req(start,'POST'),env,user,doFetch);assert.equal(x.status,303);let u=new URL(x.headers.get('Location'));assert.equal(u.origin,'https://accounts.google.com');assert.equal(u.searchParams.get('scope'),'https://www.googleapis.com/auth/webmasters.readonly');assert.equal(u.searchParams.get('code_challenge_method'),'S256');return callback+'?state='+u.searchParams.get('state')+'&code=demo-code';}
const form=await googleOAuthHandle(req(start),env,user,doFetch);assert.equal(form.headers.get('Referrer-Policy'),'strict-origin');assert.match(await form.text(),/method="post"/);
assert.equal((await googleOAuthHandle(req(start,'POST','a','null'),env,user,doFetch)).status,403);
const first=await startOAuth();const wrong=await googleOAuthHandle(req(first,'GET','b'),env,user,doFetch);assert.match(await wrong.text(),/وخت تېر/);assert.equal(callCount,0);
shouldVerifyProperty=false;const denied=await googleOAuthHandle(req(first),env,user,doFetch);assert.match(await denied.text(),/GSC-DOMAIN/);assert.equal(await oauthReady(env),false);
unexpectedRedirect=true;const attempt=await startOAuth();const callsBefore=callCount;assert.match(await (await googleOAuthHandle(req(attempt),env,user,doFetch)).text(),/GSC-CONNECT/);assert.equal(callCount,callsBefore+1);unexpectedRedirect=false;
tokenFailure=true;const badClient=await (await googleOAuthHandle(req(await startOAuth()),env,user,doFetch)).text();assert.match(badClient,/GSC-CLIENT/);assert(!badClient.includes('DO_NOT_ECHO'));tokenFailure=false;
apiDisabled=true;assert.match(await (await googleOAuthHandle(req(await startOAuth()),env,user,doFetch)).text(),/GSC-API-OFF/);apiDisabled=false;
shouldVerifyProperty=true;const second=await startOAuth();const finish=await googleOAuthHandle(req(second),env,user,doFetch);assert.equal(finish.status,200);assert.match(await finish.text(),/اجازه ثبت سوه/);assert(await oauthReady(env));assert(!secretRow.token.includes(c));
assert.match(await (await googleOAuthHandle(req(second),env,user,doFetch)).text(),/وخت تېر/);
assert.equal(await oauthAccess(env,doFetch),'refresh-fixture');assert.equal(await oauthAccess(env,doFetch),'refresh-fixture');
console.log('Passed: read-only scopes, owner and origin guards, PKCE, replay and wrong browser/property rejection, encryption and refresh.');
