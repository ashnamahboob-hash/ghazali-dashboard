const root=document.documentElement;
const byId=id=>document.getElementById(id);
const gate=byId('professional-gate'),library=byId('professional-library'),status=byId('professional-status'),form=byId('professional-form'),login=byId('professional-login'),wait=byId('ph-wait');
const translations={
 ps:['د حکیمانو مسلکي کتابتون','برېښنالیک','پټ نوم','ننوتل','بشپړ نوم','طبي تخصص','د مسلکي جواز شمېره','اداره یا کلینیک (اختیاري)','غوښتنلیک ولېږئ','د غزالي اصلي حساب او کورپاڼه','لږ انتظار وکړئ…','لومړی خپل غزالي حساب ته ننوځئ.','د مسلکي لاسرسي غوښتنلیک بشپړ کړئ.','غوښتنلیک د مدیر د تایید په انتظار دی.','غوښتنلیک نه دی منل سوی.','مسلکي لاسرسی بند سوی.','آنلاین تایید ونه سو. انټرنېټ وګورئ او پاڼه بیا خلاصه کړئ.','ننوتل بریالي نه سول. ایمیل او پاسورډ وګورئ.','غوښتنلیک ثبت نه سو. معلومات او اتصال وګورئ.','کتابتون خلاص نه سو. پاڼه بیا تازه کړئ.'],
 fa:['کتابخانهٔ حرفه‌ای حکیمان','ایمیل','رمز عبور','ورود','نام کامل','تخصص طبی','شمارهٔ مجوز حرفه‌ای','اداره یا کلینیک (اختیاری)','ارسال درخواست','حساب و صفحهٔ اصلی غزالی','لطفاً منتظر بمانید…','ابتدا وارد حساب غزالی شوید.','درخواست دسترسی حرفه‌ای را تکمیل کنید.','درخواست در انتظار تأیید مدیر است.','درخواست پذیرفته نشد.','دسترسی حرفه‌ای لغو شده است.','تأیید آنلاین انجام نشد. اینترنت را بررسی کنید و صفحه را دوباره باز کنید.','ورود ناموفق بود. ایمیل و رمز را بررسی کنید.','درخواست ثبت نشد. اطلاعات و اتصال را بررسی کنید.','کتابخانه باز نشد. صفحه را تازه کنید.'],
 ur:['حکیموں کی پیشہ ورانہ لائبریری','ای میل','پاس ورڈ','لاگ اِن','پورا نام','طبی تخصص','پیشہ ورانہ لائسنس نمبر','ادارہ یا کلینک (اختیاری)','درخواست بھیجیں','غزالی اکاؤنٹ اور ہوم پیج','براہِ کرم انتظار کریں…','پہلے غزالی اکاؤنٹ میں لاگ اِن کریں۔','پیشہ ورانہ رسائی کی درخواست مکمل کریں۔','درخواست منتظم کی منظوری کی منتظر ہے۔','درخواست منظور نہیں ہوئی۔','پیشہ ورانہ رسائی منسوخ ہو گئی۔','آن لائن تصدیق نہیں ہو سکی۔ انٹرنیٹ دیکھیں اور صفحہ دوبارہ کھولیں۔','لاگ اِن ناکام ہوا۔ ای میل اور پاس ورڈ چیک کریں۔','درخواست درج نہیں ہوئی۔ معلومات اور کنکشن دیکھیں۔','لائبریری نہیں کھلی۔ صفحہ تازہ کریں۔'],
 en:['Professional Pharmacopoeia library','Email','Password','Sign in','Full name','Medical specialty','Professional licence number','Institution or clinic (optional)','Send application','Ghazali account and home','Please wait…','Sign in to your Ghazali account first.','Complete the application for professional access.','Your application is awaiting administrator review.','Your application was not approved.','Professional access has been revoked.','Online verification failed. Check your connection and reopen the page.','Sign-in failed. Check your email and password.','The application wasn’t saved. Check your details and connection.','The library didn’t open. Reload the page.']
};
let lang='ps';
try{const saved=localStorage.getItem('gk_lang');if(Object.hasOwn(translations,saved))lang=saved}catch{}
const copy=translations[lang];
root.lang=lang;root.dir=lang==='en'?'ltr':'rtl';
const fields=['title','email','password','login','name','specialty','license','organization','submit','back'];
document.querySelectorAll('[data-ph-copy]').forEach(el=>{const i=fields.indexOf(el.dataset.phCopy);if(i>=0)el.textContent=copy[i]});
wait.setAttribute('aria-label',copy[10]);
let busy=false,allowed=false,reader=null;
function waiting(on){
 root.toggleAttribute('data-pharma-loading',on);
 gate.inert=on||gate.hidden;
 library.inert=on||library.hidden;
 wait.hidden=!on;
}
function showGate(message,{signIn=false,apply=false}={}){
 gate.hidden=false;library.hidden=true;login.hidden=!signIn;form.hidden=!apply;
 library.inert=true;
 status.textContent=message;
 if(allowed){
  // Clear the previously loaded private reader if access is no longer valid.
  allowed=false;
  location.reload();
 }
}
async function api(path,data){
 const options={credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)};
 if(data!==undefined)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const response=await fetch('/v1/account/'+path,options);
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'error');
 return result;
}
function readLibrary(){
 if(reader)return reader;
 reader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const event='gk:pharma-reader-ready';
  const timeout=setTimeout(()=>finish(false),12000);
  function finish(ok){
   clearTimeout(timeout);
   window.removeEventListener(event,ready);
   if(ok){resolve();return}
   script.remove();
   reject(Error('reader'));
  }
  function ready(){finish(true)}
  window.addEventListener(event,ready,{once:true});
  script.addEventListener('error',()=>finish(false),{once:true});
  script.src='./app.js?v=30';
  document.body.append(script);
 });
 return reader;
}
async function check(){
 const {user}=await api('me');
 if(!user){showGate(copy[11],{signIn:true});return}
 const {status:state}=await api('professional');
 if(state==='approved'){
  try{await readLibrary()}catch{showGate(copy[19]);return}
  allowed=true;gate.hidden=true;library.hidden=false;return;
 }
 const index={not_requested:12,pending:13,rejected:14,revoked:15};
 showGate(copy[Object.hasOwn(index,state)?index[state]:16],{apply:state==='not_requested'});
}
// Only blocking user-visible work gets the full-screen loader. Background checks do not flash it.
async function run({blocking=false,action=null,error=16}={}){
 if(busy)return;
 busy=true;
 if(blocking)waiting(true);
 try{
  if(action)await action();
  await check();
 }catch{
  if(action){status.textContent=copy[error]}
  else showGate(copy[error]);
 }finally{
  busy=false;waiting(false);
 }
}
login.addEventListener('submit',e=>{
 e.preventDefault();
 run({blocking:true,error:17,action:async()=>{
  await api('login',{email:login.elements.email.value.trim(),password:login.elements.password.value});
  login.reset();
 }});
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 run({blocking:true,error:18,action:async()=>{
  const payload={};
  for(const k of ['name','specialty','license','organization'])payload[k]=form.elements[k].value.trim();
  await api('professional',payload);
 }});
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});
window.addEventListener('focus',()=>run());
setInterval(()=>{if(!document.hidden)run()},60000);
run({blocking:true});
