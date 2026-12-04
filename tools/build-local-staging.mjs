// Local-only staging builder. Run from the repository root: node tools/build-local-staging.mjs
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
function transform(html,rules){
 const exact=(s,re,replacement)=>{if([...s.matchAll(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'))].length!==1)throw new Error('Expected exactly one anchor: '+re);return s.replace(re,replacement)};
 let h=html;
 h=exact(h,/^const CFG=.*$/m,"const CFG={apiKey:'demo-local-only',authDomain:'demo-ghazali-admin.firebaseapp.com',projectId:'demo-ghazali-admin',appId:'1:000000000000:web:demo-local'};");
 h=exact(h,/import \{getAuth,/, 'import {connectAuthEmulator,getAuth,');
 h=exact(h,/import \{getFirestore,/, 'import {connectFirestoreEmulator,getFirestore,');
 h=exact(h,/const app=initializeApp\(CFG\),auth=getAuth\(app\),db=getFirestore\(app\);/, "if(location.protocol!=='http:'||location.hostname!=='127.0.0.1'||location.port!=='5508')throw Error('LOCAL TEST ONLY');const app=initializeApp(CFG),auth=getAuth(app),db=getFirestore(app);connectAuthEmulator(auth,'http://127.0.0.1:9099');connectFirestoreEmulator(db,'127.0.0.1',8080);");
 h=exact(h,/!\[['"][^'"]+['"],\s*['"][^'"]+['"]\]\.includes\(u\.uid\)/,"u.email!=='preview@example.invalid'");
 h=exact(h,/function apiSettingsPage\(\)\{/,"function apiSettingsPage(){if(CFG.projectId==='demo-ghazali-admin'){$('#ed').innerHTML='<div class=\"box\"><h3>API — آزمایښتي چاپېریال</h3><p>اصلي API اتصالونه بند دي.</p></div>';return;}");
 h=exact(h,/<head>/,'<head><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\' https://www.gstatic.com; style-src \'self\' \'unsafe-inline\'; font-src \'self\' data:; img-src \'self\' data: blob:; connect-src \'self\' http://127.0.0.1:8080 http://127.0.0.1:9099 ws://127.0.0.1:8080; frame-src \'self\' http://127.0.0.1:9099; object-src \'none\'; base-uri \'none\'; form-action \'none\'">');
 h=exact(h,/<body>/,'<body><div style="position:fixed;bottom:0;left:0;z-index:9999;background:#b45309;color:white;padding:6px 12px;font-size:12px;pointer-events:none">آزمایښتي نسخه — اصلي معلوماتو سره اتصال نسته</div>');
 h=exact(h,/<button id="google-go"/,'<button disabled title="Local test only" id="google-go"');
 let rr=exact(rules,/request\.auth\.uid in \[['"][^'"]+['"],\s*['"][^'"]+['"]\]/,"request.auth.token.email == 'preview@example.invalid'");
 if(!h.includes("connectFirestoreEmulator(db,'127.0.0.1',8080)")||!h.includes("connectAuthEmulator(auth,'http://127.0.0.1:9099')")||/projectId\s*:\s*['"]ghazali-herbs['"]/.test(h))throw new Error("Isolation check failed");
 return {html:h,rules:rr};
}
const output=join(process.cwd(),'.local-staging');
const publicDir=join(output,'public');
mkdirSync(join(publicDir,'app'),{recursive:true});
const built=transform(readFileSync('index.html','utf8'),readFileSync('firestore.rules','utf8'));
writeFileSync(join(publicDir,'index.html'),built.html);
writeFileSync(join(output,'firestore.rules'),built.rules);
for(const name of ['qanun-admin.js','qanun-admin.css','dashboard.webmanifest','app/icon-192.png'])if(existsSync(name))copyFileSync(name,join(publicDir,name));
writeFileSync(join(output,'firebase.json'),JSON.stringify({firestore:{rules:'firestore.rules'},hosting:{public:'public',ignore:['**/.*','**/node_modules/**']},emulators:{auth:{host:'127.0.0.1',port:9099},firestore:{host:'127.0.0.1',port:8080},hosting:{host:'127.0.0.1',port:5508},ui:{host:'127.0.0.1',enabled:true,port:4000},singleProjectMode:true}},null,2));
writeFileSync(join(output,'.firebaserc'),JSON.stringify({projects:{default:'demo-ghazali-admin'}},null,2));
console.log('Generated local-only staging. No production data copied.');
console.log('Use ONLY: firebase emulators:start --config .local-staging/firebase.json --project demo-ghazali-admin --only auth,firestore,hosting');
console.log('Create preview@example.invalid in emulator UI with a local test password (never your actual password). Open http://127.0.0.1:5508.');
