(function(){
 'use strict';
 const labels={
  ps:['مسلکي حساب','د فارماکوپیا مسلکي کتابتون ته د لاسرسي غوښتنلیک','لومړی خپل غزالي حساب ته ننوځئ.','د نوي غوښتنلیک لپاره دا معلومات ولیکئ. د اپ مدیر یې ګوري.','بشپړ نوم','طبي تخصص','د مسلکي جواز شمېره','اداره یا کلینیک (اختیاري)','غوښتنلیک ولېږئ','د مسلکي حساب حالت کتل کېږي…','غوښتنلیک لېږل کېږي…','غوښتنلیک د مدیر د تایید په انتظار دی.','مسلکي لاسرسی تایید سوی.','غوښتنلیک نه دی منل سوی.','مسلکي لاسرسی بند سوی.','حالت تازه کړئ','مسلکي کتابتون پرانیزئ','اړین معلومات بشپړ کړئ.','د غوښتنلیک لپاره مو ایمیل باید تایید وي.','غوښتنه بشپړه نه سوه. انټرنېټ وګورئ او بیا هڅه وکړئ.','دا فورم د غزالي له ویب حساب سره کار کوي.','بیا حساب ته ننوځئ.'],
  fa:['حساب حرفه‌ای','درخواست دسترسی به کتابخانهٔ حرفه‌ای فارماکوپیا','ابتدا وارد حساب غزالی شوید.','اطلاعات درخواست را وارد کنید. مدیر برنامه آن را بررسی می‌کند.','نام کامل','تخصص طبی','شمارهٔ مجوز حرفه‌ای','اداره یا کلینیک (اختیاری)','ارسال درخواست','وضعیت حساب بررسی می‌شود…','درخواست در حال ارسال است…','درخواست در انتظار تأیید مدیر است.','دسترسی حرفه‌ای تأیید شد.','درخواست پذیرفته نشد.','دسترسی حرفه‌ای لغو شده است.','تازه‌سازی وضعیت','باز کردن کتابخانهٔ حرفه‌ای','معلومات الزامی را تکمیل کنید.','برای ارسال درخواست، ایمیل شما باید تأیید شده باشد.','درخواست تکمیل نشد. اینترنت را بررسی و دوباره تلاش کنید.','این فرم با حساب وب غزالی کار می‌کند.','دوباره وارد حساب شوید.'],
  ur:['پیشہ ورانہ اکاؤنٹ','فارماکوپیا کی پیشہ ورانہ لائبریری تک رسائی کی درخواست','پہلے غزالی اکاؤنٹ میں لاگ اِن کریں۔','درخواست کی معلومات درج کریں۔ ایپ کا منتظم ان کا جائزہ لے گا۔','پورا نام','طبی تخصص','پیشہ ورانہ لائسنس نمبر','ادارہ یا کلینک (اختیاری)','درخواست بھیجیں','اکاؤنٹ کی حیثیت چیک ہو رہی ہے…','درخواست بھیجی جا رہی ہے…','درخواست منتظم کی منظوری کی منتظر ہے۔','پیشہ ورانہ رسائی منظور ہو گئی۔','درخواست منظور نہیں ہوئی۔','پیشہ ورانہ رسائی منسوخ ہو گئی۔','حیثیت تازہ کریں','پیشہ ورانہ لائبریری کھولیں','لازمی معلومات درج کریں۔','درخواست بھیجنے کے لیے آپ کی ای میل تصدیق شدہ ہونی چاہیے۔','درخواست مکمل نہ ہو سکی۔ انٹرنیٹ دیکھیں اور دوبارہ کوشش کریں۔','یہ فارم غزالی کے ویب اکاؤنٹ کے ساتھ کام کرتا ہے۔','دوبارہ اکاؤنٹ میں لاگ اِن کریں۔'],
  en:['Professional account','Request access to the professional Pharmacopoeia library','Sign in to your Ghazali account first.','Enter your details for review by the app administrator.','Full name','Medical specialty','Professional licence number','Institution or clinic (optional)','Send application','Checking professional access…','Sending application…','Your application is awaiting administrator review.','Professional access is approved.','Your application was not approved.','Professional access has been revoked.','Refresh status','Open professional library','Complete the required fields.','Your email must be verified before applying.','The request didn’t complete. Check your connection and try again.','This form works with a Ghazali web account.','Sign in to your account again.']
 };
 const copy=()=>labels[lang]||labels.en;
 const outcomes={pending:11,approved:12,rejected:13,revoked:14};
 let key='',status='idle',activity='',revision=0,problem=0,draft={},resume=false;
 const userKey=()=>window.gkCloudflareUser?.id||'';
 function syncUser(){
  const next=userKey();
  if(next!==key){key=next;revision++;status='idle';activity='';problem=0;draft={}}
  return key;
 }
 function paint(){if(view==='pro')render()}
 function errorIndex(e){
  if(e?.status===401)return 21;
  if(e?.code==='email_verification_required')return 18;
  if(e?.code==='professional_details_required')return 17;
  return 19;
 }
 async function request(body){
  if(!syncUser()||activity||typeof window.gkProfessionalRequest!=='function')return;
  const token=++revision;
  activity=body?'submit':'check';problem=0;paint();
  try{
   const result=await window.gkProfessionalRequest(body);
   if(token!==revision||userKey()!==key)return;
   if(!['not_requested','pending','approved','rejected','revoked'].includes(result?.status))throw Error('status');
   status=result.status;
   if(status!=='not_requested')draft={};
  }catch(e){
   if(token!==revision||userKey()!==key)return;
   problem=errorIndex(e);
   if(!body)status='unavailable';
  }finally{
   if(token===revision&&userKey()===key){activity='';paint()}
  }
 }
 const captions={ps:'د فارماکوپیا لاسرسي غوښتنلیک او حالت',fa:'درخواست و وضعیت دسترسی به فارماکوپیا',ur:'فارماکوپیا تک رسائی کی درخواست اور حیثیت',en:'Apply for Pharmacopoeia access or check status'};
 window.gkProTitle=()=>copy()[0];
 window.gkProDesc=()=>captions[lang]||captions.en;
 window.gkProEntry=()=>'<button type="button" class="gk-pro-entry" onclick="openProfessionalAccount()" aria-label="'+esc(window.gkProTitle())+'" aria-describedby="gk-pro-caption"><span class="gk-pro-icon">'+a2svg(A2.job)+'</span><span class="gk-pro-copy"><strong>'+esc(window.gkProTitle())+'</strong><small id="gk-pro-caption">'+esc(window.gkProDesc())+'</small></span><span class="gk-pro-next" aria-hidden="true">'+a2svg('<path d="m9 6 6 6-6 6"/>')+'</span></button>';
 window.openProfessionalAccount=function(){syncUser();resume=false;go('pro');if(key)request()};
 window.gkProSignIn=function(){
  if(!accountReady)return;
  resume=true;accountMode='login';go('usr');
 };
 window.gkProSessionChanged=function(){
  const id=syncUser();
  if(resume&&id&&view==='usr'){
   resume=false;
   goBack();
   if(view!=='pro')go('pro');
   request();
  }else if(view==='pro'){
   if(id&&status==='idle'&&!activity)request();else paint();
  }else if(view!=='usr')resume=false;
 };
 window.gkRefreshProfessional=()=>request();
 window.gkSubmitProfessional=function(event){
  event.preventDefault();
  if(!syncUser()||activity||status!=='not_requested')return;
  const fields=event.currentTarget.elements;
  draft={};
  for(const [name,limit] of [['name',80],['specialty',80],['license',80],['organization',120]])draft[name]=fields.namedItem(name).value.trim().slice(0,limit);
  if(!draft.name||!draft.specialty||!draft.license){problem=17;paint();return}
  request(draft);
 };
 function field(name,label,symbol,required,max,autocomplete){
  const value=draft[name]??(name==='name'?accountDisplayName:'');
  return a2field('pro-'+name,name,esc(label),symbol,'dir="auto" maxlength="'+max+'" '+(autocomplete?'autocomplete="'+autocomplete+'" ':'')+(required?'required ':'')+'value="'+esc(value)+'"'+(activity?' disabled':''));
 }
 window.gkProPage=function(){
  const a=copy();
  syncUser();
  let body='';
  const refresh='<button type="button" class="a2-ghost" onclick="gkRefreshProfessional()">'+esc(a[15])+'</button>';
  if(!accountReady||activity==='check'||(key&&status==='idle'&&!problem&&typeof window.gkProfessionalRequest==='function')){
   body=gkLoadingMarkup(a[9]);
  }else if(!key){
   body='<p class="a2-intro">'+esc(accountSignedIn?a[20]:a[2])+'</p>'+(!accountSignedIn?'<button type="button" class="a2-cta" onclick="gkProSignIn()">'+esc(authText().login)+'</button>':'');
  }else if(status==='not_requested'){
   body='<p class="a2-intro">'+esc(a[3])+'</p><form class="a2-form" onsubmit="gkSubmitProfessional(event)" aria-busy="'+Boolean(activity)+'">'+
    field('name',a[4],'user',true,80,'name')+field('specialty',a[5],'job',true,80)+field('license',a[6],'lock',true,80)+field('organization',a[7],'org',false,120,'organization')+
    '<button type="submit" class="a2-cta"'+(activity?' disabled':'')+'>'+esc(a[8])+'</button></form>'+(activity?gkLoadingMarkup(a[10]):'');
  }else if(Object.hasOwn(outcomes,status)){
   body='<p class="a2-status" role="status">'+esc(a[outcomes[status]])+'</p>'+(status==='approved'?'<a class="a2-cta" href="mufrad-aza/index.html">'+esc(a[16])+'</a>':refresh);
  }else{
   body=refresh;
  }
  if(problem)body+='<p class="a2-status" role="alert">'+esc(a[problem])+'</p>'+(problem===21?'<button type="button" class="a2-ghost" onclick="gkProSignIn()">'+esc(authText().login)+'</button>':'');
  return bar(esc(a[0]))+'<div class="a2 gk-pro"><section class="a2-card"><h3>'+esc(a[1])+'</h3>'+body+'</section></div>';
 };
})();
