// Cloudflare account adapter with a temporary Firebase verification bridge.
import {accountKey,encodeHerbs,decodeHerbs,authError} from './account-utils.mjs';
let A,F,auth,db,cfUser=null,user=null,generation=0,dirty=0,ready=false,queue=Promise.resolve(),legacyStart=null;
const personal=new Set(['gk_fav','gk_recent','gk_feedback']);
const syncCopy={ps:'معلومات په دې وسیله کي خوندي دي؛ آنلاین ساتنه بیا وازمویئ.',fa:'اطلاعات در این دستگاه محفوظ است؛ همگام‌سازی را دوباره امتحان کنید.',ur:'معلومات اس آلے پر محفوظ ہیں؛ دوبارہ کوشش کریں۔',en:'Data is saved on this device. Please retry online sync.'};
const extra={
 ps:{independent:'مستقل غزالي حساب فعال دئ',activate:'مستقل حساب فعال کړه',password:'نوی پاسورډ (لږ تر لږه ۸ توري)',confirm:'پاسورډ بیا ولیکئ',verify:'لومړی ایمیل تایید او بیا ننوتل وکړئ.',photo:'د مستقل حساب له لارې د عکس لېږل لا فعال نه دي. متن لېږلای سئ.',reset:'د مستقل پاسورډ بیا ترلاسه کول لا فعال نه دي.',close:'لغوه'},
 fa:{independent:'حساب مستقل غزالی فعال است',activate:'فعال‌سازی حساب مستقل',password:'رمز جدید (حداقل ۸ نویسه)',confirm:'تکرار رمز',verify:'ابتدا ایمیل را تایید و دوباره وارد شوید.',photo:'ارسال عکس از حساب مستقل هنوز فعال نیست.',reset:'بازیابی رمز مستقل هنوز فعال نیست.',close:'لغو'},
 ur:{independent:'آزاد غزالی اکاؤنٹ فعال ہے',activate:'آزاد اکاؤنٹ فعال کریں',password:'نیا پاس ورڈ (کم از کم ۸ حروف)',confirm:'پاس ورڈ دوبارہ لکھیں',verify:'پہلے ای میل کی تصدیق کرکے دوبارہ داخل ہوں۔',photo:'آزاد اکاؤنٹ سے تصویر بھیجنا ابھی دستیاب نہیں۔',reset:'آزاد پاس ورڈ کی بازیابی ابھی فعال نہیں۔',close:'منسوخ'},
 en:{independent:'Independent Ghazali account active',activate:'Activate independent account',password:'New password (at least 8 characters)',confirm:'Repeat password',verify:'Verify your email and sign in again first.',photo:'Photo upload for independent accounts is not yet enabled.',reset:'Independent password recovery is not yet enabled.',close:'Cancel'}
};
const tx=()=>extra[lang]||extra.en;
const api=async(path,body)=>{
 const options={credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)};
 if(body!==undefined)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let response;try{response=await fetch('/v1/'+path,options)}catch{throw Object.assign(Error('network'),{code:'network'})}
 let data;try{data=await response.json()}catch{throw Object.assign(Error('network'),{code:'network'})}
 if(!response.ok)throw Object.assign(Error(data.error||'failed'),{code:data.error||'failed',status:response.status});return data;
};
const normalized=u=>u?{...u,uid:u.legacyUid||u.id,isAnonymous:false}:null;
window.gkStorageKey=k=>personal.has(k)?accountKey(k,user?.uid):k;
function localRead(k){try{return JSON.parse(localStorage.getItem(window.gkStorageKey(k))||'[]')}catch{return []}}
function localWrite(k,v){try{localStorage.setItem(window.gkStorageKey(k),JSON.stringify(v))}catch{}}
function state(message='',failed=false){
 if(!failed)window.gkAuthCode='';
 const u=cfUser||auth?.currentUser||null;
 window.gkCloudflareUser=cfUser;
 window.receiveAccountState(true,!!auth&&!cfUser,!!u,u?.email||'',failed,u?.displayName||'',!!u?.emailVerified,message);
}
function syncError(){if(typeof toast==='function')toast(syncCopy[lang]||syncCopy.en)}
function snapshot(){return {favorites:encodeHerbs(fav,H),recent:encodeHerbs(recentHerbs,H).slice(0,3)}}
function save(){
 if(!user)return;dirty++;if(!ready)return;
 const uid=user.uid,epoch=generation,data=snapshot(),isCF=!!cfUser;
 queue=queue.catch(()=>{}).then(async()=>{
  if(epoch!==generation||user?.uid!==uid)return;
  try{if(isCF)await api('account/preferences',data);else await F.setDoc(F.doc(db,'users',uid,'private','preferences'),{...data,updatedAt:F.serverTimestamp()})}catch{if(epoch===generation)syncError()}
 });
}
window.gkSavePreferences=save;
async function changed(u){
 const epoch=++generation;user=u;window.gkWebUser=u;ready=false;dirty=0;
 const valid=x=>Array.isArray(x)?x.filter((i,j)=>Number.isInteger(i)&&H[i]&&x.indexOf(i)===j):[];
 fav=valid(localRead('gk_fav'));recentHerbs=valid(localRead('gk_recent')).slice(0,3);
 if(window.receiveProfile)window.receiveProfile({});
 state();render();if(!u)return;
 try{
  let profile={},preferences=null;
  if(cfUser){const result=await api('account/profile');profile=result.profile||{};if(Object.keys(result.preferences||{}).length)preferences=result.preferences;}
  else{
   const [p,r]=await Promise.all([F.getDoc(F.doc(db,'users',u.uid,'private','profile')),F.getDoc(F.doc(db,'users',u.uid,'private','preferences'))]);
   profile=p.exists()?p.data():{};preferences=r.exists()?r.data():null;
  }
  if(epoch!==generation)return;
  if(window.receiveProfile)window.receiveProfile(profile);
  if(preferences&&!dirty){fav=decodeHerbs(preferences.favorites,H);recentHerbs=decodeHerbs(preferences.recent,H).slice(0,3);localWrite('gk_fav',fav);localWrite('gk_recent',recentHerbs);render()}
  ready=true;if(dirty||!preferences)save();
 }catch{if(epoch===generation){ready=true;syncError()}}
}
async function action(fn,success){try{await fn();state(success)}catch(e){window.gkAuthCode=e?.code||'';const c=e?.code||'';state(c.startsWith('auth/')||c.startsWith('app/')?authError(c):authText()[c]?c:'failed',true);if(view==='usr'||view==='set')render()}}
function requireLegacy(){if(!auth?.currentUser)throw {code:'sign_in_required'};return auth.currentUser}
async function startLegacy(){
 if(auth)return auth;if(window.NativeAccount)return null;
 if(legacyStart)return legacyStart;
 legacyStart=(async()=>{
  if(!window.gkFirebase)await new Promise(resolve=>{const done=()=>{clearTimeout(timer);window.removeEventListener('gk-firebase-ready',done);resolve()};const timer=setTimeout(done,5000);window.addEventListener('gk-firebase-ready',done,{once:true})});
  if(!window.gkFirebase)throw {code:'network'};
  [A,F]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js')]);
  db=window.gkFirebase.db;auth=A.getAuth(window.gkFirebase.app);
  A.onAuthStateChanged(auth,u=>{if(!cfUser)changed(u)},()=>{if(!cfUser)state('failed',true)});
  A.getRedirectResult(auth).catch(()=>{});
  return auth;
 })();
 try{return await legacyStart}finally{legacyStart=null}
}
async function legacyMigrate(password,currentPassword='',forceReauth=false){
 let u=requireLegacy();
 await A.reload(u);u=requireLegacy();
 if(!u.emailVerified)throw {code:'email_verification_required'};
 let tokenResult=await u.getIdTokenResult(true);
 if(forceReauth||Date.now()-new Date(tokenResult.authTime).getTime()>480000){
  const originalUid=u.uid;
  if(u.providerData.some(p=>p.providerId==='google.com')){
   const provider=new A.GoogleAuthProvider();provider.setCustomParameters({login_hint:u.email||''});
   await A.reauthenticateWithPopup(u,provider);
  }else if(u.providerData.some(p=>p.providerId==='password')&&currentPassword){
   await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,currentPassword));
  }else throw {code:'auth/requires-recent-login'};
  u=requireLegacy();if(u.uid!==originalUid)throw {code:'auth/user-mismatch'};
  tokenResult=await u.getIdTokenResult(true);
 }
 const idToken=tokenResult.token;
 // Capture existing private data, but do not remove or overwrite the source.
 let profile={},preferences=null;
 try{const [p,r]=await Promise.all([F.getDoc(F.doc(db,'users',u.uid,'private','profile')),F.getDoc(F.doc(db,'users',u.uid,'private','preferences'))]);profile=p.exists()?p.data():{};preferences=r.exists()?r.data():null}catch{}
 const result=await api('account/migrate',{idToken,password});
 cfUser=normalized(result.user);
 try{if(profile.displayName||u.displayName)await api('account/profile',{...profile,displayName:profile.displayName||u.displayName||u.email});if(preferences)await api('account/preferences',{favorites:preferences.favorites||[],recent:preferences.recent||[]})}catch{syncError()}
 await changed(cfUser);
}
let serviceToken=null,serviceTokenPending=null;
window.gkGeminiAuthToken=async()=>{
 if(cfUser){
  const id=cfUser.id;
  if(serviceToken?.id===id&&serviceToken.expiresAt>Date.now()/1000+30)return serviceToken.token;
  if(!serviceTokenPending||serviceTokenPending.id!==id){
   const promise=api('account/service-token',{}).then(r=>{
    if(cfUser?.id!==id||!/^gk\.[a-f0-9]{64}$/.test(r.token))throw Error('sign_in_required');
    serviceToken={id,token:r.token,expiresAt:r.expiresAt};return r.token;
   }).finally(()=>{if(serviceTokenPending?.promise===promise)serviceTokenPending=null});
   serviceTokenPending={id,promise};
  }
  return serviceTokenPending.promise;
 }
 const current=auth?.currentUser;
 if(!current||current.isAnonymous||(cfUser&&cfUser.email.toLowerCase()!==current.email?.toLowerCase()))throw Error('sign_in_required');
 return current.getIdToken();
};
window.gkGeminiAccountRole=()=>user?'signed_in':'signed_out';
window.gkCloudflareUpload=async(x,file)=>{
 if(!cfUser)return false;
 if(file){toast(tx().photo);return false;}
 try{await api('feedback',{herbId:String(x.id||''),type:String(x.type||''),text:String(x.text||''),lang:String(lang||'ps')});return true}catch{return false}
};
window.gkUpload=window.gkUpload||window.gkCloudflareUpload;
window.gkSendFb=x=>{if(x&&!x.sent&&cfUser)window.gkCloudflareUpload(x,null)};
window.WebAccount={
 emailPassword(signup,email,password,name){return action(async()=>{
  if(!signup){
   try{const result=await api('account/login',{email,password});cfUser=normalized(result.user);await changed(cfUser);return}
   catch(e){if(e.status!==401)throw e}
   await startLegacy();const result=await A.signInWithEmailAndPassword(auth,email,password);
   // A recent verified Firebase sign-in can bootstrap an independent account.
   if(result.user.emailVerified&&password.length>=8){try{await legacyMigrate(password,password)}catch(e){if(e.status!==409&&e.status!==401)syncError()}}
   return;
  }
  // Temporary email verification bridge, until independent mail is configured.
  await startLegacy();let result;
  try{result=await A.createUserWithEmailAndPassword(auth,email,password)}catch(e){
   if(e.code==='auth/email-already-in-use'){accountMode='login';authDraftEmail=email;throw e}
   throw e;
  }
  try{await A.updateProfile(result.user,{displayName:name})}catch{throw {code:'app/profile_incomplete'}}
  try{await A.sendEmailVerification(result.user)}catch{throw {code:'app/verification_failed'}}
 },signup?'verification_sent':'signed_in')},
 google(){return action(async()=>{await startLegacy();const provider=new A.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});try{await A.signInWithPopup(auth,provider)}catch(e){if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'){await A.signInWithRedirect(auth,provider);return}throw e}},'signed_in')},
 saveProfile(p){return action(async()=>{
  if(cfUser){const result=await api('account/profile',p);cfUser={...cfUser,displayName:result.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(result.profile);return}
  const u=requireLegacy(),data={displayName:String(p.displayName||'').trim().slice(0,60),occupation:String(p.occupation||''),organization:String(p.organization||'').trim().slice(0,80),province:String(p.province||'').slice(0,40),phone:String(p.phone||'').trim().slice(0,20),updatedAt:F.serverTimestamp()};
  await A.updateProfile(u,{displayName:data.displayName});await F.setDoc(F.doc(db,'users',u.uid,'private','profile'),data);if(window.receiveProfile)window.receiveProfile(data);
 },'profile_ok')},
 resetPassword(email){return action(async()=>{await startLegacy();try{await A.sendPasswordResetEmail(auth,email)}catch(e){if(e.code!=='auth/user-not-found')throw e}},'reset_sent')},
 updateName(name){return action(async()=>{if(cfUser){const r=await api('account/profile',{...(window.gkProfile||{}),displayName:name});cfUser={...cfUser,displayName:r.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(r.profile)}else await A.updateProfile(requireLegacy(),{displayName:name})},'profile_saved')},
 verifyEmail(){return action(async()=>{if(!cfUser)await A.sendEmailVerification(requireLegacy())},'verification_sent')},
 refresh(){return action(async()=>{if(cfUser){const r=await api('account/me');cfUser=normalized(r.user);await changed(cfUser)}else await A.reload(requireLegacy())},'refreshed')},
 signOut(){return action(async()=>{if(cfUser)await api('account/logout',{});if(auth?.currentUser)await A.signOut(auth);cfUser=null;serviceToken=null;serviceTokenPending=null;await changed(null)},'signed_out')}
};
window.gkIndependentAccountCard=function(){
 if(window.NativeAccount||!user)return '';
 const t=tx();return '<section class="a2-card">'+(cfUser?'<p>'+esc(t.independent)+'</p>':'<button type="button" class="a2-ghost" onclick="gkActivateIndependent()">'+esc(t.activate)+'</button>')+'</section>';
};
window.gkActivateIndependent=function(){
 if(cfUser||!auth?.currentUser)return;
 if(!auth.currentUser.emailVerified){toast(tx().verify);return}
 const t=tx(),dlg=document.createElement('dialog');dlg.className='a2-card';dlg.style.cssText='box-sizing:border-box;max-width:90vw;width:380px;padding:24px;border-radius:18px;background:#214f40;color:#fff;border:1px solid #597969;max-height:85vh;overflow:auto';
 const form=document.createElement('form');form.className='a2-form';
 const local=({ps:{old:'د پخواني حساب پاسورډ (که اړتیا وي)',recent:'د حساب د امنیت لپاره د پخواني پاسورډ تصدیق اړین دی. که په Google ننوتلي یاست، د Google کړکۍ به خلاصه سي.',busy:'د حساب خوندي انتقال روان دی…',exists:'مستقل حساب له مخکي موجود دی؛ په خپل مستقل پاسورډ ننوځئ.'},fa:{old:'رمز حساب قبلی (در صورت نیاز)',recent:'برای انتقال، رمز قبلی را تایید کنید یا دوباره با Google وارد شوید.',busy:'انتقال امن حساب…',exists:'حساب مستقل موجود است؛ با رمز مستقل وارد شوید.'},ur:{old:'پرانے اکاؤنٹ کا پاس ورڈ (اگر ضروری ہو)',recent:'منتقلی کے لیے پرانا پاس ورڈ یا Google کی تصدیق ضروری ہے۔',busy:'اکاؤنٹ محفوظ طریقے سے منتقل ہو رہا ہے…',exists:'آزاد اکاؤنٹ پہلے سے موجود ہے؛ اس کے پاس ورڈ سے داخل ہوں۔'},en:{old:'Previous account password (if needed)',recent:'Confirm your previous password or reauthenticate with Google.',busy:'Securely transferring your account…',exists:'Independent account already exists; sign in with its password.'}})[lang]||{old:'Previous account password (if needed)',recent:'Please reauthenticate.',busy:'Transferring account…',exists:'Independent account already exists.'};
 if(!auth.currentUser.providerData.some(p=>p.providerId==='google.com')&&auth.currentUser.providerData.some(p=>p.providerId==='password')){
  const label=document.createElement('label');label.textContent=local.old;label.style.display='block';const old=document.createElement('input');old.type='password';old.name='currentPassword';old.autocomplete='current-password';old.maxLength=128;old.style.cssText='display:block;width:100%;box-sizing:border-box;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #597969;background:#153b30;color:white';label.append(old);form.append(label);
 }
 for(const [name,label] of [['password',t.password],['confirm',t.confirm]]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type='password';input.name=name;input.minLength=8;input.maxLength=128;input.required=true;input.autocomplete='new-password';l.style.display='block';input.style.cssText='display:block;width:100%;box-sizing:border-box;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #597969;background:#153b30;color:white';l.append(input);form.append(l)}
 const submit=document.createElement('button');submit.type='submit';submit.className='a2-cta';submit.textContent=t.activate;form.append(submit);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='a2-ghost';cancel.textContent=t.close;cancel.onclick=()=>dlg.close();form.append(cancel);
 const note=document.createElement('p');note.setAttribute('role','status');form.append(note);let forceReauth=false;
 form.onsubmit=async e=>{e.preventDefault();if(form.elements.password.value!==form.elements.confirm.value){note.textContent=authText().mismatch;return}submit.disabled=true;note.textContent=local.busy;try{await legacyMigrate(form.elements.password.value,form.elements.currentPassword?.value||'',forceReauth);dlg.close()}catch(e){forceReauth=e.code==='legacy_recent_login_required'||e.code==='invalid_legacy_token'||e.code==='auth/requires-recent-login';note.textContent=(e.code==='email_verification_required'?t.verify:e.status===409?local.exists:e.code==='legacy_verifier_unavailable'?({ps:'د Google تصدیق خدمت ته اتصال ونه سو؛ بیا هڅه وکړئ.',fa:'ارتباط با سرویس تایید Google برقرار نشد.',ur:'Google تصدیق سروس سے رابطہ نہیں ہوا۔',en:'Google verification service could not be reached.'}[lang]||'Verification unavailable'):forceReauth?local.recent:e.code?.startsWith('auth/')?(authText()[authError(e.code)]||local.recent):authText().failed)+' ('+(e.code||'unknown')+')';submit.disabled=false}};
 dlg.append(form);document.body.append(dlg);dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();
};
async function boot(){
 if(window.NativeAccount)return;
 try{const r=await api('account/me');if(r.user){cfUser=normalized(r.user);await changed(cfUser);startLegacy().catch(()=>{});return}}catch{}
 state();try{await startLegacy();state()}catch{}
}
window.addEventListener('gk-firebase-ready',()=>{startLegacy().catch(()=>{})});
boot();
