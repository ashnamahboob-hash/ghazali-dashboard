const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
(async()=>{
 const U=await import('./app/account-utils.mjs');
 const H=[{taj:['T001']},{taj:['T002']}],data=new Map([['gk_fav','[0]'],['gk_fav:user:alice','[1]']]);
 assert.deepEqual(U.decodeHerbs(['T002','T002','missing'],H),[1]);
 assert.deepEqual(U.encodeHerbs([1,0,1,99],H),['T002','T001']);
 assert.notEqual(U.accountKey('gk_fav','alice'),U.accountKey('gk_fav','bob'));
 let user=null,writes=[];
 const result=(body,status=200)=>({ok:status<400,status,json:async()=>body});
 const fetch=async(path,options={})=>{
  const body=options.body?JSON.parse(options.body):{};
  if(path==='/v1/account/google/status')return result({enabled:false});
  if(path==='/v1/account/me')return result({user});
  if(path==='/v1/account/login'){user={id:body.email.split('@')[0],email:body.email,displayName:'Test',emailVerified:true};return result({user})}
  if(path==='/v1/account/logout'){user=null;return result({ok:true})}
  if(path==='/v1/account/profile')return result({profile:{},preferences:{favorites:user?.id==='alice'?['T002']:[],recent:[]}});
  if(path==='/v1/account/preferences'){writes.push({user:user?.id,body});return result({ok:true})}
  return result({error:'unexpected'},404);
 };
 const context={...U,console,Set,Promise,H,fav:[0],recentHerbs:[],lang:'en',view:'usr',URL,location:{href:'https://app.ghazalikhazana.com/app'},render(){},toast(){},fetch,AbortSignal,crypto:globalThis.crypto,
 localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};
 context.window={receiveAccountState(){},addEventListener(){}};
 vm.createContext(context);
 const source=fs.readFileSync('app/accounts.js','utf8').replace(/^import .*;\r?\n/gm,'');
 assert.doesNotMatch(source,/firebasejs|accounts\/migrate|legacyMigrate/);
 vm.runInContext(source,context);
 await new Promise(r=>setImmediate(r));
 await context.window.WebAccount.emailPassword(false,'alice@example.com','test-password');
 assert.deepEqual(Array.from(context.fav),[1],'Alice preferences restore by stable book ID');
 await context.window.WebAccount.signOut();
 assert.deepEqual(Array.from(context.fav),[0],'guest preferences restore after sign-out');
 await context.window.WebAccount.emailPassword(false,'bob@example.com','test-password');
 assert.deepEqual(Array.from(context.fav),[],'Alice preferences never reach Bob');
 context.fav=[1];context.window.gkSavePreferences();
 await new Promise(r=>setImmediate(r));
 assert.equal(writes.at(-1).user,'bob');
 assert.deepEqual(writes.at(-1).body.favorites,['T002']);
 for(const file of ['index.html','app/app.html'])for(const m of fs.readFileSync(file,'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/type="module"/.test(m[1]))new vm.Script(m[2]);
 console.log('Passed: independent login, per-account preferences, guest restoration, Firebase removal, and HTML syntax.');
})().catch(e=>{console.error(e);process.exitCode=1});
