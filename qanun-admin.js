/* Ghazali · Mufrad Aza administrator editor, independent from herb records. */
import {collection,doc,getDocs,getDoc,setDoc,writeBatch,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
const COLL="mufrad_aza_recipes";
const books={qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر"};
const chapters=["اعصابي عضلاتي مجربات","عضلاتي اعصابي مجربات","عضلاتي غدي مجربات","غدي عضلاتي مجربات","غدي اعصابي مجربات","اعصابي غدي مجربات"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const faDigits=s=>String(s??"").replace(/[۰-۹٠-٩]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)>=0?"۰۱۲۳۴۵۶۷۸۹".indexOf(c):"٠١٢٣٤٥٦٧٨٩".indexOf(c)));
const idFor=(b,c,n)=>b+"-"+String(c).padStart(2,"0")+"-"+String(n).padStart(3,"0");
let state=null;
function message(text,bad=false){const x=state?.root.querySelector("#ma-message");if(x){x.textContent=text;x.style.color=bad?"#a43838":"#20744d";}}
function source(book){return book==="sabir"?"مجربات صابر":"تشریح فارماکوپیا بالمفرد اعضاء";}
function validate(row){
 const book=String(row.book||state.book),chapter=Number(row.chapter),number=Number(row.number);
 if(!books[book]||!Number.isInteger(chapter)||chapter<1||chapter>6||!Number.isInteger(number)||number<1||number>999)throw Error("د نسخې کتاب، باب یا شمېره ناسمه ده.");
 const title=String(row.title||"").trim();
 if(!title||title.length>180)throw Error("د نسخې سرلیک باید د ۱ او ۱۸۰ تورو ترمنځ وي.");
 const originalUrdu=String(row.originalUrdu||row.originalText||"").trim();
 if(originalUrdu.length>550000)throw Error("د یوې نسخې متن ډېر لوی دی.");
 const oldTitles=row.titles||{},oldBodies=row.translations||{};
 const titles=Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,String(oldTitles[l]||"").trim().slice(0,180)]));
 const translations=Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,String(oldBodies[l]||(l==="ps"?row.pashto:"")||"").trim().slice(0,550000)]));
 return {id:idFor(book,chapter,number),book,chapter,number,title,titles,originalUrdu,translations,pashto:translations.ps,page:String(row.page||"").slice(0,60),source:source(book),status:["draft","reviewed","approved"].includes(row.status)?row.status:"draft",note:String(row.note||"").slice(0,5000)};
}
function begin(){
 state.root.innerHTML='<div class="ma"><div class="ma-hero"><h2>📚 د قانون مفرداعضاء د نسخو مدیریت</h2><p>د Word یا JSON نسخې واردې کړه، په بابونو کې یې تنظیم کړه، بیاکتنه او خپرونه یې اداره کړه.</p></div>'+
 '<div class="ma-toolbar"><label>کتاب <select id="ma-book"><option value="qanun">تشریح فارماکوپیا</option><option value="sabir">مجربات صابر</option></select></label><label>باب <select id="ma-chapter">'+chapters.map((t,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+t+'</option>').join('')+'</select></label><label>لټون <input id="ma-search" placeholder="د نسخې نوم یا شمېره"></label></div>'+
 '<div class="ma-toolbar"><button class="ma-btn" id="ma-import">📥 Word / JSON واردول</button><button class="ma-btn" id="ma-add">+ نوې نسخه</button><button class="ma-btn" id="ma-refresh">↻ تازه کول</button><span id="ma-count"></span></div>'+
 '<input type="file" id="ma-file" accept=".docx,.json,application/json,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden><p id="ma-message" role="status"></p>'+
 '<div id="ma-preview" hidden></div><div class="ma-layout"><div id="ma-list" class="ma-list"></div><div id="ma-editor" class="ma-editor"><p>له لړلیک څخه یوه نسخه وټاکئ، یا نوې نسخه جوړه کړئ.</p></div></div></div>';
 const $=id=>state.root.querySelector("#"+id);
 $("ma-book").value=state.book;$("ma-chapter").value=state.chapter;
 $("ma-book").onchange=e=>{state.book=e.target.value;state.selected=null;display();};
 $("ma-chapter").onchange=e=>{state.chapter=Number(e.target.value);state.selected=null;display();};
 $("ma-search").oninput=display;
 $("ma-refresh").onclick=load;
 $("ma-add").onclick=()=>edit({book:state.book,chapter:state.chapter,number:nextNumber(),title:"",status:"draft"});
 $("ma-import").onclick=()=>$("ma-file").click();
 $("ma-file").onchange=async e=>{const file=e.target.files?.[0];e.target.value="";if(file)await importFile(file)};
}
function nextNumber(){const a=state.rows.filter(r=>r.book===state.book&&r.chapter===state.chapter).map(r=>r.number);return Math.max(0,...a)+1;}
async function load(){
 message("د نسخو معلومات لوستل کېږي…");
 try{const snap=await getDocs(collection(state.db,COLL));if(!state.active())return;
 state.rows=snap.docs.map(d=>({id:d.id,...d.data()}));state.selected=null;display();message("د معلوماتو تازه کول بشپړ سول.");}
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
function edit(r){
 const $=id=>state.root.querySelector("#"+id);
 $("ma-preview").hidden=true;
 const existing=r.id?state.rows.find(x=>x.id===r.id):null;
 const locked=existing?.status==="approved";
 $("ma-editor").innerHTML='<h3>'+(existing?"د نسخې اصلاح":"نوې نسخه")+'</h3><div class="ma-form">'+
 '<label>سرلیک <input id="ma-title" maxlength="180" value="'+esc(r.title)+'"></label>'+
 '<div class="ma-pair"><label>باب <select id="ma-edit-chapter">'+chapters.map((t,i)=>'<option value="'+(i+1)+'" '+(r.chapter===i+1?"selected":"")+'>'+(i+1)+' · '+t+'</option>').join("")+'</select></label><label>نسخه # <input type="number" min="1" max="999" id="ma-number" value="'+esc(r.number)+'"></label></div>'+
 '<label>چاپي مخ / د Word مخ <input id="ma-page" value="'+esc(r.page||"")+'"></label>'+
 '<label>اصلي اردو متن <textarea id="ma-original" rows="12"></textarea></label>'+
 '<div class="ma-languages"><h4>د څلورو ژبو سرلیکونه او متنونه</h4><div class="ma-language-tabs" role="tablist" aria-label="د ژبې ټاکنه">'+
 ['ps','fa','ur','en'].map(l=>'<button type="button" class="ma-language-tab" data-ma-lang="'+l+'" aria-pressed="false">'+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+'</button>').join('')+'</div>'+
 ['ps','fa','ur','en'].map(l=>'<section class="ma-language-content" data-ma-panel="'+l+'"><label>د نسخې سرلیک · '+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+' <input data-ma-title="'+l+'" maxlength="180" placeholder="ژباړل سوی سرلیک"></label><label>بشپړ متن · '+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+' <textarea rows="8" data-ma-text="'+l+'" placeholder="که ژباړه نسته، ساحه تشه پرېږدئ"></textarea></label></section>').join('')+'</div>'+
 '<label>د سرچینې یادونې <textarea id="ma-note" rows="3"></textarea></label>'+
 '<p class="ma-warning">دا د تاریخي طبی کتاب متن دی؛ طبي تایید یا د ځان‌درملنې سپارښتنه نه ده. د خطرناکو اجزاوو نسخې له علمي بیاکتنې پرته مه خپروئ.</p>'+
 '<div class="ma-actions"><button type="button" class="ma-btn" id="ma-save">مسوده خوندي کړه</button><button type="button" class="ma-btn" id="ma-reviewed">بیاکتل سوه</button><button type="button" class="ma-btn ma-publish" id="ma-publish">'+(locked?"له خپرونې بېرته مسودې ته":"تایید او خپور کړه")+'</button></div></div>';
  $("ma-original").value=r.originalUrdu||"";$("ma-note").value=r.note||"";
 ["ps","fa","ur","en"].forEach(l=>{state.root.querySelector("[data-ma-title="+l+"]").value=r.titles?.[l]||"";state.root.querySelector("[data-ma-text="+l+"]").value=r.translations?.[l]||(l==="ps"?r.pashto||"":"")});
 const showLang=l=>{state.root.querySelectorAll("[data-ma-panel]").forEach(p=>p.hidden=p.dataset.maPanel!==l);state.root.querySelectorAll("[data-ma-lang]").forEach(b=>{b.classList.toggle("active",b.dataset.maLang===l);b.setAttribute("aria-pressed",String(b.dataset.maLang===l))})};
 state.root.querySelectorAll("[data-ma-lang]").forEach(b=>b.onclick=()=>showLang(b.dataset.maLang));showLang("ps");
 const collect=status=>validate({book:state.book,chapter:Number($("ma-edit-chapter").value),number:Number($("ma-number").value),title:$("ma-title").value,page:$("ma-page").value,originalUrdu:$("ma-original").value,titles:Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,state.root.querySelector("[data-ma-title="+l+"]").value])),translations:Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,state.root.querySelector("[data-ma-text="+l+"]").value])),note:$("ma-note").value,status});
 $("ma-save").onclick=async()=>{try{await saveOne(collect("draft"),existing?.id)}catch(e){message(e.message,true)}};
 $("ma-reviewed").onclick=async()=>{try{await saveOne(collect("reviewed"),existing?.id)}catch(e){message(e.message,true)}};
 $("ma-publish").onclick=async()=>{try{
  const row=collect(locked?"draft":"approved");
  if(!locked&&!confirm("دا نسخه به په ژوندۍ اپ کې خپره سي. اصلي متن او علمي دقت دې کتلی دی؟"))return;
  await saveOne(row,existing?.id);
 }catch(e){message(e.message,true)}};
}
async function saveOne(row,oldId){
 if(oldId&&oldId!==row.id)throw Error("د موجودې نسخې باب او شمېره مه بدلوئ؛ نوې نسخه جوړه کړئ.");
 const existing=state.rows.find(x=>x.id===row.id);
 if(existing&&oldId!==row.id)throw Error("په دې باب کې دا شمېره له مخکې موجوده ده.");
 const data={...row,updatedAt:serverTimestamp(),updatedBy:state.auth.currentUser?.email||""};
 delete data.id;
 await setDoc(doc(state.db,COLL,row.id),data);
 message("نسخه خوندي سوه: "+row.id);await load();
}
const norm=s=>String(s).replace(/[يى]/g,"ی").replace(/ك/g,"ک").trim();
function detectChapter(text){
 const s=norm(text).replace(/\s+/g,"");
 const prefixes=["اعصابیعضلاتی","عضلاتیاعصابی","عضلاتیغدی","غدیعضلاتی","غدیاعصابی","اعصابیغدی"];
 return prefixes.findIndex(p=>s.includes(norm(p).replace(/\s+/g,"")))+1;
}
function parseWord(text,book,defaultChapter){
 const lines=String(text||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const result=[];let chapter=defaultChapter,current=null;
 const finish=()=>{if(current){current.originalUrdu=current.parts.join("\n").slice(0,550000);delete current.parts;result.push(current);current=null}};
 for(const ln of lines){
  // A chapter is a dedicated heading, never a mention inside ingredients, notes or effects.
  const heading=/^(?:اعصابی\s+عضلاتی|عضلاتی\s+اعصابی|عضلاتی\s+غدی|غدی\s+عضلاتی|غدی\s+اعصابی|اعصابی\s+غدی)\s+مجربات/.test(norm(ln))?detectChapter(ln):0;
  if(heading&&(/مجربات|فارماکوپیا|نسخے|نسخہ/.test(ln))&&!/^\s*[\(\[（]?\s*[0-9۰-۹٠-٩]/.test(ln)){
    finish();chapter=heading;continue;
  }
  const match=ln.match(/^[\s(\[（]*([0-9۰-۹٠-٩]{1,3})[\s)\]）.۔:\-–]*\s*(.{3,180}?)(?:[:：])?\s*$/u);
  if(match&&match[2].length<=100&&(detectChapter(match[2])||/فرنی|مرہم|سفوف|تریاق|شربت|جوارش|روغن|حلوہ|معجون|قطور|کحل|ہاضم|فرزجہ|محرک|شدید|ملین|مسہل|مقوی|اکسیر|جوشاندہ|لبوب/.test(match[2]))&&!/تولہ|ماشہ|رتی|دن میں|گولی/.test(match[2])){
   finish();current={book,chapter,number:Number(faDigits(match[1])),title:match[2].replace(/[:：]\s*$/,"").trim(),parts:[]};continue;
  }
  if(current)current.parts.push(ln);
 }
 finish();
 return result.filter(r=>r.originalUrdu||r.title);
}
async function loadMammoth(){
 if(window.mammoth)return window.mammoth;
 await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.9.1/mammoth.browser.min.js";s.onload=resolve;s.onerror=()=>reject(Error("د Word لوستلو کتابتون ونه موندل سو؛ JSON فایل وکاروه."));document.head.append(s)});
 if(!window.mammoth)throw Error("د Word لوستلو کتابتون فعال نه سو.");return window.mammoth;
}
async function importFile(file){
 if(file.size>12*1024*1024){message("فایل ډېر لوی دی؛ تر ۱۲ MB پورې فایل وکاروه.",true);return}
 message("فایل لوستل کېږي…");
 try{
  let rows;
  if(/\.docx$/i.test(file.name)){
   const mammoth=await loadMammoth();const out=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
   rows=parseWord(out.value,state.book,state.chapter);
  }else if(/\.json$/i.test(file.name)){
   const j=JSON.parse(await file.text());rows=Array.isArray(j)?j:Array.isArray(j.records)?j.records:Array.isArray(j.entries)?j.entries:[];
  }else throw Error("یوازې DOCX او JSON فایلونه منل کېږي.");
  if(!rows.length)throw Error("د نسخو سرلیکونه ونه پېژندل سول. د Word فایل د سرلیکونو شمېره باید د (۱) یا (1) په بڼه ولري؛ یا JSON وکاروه.");
  const clean=rows.map(x=>validate(x));const seen=new Set();
  for(const r of clean){if(seen.has(r.id))throw Error("په فایل کې تکراري شمېره ده: "+r.id);seen.add(r.id)}
  state.preview=clean;showPreview();
 }catch(e){message("واردول ونه سول: "+e.message,true)}
}
function showPreview(){
 const $=id=>state.root.querySelector("#"+id),rows=state.preview;
 const dup=rows.filter(r=>state.rows.some(x=>x.id===r.id));
 const protectedRows=dup.filter(r=>["approved","reviewed"].includes(state.rows.find(x=>x.id===r.id)?.status));
 $("ma-preview").hidden=false;
 $("ma-preview").innerHTML='<h3>د واردولو مخکتنه · '+rows.length+' نسخې</h3><p>نوي: '+(rows.length-dup.length)+' · موجود: '+dup.length+' · بیاکتل/تایید سوي چې نه بدلېږي: '+protectedRows.length+'</p><div class="ma-import-list">'+rows.slice(0,100).map(r=>'<div><b>'+esc(r.id)+'</b> · '+esc(r.title)+' <small>'+esc(books[r.book])+'</small></div>').join("")+'</div>'+
 '<div class="ma-actions"><button class="ma-btn" id="ma-confirm">مسودې واردې کړه</button><button class="ma-btn ma-neutral" id="ma-cancel">لغوه کړه</button></div>';
 $("ma-cancel").onclick=()=>{$("ma-preview").hidden=true;state.preview=[]};
 $("ma-confirm").onclick=async()=>{if(!confirm("د "+rows.length+" نسخو په اړه د واردولو کتنه بشپړه ده؟ بیاکتل او تایید سوي نسخې نه بدلېږي."))return;
 const button=$("ma-confirm");button.disabled=true;
 try{
   let batch=writeBatch(state.db),n=0,count=0,skipped=0;
   for(const r of rows){
    const old=state.rows.find(x=>x.id===r.id);
    if(old&&["approved","reviewed"].includes(old.status)){skipped++;continue}
    const langs=["ps","fa","ur","en"];
    const mergedTitles=Object.fromEntries(langs.map(l=>[l,r.titles?.[l]||old?.titles?.[l]||""]));
    const mergedBodies=Object.fromEntries(langs.map(l=>[l,r.translations?.[l]||old?.translations?.[l]||(l==="ps"?old?.pashto:"")||""]));
    const data={...r,titles:mergedTitles,translations:mergedBodies,pashto:mergedBodies.ps,status:"draft",updatedBy:state.auth.currentUser?.email||"",updatedAt:serverTimestamp()};delete data.id;
    batch.set(doc(state.db,COLL,r.id),data);count++;n++;
    if(n===350){await batch.commit();batch=writeBatch(state.db);n=0}
   }
   if(n)await batch.commit();
   $("ma-preview").hidden=true;state.preview=[];await load();
   message("واردول بشپړ سول: "+count+" مسودې؛ "+skipped+" تایید سوي نسخې نه دي بدلې سوي.");
 }catch(e){message("د واردولو ستونزه: "+e.message,true)}finally{button.disabled=false}};
}
export async function render({root,db,auth,active}){
 state={root,db,auth,active,book:"sabir",chapter:1,rows:[],selected:null,preview:[]};
 if(!active())return;begin();await load();
}
