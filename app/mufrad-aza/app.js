(function(){
  "use strict";
  const ownerPreview=new URLSearchParams(location.search).get("preview")==="owner";
  const routeSearch=(b=null,c=null,r=null)=>{const q=new URLSearchParams();if(b)q.set("book",b);if(c!==null)q.set("chapter",String(c));if(r)q.set("recipe",r);if(ownerPreview)q.set("preview","owner");const value=q.toString();return value?"?"+value:"";};
  const routeHref=(b=null,c=null,r=null)=>location.pathname+routeSearch(b,c,r);
  const previewHome=routeHref();
  const qarabadinCategories=[{"id":1,"titles":{"ps":"اطریفل","fa":"اطریفل","ur":"اطریفل","en":"Itrifal"},"start":19,"count":0},{"id":2,"titles":{"ps":"تریاقونه","fa":"تریاق‌ها","ur":"تریاقات","en":"Antidotal compounds (Tiryaq)"},"start":36,"count":0},{"id":3,"titles":{"ps":"جوارشونه","fa":"جوارش‌ها","ur":"جوارشات","en":"Jawarish"},"start":41,"count":0},{"id":4,"titles":{"ps":"جوهرونه","fa":"جوهرها","ur":"جواہر","en":"Jawahar"},"start":63,"count":0},{"id":5,"titles":{"ps":"حبوب (ګولۍ)","fa":"حبوب (حب‌ها)","ur":"حبوب (گولیاں)","en":"Pills (Hubub)"},"start":66,"count":0},{"id":6,"titles":{"ps":"حلوې","fa":"حلواها","ur":"حلوے","en":"Halwa"},"start":103,"count":0},{"id":7,"titles":{"ps":"خمیرې","fa":"خمیره‌ها","ur":"خمیرے","en":"Khamira"},"start":110,"count":0},{"id":8,"titles":{"ps":"دواء (مرکبې دواوې)","fa":"داروهای مرکب","ur":"دوائیں","en":"Compound medicines (Dawa)"},"start":123,"count":0},{"id":9,"titles":{"ps":"ذرورات","fa":"ذرورات","ur":"ذرورات","en":"Dusting powders (Zarur)"},"start":139,"count":0},{"id":10,"titles":{"ps":"ربوب","fa":"رب‌ها","ur":"ربوب","en":"Fruit extracts (Rubub)"},"start":140,"count":0},{"id":11,"titles":{"ps":"روح","fa":"روح‌ها","ur":"روحیں","en":"Distilled essences (Ruh)"},"start":143,"count":0},{"id":12,"titles":{"ps":"روغنیات (غوړي)","fa":"روغن‌ها","ur":"روغنیات","en":"Oils (Roghan)"},"start":147,"count":0},{"id":13,"titles":{"ps":"سرکې","fa":"سرکه‌ها","ur":"سرکے","en":"Vinegars (Sirka)"},"start":166,"count":0},{"id":14,"titles":{"ps":"سفوف","fa":"سفوف‌ها","ur":"سفوفات","en":"Powders (Safoof)"},"start":167,"count":0},{"id":15,"titles":{"ps":"سکنجبین","fa":"سکنجبین","ur":"سکنجبین","en":"Sikanjabin"},"start":187,"count":0},{"id":16,"titles":{"ps":"سنون (د غاښو پوډر)","fa":"سنون (پودر دندان)","ur":"سنونات (منجن)","en":"Dentifrices (Sunun)"},"start":189,"count":0},{"id":17,"titles":{"ps":"شربتونه","fa":"شربت‌ها","ur":"شربت","en":"Syrups (Sharbat)"},"start":193,"count":0},{"id":18,"titles":{"ps":"شیافات","fa":"شیافات","ur":"شیافات","en":"Suppositories (Shiyaf)"},"start":228,"count":0},{"id":19,"titles":{"ps":"ضمادات (لېپونه)","fa":"ضمادها","ur":"ضمادات (لیپ)","en":"Poultices (Zimad)"},"start":229,"count":0},{"id":20,"titles":{"ps":"طلاء","fa":"طلاها","ur":"طلاء","en":"Liniments (Tila)"},"start":233,"count":0},{"id":21,"titles":{"ps":"عرقیات","fa":"عرقیات","ur":"عرقیات","en":"Distillates (Arq)"},"start":235,"count":0},{"id":22,"titles":{"ps":"اقراص (قرصونه)","fa":"اقراص (قرص‌ها)","ur":"اقراص (ٹکیاں)","en":"Tablets (Aqras)"},"start":254,"count":0},{"id":23,"titles":{"ps":"قطور (څاڅکي)","fa":"قطور (قطره‌ها)","ur":"قطور","en":"Drops (Qutur)"},"start":276,"count":0},{"id":24,"titles":{"ps":"قیروطي","fa":"قیروطی","ur":"قیروطی","en":"Qairuti"},"start":277,"count":0},{"id":25,"titles":{"ps":"کحل (رانجه)","fa":"کحل (سرمه)","ur":"کحل (سرمے)","en":"Kohl"},"start":278,"count":0},{"id":26,"titles":{"ps":"کشتې","fa":"کشته‌ها","ur":"کشتے","en":"Kushta"},"start":281,"count":0},{"id":27,"titles":{"ps":"د کشتو قرصونه","fa":"قرص‌های کشته","ur":"کشتوں کے قرص","en":"Kushta tablets"},"start":304,"count":0},{"id":28,"titles":{"ps":"ګلقند","fa":"گلقند","ur":"گلقند","en":"Gulqand"},"start":307,"count":0},{"id":29,"titles":{"ps":"لبوب","fa":"لبوب","ur":"لبوبات","en":"Lubub"},"start":308,"count":0},{"id":30,"titles":{"ps":"لعوق","fa":"لعوق‌ها","ur":"لعوقات","en":"Lauq"},"start":313,"count":0},{"id":31,"titles":{"ps":"مربا","fa":"مرباها","ur":"مربے","en":"Preserves (Murabba)"},"start":322,"count":0},{"id":32,"titles":{"ps":"مرهمونه","fa":"مرهم‌ها","ur":"مرہمیں","en":"Ointments (Marham)"},"start":329,"count":0},{"id":33,"titles":{"ps":"معجونونه","fa":"معجون‌ها","ur":"معجونیں","en":"Electuaries (Majun)"},"start":336,"count":0},{"id":34,"titles":{"ps":"مفرحات","fa":"مفرحات","ur":"مفرحات","en":"Mufarrihat"},"start":389,"count":0},{"id":35,"titles":{"ps":"نمکیات","fa":"نمک‌ها","ur":"نمکیات","en":"Salts (Namak)"},"start":399,"count":0},{"id":36,"titles":{"ps":"نور مرکبات","fa":"سایر مرکبات","ur":"دیگر مرکبات","en":"Other compounds"},"start":31,"count":0}];
  const qarabadinTopics=[{"titles":{"ps":"اعمال دوا سازي (د درمل جوړولو اصول)","fa":"اعمال داروسازی","ur":"اعمال دوا سازی","en":"Pharmaceutical operations"},"printedPage":403},{"titles":{"ps":"طبي اصطلاحات","fa":"اصطلاحات داروسازی","ur":"دوا سازی سے متعلق اصطلاحات","en":"Pharmacy terminology"},"printedPage":405},{"titles":{"ps":"د مفرداتو صفات","fa":"صفات مفردات","ur":"صفات مفردات","en":"Properties of ingredients"},"printedPage":409},{"titles":{"ps":"د درمل جوړولو وسایل","fa":"آلات داروسازی","ur":"آلات دوا سازی","en":"Pharmacy equipment"},"printedPage":411},{"titles":{"ps":"ترکیبات (د جوړولو طریقې)","fa":"ترکیبات","ur":"ترکیبات","en":"Preparation methods"},"printedPage":439},{"titles":{"ps":"معیارونه","fa":"معیارها","ur":"معیارات","en":"Standards"},"printedPage":459},{"titles":{"ps":"تحفظات (د ساتني اصول)","fa":"تحفظات","ur":"تحفظات","en":"Preservation"},"printedPage":494},{"titles":{"ps":"ذخیره او پېژندنه","fa":"ذخیره و شناخت","ur":"ذخیرہ اور شناخت","en":"Storage and identification"},"printedPage":499},{"titles":{"ps":"د مفرداتو عمرونه","fa":"عمر مفردات","ur":"مفرد دواؤں کی عمریں","en":"Shelf life"},"printedPage":502},{"titles":{"ps":"بدل","fa":"بدل","ur":"دواؤں کا بدل","en":"Substitutes"},"printedPage":506},{"titles":{"ps":"مقدار خوراک، مرادفات او اوزان","fa":"مقدار خوراک، مرادفات و اوزان","ur":"مقدار خوراک، مرادفات اور اوزان","en":"Dosage, synonyms and weights"},"printedPage":508}];
  const books={qarabadin:{title:"قرابادین همدرد",chapters:qarabadinCategories.map(c=>({...c})),records:[],topics:qarabadinTopics},qanun:window.GhazaliMufradAzaData};
  if(!books.qanun)return;
  const el=id=>document.getElementById(id);
  const node=(tag,cls,value)=>{
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(value!==undefined)e.textContent=value;
    return e;
  };
  const pt=n=>String(n??"").replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
  const norm=s=>String(s??"").toLocaleLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u064B-\u065F]/g,"").trim();
  const strings={
    ps:{mufradGroup:"د فارماکوپیا کتابونه",qarabadin:"قرابادین همدرد",qarabadinStatus:"د قرابادین تایید سوي مدخلونه لا نه دي خپاره سوي.",brandTitle:"د طب یوناني فارماکوپیا",brandSub:"غزالي د طبیعت خزانه",heroKicker:"د غزالي کتابتون",pageTitle:"د طب یوناني فارماکوپیا",heroSub:"د دودیز طب د کتابونو علمي لړلیک",qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر",recipes:"مجربات او نسخې",topics:"اصطلاحات او اصول",chapters:"د کتاب بابونه",backChapters:"→ بېرته شپږو بابونو ته",backRecipes:"→ بېرته د نسخو لړلیک ته",search:"د نسخې نوم ولټوئ",searchPlaceholder:"د نسخې نوم یا شمېره…",originalTitle:"د کتاب اصلي سرلیک",source:"سرچینه او پېژندنه",originalText:"اصلي اردو متن",translation:"د پښتو ژباړه",safety:"دا تاریخي طبي معلومات د علمي مطالعې لپاره دي؛ د درملو د جوړولو یا ځان‌درملنې لارښود نه دی.",chapterCount:" څپرکي",recipeCount:" نسخې",recipe:"نسخه ",page:"مخ ",empty:"په دې باب کې نسخې لا نه دي ثبت سوې.",noResults:"د لټون لپاره نتیجه ونه موندل سوه.",chooseRecipe:"یوه نسخه وټاکئ",missingTranslation:"ژباړه په دې ژبه کې لا نه ده ثبت سوې.",sourceAvailable:"اصلي اردو متن لاندې دی.",notDigitized:"اصلي اردو متن لا نه دی ډیجیټل سوی.",published:"تایید او خپره سوې نسخه",originalHeading:"اصلي سرلیک (اردو)",noteMissing:"د نسخې نور معلومات لا نه دي ثبت سوي.",fallback:"اصلي سرلیک · اردو",notReviewed:"د متن بشپړول او تایید پاته دي",approvedSource:"د ډیشبورډ تایید شوې نسخه",wordIndex:"د Word د نسخو فهرست",sourceIndex:"د تاریخي کتاب فهرست"},
    fa:{mufradGroup:"کتاب‌های فارماکوپه",qarabadin:"قرابادین همدرد",qarabadinStatus:"مدخل‌های تأییدشدهٔ قرابادین هنوز منتشر نشده‌اند.",brandTitle:"فارماکوپۀ طب یونانی",brandSub:"گنجینهٔ طبیعت غزالی",heroKicker:"کتابخانهٔ غزالی",pageTitle:"فارماکوپۀ طب یونانی",heroSub:"فهرست علمی کتاب‌های طب سنتی",qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر",recipes:"نسخه‌ها و مجربات",topics:"اصطلاحات و اصول",chapters:"باب‌های کتاب",backChapters:"→ بازگشت به شش باب",backRecipes:"→ بازگشت به فهرست نسخه‌ها",search:"جستجوی نام نسخه",searchPlaceholder:"نام یا شمارهٔ نسخه…",originalTitle:"عنوان اصلی کتاب",source:"منبع و مشخصات",originalText:"متن اصلی اردو",translation:"ترجمهٔ دری",safety:"این مطالب طبی تاریخی صرفاً برای مطالعهٔ علمی است و راهنمای ساخت دوا یا خوددرمانی نیست.",chapterCount:" باب",recipeCount:" نسخه",recipe:"نسخهٔ ",page:"صفحهٔ ",empty:"فهرست نسخه‌های این باب هنوز تکمیل نشده است.",noResults:"نتیجه‌ای یافت نشد.",chooseRecipe:"یک نسخه را انتخاب کنید",missingTranslation:"ترجمه در این زبان هنوز ثبت نشده است.",sourceAvailable:"متن اصلی اردو در پایین موجود است.",notDigitized:"متن اصلی اردو هنوز دیجیتالی نشده است.",published:"نسخهٔ تأیید و منتشرشده",originalHeading:"عنوان اصلی (اردو)",noteMissing:"جزئیات نسخه هنوز ثبت نشده است.",fallback:"عنوان اصلی به اردو",notReviewed:"تکمیل و بازبینی متن باقی مانده است",approvedSource:"نسخهٔ تأییدشدهٔ داشبورد",wordIndex:"فهرست نسخه‌های Word",sourceIndex:"فهرست کتاب تاریخی"},
    ur:{mufradGroup:"فارماکوپیا کی کتابیں",qarabadin:"قرابادین ہمدرد",qarabadinStatus:"قرابادین کے تصدیق شدہ اندراجات ابھی شائع نہیں ہوئے۔",brandTitle:"طبِ یونانی کی فارماکوپیا",brandSub:"غزالی فطرت کا خزانہ",heroKicker:"غزالی کتب خانہ",pageTitle:"طبِ یونانی کی فارماکوپیا",heroSub:"طبِ قدیم کی کتابوں کی علمی فہرست",qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر",recipes:"مجربات اور نسخے",topics:"اصطلاحات اور اصول",chapters:"کتاب کے ابواب",backChapters:"→ چھ ابواب پر واپس",backRecipes:"→ نسخوں کی فہرست پر واپس",search:"نسخے کا نام تلاش کریں",searchPlaceholder:"نسخے کا نام یا نمبر…",originalTitle:"کتاب کا اصل عنوان",source:"ماخذ اور تعارف",originalText:"اصل اردو متن",translation:"اردو متن",safety:"یہ تاریخی طبی معلومات صرف علمی مطالعے کے لیے ہیں؛ دوا بنانے یا خود علاج کا طریقہ نہیں۔",chapterCount:" ابواب",recipeCount:" نسخے",recipe:"نسخہ ",page:"صفحہ ",empty:"اس باب کے نسخوں کی فہرست ابھی مکمل نہیں ہوئی۔",noResults:"کوئی نتیجہ نہیں ملا۔",chooseRecipe:"ایک نسخہ منتخب کریں",missingTranslation:"اس زبان میں ترجمہ ابھی درج نہیں ہوا۔",sourceAvailable:"اصل اردو متن نیچے موجود ہے۔",notDigitized:"اصل اردو متن ابھی ڈیجیٹل نہیں ہوا۔",published:"تصدیق شدہ اور شائع شدہ نسخہ",originalHeading:"اصل عنوان (اردو)",noteMissing:"نسخے کی مزید تفصیل درج نہیں کی گئی۔",fallback:"اصل اردو عنوان",notReviewed:"مکمل متن اور تصدیق باقی ہے",approvedSource:"ڈیش بورڈ سے تصدیق شدہ نسخہ",wordIndex:"ورڈ نسخوں کی فہرست",sourceIndex:"تاریخی کتاب کی فہرست"},
    en:{mufradGroup:"Pharmacopoeia books",qarabadin:"Qarabadin Hamdard",qarabadinStatus:"No reviewed Qarabadin entries have been published yet.",brandTitle:"Unani Pharmacopoeia",brandSub:"Ghazali Nature Treasury",heroKicker:"Ghazali Library",pageTitle:"Unani Pharmacopoeia",heroSub:"A scholarly index of traditional medicine books",qanun:"Tashrih Pharmacopoeia",sabir:"Mujarrabat Sabir",recipes:"Formulas & Entries",topics:"Terms & Principles",chapters:"Book Chapters",backChapters:"← Back to Six Chapters",backRecipes:"← Back to Entries",search:"Search an entry",searchPlaceholder:"Entry name or number…",originalTitle:"Original Book Heading",source:"Source & Identification",originalText:"Original Urdu Text",translation:"English Translation",safety:"This is historical medical material for scholarly study, not instructions to prepare medicines or self-medicate.",chapterCount:" chapters",recipeCount:" entries",recipe:"Entry ",page:"Page ",empty:"No entries have been recorded for this chapter yet.",noResults:"No matching entries found.",chooseRecipe:"Select an entry",missingTranslation:"No verified translation is recorded in this language.",sourceAvailable:"The original Urdu text is provided below.",notDigitized:"The original Urdu text has not been digitized.",published:"Reviewed and published entry",originalHeading:"Original heading (Urdu)",noteMissing:"Further details are not recorded.",fallback:"Original Urdu title",notReviewed:"Full text and review are pending",approvedSource:"Approved dashboard entry",wordIndex:"Word entry index",sourceIndex:"Historical book index"}
  };
  const chapterTranslations={
    ps:["اعصابي عضلاتي مجربات","عضلاتي اعصابي مجربات","عضلاتي غدي مجربات","غدي عضلاتي مجربات","غدي اعصابي مجربات","اعصابي غدي مجربات"],
    fa:["مجربات عصبی عضلانی","مجربات عضلانی عصبی","مجربات عضلانی غدی","مجربات غدی عضلانی","مجربات غدی عصبی","مجربات عصبی غدی"],
    ur:["اعصابی عضلاتی مجربات","عضلاتی اعصابی مجربات","عضلاتی غدی مجربات","غدی عضلاتی مجربات","غدی اعصابی مجربات","اعصابی غدی مجربات"],
    en:["Neural–Muscular Formulas","Muscular–Neural Formulas","Muscular–Glandular Formulas","Glandular–Muscular Formulas","Glandular–Neural Formulas","Neural–Glandular Formulas"]
  };
  let lang="ps";try{const saved=localStorage.getItem("gk_lang");if(strings[saved])lang=saved;}catch(e){}
  const t=k=>strings[lang][k]||strings.ps[k]||k;
  const chapterTitle=c=>book==="qarabadin"?(qarabadinCategories.find(x=>x.id===Number(c.id))?.titles?.[lang]||({ps:"باب",fa:"باب",ur:"باب",en:"Chapter"}[lang])+" "+pt(c.id)):(chapterTranslations[lang][Number(c.id)-1]||c.title);
  const displayTitle=r=>{
    if(!r)return"";
    const translated=r.titles?.[lang];
    if(translated&&translated.trim())return translated;
    if(lang==="ur")return r.title;
    return r.title;
  };
  function applyLanguage(){
    document.documentElement.lang=lang;
    document.title=t("brandTitle")+" | "+t("brandSub");
    document.documentElement.dir=lang==="en"?"ltr":"rtl";
    document.querySelectorAll("[data-i18n]").forEach(e=>{e.textContent=t(e.dataset.i18n)});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(e=>{e.placeholder=t(e.dataset.i18nPlaceholder)});
    document.querySelectorAll("[data-lang]").forEach(b=>{const active=b.dataset.lang===lang;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
    render();renderTopics();
  }

  let library=true,book="qanun",chapter=null,selected="",section="recipes",view="chapters";
  // The professional reader is verified once on entry; internal routes share only this in-memory document.
  function applyRoute(search,scroll=true){
    const q=new URLSearchParams(search),requestedBook=q.get("book"),requestedChapter=q.get("chapter"),requestedRecipe=q.get("recipe");
    library=!Object.hasOwn(books,requestedBook);book=library?"qanun":requestedBook;
    chapter=library||requestedChapter===null?null:(current().chapters.find(c=>String(c.id)===requestedChapter)?.id??null);
    selected=chapter!==null&&requestedRecipe?requestedRecipe:"";view=chapter===null?"chapters":selected?"detail":"list";section="recipes";
    el("recipe-search").value="";
    selectSection("recipes",{keepRoute:true});render();renderTopics();
    if(scroll)window.scrollTo(0,0);
  }
  function navigate(b=null,c=null,r=null,{back=false}={}){
    const next=routeSearch(b,c,r);if(next===location.search)return;
    if(back&&window.history?.state?.maParent===next){window.history.back();return;}
    if(window.history){
      const state={maParent:location.search};
      if(back)window.history.replaceState({}, "",routeHref(b,c,r));else window.history.pushState(state,"",routeHref(b,c,r));
    }
    applyRoute(next);
  }
  const labels={ps:["کتاب خلاص کړه","بېرته کتابتون ته"],fa:["باز کردن کتاب","بازگشت به کتابخانه"],ur:["کتاب کھولیں","کتب خانے پر واپس"],en:["Open book","Back to library"]};
  const style=document.createElement("style");
  style.textContent=".ma-library{display:grid!important;grid-template-columns:1fr!important;gap:16px}.ma-book-card{display:grid;grid-template-columns:76px minmax(0,1fr);gap:16px;align-items:center;text-decoration:none;color:inherit;background:var(--card,#f8f9f5);border:1px solid #a5aa984d;border-radius:24px;padding:20px;box-shadow:0 8px 24px #173b2b12}.ma-book-card .cover{display:grid;place-items:center;height:96px;border-radius:14px;background:#174a38;color:#e9d39a;font-size:34px}.ma-book-card:nth-child(2) .cover{background:#80662b}.ma-book-card strong{font-size:1.2rem}.ma-book-card footer{grid-column:1/-1;display:flex;justify-content:space-between;gap:8px;border-top:1px solid #a5aa9866;padding-top:12px;color:#92722e}.ma-book-card:focus-visible{outline:3px solid #a68b42}html[data-theme=night] .ma-book-card{background:#20382f;color:#f1f1e8}";
  style.textContent+=".ma-catalog-group{padding:14px 16px;border:1px solid var(--bd);background:var(--card);border-radius:16px;min-width:0}.ma-catalog-group>summary{cursor:pointer;font-size:1.08rem;font-weight:750;padding:4px 0}.ma-catalog-books{display:grid;gap:12px;margin-top:12px}.ma-catalog-group>p{margin:8px 0;line-height:1.8}";
  style.textContent+=".ma-qarabadin-overview .chapter{min-height:105px;gap:5px;padding:12px 13px}.ma-qarabadin-overview .chapter-index{width:28px;height:28px;border-radius:9px;font-size:13px}.ma-qarabadin-overview .chapter strong{overflow-wrap:anywhere}.ma-qarabadin-overview .chapter small{margin-top:auto}@media(min-width:680px){.ma-qarabadin-overview .shell{max-width:820px}.ma-qarabadin-overview .chapters{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(min-width:960px){.ma-qarabadin-overview .shell{max-width:1040px}.ma-qarabadin-overview .chapters{grid-template-columns:repeat(4,minmax(0,1fr))}}";
  style.textContent+=".qarab-card-top{display:flex;align-items:center;justify-content:space-between;width:100%;min-width:0;gap:6px}.qarab-card-icon{display:inline-flex;align-items:center;justify-content:center;flex:0 0 43px;width:43px;height:43px;border-radius:14px;color:var(--ink,#064e3b);background:rgba(212,175,55,.12);border:1px solid rgba(183,147,76,.24)}.qarab-card-icon svg{width:29px;height:29px;display:block}.ma-qarabadin-overview .qarab-card-top .chapter-index{background:transparent;border:1px solid var(--bd);color:var(--soft);font-size:11px;width:24px;height:24px;min-width:24px;border-radius:8px}.ma-qarabadin-overview .chapter{min-height:118px;gap:5px}.ma-qarabadin-overview .chapter strong{font-weight:750}@media(max-width:380px){.qarab-card-icon{flex-basis:38px;width:38px;height:38px;border-radius:12px}.qarab-card-icon svg{width:26px;height:26px}.ma-qarabadin-overview .chapter{min-height:110px}}";
  style.textContent+=".ma-general-weights .ma-pro-converter{margin-top:10px}.ma-general-weights .ma-pro-controls{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.ma-general-weights .ma-pro-controls label:first-child{grid-column:1/-1}.ma-general-weights .ma-pro-controls label{display:block;color:var(--soft);font-size:.9rem}.ma-general-weights input,.ma-general-weights select{width:100%;min-width:0;box-sizing:border-box;padding:9px;margin-top:5px;background:var(--tile);color:var(--ink);border:1px solid var(--bd);border-radius:10px;font:inherit}.ma-general-weights .ma-pro-result{display:flex;justify-content:space-between;gap:10px;padding:12px;background:var(--tile);border-radius:10px;margin:10px 0}.ma-general-weights .ma-equivalent-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ma-general-weights .ma-equivalent-grid div{display:flex;justify-content:space-between;gap:6px;padding:8px;background:var(--tile);border-radius:8px}.ma-general-weights .ma-scale-reset{width:100%;padding:10px;margin-top:12px;border:1px solid var(--bd);border-radius:10px;background:var(--tile);color:var(--ink)}";
  document.head.append(style);
  const bookNav=document.querySelector(".book-tabs"), primary=document.querySelector(".primary-tabs");
  const previewLabels={ps:"د مالک خصوصي کتنه · تراوسه نه ده خپره سوې",fa:"پیش‌نمایش خصوصی مالک · هنوز منتشر نشده",ur:"مالک کا نجی پیش منظر · ابھی شائع نہیں ہوا",en:"Owner private preview · Not published"};
  const previewBanner=ownerPreview?node("p","ma-owner-preview",previewLabels[lang]):null;
  if(previewBanner){previewBanner.style.cssText="padding:12px 16px;border:1px solid #d4af37;border-radius:12px;background:var(--card);color:var(--ink);font-weight:700;margin:10px 0;";bookNav.before(previewBanner);}
  const libraryRoot=node("section","ma-library");
  bookNav.after(libraryRoot);bookNav.hidden=true;bookNav.style.display="none";
  if(!library){document.querySelector(".topbar .back").href=previewHome;}
  function generalWeightConverter(){
 const units={"چاول":11.6638/768,"رتي":11.6638/96,"رتی":11.6638/96,"ماشه":11.6638/12,"ماشہ":11.6638/12,"توله":11.6638,"تولہ":11.6638,"چھٹانک":58.319,"چھټانک":58.319,"پاؤ":233.276,"پاو":233.276,"سیر":933.104,"g":1,"mg":0.001};
 const unitText={ps:["د طبي اوزانو مستقل حساب ماشین","مقدار","له واحد څخه","واحد ته","محاسبه سوی وزن","بېرته تنظیم","د وزنونو تبدیلۍ جدول","نږدې ارزښتونه؛ د درملو د خوراک یا جوړولو لارښود نه دی."],fa:["ماشین حساب مستقل اوزان طبی","مقدار","از واحد","به واحد","وزن محاسبه‌شده","بازنشانی","جدول تبدیل اوزان","ارزش‌های تقریبی؛ راهنمای دوز یا تهیهٔ دوا نیست."],ur:["طبی اوزان کا مستقل حساب","مقدار","ابتدائی اکائی","مطلوبہ اکائی","حساب شدہ وزن","دوبارہ ترتیب","اوزان کی تبدیلی کا جدول","تقریبی اقدار؛ دوا کی خوراک یا تیاری کی ہدایت نہیں۔"],en:["Independent traditional weight converter","Quantity","From unit","To unit","Converted weight","Reset","Weight conversion table","Approximate values; not a guide to drug dosage or preparation."]}[lang];
 const converter=node("div","ma-pro-converter");
 const controls=node("div","ma-pro-controls"),amount=node("input","ma-weight-input"),from=node("select","ma-weight-unit"),to=node("select","ma-weight-unit");
 amount.type="number";amount.min="0";amount.step="any";amount.value="1";
 const choices=lang==="ps"?["چاول","رتي","ماشه","توله","چھټانک","پاو","سیر","g","mg"]:["چاول","رتی","ماشہ","تولہ","چھٹانک","پاؤ","سیر","g","mg"];
 for(const select of [from,to])choices.forEach(u=>{const o=node("option","",u);o.value=u;select.append(o)});
 from.value=lang==="ps"?"توله":"تولہ";to.value="g";
 for(const [label,field] of [[unitText[1],amount],[unitText[2],from],[unitText[3],to]]){const wrap=node("label","",label);wrap.append(field);controls.append(wrap)}
 converter.append(controls);
 const result=node("div","ma-pro-result"),title=node("span","",unitText[4]),out=node("b","");out.dir="ltr";result.append(title,out);converter.append(result);
 const equivalents=node("details","ma-unit-equivalents");equivalents.append(node("summary","",unitText[6]));const grid=node("div","ma-equivalent-grid"),outputs=[];for(const u of choices){const cell=node("div",""),v=node("b","");v.dir="ltr";cell.append(node("span","",u),v);grid.append(cell);outputs.push([u,v])}equivalents.append(grid);converter.append(equivalents);
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(9)).toString():"—";
 const calculate=()=>{const n=Number(amount.value),g=n*units[from.value],valid=amount.value!==""&&Number.isFinite(g)&&n>=0;out.textContent=valid?fmt(g/units[to.value])+" "+to.value:"—";outputs.forEach(([u,v])=>{v.textContent=valid?fmt(g/units[u]):"—"})};amount.addEventListener("input",calculate);from.addEventListener("change",calculate);to.addEventListener("change",calculate);
 const reset=node("button","ma-scale-reset",unitText[5]);reset.type="button";reset.addEventListener("click",()=>{amount.value="1";from.value=lang==="ps"?"توله":"تولہ";to.value="g";calculate()});converter.append(reset);calculate();return converter;
  }
  function renderLibrary(){
    libraryRoot.replaceChildren();libraryRoot.hidden=!library;libraryRoot.style.setProperty("display",library?"grid":"none","important");
    if(!library)return;
    const mufrad=node("details","ma-catalog-group");mufrad.id="mufrad-aza-books";mufrad.open=true;
    const shelf=node("div","ma-catalog-books");
    mufrad.append(node("summary","",t("mufradGroup")),shelf);
    libraryRoot.append(mufrad);
    for(const key of Object.keys(books)){
      const a=node("a","ma-book-card");a.href=routeHref(key);a.addEventListener("click",e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate(key);});
      const cover=node("span","cover");cover.innerHTML='<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v15"/></svg>';
      const info=node("div");info.append(node("strong","",t(key)));
      const foot=node("footer");foot.append(node("span","",pt(books[key].chapters.length)+t("chapterCount")+" · "+pt(books[key].records.length)+t("recipeCount")),node("span","",labels[lang][0]+" ›"));
      a.append(cover,info,foot);shelf.append(a);
    }
    const general=node("details","ma-catalog-group ma-general-weights");general.append(node("summary","",({ps:"د طبي اوزانو حساب",fa:"محاسبه اوزان طبی",ur:"طبی اوزان کا حساب",en:"Traditional weight converter"}[lang])),generalWeightConverter());libraryRoot.append(general);
  }
  function current(){return books[book];}
  function chooseBook(next){if(Object.hasOwn(books,next))navigate(next);}
  function chooseChapter(id){navigate(book,id);}
  function renderStructuredDetail(record){
    const labels={
      ps:["اجزا او مقدارونه","د مقدار محاسبه","د جوړولو طریقه","خواص","استعمال","احتیاط","علمي سرچینه","تصدیق سوي جلا معلومات لا نه دي ثبت سوي.","محاسبه تر علمي او خوندیتوب تصدیق پوري غیر فعاله ده."],
      fa:["اجزا و مقدارها","محاسبهٔ مقدار","روش تهیه","خواص","استعمال","احتیاط","منبع علمی","اطلاعات تفکیک‌شده و تأییدشده هنوز ثبت نشده است.","محاسبه تا تأیید علمی و ایمنی غیرفعال است."],
      ur:["اجزا اور مقداریں","مقدار کا حساب","طریقۂ تیاری","خواص","استعمال","احتیاط","علمی ماخذ","تصدیق شدہ علیحدہ معلومات ابھی درج نہیں ہیں۔","علمی اور حفاظتی تصدیق تک حساب غیر فعال ہے۔"],
      en:["Ingredients and quantities","Quantity calculator","Preparation","Properties","Use","Precautions","Scientific source","Verified structured information has not been recorded.","Calculation is disabled pending scientific and safety verification."]
    }[lang];
    const root=el("ma-structured-detail");root.replaceChildren();
    const shapes=['<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>','<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>','<path d="M9 3h6M10 3v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-10V3M7 15h10"/>','<path d="M20 4c-9 0-15 4-15 10a6 6 0 0 0 6 6c6 0 10-6 9-16ZM3 21l11-11"/>','<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h6"/>','<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM12 8v4M12 16h.01"/>','<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v15"/>'];
    function fieldHeading(tag,i){const h=node(tag,"ma-field-heading");const ico=node("span","ma-field-icon");ico.setAttribute("aria-hidden","true");ico.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[i]+'</svg>';h.append(ico,node("span","",labels[i]));if(tag==="summary")h.append(node("span","ma-field-chevron","⌄"));return h;}

    const ui={
 ps:["شمېره","د مفرد نوم","مقدار","واحد","مقدار ولیکه","ګرام","ملي ګرام","د طبي وزنونو تبدیلۍ","اصلي متن","د نسخې مقدارونو زیاتول غیر فعال دي."],
 fa:["شماره","نام مفرد","مقدار","واحد","مقدار را وارد کنید","گرام","میلی‌گرام","تبدیل اوزان طبی","متن اصلی","افزایش مقادیر نسخه غیرفعال است."],
 ur:["نمبر","مفرد کا نام","مقدار","اکائی","مقدار درج کریں","گرام","ملی گرام","طبی اوزان کی تبدیلی","اصل متن","نسخے کی مقدار بڑھانا غیر فعال ہے۔"],
 en:["No.","Ingredient","Quantity","Unit","Enter quantity","Grams","Milligrams","Traditional weight conversion","Source text","Recipe scaling is disabled."]
 }[lang];
 const ingredients=node("section","ma-ingredients");ingredients.append(fieldHeading("h3",0));
 const raw=(record?.cloudApproved||record?.ownerPreview)?pt(record.fields?.[lang]?.ingredients||""):"";
 const units={"چاول":11.6638/768,"رتي":11.6638/96,"رتی":11.6638/96,"ماشه":11.6638/12,"ماشہ":11.6638/12,"توله":11.6638,"تولہ":11.6638,"چھٹانک":58.319,"چھټانک":58.319,"پاؤ":233.276,"پاو":233.276,"سیر":933.104,"g":1,"mg":0.001};
 const aliases={"تولے":"تولہ","تولا":"تولہ","تولیں":"تولہ","تولې":"توله","tola":"تولہ","tolas":"تولہ","ماشے":"ماشہ","ماشې":"ماشه","masha":"ماشہ","mashas":"ماشہ","رتیاں":"رتی","ratti":"رتی","rattis":"رتی","چھٹانکے":"چھٹانک","گرام":"g","گرامز":"g","ګرام":"g","gram":"g","grams":"g","ملی گرام":"mg","ملي ګرام":"mg","milligram":"mg","milligrams":"mg"};
 const displayAliases={"کیلو":"kg","کيلو":"kg","کلو":"kg","کیلوگرم":"kg","کیلوگرام":"kg","کیلوګرام":"kg","کیلو گرام":"kg","کیلو ګرام":"kg","کلوگرام":"kg","کلو گرام":"kg","kilogram":"kg","kilograms":"kg","kg":"kg","گرم":"g","میلی گرم":"mg","میلی‌گرم":"mg","میلیگرام":"mg","ملیگرام":"mg","ملي ګرام":"mg","mg":"mg"};
 const displayNonMass=["ملی لٹر","ملی لیٹر","ملي لیټر","ملي لیتر","میلی‌لیتر","میلی لیتر","ملی لیتر","ml","millilitre","millilitres","milliliter","milliliters","لیٹر","لٹر","لیتر","لیټر","litre","litres","liter","liters","l","عدد","دانه","دانې","دانے","دانہ","pieces","piece","tablets","tablet","drops","قطرے","څاڅکي","بوتل"];
 const displayFactor=u=>displayAliases[unitKey(u)]==="kg"?1000:factor(displayAliases[unitKey(u)]||u);
 const fmtWeight=n=>Number.isFinite(n)?(n>0&&n<0.0001?Number(n.toPrecision(4)).toString():Number(n.toFixed(4)).toString()):"—";
 const partUnits=new Set(["حصہ","حصے","حصه","حصې","part","parts"]);
 const writtenNumbers={"ایک":1,"یو":1,"یوه":1,"دو":2,"دوه":2,"تین":3,"درې":3,"چار":4,"څلور":4,"پانچ":5,"پنځه":5,"چھ":6,"چھے":6,"شپږ":6,"سات":7,"اووه":7,"آٹھ":8,"اته":8,"نو":9,"نهه":9,"دس":10,"لس":10,"بارہ":12,"پندرہ":15,"بیس":20,"پچیس":25,"پچاس":50,"سو":100,"نیم":0.5,"نصف":0.5,"آدھا":0.5,"آدھی":0.5,"ڈیڑھ":1.5,"ڈھائی":2.5,"ڈھائى":2.5,"one":1,"two":2,"three":3,"four":4,"five":5,"half":0.5};
 const amountPattern="(?:\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d+(?:[.٫]\\d+)?|"+Object.keys(writtenNumbers).sort((a,b)=>b.length-a.length).join("|")+")";
 const unitPattern="(?:"+[...new Set([...Object.keys(units),...Object.keys(aliases),...partUnits])].sort((a,b)=>b.length-a.length).join("|")+")";
 const unitKey=u=>String(u||"").toLowerCase().trim().replace(/\s+/g," ");
 const factor=u=>units[aliases[unitKey(u)]||unitKey(u)];
 const numeric=x=>{const s=pt(x).trim().toLowerCase().replace("٫",".");if(Object.hasOwn(writtenNumbers,s))return writtenNumbers[s];if(/^\d+(?:\.\d+)?$/.test(s))return Number(s);const m=s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);return m&&Number(m[3])>0?Number(m[1]||0)+Number(m[2])/Number(m[3]):NaN;};
 const grams=p=>{const n=numeric(p[1]),f=factor(p[2]);return Number.isFinite(n)&&n>0&&Number.isFinite(f)?n*f:NaN;};
 const displayGrams=p=>{const n=numeric(p[1]),f=displayFactor(p[2]);return Number.isFinite(n)&&n>0&&Number.isFinite(f)?n*f:NaN;};
 // Consume each explicit quantity-unit boundary, including adjacent Urdu entries.
 // Only expand grouped weights when the source explicitly says "each".
 const parseWeightRows=(source,expanded=false)=>{
   const rows=[],pending=[];
   const chunks=source.split(/[،,؛;\n]+/u).map(x=>x.trim().replace(/[.۔]+$/u,"").trim()).filter(Boolean);
   const quote=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
   const allUnits=expanded?"(?:"+[...new Set([...Object.keys(units),...Object.keys(aliases),...partUnits,...Object.keys(displayAliases),...displayNonMass])].sort((a,b)=>b.length-a.length).map(quote).join("|")+")":unitPattern;
   const single=new RegExp("^(.+?)\\s+("+amountPattern+")"+(expanded?"\\s+":"\\s*")+"("+allUnits+")(?=$|\\s)","iu");
   const attachedNumeric=new RegExp("^(.+?)\\s+(\\d+(?:[.٫]\\d+)?)("+allUnits+")(?=$|\\s)","iu");
   const groupMarker="(?:ہر\\s+ایک|ہر\\s+جز|هر\\s+یک|each)";
   const grouped=new RegExp("^"+groupMarker+"\\s+("+amountPattern+")\\s*("+allUnits+")"+(expanded?"(?=$|\\s)":"$"),"iu");
   const repeated=new RegExp("^(ایک|یو|یوه|one)\\s+\\1\\s+("+allUnits+")$","iu");
   const relative=/^(.+?)\s+((?:سہ|دو|تین|چار|پانچ)\s+چند)\s+(وزن[ِ ]*ادویہ)$/u;
   const numericRelative=/^(.+?)\s+(\d+(?:[.٫]\d+)?)\s+(گنا(?:\s+وزن[ِ ]*ادویہ|\s+ادویہ)?|times(?:\s+the\s+weight.*)?)$/u;
   const ambiguous=new RegExp("(?:^|\\s)"+amountPattern+"(?=$|\\s)","iu");
   const nameAmbiguous=name=>ambiguous.test(expanded?name.replace(/(^|\s)نیم(?=$|\s)/gu,"$1"):name);
   const extraAmount=new RegExp("^"+amountPattern+"(?=$|\\s)","iu");
   const kiloAliases=Object.keys(displayAliases).filter(k=>displayAliases[k]==="kg").sort((a,b)=>b.length-a.length).map(quote).join("|");
   const gramAliases=[...new Set(["g",...Object.keys(aliases).filter(k=>aliases[k]==="g"),...Object.keys(displayAliases).filter(k=>displayAliases[k]==="g")])].sort((a,b)=>b.length-a.length).map(quote).join("|");
   const mgAliases=[...new Set(["mg",...Object.keys(aliases).filter(k=>aliases[k]==="mg"),...Object.keys(displayAliases).filter(k=>displayAliases[k]==="mg")])].sort((a,b)=>b.length-a.length).map(quote).join("|");
   const metricPair=(major,minor)=>new RegExp("^(.+?)\\s+("+amountPattern+")\\s*("+major+")\\s*[.۔]?\\s*(?:(?:و|اور|and)\\s+)?("+amountPattern+")\\s*("+minor+")(?=$|\\s)","iu");
   const compound=metricPair(kiloAliases,gramAliases),compoundGrams=metricPair(gramAliases,mgAliases);
   const flush=()=>{for(const text of pending)rows.push([text,"—","—"]);pending.length=0};
   for(const chunk of chunks){
     const group=chunk.match(grouped)||chunk.match(repeated);
     let initial=chunk;
     if(group&&pending.length&&pending.every(x=>!nameAmbiguous(x))){
       for(const name of pending)rows.push([name,group[1],group[2]]);pending.length=0;
       initial=chunk.slice(group[0].length).trim();if(!initial)continue;
     }
     const rel=initial.match(relative)||(expanded&&initial.match(numericRelative));if(rel){flush();rows.push([rel[1].trim(),rel[2],rel[3]]);continue;}
     let rest=initial,parsed=[];
     while(rest){
       const mixed=expanded&&(rest.match(compound)||rest.match(compoundGrams));
       if(mixed&&!nameAmbiguous(mixed[1])&&mixed[1].trim()){
         const kg=numeric(mixed[2]),g=numeric(mixed[4]),remain=rest.slice(mixed[0].length).trim();
         if(!Number.isFinite(kg)||!Number.isFinite(g)||g>=1000||kg<0||g<0||extraAmount.test(remain))break;
         parsed.push([mixed[1].trim(),fmtWeight(kg+g/1000),mixed[3]]);rest=remain;continue;
       }
       const m=rest.match(single)||(expanded&&rest.match(attachedNumeric));if(!m||nameAmbiguous(m[1])||!m[1].trim())break;
       const remain=rest.slice(m[0].length).trim();
       // A trailing unexplained quantity may be a compound unit; never silently discard it.
       if(expanded&&extraAmount.test(remain))break;
       parsed.push([m[1].trim(),m[2],m[3]]);rest=remain;
     }
     if(parsed.length){flush();rows.push(...parsed);if(rest)rows.push([rest,"—","—"]);}
     else pending.push(initial);
   }
   flush();return rows;
 };
 const legacyParsed=parseWeightRows(raw),parsed=parseWeightRows(raw,true);
 // Expanded display units must never make a previously ineligible recipe scalable.
 const sameLegacyRows=JSON.stringify(legacyParsed)===JSON.stringify(parsed);
 const semiSolid=book==="qarabadin"&&!!record&&(record.ownerPreview||record.cloudApproved)&&[1,3,7,29,30,33].includes(Number(record.chapter));
 const khamira=semiSolid&&Number(record.chapter)===7;
 const simpleIngredient=name=>norm(name).replace(/\s*\([^)]*\)\s*$/u,"").replace(/\s+/g," ").trim();
 const preservativeName=name=>/^(?:ست\s*(?:لیمو|لیموں|لیمون|لوبان|لبان)|sat\s+(?:limun|limu|limoon|loban|luban))$/iu.test(simpleIngredient(name));
 const qiwamName=name=>/^(?:(?:قوام )?(?:شکر سفید|شکر|قند سفید|قند|چینی(?: یا شہد)?|شہد|عسل)|سپینه بوره|بوره|شات|د سپینی بورې قوام|د بورې قوام|د شاتو قوام|(?:white )?sugar(?: qiwam)?|honey(?: qiwam)?|qiwam of (?:sugar|honey))$/iu.test(simpleIngredient(name));
 // Source record text, parsing and totals are unaltered; only the presented row order changes.
 const ordinaryRows=parsed.filter(p=>!preservativeName(p[0])&&!qiwamName(p[0]));
 const preservativeRows=parsed.filter(p=>preservativeName(p[0])&&!qiwamName(p[0]));
 const sweetenerRows=parsed.filter(p=>qiwamName(p[0]));
 const tableRows=semiSolid?[...ordinaryRows,...preservativeRows,...sweetenerRows]:parsed;

 let foodScale=null;
 const ordinaryFoodNames=new Set(["چینی","شکر","بوره","sugar","شات","شہد","honey","دودھ","شیدې","milk","ګهي","گھی","ghee","نشاستہ گندم","مغز بادام","مغز اخروٹ","مغز چلغوزہ","مغز فندق","مغز کدو","کنجد مقشر"]);
 const riskLabels={ps:["⚠️ زهري / خطرناک جز","⚠️ د خوندیتوب تصدیق ته اړتیا لري","تناسبي محاسبه د خوندیتوب د ارزونې تر بشپړېدو پورې غیر فعاله ده. د نسخې تایید د اجزاوو د خوندیتوب تصدیق نه دی."],fa:["⚠️ جزء سمی / خطرناک","⚠️ نیازمند تأیید ایمنی","محاسبهٔ تناسبی تا تکمیل ارزیابی ایمنی غیرفعال است. تأیید نسخه به معنی تأیید ایمنی اجزا نیست."],ur:["⚠️ زہریلا / خطرناک جز","⚠️ حفاظتی تصدیق درکار ہے","تناسبی حساب حفاظتی جائزے تک غیر فعال ہے۔ نسخے کی تصدیق اجزا کی حفاظت کی تصدیق نہیں۔"],en:["⚠️ Toxic / hazardous ingredient","⚠️ Safety review required","Proportional calculation is disabled pending safety review. Publication approval is not ingredient safety approval."]}[lang];
 const riskOf=name=>{const n=norm(name);const reviews=Array.isArray(record?.ingredientSafety)?record.ingredientSafety:[];const matches=reviews.filter(x=>x&&typeof x.name==="string"&&norm(x.name)===n);if(matches.some(x=>["toxic","hazardous"].includes(x.status)))return "hazard";if(matches.length&&matches.every(x=>x.status==="non-toxic"&&typeof x.reference==="string"&&x.reference.trim()))return "reviewed";if(ordinaryFoodNames.has(name.trim().toLowerCase()))return "food";return "unknown"};
 const gramLabel={ps:"ګرام (g)",fa:"گرام (g)",ur:"گرام (g)",en:"Grams (g)"}[lang];
 const gramNote={"ps":"اصلي مقدارونه د کتاب مطابق دي؛ په ګرامو کي وزنونه نږدې محاسبه سوي ارزښتونه دي.","fa":"مقدارهای اصلی مطابق کتاب‌اند؛ وزن‌ها به گرام تقریبی است.","ur":"اصل مقداریں کتاب کے مطابق ہیں؛ گرام میں وزن تخمینی ہے۔","en":"Original quantities follow the book; gram conversions are approximate."}[lang];
 if(raw){const table=node("table","ma-ingredient-table ma-source-table"),thead=node("thead"),hr=node("tr");[...ui.slice(0,4),gramLabel].forEach((x,i)=>{const th=node("th","",i===0?"#":x);if(i===0){th.setAttribute("aria-label",x);th.title=x;}hr.append(th)});thead.append(hr);table.append(thead);const body=node("tbody");tableRows.forEach((p,i)=>{const tr=node("tr"),g=displayGrams(p);[String(i+1),...p,fmtWeight(g)].forEach((x,j)=>{const cell=node("td","",x);if(j===4)cell.className="ma-grams";if(j===1){if(semiSolid&&preservativeName(p[0]))cell.append(node("span","ma-preservative-tag",({ps:"حفاظتي جز",fa:"جزء نگهدارنده",ur:"حفاظتی جز",en:"Preservative"}[lang])));const risk=riskOf(p[0]);if(risk==="hazard"){const warning=node("span","ma-risk-danger",riskLabels[0]);cell.append(warning);}}tr.append(cell)});body.append(tr)});table.append(body);const foot=node("tfoot"),fr=node("tr"),label=node("th","",({ps:"مجموعي وزن",fa:"وزن مجموعی",ur:"کل وزن",en:"Total weight"}[lang]));label.colSpan=4;const allKnown=parsed.length>0&&parsed.every(p=>Number.isFinite(displayGrams(p)));const total=allKnown?parsed.reduce((v,p)=>v+displayGrams(p),0):NaN;const val=node("td","ma-total-weight ma-grams",Number.isFinite(total)?fmtWeight(total)+" g":"—");fr.append(label,val);foot.append(fr);table.append(foot);ingredients.append(table,node("p","ma-gram-note",gramNote));
 const safeExpanded=parsed.every(p=>["reviewed","food"].includes(riskOf(p[0])));
 // Compare actual recorded source weights with the current language. This is arithmetic on the source ingredients, not a dosage recommendation.
 const sourceRows=book==="qarabadin"?parseWeightRows(pt(record?.fields?.ur?.ingredients||""),true):[];
 const sameSourceMass=sourceRows.length>0&&sourceRows.length===parsed.length&&parsed.every((p,i)=>Number.isFinite(displayGrams(p))&&Number.isFinite(displayGrams(sourceRows[i]))&&Math.abs(displayGrams(p)-displayGrams(sourceRows[i]))<=1e-8*Math.max(1,displayGrams(p)));
 const registeredHazard=Array.isArray(record?.ingredientSafety)&&record.ingredientSafety.some(x=>x&&["toxic","hazardous"].includes(x.status));
 const sourceArithmetic=book==="qarabadin"&&sameSourceMass&&!registeredHazard&&(record?.cloudApproved&&!ownerPreview||record?.ownerPreview&&ownerPreview&&record.status==="approved");
 const foodOnly=parsed.length>0&&!registeredHazard&&parsed.every(p=>riskOf(p[0])!=="hazard")&&(sourceArithmetic||(record?.cloudApproved&&!ownerPreview&&(sameLegacyRows||safeExpanded))||(record?.ownerPreview&&ownerPreview&&safeExpanded));
 if(foodOnly&&allKnown&&Number.isFinite(total)&&total>0){foodScale={total,unit:"g",rows:tableRows.map(p=>({name:p[0],grams:displayGrams(p)}))};}
 else if(foodOnly&&parsed.every(p=>partUnits.has(unitKey(p[2]))&&Number.isFinite(numeric(p[1]))&&numeric(p[1])>0)){const partsTotal=parsed.reduce((sum,p)=>sum+numeric(p[1]),0);foodScale={total:partsTotal,unit:({ps:"حصې",fa:"قسمت",ur:"حصے",en:"parts"}[lang]),rows:parsed.map(p=>({name:p[0],grams:numeric(p[1])}))};}}else ingredients.append(node("p","",labels[7]));
 const calc=node("details","ma-calc ma-detail-section");
 const ratioText={ps:["د ترکیب د وزن تناسب","د کتاب د ثبت سوو اجزاوو مجموعي وزن","د مفرد نوم","اصلي وزن (g)","تناسب (%)","د اجزاوو په ثبت سوو وزنونو کي نامعلوم، حجمي یا نسبي مقدار سته؛ بشپړ تناسب نه محاسبه کېږي.","د وروستي تیار سوي مرکب وزن نه دی؛ د تیاري پر مهال بدلونونه پکښي نه دي حساب سوي."],fa:["تناسب وزن ترکیب","وزن مجموعی اجزای ثبت‌شده در کتاب","نام مفرد","وزن اصلی (g)","تناسب (%)","اجزای نامعلوم، حجمی یا نسبی دارد؛ تناسب کامل محاسبه نمی‌شود.","این وزن ترکیب نهایی نیست؛ تغییرات حین تهیه در آن محاسبه نشده است."],ur:["ترکیب کے وزن کا تناسب","کتاب میں درج اجزاء کا کل وزن","مفرد کا نام","اصل وزن (g)","تناسب (%)","کچھ مقداریں نامعلوم، حجمی یا نسبتی ہیں؛ پورا تناسب نہیں نکالا گیا۔","یہ تیار شدہ مرکب کا وزن نہیں؛ تیاری کے دوران تبدیلیاں شامل نہیں۔"],en:["Formula weight proportions","Total recorded ingredient weight","Ingredient","Source weight (g)","Proportion (%)","Some amounts are unknown, volumetric or relative; a complete weight proportion cannot be calculated.","This is not the finished product weight; changes during preparation have not been calculated."]}[lang];
 const ratioHeading=fieldHeading("summary",1);ratioHeading.querySelector("span:nth-child(2)").textContent=ratioText[0];calc.append(ratioHeading);
 const ratioPanel=node("div","ma-ratio-panel");
 const recordedTotal=parsed.length&&parsed.every(p=>Number.isFinite(displayGrams(p)))?parsed.reduce((sum,p)=>sum+displayGrams(p),0):NaN;
 if(Number.isFinite(recordedTotal)&&recordedTotal>0){
   const totalLine=node("p","ma-ratio-total",ratioText[1]+": "+fmtWeight(recordedTotal)+" g");ratioPanel.append(totalLine);
   if(!foodScale&&book!=="qarabadin"){const table=node("table","ma-ingredient-table ma-ratio-table"),head=node("thead"),hr=node("tr");[ratioText[2],ratioText[3],ratioText[4]].forEach(v=>hr.append(node("th","",v)));head.append(hr);table.append(head);const body=node("tbody");for(const p of tableRows){const g=displayGrams(p),tr=node("tr");tr.append(node("td","",p[0]),node("td","ma-grams",fmtWeight(g)),node("td","ma-grams",fmtWeight(100*g/recordedTotal)));body.append(tr);}table.append(body);ratioPanel.append(table);}
   ratioPanel.append(node("p","ma-gram-note",ratioText[6]));
 }else if(raw)ratioPanel.append(node("p","",ratioText[5]));
 if(raw)calc.append(ratioPanel);
 // Owner-confirmed general input proportion applies only to five powder/qiwam dosage-form chapters; khamira uses a separate historical reference for filtered decoction and sugar.
 // It does not infer the ingredients, change a printed recipe, or calculate finished yield/dose.
 
 // Ratio selection is independent of the recorded recipe and changes only entered aggregate weights.
 const ratioLabels={ps:["د قوام تناسب","خپل ټاکلی نسبت","د قوام څو برابره وزن","د انتخاب سوي تناسب حساب"],fa:["نسبت قوام","نسبت دلخواه","چند برابر وزن قوام","محاسبهٔ نسبت انتخابی"],ur:["قوام کا تناسب","اپنی مرضی کا تناسب","قوام کے وزن کا ضریب","منتخب تناسب کا حساب"],en:["Qiwam ratio","Custom ratio","Qiwam weight multiplier","Selected ratio calculation"]}[lang];
 function ratioControl(initial,field,update){
   const select=node("select","ma-scale-select ma-qiwam-ratio"),custom=node("input","ma-weight-input ma-qiwam-custom");
   for(const v of ["2","2.5","3","4","custom"]){const o=node("option","",v==="custom"?ratioLabels[1]:"1 : "+v);o.value=v;select.append(o);}
   select.value=String(initial);custom.type="number";custom.min="0";custom.step="any";custom.value=String(initial);custom.inputMode="decimal";
   const label=field(ratioLabels[2],custom),group=node("div","ma-semisolid-inputs");group.append(field(ratioLabels[0],select),label);
   const mode=()=>{label.hidden=select.value!=="custom";label.style.display=label.hidden?"none":"block";update();};
   select.addEventListener("change",mode);custom.addEventListener("input",update);label.hidden=true;label.style.display="none";
   return {group,value:()=>select.value==="custom"?(custom.value.trim()===""?NaN:Number(custom.value)):Number(select.value)};
 }
 if(semiSolid&&!khamira){
   const oilName=name=>/(?:^|[\s،,])(?:روغن|گھی|گھی|ګهی|ګهي|غوړی|غوړي|غوړ|غوړیو|تیل|تيل|مکھن|کره|ghee|butter|oil)(?=$|[\s،,])/iu.test(simpleIngredient(name));
   const sourceIngredientRows=parseWeightRows(record?.fields?.ur?.ingredients||"",true);
   const hasOil=[...parsed,...sourceIngredientRows].some(p=>oilName(p[0]));
   const lab={ps:["د نیمه جامدو درملو عمومي تناسب","د وزن واحد","کیلوګرام","ګرام","د وچ سفوف وزن","د غوړو وزن","سفوف او غوړي","تیار سوی قوام (بوره یا شات)","د ګډولو مجموعي وزن","د اصلي نسخې ثبت سوي مقدارونه بېل دي.","د حفاظتي اجزاوو وزن (که وي)","حفاظتي اجزا","سفوف"],fa:["تناسب عمومی ادویهٔ نیمه‌جامد","واحد وزن","کیلوگرم","گرم","وزن سفوف خشک","وزن روغن","سفوف و روغن","قوام آماده (شکر یا عسل)","وزن مجموعی هنگام مخلوط کردن","مقادیر ثبت‌شدهٔ نسخهٔ اصلی جداگانه‌اند.","وزن اجزای نگهدارنده (در صورت وجود)","اجزای نگهدارنده","سفوف"],ur:["نیم جامد ادویہ کا عمومی تناسب","وزن کی اکائی","کلوگرام","گرام","خشک سفوف کا وزن","روغن کا وزن","سفوف اور روغن","تیار قوام (شکر یا شہد)","ملانے کے وقت کل وزن","اصل نسخے کی درج شدہ مقداریں الگ ہیں۔","حفاظتی اجزاء کا وزن (اگر ہوں)","حفاظتی اجزاء","سفوف"],en:["General semisolid mixing ratio","Weight unit","Kilograms","Grams","Dry powder weight","Oil weight","Powder and oil","Prepared qiwam (sugar or honey)","Total weight at mixing","Recorded source-recipe quantities are separate.","Preservative weight (if any)","Preservatives","Powder"]}[lang];
   const panel=node("section","ma-semisolid-panel"),title=node("h4","",lab[0]),tag=node("div","ma-semisolid-rule","1 : 3");tag.dir="ltr";panel.append(title,tag);
   const unit=node("select","ma-scale-select"),powder=node("input","ma-weight-input"),oil=hasOil?node("input","ma-weight-input"):null,preservative=node("input","ma-weight-input");
   for(const [v,l] of [["kg",lab[2]],["g",lab[3]]]){const o=node("option","",l);o.value=v;unit.append(o);}
   unit.value="kg";const weightInputs=[powder,...(oil?[oil]:[]),preservative];for(const input of weightInputs){input.type="number";input.min="0";input.step="any";input.inputMode="decimal";input.value=input===powder?"1":"0";}
   const field=(name,control)=>{const l=node("label","");l.append(node("span","",name),control);return l;};
   const ratio=ratioControl(3,field,()=>recalc());panel.append(ratio.group,field(lab[1],unit));
   const inputGrid=node("div","ma-semisolid-inputs");inputGrid.append(field(lab[4],powder));if(oil)inputGrid.append(field(lab[5],oil));else inputGrid.style.gridTemplateColumns="1fr";panel.append(inputGrid,field(lab[10],preservative));
   const results=node("div","ma-semisolid-results"),values=[];
   for(const [i,key] of [[hasOil?6:12,"mixture"],[7,"qiwam"],[11,"preservatives"],[8,"total"]]){const row=node("div",""),out=node("strong","ma-semisolid-value","—");out.dataset.value=key;out.dir="ltr";row.append(node("span","",lab[i]),out);results.append(row);values.push(out);}panel.append(results);
   let beforeUnit=unit.value;
   const recalc=()=>{const p=Number(powder.value),o=!oil||oil.value.trim()===""?0:Number(oil.value),a=preservative.value.trim()===""?0:Number(preservative.value),first=p+o,m=ratio.value(),q=first*m,total=first+q+a,ratioValid=Number.isFinite(m)&&m>0,valid=ratioValid&&powder.value.trim()!==""&&Number.isFinite(p)&&Number.isFinite(o)&&Number.isFinite(a)&&p>=0&&o>=0&&a>=0&&first>0&&Number.isFinite(total);tag.textContent=ratioValid?"1 : "+fmtWeight(m):"—";const nums=[first,q,a,total];values.forEach((out,i)=>{out.textContent=valid?fmtWeight(nums[i])+" "+unit.value:"—";});};
   unit.addEventListener("change",()=>{const factor=beforeUnit==="kg"&&unit.value==="g"?1000:beforeUnit==="g"&&unit.value==="kg"?0.001:1;for(const input of weightInputs)if(input.value.trim()!==""&&Number.isFinite(Number(input.value)))input.value=String(Number(input.value)*factor);beforeUnit=unit.value;recalc();});weightInputs.forEach(input=>input.addEventListener("input",recalc));recalc();
   panel.append(node("p","ma-gram-note",lab[9]));calc.append(panel);
 }


 // This is a reference-only arithmetic illustration of the book's general decoction method, not a formula scaler.
 // Individual source prescriptions may use different sugar proportions, water, honey or fruit extracts.
 if(khamira){
   const k={ps:["د خمیرې د قوام جلا حساب","د کتاب عمومي نسبت: ۱ برخه چاڼ سوې جوشانده او ۴ برخې سپینه بوره","د وزن واحد","کیلوګرام","ګرام","د چاڼ سوي جوشاندې وزن","د سپیني بورې وزن (د عمومي نسبت له مخي)","قرابادین همدرد، وروستۍ برخه، مخونه ۴۴۲–۴۴۳؛ د خمیرو باب، مخ ۱۱۰.","دا عمومي نسبت د جوشاندې لپاره دی، نه د وچ سفوف لپاره. د هري نسخې ثبت سوي مقدارونه جلا دي؛ د اوبو، شاتو او رب لرونکو نسخو مقدارونه له خپل متن څخه واخلئ.","د خمیرې د قوام غلظت تر شربت زیات دی. د ګډولو له امله خمیره حجیمه کېږي؛ دا حساب د وروستي تیار سوي وزن اندازه نه ښيي."],fa:["محاسبهٔ جداگانهٔ قوام خمیره","نسبت عمومی کتاب: ۱ قسمت جوشاندهٔ صاف‌شده و ۴ قسمت شکر سفید","واحد وزن","کیلوگرم","گرم","وزن جوشاندهٔ صاف‌شده","وزن شکر سفید (طبق نسبت عمومی)","قرابادین همدرد، بخش پایانی، صفحات ۴۴۲–۴۴۳؛ باب خمیره‌ها، صفحهٔ ۱۱۰.","این نسبت عمومی برای جوشانده است، نه سفوف خشک. مقادیر ثبت‌شدهٔ هر نسخه جداست؛ مقادیر نسخه‌های دارای آب، عسل یا رب را از متن همان نسخه بردارید.","قوام خمیره غلیظ‌تر از شربت است و با هم‌زدن حجم آن افزایش می‌یابد. این محاسبه وزن نهایی فرآورده را نشان نمی‌دهد."],ur:["خمیرے کے قوام کا الگ حساب","کتاب کا عمومی تناسب: ۱ حصہ چھنا ہوا جوشاندہ اور ۴ حصے شکر سفید","وزن کی اکائی","کلوگرام","گرام","چھنے ہوئے جوشاندے کا وزن","شکر سفید کا وزن (عمومی تناسب کے مطابق)","قرابادین ہمدرد، آخری حصہ، صفحات ۴۴۲–۴۴۳؛ باب خمیرے، صفحہ ۱۱۰۔","یہ عمومی تناسب جوشاندے کے لیے ہے، خشک سفوف کے لیے نہیں۔ ہر نسخے کی درج شدہ مقداریں الگ ہیں؛ پانی، شہد یا رب والے نسخوں کی مقداریں ان کے اپنے متن سے لیں۔","خمیرے کا قوام شربت سے گاڑھا ہوتا ہے اور گھوٹنے سے اس کا حجم بڑھتا ہے۔ یہ حساب تیار شدہ مرکب کا آخری وزن نہیں بتاتا۔"],en:["Separate khamira qiwam reference","General ratio in the book: 1 part strained decoction and 4 parts white sugar","Weight unit","Kilograms","Grams","Measured weight of strained decoction","White sugar weight (general reference ratio)","Qarabadeen Hamdard, final section, pp. 442–443; chapter on khamira, p. 110.","This general ratio concerns the decoction, not dry powder. The quantities in each individual source formula remain separate; use the original text for formulas containing water, honey or fruit extracts.","Khamira has a thicker qiwam than syrup and increases in volume when beaten. This calculation does not predict finished product weight."]}[lang];
   const panel=node("section","ma-semisolid-panel ma-khamira-panel");panel.append(node("h4","",k[0]),node("div","ma-semisolid-rule",k[1]));
   const unit=node("select","ma-scale-select"),dec=node("input","ma-weight-input"),out=node("strong","ma-semisolid-value","—");out.dataset.value="sugar";out.dir="ltr";
   for(const [v,l] of [["kg",k[3]],["g",k[4]]]){const o=node("option","",l);o.value=v;unit.append(o);}unit.value="kg";
   dec.type="number";dec.min="0";dec.step="any";dec.value="";
   const field=(label,control)=>{const w=node("label","");w.append(node("span","",label),control);return w;};
   panel.append(field(k[2],unit),field(k[5],dec));
   const results=node("div","ma-semisolid-results"),row=node("div","");row.append(node("span","",k[6]),out);results.append(row);panel.append(results);
   let previousUnit=unit.value;
   const recalc=()=>{const v=Number(dec.value);out.textContent=dec.value.trim()!==""&&Number.isFinite(v)&&v>0&&Number.isFinite(v*4)?fmtWeight(v*4)+" "+unit.value:"—";};
   unit.addEventListener("change",()=>{const factor=previousUnit==="kg"&&unit.value==="g"?1000:previousUnit==="g"&&unit.value==="kg"?0.001:1;if(dec.value.trim()!==""&&Number.isFinite(Number(dec.value)))dec.value=String(Number(dec.value)*factor);previousUnit=unit.value;recalc();});
   dec.addEventListener("input",recalc);recalc();
   panel.append(node("p","ma-gram-note",k[7]),node("p","ma-gram-note",k[8]),node("p","ma-gram-note",k[9]));calc.append(panel);
 }

 if(foodScale||(book==="qarabadin"&&raw&&parsed.length)){
 const available=!!foodScale;
 const w={ps:["د ترکیب د وزن تناسب","اصلي مجموعي وزن","د محاسبې ډول","د ټول وزن پر اساس","د یوه جز پر اساس","څو برابره مقدار","ټاکلی وزن (g)","جز وټاکئ","د جز موجود وزن (g)","د مقدار ضریب","محاسبه سوی وزن (g)","مجموعي وزن","بېرته تنظیم"],fa:["تناسب وزن ترکیب","وزن مجموعی اصلی","نوع محاسبه","بر اساس وزن کل","بر اساس یک جزء","چند برابر مقدار","وزن مطلوب (g)","انتخاب جزء","وزن موجود جزء (g)","ضریب مقدار","وزن محاسبه‌شده (g)","وزن مجموعی","بازنشانی"],ur:["ترکیب کے وزن کا تناسب","اصل کل وزن","حساب کی قسم","کل وزن کے مطابق","ایک جز کے مطابق","مقدار کے گنا","مطلوبہ وزن (g)","جز منتخب کریں","جز کا موجودہ وزن (g)","مقدار کا ضریب","حساب شدہ وزن (g)","کل وزن","دوبارہ ترتیب"],en:["Formula weight proportions","Original total weight","Calculation mode","By total weight","By one ingredient","Multiply quantities","Target weight (g)","Select ingredient","Available ingredient weight (g)","Quantity multiplier","Calculated weight (g)","Total weight","Reset"]}[lang];
 const model=foodScale||{unit:"g",total:recordedTotal,rows:tableRows.map(p=>({name:p[0],grams:displayGrams(p)}))};
 const unit=model.unit;if(unit==="g"){const inputLabels={ps:["د اجزاوو ټاکلی مجموعي وزن (g)","د اجزاوو د مجموعي وزن پر اساس"],fa:["وزن مجموعی مطلوب اجزا (g)","بر اساس وزن مجموعی اجزا"],ur:["اجزاء کا مطلوبہ کل وزن (g)","اجزاء کے کل وزن کے مطابق"],en:["Target total ingredient weight (g)","By total ingredient weight"]}[lang];w[6]=inputLabels[0];w[3]=inputLabels[1];}if(unit!=="g"){const partLabels={ps:["د ترکیب د برخو تناسب","اصلي مجموعي برخې","د مجموعي برخو پر اساس","ټاکلې برخې","د جز ټاکلې برخې","محاسبه سوې برخې","مجموعي برخې"],fa:["تناسب قسمت‌های ترکیب","مجموع قسمت‌های اصلی","بر اساس قسمت‌های کل","قسمت‌های مطلوب","قسمت‌های جزء","قسمت‌های محاسبه‌شده","مجموع قسمت‌ها"],ur:["ترکیب کے حصوں کا تناسب","اصل کل حصے","کل حصوں کے مطابق","مطلوبہ حصے","جز کے حصے","حساب شدہ حصے","کل حصے"],en:["Formula part proportions","Original total parts","By total parts","Target parts","Ingredient parts","Calculated parts","Total parts"]}[lang];for(const [i,j] of [[0,0],[1,1],[3,2],[6,3],[8,4],[10,5],[11,6]])w[i]=partLabels[j];}
 const panel=node("div",available?"ma-scale-panel":"ma-scale-panel ma-scale-reference");panel.append(node("h4","",w[0]),node("p","",w[1]+": "+(Number.isFinite(model.total)?fmtWeight(model.total)+" "+unit:"—")));
 const mode=node("select","ma-scale-select"),pick=node("select","ma-scale-select"),target=node("input","ma-weight-input"),multiple=node("select","ma-scale-select ma-multiplier-choice");
 function wrap(label,field){const l=node("label","");l.append(node("span","",label),field);return l}
 ["total","ingredient","multiple"].forEach((v,i)=>{const o=node("option","",w[3+i]);o.value=v;mode.append(o)});
 model.rows.forEach((p,i)=>{const o=node("option","",p.name+" ("+Number(p.grams.toFixed(4))+" "+unit+")");o.value=String(i);pick.append(o)});
 const modeLabel=wrap(w[2],mode),pickLabel=wrap(w[7],pick),targetLabel=wrap(w[6],target),multipleLabel=wrap(w[9],multiple);target.type="number";target.min="0";target.step="any";target.inputMode="decimal";for(const v of ["1","2","3","4","5","custom"]){const opt=node("option","",v==="custom"?ratioLabels[1]:v+" ×");opt.value=v;multiple.append(opt);}panel.append(modeLabel,pickLabel,multipleLabel,targetLabel);
 const table=node("table","ma-ingredient-table"),head=node("thead"),tr=node("tr");[ui[0],ui[1],available?w[10]:ratioText[3]].forEach(v=>tr.append(node("th","",v)));head.append(tr);table.append(head);
 const body=node("tbody"),outputs=[];model.rows.forEach((p,i)=>{const row=node("tr"),out=node("td","");out.dir="ltr";row.append(node("td","",String(i+1)),node("td","",p.name),out);outputs.push(out);body.append(row)});table.append(body);panel.append(table);
 const sum=node("p","ma-scale-sum"),reset=node("button","ma-scale-reset",w[12]);reset.type="button";
 const recalc=()=>{if(!available)return;const n=mode.value==="multiple"&&multiple.value!=="custom"?Number(multiple.value):Number(target.value),base=mode.value==="ingredient"?model.rows[Number(pick.value)]?.grams:mode.value==="multiple"?1:model.total,factor=n/base,valid=(mode.value==="multiple"&&multiple.value!=="custom"||target.value!=="")&&Number.isFinite(factor)&&factor>0&&Number.isFinite(model.total*factor);outputs.forEach((out,i)=>{out.textContent=valid?fmtWeight(model.rows[i].grams*factor)+" "+unit:"—"});sum.textContent=w[11]+": "+(valid?fmtWeight(model.total*factor)+" "+unit:"—")};
 const show=(label,on)=>{label.hidden=!on;label.style.display=on?"block":"none";};
 const changeMode=()=>{const ingredient=mode.value==="ingredient",isMultiple=mode.value==="multiple";show(pickLabel,ingredient);show(multipleLabel,isMultiple);show(targetLabel,!isMultiple||multiple.value==="custom");targetLabel.firstChild.textContent=ingredient?w[8]:isMultiple?w[9]:w[6];target.value=String(ingredient?model.rows[Number(pick.value)]?.grams||"":isMultiple?multiple.value==="custom"?2:multiple.value:model.total);recalc()};
 if(available){mode.value="total";pick.value="0";multiple.value="2";mode.addEventListener("change",changeMode);pick.addEventListener("change",changeMode);multiple.addEventListener("change",changeMode);target.addEventListener("input",recalc);reset.addEventListener("click",()=>{mode.value="total";pick.value="0";multiple.value="2";changeMode()});panel.append(sum,reset);changeMode();}
 else{mode.value="total";mode.disabled=true;target.disabled=true;target.value=Number.isFinite(model.total)?fmtWeight(model.total):"";show(pickLabel,false);show(multipleLabel,false);outputs.forEach((out,i)=>{const g=model.rows[i].grams;out.textContent=Number.isFinite(g)?fmtWeight(g)+" "+unit:"—";});sum.textContent=w[11]+": "+(Number.isFinite(model.total)?fmtWeight(model.total)+" "+unit:"—");panel.append(sum,node("p","ma-gram-note",Number.isFinite(model.total)?riskLabels[2]:ratioText[5]));}
 // The original formula calculation comes before the separate qiwam method.
 const extra=calc.querySelector(".ma-semisolid-panel");if(extra)calc.insertBefore(panel,extra);else calc.append(panel);
 }
 if(raw||semiSolid)root.append(ingredients,calc);else root.append(ingredients);
    for(let i=2;i<=6;i++){
      const d=node("details","ma-detail-section"+(i===5?" ma-caution":""));
      d.append(fieldHeading("summary",i));
      const field=["ingredients","calculator","preparation","properties","use","precautions","reference"][i];
      let value=(record?.cloudApproved||record?.ownerPreview)&&record.fields?.[lang]?.[field]||labels[7];
      if(i===5)value=(value===labels[7]?"":value+"\n\n")+t("safety");
      if(i===6&&record)value=[value===labels[7]?"":value,t(book),chapterTitle({id:chapter}),record.page||record.printedPage?t("page")+pt(record.page||record.printedPage):"",record.id,record.note].filter(Boolean).join(" · ");
      d.append(node("p","",value));root.append(d);
    }
  }
  function showDetail(record){
    renderStructuredDetail(record);
    const data=current();
    el("recipe-title").textContent=record?displayTitle(record):"";
    el("recipe-title").hidden=!record;
    el("original-title").textContent=record?(record.originalTitle||record.title):"—";
    if(!record){
      el("recipe-source").textContent=data.title;
      el("recipe-note").textContent=t("noteMissing");
      el("original-text").textContent=t("notDigitized");
      el("translation").textContent=t("missingTranslation");
      el("review-status").textContent=t("notReviewed");
      return;
    }
    if(record&&(record.cloudApproved||record.ownerPreview)){
      el("recipe-source").textContent=(record.source||t(book))+" · "+(record.page?t("page")+pt(record.page)+" · ":"")+(record.ownerPreview?previewLabels[lang]:t("published"));
      el("recipe-note").textContent=record.note||t("approvedSource");
      el("original-text").textContent=record.originalUrdu||t("notDigitized");
      el("translation").textContent=(lang==="ur"?(record.translations?.ur||record.originalUrdu):(record.translations?.[lang]||(lang==="ps"?record.pashto:"")))||t("missingTranslation");
      el("review-status").textContent=record.ownerPreview?previewLabels[lang]:t("published");
      return;
    }
    if(book==="sabir"){
      el("recipe-source").textContent=t("sabir")+" · "+t("wordIndex")+" · "+chapterTitle({id:chapter})+" · "+t("recipe")+pt(record.number);
      el("recipe-note").textContent=record.note||t("sourceIndex");
      el("original-text").textContent=t("notDigitized");
      el("translation").textContent=t("missingTranslation");
      el("review-status").textContent=t("notReviewed");
    }else{
      el("recipe-source").textContent=t("qanun")+" · "+t("page")+pt(record.printedPage)+(record.pdfPage?" · PDF "+t("page")+pt(record.pdfPage):"");
      el("recipe-note").textContent=record.note||t("sourceIndex");
      el("original-text").textContent=t("notDigitized");
      el("translation").textContent="پښتو علمي ژباړه لا نه ده ثبت سوې.";
      el("review-status").textContent=t("notReviewed");
    }
  }
  const qarabadinIconPaths=["<path d=\"M3 13h18l-2.4 5a3 3 0 0 1-2.7 1.8H8.1a3 3 0 0 1-2.7-1.8z\"/><circle cx=\"7.5\" cy=\"10\" r=\"2.5\"/><circle cx=\"16.5\" cy=\"10\" r=\"2.5\"/><circle cx=\"12\" cy=\"7.5\" r=\"2.5\"/><path d=\"M12 5c0-1 1-2 2-2\"/>","<path d=\"M9 3h6v4l3 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l3-3zM9 6h6\"/><path d=\"M12 11v6m-3-3h6\"/>","<path d=\"M4 16h15l-1.5 3H6zM5 16c.8-3 3-5.5 6.5-5.5S17 13 18 16\"/><path d=\"m13 11 6-7a1.3 1.3 0 0 1 2 1.7l-6 7\"/>","<path d=\"m5 5 14 0 3 6-10 10L2 11zM5 5l7 16 7-16M2 11h20M9 5l-3 6m9-6 3 6\"/>","<circle cx=\"7\" cy=\"7\" r=\"3\"/><circle cx=\"17\" cy=\"7\" r=\"3\"/><circle cx=\"7\" cy=\"17\" r=\"3\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><path d=\"m5 5 4 4m6 6 4 4\"/>","<path d=\"M4 13h16l-2.5 6H6.5zM5 13l3-3 3 1 4-4 4 6M9 10l1-3m5 0 2-3\"/>","<path d=\"M6 9h12l2 3v8H4v-8zM5 9h14M7 5c1.7-2 3.8 1.8 5.4 0 1.6-1.8 3.7 2 5.1 0M8 15h8M9 18h6\"/>","<path d=\"M9 3h6v4l4 4v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8l4-4zM9 6h6M5 12h14m-9 4h4\"/>","<rect x=\"6\" y=\"8\" width=\"12\" height=\"13\" rx=\"2\"/><path d=\"M7 8V5h10v3M9 5V3m3 2V3m3 2V3M9 13h.01m3 2h.01m3-2h.01m-6 5h6\"/>","<path d=\"M6 5h12M7 5v3l-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9l-2-2V5M5 12h14\"/><path d=\"M12 13c-1.5-1.7-4-1-4 1.2 0 2.6 4 4.8 4 4.8s4-2.2 4-4.8c0-2.2-2.5-2.9-4-1.2z\"/>","<path d=\"M9 3h6M10 3v7l-5 7a2.5 2.5 0 0 0 2 4h10a2.5 2.5 0 0 0 2-4l-5-7V3M7 16h10\"/><path d=\"M11 7c3-4 5-2 6-4m-8 15h.01m6 0h.01\"/>","<path d=\"M10 3h4v4l3 2v11H7V9l3-2zM10 5h4\"/><path d=\"M12 11c-2 3-3 4.1-3 5.3a3 3 0 0 0 6 0C15 15.1 14 14 12 11z\"/>","<path d=\"M9 3h4v5c4 1 6 4 6 7a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6c0-3 2-6 4-7zM9 6h4M15 7h3a3 3 0 0 1 0 6M7 14h10\"/>","<path d=\"M3 12h17l-2 6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM6 20h12M13 12l5-8a1.5 1.5 0 0 1 2.6 1.5l-4 6.5M6 10l3-3 3 3\"/>","<path d=\"M5 5h14l-2 15H7zM6 11h12M15 11l3-8\"/><path d=\"M9 8c1-2 3-2 4 0m-3 7h.01m3 2h.01\"/>","<path d=\"M3 17h10l-1-6H4zM5 11V7h6v4M6 4h4M16 19l5-13m-5 0h5m-4-2h4m-2 4h3\"/>","<path d=\"M9 3h6v4l3 3v10H6V10l3-3zM9 6h6M6 12h12\"/><path d=\"M12 13c-1.4 2.2-2 2.8-2 3.6a2 2 0 0 0 4 0c0-.8-.6-1.4-2-3.6z\"/>","<path d=\"M12 3c-2 2-4 5-4 8v6a4 4 0 0 0 8 0v-6c0-3-2-6-4-8zM8 16h8\"/>","<rect x=\"4\" y=\"7\" width=\"16\" height=\"10\" rx=\"3\" transform=\"rotate(-35 12 12)\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\" transform=\"rotate(-35 12 12)\"/><path d=\"M5.5 12h.01m13 0h.01\"/>","<path d=\"M4 18h14v3H4zM6 10h10v8H6zM5 10h12M14 10l4-7 2 1-3 6M9 14h4\"/>","<path d=\"M9 3h6v4l3 3v10H6V10l3-3zM9 6h6M6 12h12\"/><path d=\"M12 14c-1.4 2.2-2 2.8-2 3.6a2 2 0 0 0 4 0c0-.8-.6-1.4-2-3.6zM3 12h1m16 0h1\"/>","<circle cx=\"10\" cy=\"11\" r=\"6\"/><path d=\"m6 7 8 8\"/><ellipse cx=\"17.5\" cy=\"17\" rx=\"3.5\" ry=\"2.5\" transform=\"rotate(-35 17.5 17)\"/><path d=\"m16 15 2.5 4\"/>","<path d=\"m7 13 9-9 4 4-9 9H7zM14 6l4 4M7 17l-2 2\"/><path d=\"M5 19c-.8 1.2-1.5 1.9-1.5 2.5a1.5 1.5 0 0 0 3 0C6.5 20.9 5.8 20.2 5 19z\"/>","<ellipse cx=\"12\" cy=\"7\" rx=\"8\" ry=\"3\"/><path d=\"M4 7v10c0 5 16 5 16 0V7M4 12c0 4 16 4 16 0M9 7h6\"/>","<path d=\"M2 12s4-5 10-5 10 5 10 5-4 5-10 5-10-5-10-5z\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/><path d=\"m17 20 5-6\"/>","<path d=\"M5 13h14l-2 5H7zM9 18h6v3H9zM8 10c0-2 3-2 3-4 0 2 3 3 3 5m2-1 1-3\"/>","<circle cx=\"10\" cy=\"14\" r=\"6\"/><path d=\"m6 10 8 8M17 3l4 4-4 4-4-4zM15 7h4\"/>","<path d=\"M6 8h12l2 3v9H4v-9zM5 8h14M12 6C7 6 7 2 10 3c2-3 5-1 5 1 3 1 2 4-3 2z\"/><path d=\"M12 13c-3-3-5 1 0 4 5-3 3-7 0-4z\"/>","<path d=\"M4 11c0-4 5-7 7-8 3 4 2 8-1 11-3 2-6 0-6-3zM13 15c0-4 5-7 7-8 3 4 2 8-1 11-3 2-6 0-6-3zM6 12l3-5m6 9 3-5\"/>","<path d=\"M5 16c-2-2-2-5 0-6 3-2 6 0 7 2l8-8 2 2-8 9c-1 4-6 5-9 1z\"/><path d=\"M7 16c1 0 3-1 3-2\"/>","<path d=\"M6 5h12M7 5v3l-2 2v10h14V10l-2-2V5M5 12h14\"/><path d=\"M12 15c-4-4-6 3 0 4 6-1 4-8 0-4zM12 14l2-1\"/>","<path d=\"m7 3 10 4-4 10-4 2-4-2 2-14zM9 19l-1 3 4 1 1-3M9 8l6 2M7 13l6 2\"/>","<path d=\"M4 8h12l2 3v10H2V11zM3 8h14M4 14h12M15 10l5-7 2 1-5 8M7 17h5\"/>","<path d=\"M12 12c-4-7-7-1-4 1-5 3-1 7 4 3 5 4 9 0 4-3 3-2 0-8-4-1zM12 8V3m0 18v-4M9 4l3 3 3-3\"/><circle cx=\"12\" cy=\"13\" r=\"1.5\"/>","<path d=\"m3 12 5-4 5 4-5 5zM8 8v9M3 12v5l5 4 5-4v-5M14 6l4-3 4 3-4 4zM18 3v7M14 6v4l4 3 4-3V6\"/>","<path d=\"M3 11h9v10H3zM4 8h7v3M15 4h5v4l2 3v10h-7V11l2-3V4M17 7h3M5 15h5m7 0h3\"/>"];
  function qarabadinIcon(id){const icon=node("span","qarab-card-icon");icon.setAttribute("aria-hidden","true");icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+(qarabadinIconPaths[id-1]||qarabadinIconPaths[35])+'</svg>';return icon;}
  function renderChapters(){
    const data=current(),root=el("chapters");
    root.replaceChildren();
    el("chapters-count").textContent=pt(data.chapters.length)+t("chapterCount");
    if(book==="qarabadin"&&!data.chapters.length){el("chapters-count").textContent="";root.append(node("p","empty",t("qarabadinStatus")));return;}
    data.chapters.forEach(c=>{
      const button=node("button","chapter");button.type="button";
      button.setAttribute("aria-pressed",String(c.id===chapter&&view!=="chapters"));
      if(book==="qarabadin"){const top=node("span","qarab-card-top");top.append(qarabadinIcon(c.id),node("span","chapter-index",pt(c.id)));button.append(top);}else{button.append(node("span","chapter-index",pt(c.id)));}
      button.append(node("strong","",chapterTitle(c)));
      let summary="";
      if(book==="qarabadin"){summary=pt(c.count)+t("recipeCount")+(c.id===36?"":" · "+t("page")+pt(c.start));}else if(book==="sabir"){
        summary=pt(c.count)+t("recipeCount")+" · "+t("page")+pt(c.start);
      }else{
        summary=t("page")+pt(c.start)+(c.end?" – "+pt(c.end):"");
      }
      button.append(node("small","",summary));
      button.addEventListener("click",()=>chooseChapter(c.id));root.append(button);
    });
  }
  function renderList(){
    if(chapter===null)return;
    const data=current(),root=el("recipe-list");
    root.replaceChildren();
    const q=norm(el("recipe-search").value);
    const records=data.records.filter(r=>
      r.chapter===chapter &&
      (!q||norm(r.title).includes(q)||norm(r.id).includes(q)||
        (r.printedPage!==undefined&&String(r.printedPage).includes(q))||
        (r.number!==undefined&&String(r.number).includes(q)))
    );
    if(view!=="detail"&&!records.some(r=>r.id===selected))selected="";
    const category=data.chapters.find(c=>c.id===chapter);
    el("list-title").textContent=category?chapterTitle(category):data.title;
    el("result-count").textContent=pt(records.length)+t("recipeCount");
    if(!records.length){
      root.append(node("p","empty",q?t("noResults"):(book==="qarabadin"?t("qarabadinStatus"):t("empty"))));
      showDetail(null);return;
    }
    records.forEach(r=>{
      const button=node("button","recipe");button.type="button";
      button.setAttribute("aria-pressed",String(r.id===selected));
      const main=node("span");
      const fullTitle=displayTitle(r);
      const prefixes=(book==="qarabadin"?[]:[chapterTitle(category||{id:chapter}),chapterTranslations.ps[Number(chapter)-1],chapterTranslations.ur[Number(chapter)-1],chapterTranslations.fa[Number(chapter)-1],chapterTranslations.en[Number(chapter)-1]]).filter(Boolean).map(x=>x.replace(/\s+(مجربات|Formulas)$/u,"").replace(/^مجربات\s+/u,""));
      let shortTitle=fullTitle;
      for(const prefix of prefixes){const words=prefix.split(/\s+/);const match=fullTitle.match(new RegExp("^("+words.map(w=>w.replace(/[یيى]/g,"[یيى]")).join("\\s+")+")\\s*[-–:،]?\\s+","iu"));if(match&&fullTitle.slice(match[0].length).trim()){shortTitle=fullTitle.slice(match[0].length).trim();break;}}
      main.append(node("strong","",shortTitle),node("small","",r.id+(r.page||r.printedPage?" · "+t("page")+pt(r.page||r.printedPage):"")));
      button.append(node("span","ma-recipe-number",pt(r.number??records.indexOf(r)+1)),main,node("span","ma-recipe-arrow",lang==="en"?"›":"‹"));
      button.addEventListener("click",()=>{
        navigate(book,chapter,r.id);
      });
      root.append(button);
    });
    showDetail(records.find(r=>r.id===selected));
  }
  function renderTopics(){
    const data=current(),root=el("topic-list");root.replaceChildren();
    (data.topics||[]).forEach(t=>{
      const article=node("article","topic");
      article.append(node("h3","",t.titles?.[lang]||t.title));
      if(t.description)article.append(node("p","",t.description));
      if(t.printedPage!==undefined)article.append(node("p","",({ps:"مخ ",fa:"صفحه ",ur:"صفحہ ",en:"Page "}[lang])+pt(t.printedPage)));
      root.append(article);
    });
    if(!root.children.length)root.append(node("p","empty",book==="qarabadin"?t("qarabadinStatus"):"د دې کتاب د علمي اصولو فهرست لا نه دی ثبت سوی."));
  }
  function updateViews(){
    const listMode=!library&&view==="list";
    document.documentElement.classList.toggle("ma-qarabadin-overview",book==="qarabadin"&&view==="chapters"&&!library);
    document.documentElement.classList.toggle("ma-list-mode",listMode);
    const sticky=document.getElementById("ma-sticky-header");
    if(listMode&&!sticky){
      const header=node("div","ma-sticky-header");header.id="ma-sticky-header";
      const top=document.querySelector(".topbar");
      top.before(header);header.append(top,el("list-panel").querySelector(".panel-heading"),el("recipe-search"));
    }else if(!listMode&&sticky){
      const top=sticky.querySelector(".topbar"),heading=sticky.querySelector(".panel-heading"),search=el("recipe-search");
      sticky.before(top);el("list-panel").prepend(heading);el("recipe-list").before(search);sticky.remove();
    }
    const overview=view==="chapters";
    primary.style.display=overview?"":"none";
    el("ma-languages").style.setProperty("display",view==="detail"?"":"none","important");
    document.querySelector(".topbar .back").href=library?"../app.html":overview?previewHome:routeHref(book);
    el("chapter-back").hidden=true;
    el("chapter-back").style.display="none";
    el("chapter-title").style.display="none";
    el("chapters-view").hidden=!overview;
    el("chapter-view").hidden=overview;
    el("list-panel").hidden=view!=="list";
    el("recipe-detail").hidden=view!=="detail";
    if(!library&&view==="detail")document.querySelector(".topbar .back").href=routeHref(book,chapter);
    const category=current().chapters.find(c=>c.id===chapter);
    el("chapter-title").textContent=category?chapterTitle(category):"";
  }
  function render(){
    if(previewBanner)previewBanner.textContent=previewLabels[lang];
    document.querySelector(".hero").style.display=library?"":"none";
    el("ma-languages").hidden=library;
    document.querySelector(".topbar .brand h1").textContent=t(library?"brandTitle":book);
    el("page-title").textContent=t(library?(el("page-title").dataset.i18n||"brandTitle"):book);
    document.querySelector(".topbar .back").setAttribute("aria-label",library?({ps:"د غزالي اپ ته ستنېدل",fa:"بازگشت به غزالی",ur:"غزالی ایپ پر واپس جائیں",en:"Back to Ghazali"}[lang]):labels[lang][1]);
    renderLibrary();
    if(!library){renderChapters();renderList();}
    updateViews();
    if(library)primary.style.display="none";
  }
  function selectSection(which,{keepRoute=false}={}){
    section=which;const isRecipes=which==="recipes";
    primary.style.display=library?"none":"";
    if(library){el("recipes-panel").hidden=true;el("topics-panel").hidden=true;el("recipes-panel").style.display="none";el("topics-panel").style.display="none";return;}
    el("recipes-panel").style.display="";el("topics-panel").style.display="";
    if(!keepRoute&&isRecipes&&el("recipes-panel").hidden){
      chapter=null;selected="";view="chapters";el("recipe-search").value="";
      render();
    }
    el("recipes-panel").hidden=!isRecipes;
    el("topics-panel").hidden=isRecipes;
    el("recipes-tab").classList.toggle("active",isRecipes);
    el("topics-tab").classList.toggle("active",!isRecipes);
    el("recipes-tab").setAttribute("aria-pressed",String(isRecipes));
    el("topics-tab").setAttribute("aria-pressed",String(!isRecipes));
  }
  el("recipe-search").addEventListener("input",renderList);
  el("chapter-back").addEventListener("click",()=>{
    navigate(book,null,null,{back:true});
  });
  el("recipe-back").addEventListener("click",()=>{
    navigate(book,chapter,null,{back:true});
  });
  el("recipes-tab").addEventListener("click",()=>selectSection("recipes"));
  el("topics-tab").addEventListener("click",()=>selectSection("topics"));
  document.querySelectorAll(".book-tab").forEach(button=>button.addEventListener("click",()=>chooseBook(button.dataset.book)));
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.lang;try{localStorage.setItem("gk_lang",lang)}catch(e){}applyLanguage()}));
  document.querySelector(".topbar .back").addEventListener("click",e=>{
    if(library||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(view==="detail")navigate(book,chapter,null,{back:true});
    else if(view==="list")navigate(book,null,null,{back:true});
    else navigate(null,null,null,{back:true});
  });
  window.addEventListener("popstate",()=>applyRoute(location.search));
  applyRoute(location.search,false);applyLanguage();
  const listStyle=document.createElement("style");
  listStyle.textContent=".recipe-list{display:grid!important;grid-template-columns:1fr!important;gap:12px!important}.recipe-list .recipe{display:grid!important;grid-template-columns:48px minmax(0,1fr) 20px;align-items:center;gap:12px;text-align:start;border-radius:18px;padding:16px;min-height:88px}.recipe-list .recipe strong{display:block;font-size:1.08rem;line-height:1.7}.recipe-list .recipe small{display:block;opacity:.75;margin-top:4px}.ma-recipe-number{display:grid;place-items:center;background:#eee8d4;color:#80662b;border-radius:12px;min-height:46px;font-weight:700}.ma-recipe-arrow{color:#92722e;font-size:24px}.list-panel .search-label{display:none}#recipe-search{position:sticky;top:0;z-index:5;background:var(--card,#fff);margin-bottom:14px}html[data-theme=night] #recipe-search{background:#20382f;color:#fff}";
  listStyle.textContent+=".recipe-list{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}.recipe-list .recipe{grid-template-columns:28px minmax(0,1fr)!important;gap:6px!important;padding:9px!important;min-height:66px!important;border-radius:12px!important}.recipe-list .recipe strong{font-size:.95rem!important;line-height:1.55!important}.recipe-list .recipe small{font-size:.72rem!important;overflow-wrap:anywhere}.ma-recipe-number{min-height:28px!important;border-radius:8px!important;font-size:.8rem}.ma-recipe-arrow{display:none!important}#list-panel{padding:8px!important}";listStyle.textContent+=".ma-list-mode .ma-sticky-header{position:sticky;top:0;z-index:30;background:var(--bg);border:1px solid var(--bd);border-radius:18px;padding:10px 12px;margin:0 0 12px;box-shadow:0 5px 12px rgba(0,0,0,.08)}.ma-list-mode .ma-sticky-header .topbar{padding:0 0 10px}.ma-list-mode .ma-sticky-header .panel-heading{margin:0 0 8px;align-items:center}.ma-list-mode .ma-sticky-header #recipe-search{position:static;margin:0;background:var(--tile);min-height:44px}.ma-list-mode #list-panel{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;overflow:visible!important}.ma-list-mode #recipe-list{margin:0!important;max-height:none!important;overflow:visible!important}.ma-list-mode #chapter-view .interior-heading{display:none}.ma-list-mode .workspace{display:block}.ma-list-mode #recipe-list .recipe{background:var(--card)}";document.head.append(listStyle);
  const detailStyle=document.createElement("style");detailStyle.textContent="#recipe-detail{border-radius:24px;padding:18px;overflow-wrap:anywhere}#recipe-title{font-size:1.45rem;line-height:1.7;color:inherit}#recipe-source{line-height:1.8;font-size:.9rem}#recipe-detail .info-row{border:1px solid #a5aa9855;border-radius:16px;padding:16px;margin:14px 0}#recipe-detail .info-row strong{display:block;color:#92722e;font-size:1rem;margin-bottom:8px}#recipe-detail .info-row p{white-space:pre-wrap;line-height:2;margin:0}#recipe-detail .detail-back{display:none}#recipe-detail .safety{font-size:.85rem;line-height:1.8}";detailStyle.textContent+=" #recipe-detail{background:none;border:0;box-shadow:none;padding:0!important}#recipe-detail .ma-ingredients,#recipe-detail .ma-calc,#recipe-detail .ma-detail-section{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:13px;margin:10px 0}#recipe-detail h3{font-size:1rem;color:var(--gold);margin:0 0 6px}#recipe-detail .ma-detail-section summary{cursor:pointer;font-weight:800;color:var(--ink)}#recipe-detail .ma-detail-section p,#recipe-detail .ma-ingredients p,#recipe-detail .ma-calc p{font-size:.86rem;line-height:1.85;color:var(--soft);margin:8px 0 0}#recipe-detail .ma-caution{border-inline-start:3px solid var(--gold)}#recipe-detail .ma-calc{border-style:dashed}#recipe-detail .ma-archive{margin-top:12px}#recipe-detail .ma-archive summary{color:var(--gold);cursor:pointer;font-weight:700}";detailStyle.textContent+=" #recipe-detail .ma-field-heading{display:flex;align-items:center;gap:10px;list-style:none}#recipe-detail .ma-field-heading::-webkit-details-marker{display:none}#recipe-detail .ma-field-icon{display:inline-flex;flex:none;color:var(--gold)}#recipe-detail .ma-field-chevron{margin-inline-start:auto;color:var(--soft);font-size:20px}#recipe-detail details[open] .ma-field-chevron{transform:rotate(180deg)}";detailStyle.textContent+=" #recipe-detail .ma-ingredient-table{width:100%;border-collapse:collapse;font-size:.9rem;margin-top:12px;text-align:start}#recipe-detail .ma-ingredient-table th,#recipe-detail .ma-ingredient-table td{padding:10px 6px;border-bottom:1px solid var(--bd);text-align:start;vertical-align:top}#recipe-detail .ma-ingredient-table th{color:var(--gold);background:var(--tile)}#recipe-detail .ma-ingredient-table td:first-child,#recipe-detail .ma-ingredient-table td:nth-child(3){font-variant-numeric:tabular-nums;direction:ltr}#recipe-detail .ma-weight-controls,#recipe-detail .ma-weight-result{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#recipe-detail .ma-weight-controls input,#recipe-detail .ma-weight-controls select{width:100%;min-width:0;padding:10px;border:1px solid var(--bd);border-radius:10px;background:var(--tile);color:var(--ink);font:inherit}#recipe-detail .ma-weight-result div{padding:10px;border-radius:10px;background:var(--tile);color:var(--gold);font-size:.85rem;overflow-wrap:anywhere}#recipe-detail .ma-original-ingredients{margin-top:10px;font-size:.8rem}";detailStyle.textContent+=" #recipe-detail .ma-ingredient-table{display:table!important;table-layout:fixed;direction:inherit;width:100%}#recipe-detail .ma-ingredient-table thead{display:table-header-group!important}#recipe-detail .ma-ingredient-table tbody{display:table-row-group!important}#recipe-detail .ma-ingredient-table tfoot{display:table-footer-group!important}#recipe-detail .ma-ingredient-table tr{display:table-row!important}#recipe-detail .ma-ingredient-table th,#recipe-detail .ma-ingredient-table td{display:table-cell!important;text-align:center!important;direction:inherit!important;float:none!important;width:auto;white-space:normal}#recipe-detail .ma-ingredient-table th:nth-child(1){width:14%}#recipe-detail .ma-ingredient-table th:nth-child(2){width:42%}#recipe-detail .ma-ingredient-table th:nth-child(3),#recipe-detail .ma-ingredient-table th:nth-child(4){width:22%}#recipe-detail .ma-ingredient-table td:nth-child(2){text-align:start!important}#recipe-detail .ma-ingredient-table tfoot{background:var(--tile);color:var(--gold);font-weight:700}";detailStyle.textContent+=" #recipe-detail .ma-scale-panel{margin:12px 0;padding:12px;border:1px solid var(--bd);border-radius:12px}#recipe-detail .ma-scale-panel label{display:block;font-size:.9rem;margin:10px 0}#recipe-detail .ma-scale-panel input{display:block;width:100%;box-sizing:border-box;padding:10px;margin-top:6px;border:1px solid var(--bd);border-radius:8px;color:var(--ink);background:var(--tile)}#recipe-detail .ma-scale-reset{width:100%;padding:10px;border:1px solid var(--bd);border-radius:8px;color:var(--ink);background:var(--tile);cursor:pointer}#recipe-detail .ma-scale-sum{font-weight:700;color:var(--gold)}";detailStyle.textContent+=" #recipe-detail .ma-pro-converter{margin-top:12px;padding:12px;border:1px solid var(--bd);border-radius:12px}#recipe-detail .ma-pro-converter h4{color:var(--gold);margin:0 0 10px;font-size:.95rem}#recipe-detail .ma-pro-controls{display:grid;grid-template-columns:1fr 1fr;gap:8px}#recipe-detail .ma-pro-controls label{display:flex;flex-direction:column;gap:5px;font-size:.8rem;min-width:0}#recipe-detail .ma-pro-controls label:first-child{grid-column:1/-1}#recipe-detail .ma-pro-controls input,#recipe-detail .ma-pro-controls select{box-sizing:border-box;width:100%;min-width:0;padding:10px;border:1px solid var(--bd);border-radius:8px;background:var(--tile);color:var(--ink);font:inherit}#recipe-detail .ma-pro-result{display:flex;justify-content:space-between;gap:8px;align-items:center;background:var(--tile);border-radius:10px;padding:12px;margin:12px 0;color:var(--gold);overflow-wrap:anywhere}#recipe-detail .ma-unit-equivalents{margin:10px 0}#recipe-detail .ma-equivalent-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0}#recipe-detail .ma-equivalent-grid div{display:flex;flex-direction:column;gap:3px;padding:8px;border:1px solid var(--bd);border-radius:8px;font-size:.8rem;overflow-wrap:anywhere}";detailStyle.textContent+=" #recipe-detail .ma-source-table{font-size:.82rem}#recipe-detail .ma-source-table th,#recipe-detail .ma-source-table td{padding:9px 4px;vertical-align:middle}#recipe-detail .ma-source-table th:nth-child(1){width:8%;white-space:nowrap}#recipe-detail .ma-source-table th:nth-child(2){width:40%}#recipe-detail .ma-source-table th:nth-child(3){width:16%}#recipe-detail .ma-source-table th:nth-child(4){width:16%}#recipe-detail .ma-source-table th:nth-child(5){width:20%}#recipe-detail .ma-source-table .ma-grams{direction:ltr!important;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#recipe-detail .ma-source-table td:nth-child(2){overflow-wrap:anywhere}#recipe-detail .ma-source-table tfoot th{width:auto}#recipe-detail .ma-source-table tbody tr:nth-child(even){background:var(--tile)}@media(max-width:480px){#recipe-detail .ma-source-table{font-size:.8rem}#recipe-detail .ma-source-table th,#recipe-detail .ma-source-table td{padding:8px 2px}#recipe-detail .ma-source-table th:nth-child(1){width:7%}#recipe-detail .ma-source-table th:nth-child(2){width:39%}#recipe-detail .ma-source-table th:nth-child(3){width:16%}#recipe-detail .ma-source-table th:nth-child(4){width:17%}#recipe-detail .ma-source-table th:nth-child(5){width:21%}}";detailStyle.textContent+=" #recipe-detail .ma-scale-select{display:block;width:100%;box-sizing:border-box;padding:10px;margin-top:6px;border:1px solid var(--bd);border-radius:8px;color:var(--ink);background:var(--tile);font:inherit}#recipe-detail .ma-scale-panel h4{color:var(--gold);margin:0 0 10px}";detailStyle.textContent+=" #recipe-detail .ma-risk-danger,#recipe-detail .ma-risk-unknown{display:block;font-size:.75rem;font-weight:700;line-height:1.5;margin-top:4px}#recipe-detail .ma-risk-danger{color:#b42318}#recipe-detail .ma-risk-unknown{color:var(--gold)}";detailStyle.textContent+=" #recipe-detail .ma-ratio-total{font-weight:750;color:var(--ink)}#recipe-detail .ma-ratio-table th:nth-child(1){width:50%}#recipe-detail .ma-ratio-table th:nth-child(2),#recipe-detail .ma-ratio-table th:nth-child(3){width:25%;text-align:center!important}#recipe-detail .ma-ratio-table td:first-child{text-align:start!important;direction:inherit!important}#recipe-detail .ma-ratio-table td:nth-child(2){text-align:center!important;direction:ltr!important}#recipe-detail .ma-ratio-table .ma-grams{font-variant-numeric:tabular-nums;direction:ltr!important}";detailStyle.textContent+=" #recipe-detail .ma-preservative-tag{display:block;font-size:.68rem;color:var(--soft);margin-top:2px}#recipe-detail .ma-semisolid-panel{margin:12px 0;padding:12px;border:1px solid var(--bd);border-radius:14px}#recipe-detail .ma-semisolid-panel h4{margin:0 0 8px;color:var(--ink);font-size:1rem}#recipe-detail .ma-semisolid-rule{margin:0 0 12px;padding:10px;background:var(--tile);border-radius:10px;color:var(--ink);font-weight:700}#recipe-detail .ma-semisolid-panel label{display:block;font-size:.85rem;color:var(--soft);min-width:0}#recipe-detail .ma-semisolid-panel input,#recipe-detail .ma-semisolid-panel select{display:block;width:100%;min-width:0;box-sizing:border-box;padding:10px;margin:5px 0 8px;border:1px solid var(--bd);border-radius:10px;background:var(--tile);color:var(--ink);font:inherit}#recipe-detail .ma-semisolid-inputs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#recipe-detail .ma-semisolid-results{display:grid;gap:6px;margin-top:10px}#recipe-detail .ma-semisolid-results>div{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px;border-radius:9px;background:var(--tile);color:var(--ink)}#recipe-detail .ma-semisolid-value{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--gold)}@media(max-width:350px){#recipe-detail .ma-semisolid-inputs{grid-template-columns:1fr}}";document.head.append(detailStyle);
  window.dispatchEvent(new Event("gk:pharma-reader-ready"));
  /* Load ONLY approved records; the original index remains available offline. */
  (async()=>{
    try{
      const overrides={qanun:[],qarabadin:[]};
      let after='';
      for(;;){
        const response=await fetch((ownerPreview?'/v1/professional/owner-preview?after=':'/v1/professional/recipes?after=')+encodeURIComponent(after),{credentials:'same-origin',cache:'no-store'});
        if(response.status===401||response.status===403){window.dispatchEvent(new Event("gk:pharma-access-denied"));return;}
        if(!response.ok)throw Error('Professional catalogue '+response.status);
        const result=await response.json();if(!Array.isArray(result.records)||(ownerPreview&&result.ownerPreview!==true))throw Error('Invalid catalogue');
        for(const r of result.records){if(!Object.hasOwn(overrides,r.book)||!Number.isInteger(r.chapter)||r.chapter<1||r.chapter>(r.book==="qarabadin"?qarabadinCategories.length:6))continue;overrides[r.book].push({...r,cloudApproved:!ownerPreview,ownerPreview:ownerPreview,printedPage:r.page||undefined});}
        if(!result.next)break;if(result.next<=after)throw Error('Invalid cursor');after=result.next;
      }
      for(const b of Object.keys(overrides)){
        const old=books[b];
        const combined=[...old.records];
        for(const r of overrides[b]){
          const index=combined.findIndex(x=>Number(x.chapter)===r.chapter&&(
            (x.number!==undefined&&Number(x.number)===r.number)||
            (x.id==="MA-"+String(r.chapter).padStart(2,"0")+"-"+String(r.number).padStart(3,"0"))
          ));
          if(index>=0)combined[index]=r;else combined.push(r);
        }
        const actualChapters=b==="qarabadin"?qarabadinCategories.map(c=>({...c,count:combined.filter(r=>r.chapter===c.id).length})):old.chapters;
        books[b]={...old,chapters:actualChapters,records:combined};
      }
      // Render the currently selected route, not the original entry URL.
      render();
    }catch(error){console.warn("Mufrad Aza approved records unavailable, retaining local index:",error);}
  })();
})();
