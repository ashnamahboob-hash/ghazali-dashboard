(function(){
I.info='<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>';
I.refresh='<path d="M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12 0l2 5M4 12l2 5a7 7 0 0 0 12 0"/>';
const rows={
ps:['زما حساب','ننوتل','نوی حساب','د اپ تنظیمات','ژبه','بڼه او د لیک اندازه','زما سیمه','ولایت','ولسوالي — نوم ولیکئ','خوندي کول','خوندي سو','زما اوسنی ځای','ځای معلومېږي…','ځای نه سي معلومېدلای؛ اجازه او GPS وګورئ، یا سیمه په لاس وټاکئ.','GPS په دې اپ کي نه دئ موجود؛ سیمه په لاس وټاکئ.','ځای پاکول','ستاسي سیمه یوازې په دې وسیله کي ساتل کېږي. GPS اختیاري دئ؛ په شالید کي تعقیب نه کېږي او د پېژندنې خدمت ته نه لېږل کېږي.','معلومات او مرسته','د اپ په اړه او نظر رالېږل','د ښه عکس لارښود','روښانه عکس واخلئ؛ یو بوټی په چوکاټ کي وساتئ. پاڼه، ګل یا مېوه له نږدې وښیاست. تت عکس او د لمر مستقیم انعکاس مه کاروئ.','سرچینې','د کتاب او اضافي سرچینو لینکونه د هر مدخل په پای کي دي. د سیمې له مخې تایید شوي بوټي لا نه دي بشپړ شوي.','د معلوماتو تازه کول','وروستی بریالی تازه کېدل','لا نه دئ ثبت شوی','د ځای محرمیت','د ویب بڼې نسخه','پروفایل','انټرنټ نشته؛ ساتل شوي معلومات کارول کېږي.','د سیمې ټاکل اختیاري دي.','د GPS موقعیت','د ځای ساتل ناکام سول.'],
fa:['حساب من','ورود','ثبت‌نام','تنظیمات برنامه','زبان','ظاهر و اندازه متن','منطقه من','ولایت','ولسوالی — نام را بنویسید','ذخیره','ذخیره شد','موقعیت فعلی من','در حال یافتن موقعیت…','موقعیت یافت نشد؛ اجازه و GPS را بررسی کنید یا دستی وارد کنید.','GPS در این برنامه در دسترس نیست؛ منطقه را دستی وارد کنید.','پاک کردن موقعیت','منطقه فقط در این دستگاه ذخیره می‌شود. GPS اختیاری است؛ ردیابی پس‌زمینه ندارد و به سرویس شناسایی ارسال نمی‌شود.','معلومات و راهنما','درباره برنامه و ارسال نظر','راهنمای عکس مناسب','عکس روشن بگیرید و فقط یک گیاه را در کادر قرار دهید. برگ، گل یا میوه را از نزدیک نشان دهید. از عکس تار و بازتاب مستقیم آفتاب پرهیز کنید.','منابع','لینک کتاب و منابع اضافی در پایان هر مدخل است. اطلاعات تاییدشده گیاهان هر منطقه هنوز کامل نیست.','تازه‌سازی معلومات','آخرین تازه‌سازی موفق','هنوز ثبت نشده','حریم خصوصی موقعیت','نسخه وب','پروفایل','اینترنت در دسترس نیست؛ اطلاعات ذخیره‌شده استفاده می‌شود.','انتخاب منطقه اختیاری است.','مختصات GPS','ذخیره موقعیت ناموفق بود.'],
ur:['میرا اکاؤنٹ','لاگ ان','رجسٹر','ایپ کی ترتیبات','زبان','تھیم اور متن کا سائز','میرا علاقہ','صوبہ','ضلع — نام لکھیں','محفوظ کریں','محفوظ ہوگیا','میرا موجودہ مقام','مقام تلاش ہو رہا ہے…','مقام نہیں ملا؛ اجازت اور GPS دیکھیں یا علاقہ خود لکھیں۔','اس ایپ میں GPS دستیاب نہیں؛ علاقہ خود لکھیں۔','مقام حذف کریں','علاقہ صرف اس آلے میں محفوظ ہوتا ہے۔ GPS اختیاری ہے؛ پس منظر میں نگرانی نہیں ہوتی اور مقام شناخت کی سروس کو نہیں بھیجا جاتا۔','معلومات اور مدد','ایپ کے بارے میں اور رائے','اچھی تصویر کی رہنمائی','روشن تصویر لیں اور ایک پودا فریم میں رکھیں۔ پتے، پھول یا پھل قریب سے دکھائیں۔ دھندلی تصویر اور سورج کی چمک سے بچیں۔','ذرائع','کتاب اور اضافی ذرائع کے لنک ہر اندراج کے آخر میں ہیں۔ علاقائی پودوں کی تصدیق شدہ معلومات ابھی مکمل نہیں۔','معلومات تازہ کریں','آخری کامیاب تازہ کاری','ابھی درج نہیں','مقام کی رازداری','ویب ورژن','پروفائل','انٹرنیٹ دستیاب نہیں؛ محفوظ معلومات استعمال ہو رہی ہیں۔','علاقہ منتخب کرنا اختیاری ہے۔','GPS مقام','مقام محفوظ نہیں ہوا۔'],
en:['My account','Log in','Register','App settings','Language','Appearance & text size','My area','Province','District — enter name','Save','Saved','Use my current location','Finding location…','Location unavailable. Check permission and GPS, or enter your area manually.','GPS is unavailable in this app. Enter your area manually.','Clear location','Your area stays on this device. GPS is optional, never tracks in the background and is not sent to the identification service.','Information & help','About & feedback','Photo guide','Take a well-lit photo with one plant in the frame. Show a leaf, flower or fruit close up. Avoid blur and direct glare.','Sources','Book and additional source links appear below each entry. Verified regional plant records are not complete yet.','Refresh information','Last successful refresh','Not recorded yet','Location privacy','Web version','Profile','You are offline. Saved information remains available.','Choosing an area is optional.','GPS coordinates','Could not save location.']
};
const text=()=>rows[lang]||rows.en;
let region={},gpsRun=0,openFolds=new Set(),areaDraft=null;
try{const r=JSON.parse(localStorage.getItem('gk_area')||'{}');if(r&&typeof r==='object')region=r}catch(e){}
const safe=x=>esc(String(x||''));
function note(s){const el=document.getElementById('area-status');if(el)el.textContent=s}
function persist(){try{localStorage.setItem('gk_area',JSON.stringify(region));return true}catch(e){return false}}
window.saveArea=function(){const p=document.getElementById('area-province'),d=document.getElementById('area-district');region.province=p.value;region.district=d.value.trim().slice(0,80);areaDraft=null;note(text()[persist()?10:32])};
window.clearArea=function(){rememberFolds();gpsRun++;region={};areaDraft=null;persist();render()};
window.locateArea=function(){
const run=++gpsRun;const status=document.getElementById('area-status');if(status)status.innerHTML=gkLoadingMarkup(text()[12],false);
if(!navigator.geolocation){note(text()[14]);return}
navigator.geolocation.getCurrentPosition(function(p){
 if(run!==gpsRun)return;
 region.coords={latitude:p.coords.latitude,longitude:p.coords.longitude,accuracy:p.coords.accuracy};
 const saved=persist();if(view==='set'){rememberFolds();rememberDraft();render()}note(text()[saved?10:32]);
},function(){if(run===gpsRun)note(text()[13])},{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
};
window.settingsAccount=function(mode){accountMode=mode;go('usr')};
window.refreshSettingsData=function(){if(!navigator.onLine){const el=document.getElementById('refresh-status');if(el)el.textContent=text()[29];return}location.reload()};
Object.assign(I,{
 settingPlace:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 settingLock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
 settingMore:'<path d="m6 9 6 6 6-6"/>',
 settingNext:'<path d="m9 6 6 6-6 6"/>',
 settingCheck:'<path d="m5 12 4 4L19 6"/>',
 settingLook:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1 1 0 0 1 .5-1.9H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3Z"/><path d="M7 12h.01M9 7.5h.01M14 7h.01M17 10h.01"/>'
});
const introductions={
 ps:['اپ د خپلې خوښې سره برابر کړئ','ژبه، رنګونه او د لیک اندازه دلته بدلولای سئ.'],
 fa:['برنامه را به دلخواه تنظیم کنید','زبان، رنگ‌ها و اندازهٔ متن را اینجا تغییر دهید.'],
 ur:['ایپ کو اپنی پسند کے مطابق بنائیں','زبان، رنگ اور متن کا سائز یہاں بدلیں۔'],
 en:['Make the app yours','Change the language, colors and text size here.']
};
const palettes={
 green:['#e9f0e4','#315c40','#dce8d7'],
 night:['#101d18','#e6cd82','#21342a'],
 light:['#e7f1f5','#22576b','#d8e9ef'],
 sand:['#f5ead9','#77531e','#eddfc7']
};
function rememberFolds(){
 const page=document.querySelector('.settings-modern');
 if(page)openFolds=new Set([...page.querySelectorAll('.setting-fold[open]')].map(el=>el.id));
}
function rememberDraft(){
 const p=document.getElementById('area-province'), d=document.getElementById('area-district');
 if(p&&d)areaDraft={province:p.value,district:d.value};
}
window.settingsChoose=function(kind,value,id){
 rememberFolds();
 rememberDraft();
 if(kind==='theme'&&TH[value])setTh(value);
 else if(kind==='text'&&FZ[value])setFz(value);
 else if(kind==='lang'&&['ps','fa','ur','en'].includes(value))setLang(value);
 const replacement=document.getElementById(id);
 if(replacement)replacement.focus({preventScroll:true});
};
function icon(name){return '<span class="setting-icon" aria-hidden="true">'+ic(name)+'</span>'}
function copy(title,subtitle){return '<span class="setting-copy">'+safe(title)+(subtitle?'<small class="setting-meta" dir="auto">'+safe(subtitle)+'</small>':'')+'</span>'}
function fold(key,title,body,symbol,subtitle){
 return '<details id="'+key+'" class="setting-fold"'+(openFolds.has(key)?' open':'')+'><summary>'+icon(symbol)+copy(title,subtitle)+'<span class="setting-chevron" aria-hidden="true">'+ic('settingMore')+'</span></summary><div class="setting-body">'+body+'</div></details>';
}
function button(label,action,symbol,subtitle=''){
 const attrs=subtitle?' aria-label="'+safe(label)+'" aria-describedby="gk-pro-setting-caption"':'';
 const labelMarkup=subtitle?'<span class="setting-copy">'+safe(label)+'<small id="gk-pro-setting-caption" class="setting-meta">'+safe(subtitle)+'</small></span>':copy(label);
 return '<button type="button" class="setting-link'+(subtitle?' gk-pro-setting':'')+'"'+attrs+' onclick="'+action+'">'+icon(symbol)+labelMarkup+'<span class="setting-arrow" aria-hidden="true">'+ic('settingNext')+'</span></button>';
}
function card(title,body){return '<section class="setting-card"><h3>'+safe(title)+'</h3>'+body+'</section>'}
function choose(label,kind,value,active,preview=''){
 const id='setting-'+kind+'-'+value;
 const arg=kind==='lang'?"'"+value+"'":value;
 return '<button type="button" id="'+id+'"'+(kind==='lang'?' lang="'+value+'"':'')+' class="'+(kind==='theme'?'setting-theme':'chip'+(active?' on':''))+'" aria-pressed="'+active+'" onclick="settingsChoose(\''+kind+'\','+arg+',\''+id+'\')">'+preview+(kind==='theme'?'<span class="setting-theme-name">'+safe(label)+'</span>':safe(label))+'</button>';
}
settingsPage=function(T){
 // Keep manual expansion during a settings re-render, not on a new visit.
 const appearanceWasOpen=document.querySelector('.settings-modern #appearance[open]');
 if(appearanceWasOpen)openFolds.add('appearance');
 else openFolds.delete('appearance');
 const a=text(),intro=introductions[lang]||introductions.en;
 let stamp='';try{stamp=localStorage.getItem('gk_last_sync')||''}catch(e){}
 const when=stamp?new Date(stamp):null;
 const languages=['ps','fa','ur','en'].map(k=>choose(L[k].n,'lang',k,k===lang)).join('');
 const themes=TH.map((key,i)=>{
  const p=palettes[key];
  const style='--sample-bg:'+p[0]+';--sample-ink:'+p[1]+';--sample-mid:'+p[2];
  return choose(T.th[i],'theme',i,th===key,'<span class="setting-preview" aria-hidden="true" style="'+style+'"><i></i><i></i>'+ic('settingCheck')+'</span>');
 }).join('');
 const sizes=T.fz.map((s,i)=>choose(s,'text',i,FZ[i]===fz)).join('');
 const draft=areaDraft||region;
 const area='<p>'+safe(a[30])+'</p><label for="area-province">'+safe(a[7])+'</label><select id="area-province" onchange="document.getElementById(\'area-district\').value=\'\'"><option value="">—</option>'+provinces.map(p=>'<option value="'+safe(p)+'"'+(p===draft.province?' selected':'')+'>'+safe(p)+'</option>').join('')+'</select><label for="area-district">'+safe(a[8])+'</label><input id="area-district" maxlength="80" dir="auto" value="'+safe(draft.district)+'"><div class="row"><button type="button" class="chip on" onclick="saveArea()">'+safe(a[9])+'</button><button type="button" class="chip" onclick="locateArea()">'+safe(a[11])+'</button><button type="button" class="chip" onclick="clearArea()">'+safe(a[15])+'</button></div>'+(region.coords?'<p>'+safe(a[31])+': <b dir="ltr">'+Number(region.coords.latitude).toFixed(3)+', '+Number(region.coords.longitude).toFixed(3)+'</b></p>':'')+'<p class="settings-status" id="area-status" role="status"></p><small>'+safe(a[16])+'</small>';
 const appearance='<h4>'+safe(T.thm)+'</h4><div class="setting-palettes">'+themes+'</div><h4>'+safe(T.fs)+'</h4><div class="row">'+sizes+'</div><label class="settings-toggle"><span>'+safe(settingsLabels[lang][2])+'</span><input type="checkbox" onchange="setRecent(this.checked)"'+(showRecent?' checked':'')+'></label>'+homeScenePreferenceMarkup();
 return bar(T.set)+'<div class="settings-modern"><div class="settings-intro">'+icon('sliders')+'<div><strong>'+safe(intro[0])+'</strong><p>'+safe(intro[1])+'</p></div></div>'+
  card(a[0],(accountSignedIn?button(accountDisplayName||a[28],"go('usr')",'users'):button(a[1],"settingsAccount('login')",'users')+button(a[2],"settingsAccount('signup')",'users'))+button(window.gkProTitle(),"openProfessionalAccount()",'proAccount',window.gkProDesc()))+
  card(a[3],fold('appearance',a[5],appearance,'settingLook',T.th[TH.indexOf(th)])+fold('language',a[4],'<div class="row">'+languages+'</div>','lang',L[lang].n)+fold('area',a[6],area,'settingPlace',region.province))+
  card(a[17],button(a[18],"go('about')",'info')+fold('photo-guide',a[19],'<p>'+safe(a[20])+'</p>','cam')+fold('sources',a[21],'<p>'+safe(a[22])+'</p>','book')+fold('privacy',a[26],'<p>'+safe(a[16])+'</p>','settingLock')+button(a[23],'refreshSettingsData()','refresh')+'<p class="settings-status" id="refresh-status" role="status"></p>')+
  '<footer class="settings-version">'+icon('info')+'<div>'+safe(a[27])+' <b dir="ltr">2.3</b><br>'+safe(a[24])+': '+(when&&!isNaN(when)?safe(when.toLocaleString(lang==='ps'?'en-GB':lang)):safe(a[25]))+'</div></footer></div>';
};
if(view==='set')render();
})();
