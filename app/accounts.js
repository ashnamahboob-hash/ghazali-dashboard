// Independent Cloudflare account adapter.
import {accountKey,encodeHerbs,decodeHerbs,authError} from './account-utils.mjs';
let cfUser=null,user=null,generation=0,dirty=0,ready=false,googleEnabled=false,queue=Promise.resolve();
const personal=new Set(['gk_fav','gk_recent','gk_feedback']);
const syncCopy={ps:'معلومات په دې وسیله کي خوندي دي؛ آنلاین ساتنه بیا وازمویئ.',fa:'اطلاعات در این دستگاه محفوظ است؛ همگام‌سازی را دوباره امتحان کنید.',ur:'معلومات اس آلے پر محفوظ ہیں؛ دوبارہ کوشش کریں۔',en:'Data is saved on this device. Please retry online sync.'};
const feedbackPhotoUnavailable={
 ps:'د نظر لپاره اوس یوازې متن لېږلای سئ.',
 fa:'در حال حاضر می‌توانید نظر را فقط به‌صورت متن بفرستید.',
 ur:'فی الحال رائے صرف متن کی صورت میں بھیج سکتے ہیں۔',
 en:'Feedback currently supports text only.'
};
const api=async(path,body)=>{
 const options={credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)};
 if(body!==undefined)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let response;try{response=await fetch('/v1/'+path,options)}catch{throw Object.assign(Error('network'),{code:'network'})}
 let data;try{data=await response.json()}catch{throw Object.assign(Error('network'),{code:'network'})}
 if(!response.ok)throw Object.assign(Error(data.error||'failed'),{code:data.error||'failed',status:response.status});return data;
};
window.gkProfessionalRequest=body=>api('account/professional',body);
const normalized=u=>u?{...u,uid:u.legacyUid||u.id,isAnonymous:false}:null;
window.gkStorageKey=k=>personal.has(k)?accountKey(k,user?.uid):k;
function localRead(k){try{return JSON.parse(localStorage.getItem(window.gkStorageKey(k))||'[]')}catch{return []}}
function localWrite(k,v){try{localStorage.setItem(window.gkStorageKey(k),JSON.stringify(v))}catch{}}
function state(message='',failed=false){
 if(!failed)window.gkAuthCode='';
 const u=cfUser;
 window.gkCloudflareUser=cfUser;
 window.receiveAccountState(true,googleEnabled,!!u,u?.email||'',failed,u?.displayName||'',!!u?.emailVerified,message);
}
function syncError(){if(typeof toast==='function')toast(syncCopy[lang]||syncCopy.en)}
function snapshot(){return {favorites:encodeHerbs(fav,H),recent:encodeHerbs(recentHerbs,H).slice(0,3)}}
function save(){
 if(!user)return;dirty++;if(!ready)return;
 const uid=user.uid,epoch=generation,data=snapshot();
 queue=queue.catch(()=>{}).then(async()=>{
  if(epoch!==generation||user?.uid!==uid)return;
  try{await api('account/preferences',data)}catch{if(epoch===generation)syncError()}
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
  const result=await api('account/profile');profile=result.profile||{};if(Object.keys(result.preferences||{}).length)preferences=result.preferences;
  if(epoch!==generation)return;
  if(window.receiveProfile)window.receiveProfile(profile);
  if(preferences&&!dirty){fav=decodeHerbs(preferences.favorites,H);recentHerbs=decodeHerbs(preferences.recent,H).slice(0,3);localWrite('gk_fav',fav);localWrite('gk_recent',recentHerbs);render()}
  ready=true;if(dirty||!preferences)save();
 }catch{if(epoch===generation){ready=true;syncError()}}
}
async function action(fn,success){try{await fn();state(success)}catch(e){const c=e?.code||'';window.gkAuthCode=['signup_unavailable','reset_unavailable','verify_unavailable'].includes(c)?'':c;state(['signup_unavailable','reset_unavailable','verify_unavailable'].includes(c)?c:c.startsWith('auth/')||c.startsWith('app/')?authError(c):authText()[c]?c:'failed',true);if(view==='usr'||view==='set')render()}}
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
 throw Error('sign_in_required');
};
window.gkGeminiAccountRole=()=>user?'signed_in':'signed_out';
window.gkCloudflareUpload=async(x,file)=>{
 if(!cfUser)return false;
 if(file){toast(feedbackPhotoUnavailable[lang]||feedbackPhotoUnavailable.en);return false;}
 try{await api('feedback',{herbId:String(x.id||''),type:String(x.type||''),text:String(x.text||''),lang:String(lang||'ps')});return true}catch{return false}
};
window.gkUpload=window.gkCloudflareUpload;
window.gkSendFb=x=>{if(x&&!x.sent&&cfUser)window.gkCloudflareUpload(x,null)};
window.WebAccount={
 emailPassword(signup,email,password,name){return action(async()=>{
  if(signup)throw {code:'signup_use_google'};
  const result=await api('account/login',{email,password});cfUser=normalized(result.user);await changed(cfUser);
 },signup?'verification_sent':'signed_in')},
 google(){if(googleEnabled)location.assign('/v1/account/google/start')},
 saveProfile(p){return action(async()=>{
  const result=await api('account/profile',p);cfUser={...cfUser,displayName:result.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(result.profile);
 },'profile_ok')},
 resetPassword(email){return action(async()=>{await api('account/reset',{email,lang})},'reset_sent')},
 updateName(name){return action(async()=>{const r=await api('account/profile',{...(window.gkProfile||{}),displayName:name});cfUser={...cfUser,displayName:r.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(r.profile)},'profile_saved')},
 verifyEmail(){return action(async()=>{throw {code:'verify_unavailable'}},'')},
 refresh(){return action(async()=>{const r=await api('account/me');cfUser=normalized(r.user);await changed(cfUser)},'refreshed')},
 deleteAccount(){return action(async()=>{
  const uid=cfUser?.uid;if(!uid)throw {code:'sign_in_required'};
  await api('account/delete',{confirm:true});
  for(const k of personal){try{localStorage.removeItem(accountKey(k,uid))}catch{}}
  cfUser=null;serviceToken=null;serviceTokenPending=null;
  accountMode='login';authDraftEmail='';authDraftName='';
  await changed(null);
 },'account_deleted')},
 signOut(){return action(async()=>{if(cfUser)await api('account/logout',{});cfUser=null;serviceToken=null;serviceTokenPending=null;await changed(null)},'signed_out')}
};
async function boot(){
 if(window.NativeAccount)return;
 const url=new URL(location.href), outcome=url.searchParams.get('account');
 if(['google_ok','google_failed','google_cancelled','google_existing','google_unavailable'].includes(outcome)){
  url.searchParams.delete('account');history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 const probe=api('account/google/status').then(r=>{googleEnabled=r.enabled===true;state()}).catch(()=>{});
 try{const r=await api('account/me');cfUser=normalized(r.user);await changed(cfUser)}catch{state()}
 await probe;
 if(outcome==='google_ok'&&cfUser){go('usr');return;}
 if(['google_ok','google_failed','google_cancelled','google_existing','google_unavailable'].includes(outcome)){
  accountMode='login';go('usr');state(outcome==='google_ok'?'google_failed':outcome,true);
 }
}
boot();
