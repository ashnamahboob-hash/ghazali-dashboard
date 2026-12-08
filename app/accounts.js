// Independent Cloudflare account adapter.
import {accountKey,encodeHerbs,decodeHerbs,authError} from './account-utils.mjs';
let cfUser=null,user=null,generation=0,dirty=0,ready=false,queue=Promise.resolve();
const personal=new Set(['gk_fav','gk_recent','gk_feedback']);
const syncCopy={ps:'معلومات په دې وسیله کي خوندي دي؛ آنلاین ساتنه بیا وازمویئ.',fa:'اطلاعات در این دستگاه محفوظ است؛ همگام‌سازی را دوباره امتحان کنید.',ur:'معلومات اس آلے پر محفوظ ہیں؛ دوبارہ کوشش کریں۔',en:'Data is saved on this device. Please retry online sync.'};
const extra={
 ps:{signup:"د نوي حسابونو ایمیلي تایید لا نه دئ تنظیم سوی. د مالک حساب له خوندي اډمین پاڼې جوړېږي.",independent:'مستقل غزالي حساب فعال دئ',activate:'مستقل حساب فعال کړه',password:'نوی پاسورډ (لږ تر لږه ۸ توري)',confirm:'پاسورډ بیا ولیکئ',verify:'لومړی ایمیل تایید او بیا ننوتل وکړئ.',photo:'د مستقل حساب له لارې د عکس لېږل لا فعال نه دي. متن لېږلای سئ.',reset:'د مستقل پاسورډ بیا ترلاسه کول لا فعال نه دي.',close:'لغوه'},
 fa:{signup:"تأیید ایمیلی حساب‌های تازه هنوز تنظیم نشده است. حساب مالک از صفحه امن مدیر ساخته می‌شود.",independent:'حساب مستقل غزالی فعال است',activate:'فعال‌سازی حساب مستقل',password:'رمز جدید (حداقل ۸ نویسه)',confirm:'تکرار رمز',verify:'ابتدا ایمیل را تایید و دوباره وارد شوید.',photo:'ارسال عکس از حساب مستقل هنوز فعال نیست.',reset:'بازیابی رمز مستقل هنوز فعال نیست.',close:'لغو'},
 ur:{signup:"نئے اکاؤنٹ کے لیے ای میل تصدیق ابھی ترتیب نہیں دی گئی۔ مالک اکاؤنٹ محفوظ ایڈمن صفحے سے بنتا ہے۔",independent:'آزاد غزالی اکاؤنٹ فعال ہے',activate:'آزاد اکاؤنٹ فعال کریں',password:'نیا پاس ورڈ (کم از کم ۸ حروف)',confirm:'پاس ورڈ دوبارہ لکھیں',verify:'پہلے ای میل کی تصدیق کرکے دوبارہ داخل ہوں۔',photo:'آزاد اکاؤنٹ سے تصویر بھیجنا ابھی دستیاب نہیں۔',reset:'آزاد پاس ورڈ کی بازیابی ابھی فعال نہیں۔',close:'منسوخ'},
 en:{signup:"Email verification for new accounts is not configured yet. The owner account is created on the secured admin page.",independent:'Independent Ghazali account active',activate:'Activate independent account',password:'New password (at least 8 characters)',confirm:'Repeat password',verify:'Verify your email and sign in again first.',photo:'Photo upload for independent accounts is not yet enabled.',reset:'Independent password recovery is not yet enabled.',close:'Cancel'}
};
const tx=()=>extra[lang]||extra.en;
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
 window.receiveAccountState(true,false,!!u,u?.email||'',failed,u?.displayName||'',!!u?.emailVerified,message);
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
 if(file){toast(tx().photo);return false;}
 try{await api('feedback',{herbId:String(x.id||''),type:String(x.type||''),text:String(x.text||''),lang:String(lang||'ps')});return true}catch{return false}
};
window.gkUpload=window.gkCloudflareUpload;
window.gkSendFb=x=>{if(x&&!x.sent&&cfUser)window.gkCloudflareUpload(x,null)};
window.WebAccount={
 emailPassword(signup,email,password,name){return action(async()=>{
  if(signup)throw {code:'signup_unavailable'};
  const result=await api('account/login',{email,password});cfUser=normalized(result.user);await changed(cfUser);
 },signup?'verification_sent':'signed_in')},
 google(){return action(async()=>{throw {code:'signup_unavailable'}},'')},
 saveProfile(p){return action(async()=>{
  const result=await api('account/profile',p);cfUser={...cfUser,displayName:result.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(result.profile);
 },'profile_ok')},
 resetPassword(email){return action(async()=>{throw {code:'reset_unavailable'}},'')},
 updateName(name){return action(async()=>{const r=await api('account/profile',{...(window.gkProfile||{}),displayName:name});cfUser={...cfUser,displayName:r.profile.displayName};user=cfUser;window.gkWebUser=cfUser;if(window.receiveProfile)window.receiveProfile(r.profile)},'profile_saved')},
 verifyEmail(){return action(async()=>{throw {code:'verify_unavailable'}},'')},
 refresh(){return action(async()=>{const r=await api('account/me');cfUser=normalized(r.user);await changed(cfUser)},'refreshed')},
 signOut(){return action(async()=>{if(cfUser)await api('account/logout',{});cfUser=null;serviceToken=null;serviceTokenPending=null;await changed(null)},'signed_out')}
};
window.gkIndependentAccountCard=function(){if(window.NativeAccount||!cfUser)return '';return '<section class="a2-card"><p>'+esc(tx().independent)+'</p></section>';};
window.gkActivateIndependent=function(){};
async function boot(){if(window.NativeAccount)return;try{const r=await api('account/me');cfUser=normalized(r.user);await changed(cfUser)}catch{state()}}
boot();
