/* Ghazali · Mufrad Aza administrator editor, independent from herb records. */
import {collection,doc,getDocs,getDoc,setDoc,runTransaction,serverTimestamp,writeBatch} from "/staging-adapter.mjs";
const COLL="mufrad_aza_recipes";
const books={qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر"};
const chapters=["اعصابي عضلاتي مجربات","عضلاتي اعصابي مجربات","عضلاتي غدي مجربات","غدي عضلاتي مجربات","غدي اعصابي مجربات","اعصابي غدي مجربات"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const idFor=(b,c,n)=>b+"-"+String(c).padStart(2,"0")+"-"+String(n).padStart(3,"0");
const maFields={ingredients:"اجزا او مقدارونه",preparation:"د جوړولو طریقه",properties:"خواص",use:"استعمال",precautions:"احتیاط",reference:"علمي سرچینه"};
const maLanguages=["ps","fa","ur","en"];
const asciiDigits=s=>String(s??"").replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
function normalizeFields(fields){return Object.fromEntries(maLanguages.map(l=>[l,Object.fromEntries(Object.keys(maFields).map(k=>[k,asciiDigits(fields?.[l]?.[k]).trim().slice(0,50000)]))]));}
function safetyNames(fields){
 const names=new Set();
 for(const l of maLanguages)for(const part of asciiDigits(fields?.[l]?.ingredients).split(/[،,؛;\n]+/u).map(x=>x.trim()).filter(Boolean)){
  const m=part.match(/^(.+?)\s+((?:\d+\s+)?\d+\/\d+|\d+(?:\.\d+)?|ایک|نیم|نصف|یو|یوه)\s*(چاول|رتي|رتی|ماشه|ماشہ|توله|تولہ|چھٹانک|چھټانک|پاؤ|پاو|سیر|mg|g)\s*[.۔]?$/u);
  names.add(m?m[1]:part);
 }return [...names];
}
function cleanSafety(rows,fields){
 const names=new Set(safetyNames(fields));
 return Array.isArray(rows)?rows.filter(x=>x&&names.has(x.name)&&["unknown","non-toxic","toxic","hazardous"].includes(x.status)).map(x=>({name:x.name,status:x.status,reference:String(x.reference||"").trim().slice(0,2000)})):[];
}
let state=null;
function message(text,bad=false){const x=state?.root.querySelector("#ma-message");if(x){x.textContent=text;x.style.color=bad?"#a43838":"#20744d";}}
function source(book){return book==="sabir"?"مجربات صابر":"تشریح فارماکوپیا بالمفرد اعضاء";}
function validate(row){
 const book=String(row.book||state.book),chapter=Number(row.chapter),number=Number(row.number);
 if(!books[book]||!Number.isInteger(chapter)||chapter<1||chapter>6||!Number.isInteger(number)||number<1||number>999)throw Error("د نسخې کتاب، باب یا شمېره ناسمه ده.");
 const title=asciiDigits(row.title).trim();
 if(!title||title.length>180)throw Error("د نسخې سرلیک باید د ۱ او ۱۸۰ تورو ترمنځ وي.");
 const originalUrdu=String(row.originalUrdu||row.originalText||"").trim();
 if(originalUrdu.length>550000)throw Error("د یوې نسخې متن ډېر لوی دی.");
 const oldTitles=row.titles||{},oldBodies=row.translations||{};
 const titles=Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,asciiDigits(oldTitles[l]).trim().slice(0,180)]));
 const translations=Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,String(oldBodies[l]||(l==="ps"?row.pashto:l==="ur"?originalUrdu:"")||"").trim().slice(0,550000)]));
 if(!titles.ur)titles.ur=title;
 return {id:idFor(book,chapter,number),book,chapter,number,title,titles,originalUrdu,translations,fields:normalizeFields(row.fields),ingredientSafety:cleanSafety(row.ingredientSafety,row.fields),pashto:translations.ps,page:asciiDigits(row.page).slice(0,60),source:source(book),status:["draft","reviewed","approved"].includes(row.status)?row.status:"draft",note:String(row.note||"").slice(0,5000)};
}

function begin(){
 state.root.innerHTML='<div class="ma"><div class="ma-hero"><h2>📚 د قانون مفرداعضاء د نسخو مدیریت</h2><p>څلور ژبیز JSON وارد کړه او مستقل فیلډونه اصلاح کړه. عامه خپرونه تر مسلکي امنیتي اتصال پورې بنده ده.</p></div>'+
 '<div class="ma-toolbar"><label>کتاب <select id="ma-book"><option value="qanun">تشریح فارماکوپیا</option><option value="sabir">مجربات صابر</option></select></label><label>باب <select id="ma-chapter">'+chapters.map((t,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+t+'</option>').join('')+'</select></label><label>لټون <input id="ma-search" placeholder="د نسخې نوم یا شمېره"></label></div>'+
 '<div class="ma-toolbar"><button class="ma-btn" id="ma-import">📥 JSON واردول</button><button class="ma-btn" id="ma-add">+ نوې نسخه</button><button class="ma-btn" id="ma-refresh">↻ تازه کول</button><button class="ma-btn ma-neutral" id="ma-reset">د فارماکوپیا معلومات پاکول</button><span id="ma-count"></span></div>'+
 '<input type="file" id="ma-file" accept=".json,application/json" hidden><p id="ma-message" role="status"></p>'+
 '<div id="ma-preview" hidden></div><div class="ma-layout"><div id="ma-list" class="ma-list"></div><div id="ma-editor" class="ma-editor"><p>له لړلیک څخه یوه نسخه وټاکئ، یا نوې نسخه جوړه کړئ.</p></div></div></div>';
 const $=id=>state.root.querySelector("#"+id);
 $("ma-book").value=state.book;$("ma-chapter").value=state.chapter;
 $("ma-book").onchange=e=>{state.book=e.target.value;state.selected=null;display();};
 $("ma-chapter").onchange=e=>{state.chapter=Number(e.target.value);state.selected=null;display();};
 $("ma-search").oninput=display;
 $("ma-refresh").onclick=load;
 $("ma-reset").disabled=true;$("ma-reset").title="د معلوماتو ډله‌ییز حذف بند دئ";
 $("ma-add").onclick=()=>edit({book:state.book,chapter:state.chapter,number:nextNumber(),title:"",status:"draft"});
 $("ma-import").onclick=()=>$("ma-file").click();
 $("ma-file").onchange=async e=>{const file=e.target.files?.[0];e.target.value="";if(file)await importFile(file)};

}
async function resetRecipes(){
 const ctx=state,button=ctx.root.querySelector("#ma-reset");
 button.disabled=true;
 try{
  const snap=await getDocs(collection(ctx.db,COLL));
  const targets=snap.docs.filter(d=>["sabir","qanun"].includes(d.data().book));
  if(!targets.length){message("د پاکولو لپاره نسخه نسته.");return;}
  if(prompt("یوازې د فارماکوپیا "+targets.length+" نسخې پاکېږي. د تایید لپاره DELETE ولیکئ.")!=="DELETE")return;
  const backup=URL.createObjectURL(new Blob([JSON.stringify(targets.map(d=>({id:d.id,...d.data()})),null,2)],{type:"application/json"}));
  const link=document.createElement("a");link.href=backup;link.download="mufrad-aza-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(backup),60000);
  if(!confirm("د بیک اپ فایل مو خوندي کړ؟ اوس د فارماکوپیا نسخې پاکې کړو؟"))return;
  for(let i=0;i<targets.length;i+=400){const batch=writeBatch(ctx.db);targets.slice(i,i+400).forEach(d=>batch.delete(d.ref));await batch.commit();}
  await load();message("پاکې سوې نسخې: "+targets.length);
 }catch(e){message("پاکول بشپړ نه سول: "+e.message,true);}finally{button.disabled=false;}
}
function nextNumber(){const a=state.rows.filter(r=>r.book===state.book&&r.chapter===state.chapter).map(r=>r.number);return Math.max(0,...a)+1;}
async function load(){
 message("د نسخو معلومات لوستل کېږي…");
 try{const snap=await getDocs(collection(state.db,COLL));if(!state.active())return;
 state.rows=snap.docs.map(d=>({...d.data(),id:d.id}));state.selected=null;display();message("د معلوماتو تازه کول بشپړ سول.");}
 catch(e){message("د نسخو لوستل ونه سول: "+e.message,true);}
}
function display(){
 if(!state.active())return;
 const $=id=>state.root.querySelector("#"+id);
 const q=$("ma-search").value.trim().toLowerCase();
 const all=state.rows.filter(r=>r.book===state.book&&Number(r.chapter)===state.chapter);
 const rows=all.filter(r=>!q||String(r.title||"").toLowerCase().includes(q)||String(r.number).includes(q)).sort((a,b)=>a.number-b.number);
 $("ma-count").textContent=all.length+" نسخې · "+all.filter(x=>x.status==="reviewed").length+" بیاکتل · "+all.filter(x=>x.status==="approved").length+" خپرې";
 $("ma-list").innerHTML=rows.length?rows.map(r=>'<button type="button" class="ma-record '+(r.id===state.selected?"active":"")+'" data-id="'+esc(r.id)+'"><span class="ma-record-num">'+r.number+'</span><span>'+esc(r.title)+'</span><small class="'+(r.status==="approved"?"approved":"draft")+'">'+(r.status==="approved"?"خپره":r.status==="reviewed"?"بیاکتل":"مسوده")+'</small></button>').join(""):'<p class="ma-empty">په دې باب کې لا نسخې نه دي ثبت سوې.</p>';
 $("ma-list").querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{state.selected=b.dataset.id;display();edit(state.rows.find(r=>r.id===b.dataset.id));});
 if(state.selected&&!state.rows.some(r=>r.id===state.selected))state.selected=null;
 if(!state.selected)$("ma-editor").innerHTML='<p>د نسخې د اصلاح لپاره پر سرلیک کلیک وکړئ، یا فایل وارد کړئ.</p>';
}
const canonicalReviewValue=v=>Array.isArray(v)?v.map(canonicalReviewValue):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonicalReviewValue(v[k])])):v;
const reviewSnapshot=r=>JSON.stringify(canonicalReviewValue([r.status,r.title,r.originalUrdu,r.originalTitle,r.page,r.note,...["ps","fa","ur","en"].flatMap(l=>[r.titles?.[l]??"",r.translations?.[l]??""]),r.pashto??"",normalizeFields(r.fields),r.ingredientSafety??[],...["ps","fa","en"].map(l=>[r.translationReview?.[l]?.state??"",r.translationReview?.[l]?.flags??[]])]));
function reviewMarkup(r){
 const names={ps:"پښتو",fa:"دري",en:"English"};
 const reviews=["ps","fa","en"].filter(l=>r.translationReview?.[l]);
 if(!reviews.length)return "";
 return '<section class="ma-warning" aria-label="د ژباړې علمي بیاکتنه"><h4>د اتومات ژباړې علمي بیاکتنه</h4>'+reviews.map(l=>{
  const item=r.translationReview[l],flags=Array.isArray(item.flags)?item.flags:[];
  return '<div><strong>'+names[l]+'</strong> · '+esc(item.state||"")+(flags.length?'<ul>'+flags.map(flag=>'<li>'+esc(flag==="numeric_mismatch"?"د عددي مقدارونو توپیر":flag)+'</li>').join("")+'</ul>':'<p>اتومات خبرداری نسته؛ انساني بیاکتنه لازمه ده.</p>')+'</div>';
 }).join("")+'<label><input type="checkbox" id="ma-review-confirm"> اصلي اردو متن، ټولې اتومات ژباړې، مقدارونه، واحدونه او پورته خبرداري مې په علمي ډول وکتل.</label></section>';
}
function edit(r){
 const $=id=>state.root.querySelector("#"+id);
 $("ma-preview").hidden=true;
 const existing=r.id?state.rows.find(x=>x.id===r.id):null;
 const locked=existing?.status==="approved";
 $("ma-editor").innerHTML='<h3>'+(existing?"د نسخې اصلاح":"نوې نسخه")+'</h3><div class="ma-form">'+
 '<label>سرلیک <input id="ma-title" maxlength="180" value="'+esc(r.title)+'"></label>'+
 '<div class="ma-pair"><label>باب <select id="ma-edit-chapter">'+chapters.map((t,i)=>'<option value="'+(i+1)+'" '+(r.chapter===i+1?"selected":"")+'>'+(i+1)+' · '+t+'</option>').join("")+'</select></label><label>نسخه # <input type="number" min="1" max="999" id="ma-number" value="'+esc(r.number)+'"></label></div>'+
 '<label>چاپي مخ / د Word مخ <input id="ma-page" value="'+esc(r.page||"")+'"></label>'+

 '<div class="ma-languages"><h4>د څلورو ژبو مستقل فیلډونه</h4><div class="ma-language-tabs" role="tablist" aria-label="د ژبې ټاکنه">'+
 ['ps','fa','ur','en'].map(l=>'<button type="button" class="ma-language-tab" data-ma-lang="'+l+'" aria-pressed="false">'+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+'</button>').join('')+'</div>'+
 ['ps','fa','ur','en'].map(l=>'<section class="ma-language-content" data-ma-panel="'+l+'"><label>د نسخې سرلیک · '+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+' <input data-ma-title="'+l+'" maxlength="180" placeholder="ژباړل سوی سرلیک"></label>'+Object.entries(maFields).map(([k,label])=>'<label>'+label+' <textarea rows="4" dir="'+(l==="en"?"ltr":"rtl")+'" data-ma-field="'+k+'" data-ma-field-lang="'+l+'"></textarea></label>').join("")+'</section>').join('')+'</div>'+
 reviewMarkup(r)+
 '<section class="ma-warning"><h4>د اجزاوو علمي خوندیتوب ارزونه</h4><p>د هرې ژبې نومونه له اجزاوو څخه راایستل کېږي. د علمي سرچینې پرته جز نامعلوم پاتې کېږي. دا ارزونه د درملو د استعمال یا جوړولو اجازه نه ده.</p><button type="button" class="ma-btn" id="ma-safety-refresh">د اجزاوو لړلیک تازه کړه</button><div id="ma-safety-rows"></div></section>'+
 '<p class="ma-warning">دا د تاریخي طبی کتاب متن دی؛ طبي تایید یا د ځان‌درملنې سپارښتنه نه ده. د خطرناکو اجزاوو نسخې له علمي بیاکتنې پرته مه خپروئ.</p>'+
 '<div class="ma-actions"><button type="button" class="ma-btn" id="ma-save">مسوده خوندي کړه</button><button type="button" class="ma-btn" id="ma-reviewed">بیاکتل سوه</button><button type="button" class="ma-btn ma-publish" id="ma-publish">'+(locked?"له خپرونې بېرته مسودې ته":"تایید او خپور کړه")+'</button></div></div>';

 ["ps","fa","ur","en"].forEach(l=>{state.root.querySelector("[data-ma-title="+l+"]").value=r.titles?.[l]||""});
 state.root.querySelectorAll("[data-ma-field]").forEach(e=>{e.value=r.fields?.[e.dataset.maFieldLang]?.[e.dataset.maField]||""});
 const showLang=l=>{state.root.querySelectorAll("[data-ma-panel]").forEach(p=>p.hidden=p.dataset.maPanel!==l);state.root.querySelectorAll("[data-ma-lang]").forEach(b=>{b.classList.toggle("active",b.dataset.maLang===l);b.setAttribute("aria-pressed",String(b.dataset.maLang===l))})};
 state.root.querySelectorAll("[data-ma-lang]").forEach(b=>b.onclick=()=>showLang(b.dataset.maLang));showLang("ps");
 const readSafety=()=>Array.from($("ma-safety-rows").querySelectorAll("[data-safety-name]")).map(e=>({name:e.dataset.safetyName,status:e.querySelector("select").value,reference:e.querySelector("input").value.trim()}));
 const currentFields=()=>Object.fromEntries(maLanguages.map(l=>[l,{ingredients:state.root.querySelector("[data-ma-field-lang="+l+"][data-ma-field=ingredients]").value}]));
 const refreshSafety=(old)=>{const previous=new Map(old.map(x=>[x.name,x]));$("ma-safety-rows").innerHTML=safetyNames(currentFields()).map(name=>{const v=previous.get(name)||{};return '<div data-safety-name="'+esc(name)+'" style="border-top:1px solid #8885;padding:8px 0"><strong>'+esc(name)+'</strong><label>حالت <select>'+Object.entries({"unknown":"نامعلوم","non-toxic":"علمي ارزول سوی غیر زهري","toxic":"زهري","hazardous":"خطرناک"}).map(([k,t])=>'<option value="'+k+'" '+((v.status||"unknown")===k?"selected":"")+'>'+t+'</option>').join("")+'</select></label><label>علمي سرچینه <input maxlength="2000" value="'+esc(v.reference||"")+'" placeholder="کتاب، مخ، DOI یا لینک"></label></div>'}).join("")||'<p>لومړی د اجزاوو معلومات ولیکئ.</p>';};
 refreshSafety(Array.isArray(r.ingredientSafety)?r.ingredientSafety:[]);
 $("ma-safety-refresh").onclick=()=>refreshSafety(readSafety());
 state.root.querySelectorAll("[data-ma-field=ingredients]").forEach(e=>e.addEventListener("change",()=>refreshSafety(readSafety())));
 const collect=status=>validate({book:state.book,chapter:Number($("ma-edit-chapter").value),number:Number($("ma-number").value),title:$("ma-title").value,page:$("ma-page").value,originalUrdu:r.originalUrdu||"",titles:Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,state.root.querySelector("[data-ma-title="+l+"]").value])),translations:r.translations||{},fields:Object.fromEntries(maLanguages.map(l=>[l,Object.fromEntries(Object.keys(maFields).map(k=>[k,state.root.querySelector("[data-ma-field-lang="+l+"][data-ma-field="+k+"]").value]))])),note:r.note||"",ingredientSafety:readSafety(),status});
 const requireReview=()=>{const check=$("ma-review-confirm");if(check&&!check.checked)throw Error("لومړی د اتومات ژباړې علمي بیاکتنه تایید کړئ.");};
 $("ma-save").onclick=async()=>{try{await saveOne(collect("draft"),existing)}catch(e){message(e.message,true)}};
 $("ma-reviewed").onclick=async()=>{try{requireReview();await saveOne(collect("reviewed"),existing)}catch(e){message(e.message,true)}};
 $("ma-publish").disabled=true;$("ma-publish").title="مسلکي عامه لاسرسی لا نه دی فعال سوی";$("ma-publish").onclick=async()=>{try{
  const row=collect(locked?"draft":"approved");
  if(!locked&&!maLanguages.every(l=>row.titles[l]&&Object.keys(maFields).every(k=>row.fields[l][k])))throw Error("له خپرولو مخکې د څلورو ژبو ټول مستقل فیلډونه بشپړ کړئ.");
  if(!locked){requireReview();if(row.ingredientSafety.some(x=>x.status!=="unknown"&&!x.reference))throw Error("د هر علمي ټاکل سوي حالت لپاره سرچینه ولیکئ.");if(!confirm("دا نسخه به په ژوندۍ اپ کې خپره سي. اصلي متن او علمي دقت دې کتلی دی؟"))return;}
  await saveOne(row,existing);
 }catch(e){message(e.message,true)}};
}
async function saveOne(row,existing){
 if(existing&&existing.id!==row.id)throw Error("د موجودې نسخې باب او شمېره مه بدلوئ؛ نوې نسخه جوړه کړئ.");
 const ctx=state,ref=doc(ctx.db,COLL,row.id);
 const data={...row,updatedAt:serverTimestamp(),updatedBy:ctx.auth.currentUser?.email||""};
 delete data.id;
 await runTransaction(ctx.db,async tx=>{
  const snap=await tx.get(ref);
  if(snap.exists()){
   if(!existing||reviewSnapshot(snap.data())!==reviewSnapshot(existing))throw Error("نسخه د بل کار یا اتومات ژباړې له خوا بدله سوې؛ تازه یې کړئ او بیا یې وګورئ.");
   tx.update(ref,data);
  }else{
   if(existing)throw Error("موجوده نسخه ونه موندل سوه؛ معلومات تازه کړئ.");
   tx.set(ref,data);
  }
 });
 if(ctx!==state||!ctx.active())return;
 message("نسخه خوندي سوه: "+row.id);await load();
}
const norm=s=>String(s).replace(/[يى]/g,"ی").replace(/ك/g,"ک").trim();
async function importFile(file){
 if(file.size>12*1024*1024){message("فایل ډېر لوی دی؛ تر ۱۲ MB پورې فایل وکاروه.",true);return}
 message("فایل لوستل کېږي…");
 try{
  let rows;
  if(!/\.json$/i.test(file.name))throw Error("یوازې د نوي جوړښت JSON فایل منل کېږي.");
  const j=JSON.parse(await file.text());rows=Array.isArray(j)?j:Array.isArray(j.records)?j.records:Array.isArray(j.entries)?j.entries:[];
  if(!rows.length)throw Error("په JSON فایل کې نسخې ونه موندل سوې.");
  if(rows.some(x=>!x.fields||typeof x.fields!=="object"))throw Error("د نوي څلور ژبیز جوړښت fields اړین دي.");
  if(rows.some(x=>!Object.hasOwn(books,x.book)||!Number.isInteger(Number(x.chapter))||Number(x.chapter)<1||Number(x.chapter)>6))throw Error("هره نسخه باید خپل book او chapter ولري.");
  const clean=rows.map(x=>validate(x));const seen=new Set();
  for(const r of clean){if(seen.has(r.id))throw Error("په فایل کې تکراري شمېره ده: "+r.id);seen.add(r.id)}
  state.preview=clean;showPreview();
 }catch(e){message("واردول ونه سول: "+e.message,true)}
}
function showPreview(){
 const $=id=>state.root.querySelector("#"+id),rows=state.preview;
 const dup=rows.filter(r=>state.rows.some(x=>x.id===r.id));
 const complete=rows.filter(r=>["ps","fa","ur","en"].every(l=>r.titles[l]&&Object.keys(maFields).every(k=>r.fields[l][k]))).length;
 const protectedRows=dup.filter(r=>["approved","reviewed"].includes(state.rows.find(x=>x.id===r.id)?.status));
 $("ma-preview").hidden=false;
 $("ma-preview").innerHTML='<h3>د واردولو مخکتنه · '+rows.length+' نسخې</h3><p>نوي: '+(rows.length-dup.length)+' · موجود: '+dup.length+' · بیاکتل/تایید سوي چې نه بدلېږي: '+protectedRows.length+' · څلور ژبې بشپړې: '+complete+'</p><div class="ma-import-list">'+rows.slice(0,100).map(r=>'<div><b>'+esc(r.id)+'</b> · '+esc(r.title)+' <small>'+esc(books[r.book])+" · "+esc(chapters[r.chapter-1])+'</small></div>').join("")+'</div>'+
 '<label><input type="checkbox" id="ma-fill-missing"> په موجودو مسودو کې یوازې تش مستقل فیلډونه او سرلیکونه ډک کړه</label><div class="ma-actions"><button class="ma-btn" id="ma-confirm">مسودې واردې کړه</button><button class="ma-btn ma-neutral" id="ma-cancel">لغوه کړه</button></div>';
 $("ma-cancel").onclick=()=>{$("ma-preview").hidden=true;state.preview=[]};
 $("ma-confirm").onclick=async()=>{if(!confirm("د "+rows.length+" نسخو په اړه د واردولو کتنه بشپړه ده؟ تایید سوې نسخې نه بدلېږي؛ د ټاکنې په صورت کې یوازې د مسودو تشې ژبې ډکېږي."))return;
 const button=$("ma-confirm");button.disabled=true;
 try{
   let count=0,skipped=0,filled=0;const fillMissing=$("ma-fill-missing").checked;
   const ctx=state;
   for(const r of rows){
    const ref=doc(ctx.db,COLL,r.id);
    const outcome=await runTransaction(ctx.db,async tx=>{
     const snap=await tx.get(ref);
     const old=snap.exists()?snap.data():null;
     if(old){
      const same=norm(old.title||"")===norm(r.title||"");
      const patch={};
      if(fillMissing&&same&&old.status==="draft"){
       for(const l of ["ps","fa","ur","en"]){
        for(const k of Object.keys(maFields)){if(!old.fields?.[l]?.[k]&&r.fields[l][k])patch["fields."+l+"."+k]=r.fields[l][k];}
        if(!old.titles?.[l]&&r.titles[l])patch["titles."+l]=r.titles[l];
        if(!old.translations?.[l]&&!(l==="ps"&&old.pashto)&&r.translations[l]){patch["translations."+l]=r.translations[l];if(l==="ps")patch.pashto=r.translations[l];}
       }
       if(Object.keys(patch).length)tx.update(ref,{...patch,updatedAt:serverTimestamp()});
      }
      return {created:false,filled:Object.keys(patch).length>0};
     }
     const data={...r,status:"draft",updatedBy:ctx.auth.currentUser?.email||"",updatedAt:serverTimestamp()};delete data.id;
     tx.set(ref,data);
     return {created:true};
    });
    if(outcome.created)count++;else if(outcome.filled)filled++;else skipped++;
   }
   $("ma-preview").hidden=true;state.preview=[];await load();
   message("واردول بشپړ سول: "+count+" نوې مسودې؛ "+filled+" مسودې تکمیل سوې؛ "+skipped+" موجودې نسخې نه دي بدلې سوي.");
 }catch(e){message("د واردولو ستونزه: "+e.message,true)}finally{button.disabled=false}};
}
export async function render({root,db,auth,active}){
 state={root,db,auth,active,book:"sabir",chapter:1,rows:[],selected:null,preview:[]};
 if(!active())return;begin();await load();
}
