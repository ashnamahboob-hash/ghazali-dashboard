import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {siteSearchStats, perfRow, windowFor, indexRow, safePublic,gkSearchBind,gkSearchMarkup} from './site-search-stats.mjs';
assert.deepEqual(windowFor(7,new Date('2026-12-13T16:00:00Z')),{startDate:'2026-12-04',endDate:'2026-12-10'});
assert.equal(safePublic('https://app.ghazalikhazana.com/'),null);
assert.equal(safePublic('https://ghazalikhazana.com@evil.test/'),null);
assert.equal(perfRow(undefined).clicks,0);
assert.equal(indexRow({},null).status,'unknown');
assert.equal(indexRow({},{indexStatusResult:{verdict:'NEUTRAL',coverageState:'Duplicate without user-selected canonical'}}).status,'not_indexed');
assert.equal(indexRow({},{indexStatusResult:{verdict:'PASS'}}).status,'indexed');
assert.match(gkSearchMarkup(),/gk-search-stats/);
new Function(gkSearchBind.toString());
function dbMock(){let store=null;return {prepare(s){const a={all:async()=>({results:[{code:'TM-OL-0015'}]}),bind(...p){return {all:async()=>({results:[{code:'TM-OL-0015'}]}),first:async()=>store&&({...store}),run:async()=>{
 if(s.startsWith('INSERT')){if(store&&store.lease_until>p[2])return {meta:{changes:0}};store={...(store||{fetched_at:0,payload:'{}'}),lease_until:p[1]};}
 else if(s.includes('SET payload')){assert.equal(p[3],store.lease_until);store={payload:p[0],fetched_at:p[1],lease_until:0};}
 else if(store?.lease_until===p[1])store.lease_until=0;
 return {meta:{changes:1}};}}}};return a;}}}
const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
let calls=[];
const expectedURLs=['https://ghazalikhazana.com/','https://ghazalikhazana.com/ps/library/TM-OL-0015/','https://ghazalikhazana.com/library/TM-OL-0015/'];
const fake=async(url,o={})=>{calls.push(url);if(url.endsWith('sitemap.xml'))return new Response('<urlset>'+expectedURLs.map(p=>'<url><loc>'+p+'</loc></url>').join('')+'</urlset>');
 if(url.endsWith('/token')){assert.equal(String(o.body.get('assertion')).split('.').length,3);return Response.json({access_token:'fixture-token',expires_in:3600});}
 assert.equal(o.headers.Authorization,'Bearer fixture-token');
 if(url.endsWith('searchAnalytics/query')){const q=JSON.parse(o.body);assert.equal(q.type,'web');assert.equal(q.dataState,'final');assert(q.dimensionFilterGroups[0].filters[0].expression.includes('ghazalikhazana'));return Response.json({rows:[{keys:['https://ghazalikhazana.com/'],clicks:6,impressions:50,position:4,ctr:.12}]});}
 if(url.includes('urlInspection')){const q=JSON.parse(o.body);assert.equal(q.siteUrl,'sc-domain:ghazalikhazana.com');return Response.json({inspectionResult:{indexStatusResult:{verdict:q.inspectionUrl.includes('/ps/')?'NEUTRAL':'PASS',coverageState:q.inspectionUrl.includes('/ps/')?'Discovered - currently not indexed':'Submitted and indexed'}}});}
 throw Error('bad fetch');};
const request=new Request('https://admin.ghazalikhazana.com/v1/admin/site-search-stats');
const env={DB:dbMock()};
let d=await (await siteSearchStats(request,env,fake,1800000000)).json();assert.equal(d.sitemap.count,3);assert.equal(d.google.state,'not_configured');assert.equal(calls.length,1);
d=await (await siteSearchStats(request,env,fake,1800000001)).json();assert.equal(d.fromCache,true);assert.equal(calls.length,1);
env.GSC_SERVICE_ACCOUNT_EMAIL='dash@test-project.iam.gserviceaccount.com';
env.GSC_SERVICE_ACCOUNT_KEY=privateKey.export({type:'pkcs8',format:'pem'});
d=await (await siteSearchStats(request,env,fake,1800000002)).json();assert.equal(d.google.state,'ready');assert.equal(d.google.inspections.length,3);assert.equal(d.google.inspections[1].status,'not_indexed');assert.equal(d.google.periods[7].clicks,6);assert.equal(d.google.byLanguage.en.impressions,50);
const n=calls.length;d=await (await siteSearchStats(request,env,fake,1800000003)).json();assert.equal(calls.length,n);assert.equal(d.fromCache,true);
console.log('Passed: sitemap, disabled Google, authenticated Google, index states, browser script, shared daily cache; fetch calls '+n);
