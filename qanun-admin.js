/* Ghazali · Mufrad Aza administrator editor, independent from herb records. */
import {collection,doc,getDocs,getDoc,setDoc,runTransaction,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
const COLL="mufrad_aza_recipes";
const books={qanun:"تشریح فارماکوپیا",sabir:"مجربات صابر"};
const chapters=["اعصابي عضلاتي مجربات","عضلاتي اعصابي مجربات","عضلاتي غدي مجربات","غدي عضلاتي مجربات","غدي اعصابي مجربات","اعصابي غدي مجربات"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const faDigits=s=>String(s??"").replace(/[۰-۹٠-٩]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)>=0?"۰۱۲۳۴۵۶۷۸۹".indexOf(c):"٠١٢٣٤٥٦٧٨٩".indexOf(c)));
const idFor=(b,c,n)=>b+"-"+String(c).padStart(2,"0")+"-"+String(n).padStart(3,"0");
const maFields={ingredients:"اجزا او مقدارونه",preparation:"د جوړولو طریقه",properties:"خواص",use:"استعمال",precautions:"احتیاط",reference:"علمي سرچینه"};
const maLanguages=["ps","fa","ur","en"];
function normalizeFields(fields){return Object.fromEntries(maLanguages.map(l=>[l,Object.fromEntries(Object.keys(maFields).map(k=>[k,String(fields?.[l]?.[k]??"").trim().slice(0,50000)]))]));}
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
 const translations=Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,String(oldBodies[l]||(l==="ps"?row.pashto:l==="ur"?originalUrdu:"")||"").trim().slice(0,550000)]));
 if(!titles.ur)titles.ur=title;
 return {id:idFor(book,chapter,number),book,chapter,number,title,titles,originalUrdu,translations,fields:normalizeFields(row.fields),pashto:translations.ps,page:String(row.page||"").slice(0,60),source:source(book),status:["draft","reviewed","approved"].includes(row.status)?row.status:"draft",note:String(row.note||"").slice(0,5000)};
}

/* Translation controls: server endpoint is configured at deployment, never a user-supplied URL. */
const translationEndpoint = ""; // Set to the verified HTTPS translation service origin before release.
function mountTranslationPanel(){
 const ctx=state,root=ctx.root;
 const panel=document.createElement("section");panel.className="ma-list";panel.style.marginBottom="12px";
 panel.innerHTML='<h3>اتومات طبي ژباړه</h3><p>اردو اصلي متن خوندي پاتې کېږي. پښتو، دري او انګلیسي ژباړې د علمي تایید لپاره مسودې دي.</p><div class="ma-toolbar"><button type="button" class="ma-btn" data-action="start">د دې باب ژباړه پیل کړه</button><button type="button" class="ma-btn" data-action="pause">درول</button><button type="button" class="ma-btn" data-action="resume">دوام</button><button type="button" class="ma-btn" data-action="refresh">حالت تازه کړه</button></div><progress max="100" value="0" style="width:100%"></progress><p role="status"></p><p data-summary></p>';
 root.querySelector(".ma-layout").before(panel);
 const pilot=document.createElement("section");pilot.className="ma-list";pilot.style.marginBottom="12px";
 pilot.innerHTML='<h3>د Gemini حقیقي ازموینه</h3><p>یوازې د مدیر لپاره؛ یوه ټاکل سوې نسخه او یوه ژبه. پایله لومړی د کتنې لپاره ښکاري؛ په جلا تڼۍ یې د مسودې په توګه خوندي کولای سې.</p><label>ژبه <select data-pilot-lang><option value="ps">پښتو</option><option value="fa">دري</option><option value="en">English</option></select></label><button type="button" class="ma-btn" data-pilot>ټاکل سوې نسخه وژباړه</button><button type="button" class="ma-btn" data-pilot-save disabled>ژباړه په مسوده کې خوندي کړه</button><p role="status"></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>';
 panel.after(pilot);
 const pilotButton=pilot.querySelector("[data-pilot]"),pilotStatus=pilot.querySelector('[role="status"]'),pilotOutput=pilot.querySelector("pre");
 const pilotSave=pilot.querySelector("[data-pilot-save]");let pending=null;
 pilotSave.onclick=async()=>{
  if(!pending||pilotButton.disabled)return;
  const {recipe,lang,result}=pending;
  if(!confirm("ژباړه د "+recipe.id+" په مسوده کې خوندي سي؟"))return;
  pilotButton.disabled=true;pilotSave.disabled=true;
  try{
   await runTransaction(ctx.db,async tx=>{
    const ref=doc(ctx.db,COLL,recipe.id),snap=await tx.get(ref),r=snap.data();
    if(!snap.exists()||r.status!=="draft"||r.originalUrdu!==recipe.originalUrdu||(r.originalTitle||r.title)!==(recipe.originalTitle||recipe.title))throw Error("نسخه بدله سوې یا مسوده نه ده.");
    if(r.titles?.[lang]||r.translations?.[lang]||(lang==="ps"&&r.pashto))throw Error("موجوده ژباړه نه بدلېږي.");
    const numbers=t=>(String(t).replace(/[۰-۹٠-٩]/g,c=>faDigits(c)).match(/\\d+(?:[.,٫]\\d+)?/g)||[]).sort().join("|");
    const flags=["human_review_required"];if(numbers(recipe.title+" "+recipe.originalUrdu)!==numbers(result.title+" "+result.text))flags.push("numeric_mismatch");
    tx.update(ref,{["titles."+lang]:result.title,["translations."+lang]:result.text,["translationReview."+lang]:{state:"needs_human_review",flags},...(lang==="ps"?{pashto:result.text}:{}),updatedAt:serverTimestamp()});
   });
   pending=null;pilotStatus.textContent="ژباړه په Firebase کې د مسودې په توګه خوندي سوه.";if(ctx===state&&ctx.active())await load();
  }catch(e){pilotStatus.textContent=e.message}finally{pilotButton.disabled=false;pilotSave.disabled=!pending}
 };
 pilotButton.onclick=async()=>{
  if(pilotButton.disabled)return;
  const recipe=ctx.rows.find(r=>r.id===ctx.selected);
  if(recipe?.status!=="draft"){pilotStatus.textContent="لومړی یوه مسوده وټاکئ؛ تایید سوې نسخه نه بدلېږي.";return}
  if(!recipe?.originalUrdu?.trim()){pilotStatus.textContent="لومړی له لړلیک څخه یوه اصلي اردو نسخه وټاکئ.";return}
  const lang=pilot.querySelector("[data-pilot-lang]").value;
  if(recipe.titles?.[lang]||recipe.translations?.[lang]||(lang==="ps"&&recipe.pashto)){pilotStatus.textContent="دا ژبه له مخکې ژباړل سوې ده.";return}
  if(!confirm("د "+recipe.id+" ازمایښتي ژباړه Gemini ته ولېږو؟ دا غوښتنه لګښت لرلای سي."))return;
  pending=null;pilotSave.disabled=true;
  pilotButton.disabled=true;pilotOutput.textContent="";pilotStatus.textContent="حقیقي ژباړه روانه ده…";
  try{
   const token=await ctx.auth.currentUser.getIdToken();
   const response=await fetch("https://572a644b-ghazali-api.ghazalikhazana.workers.dev/translation/pilot",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({source:{title:recipe.originalTitle||recipe.title,text:recipe.originalUrdu},lang})});
   const data=await response.json();
   if(!response.ok)throw Error("HTTP "+response.status+" · "+(data.error||"")+(data.status?" · Gemini "+data.status:""));
   if(!data.result?.title||!data.result?.text)throw Error("نیمګړې ژباړه");
   pending={recipe,lang,result:data.result};pilotSave.disabled=false;
   pilotOutput.textContent=data.result.title+"\n\n"+data.result.text;
   pilotStatus.textContent="مسوده ترلاسه سوه · "+data.model+" · "+(data.elapsedMs/1000).toFixed(1)+" ثانیې · "+(data.usage?.totalTokenCount??"نامعلوم")+" tokens · علمي تایید لازم دی.";
  }catch(e){pilotStatus.textContent=e.message}finally{pilotButton.disabled=false}
 };

 const glossary=document.createElement("details");glossary.className="ma-list";glossary.style.marginBottom="12px";
 glossary.innerHTML='<summary>څلورژبنی طبي قاموس</summary><div class="ma-form"><label>اردو<input data-term="ur" maxlength="300"></label><label>پښتو<input data-term="ps" maxlength="300"></label><label>دري<input data-term="fa" maxlength="300"></label><label>English<input data-term="en" maxlength="300" dir="ltr"></label><button type="button" class="ma-btn" data-save>تایید او خوندي کول</button><button type="button" class="ma-btn" data-list>قاموس تازه کړه</button><p role="status"></p><div data-entries></div></div>';
 panel.after(glossary);
 const gs=glossary.querySelector('[role="status"]');
 async function listTerms(){const result=await api("/translation/glossary");const target=glossary.querySelector("[data-entries]");target.replaceChildren();for(const entry of result.entries){const p=document.createElement("p");p.textContent=["ur","ps","fa","en"].map(l=>entry[l]||"").join(" · ");target.append(p);}}
 glossary.querySelector("[data-list]").onclick=async()=>{try{await listTerms();gs.textContent="قاموس تازه سو."}catch(e){gs.textContent=e.message}};
 glossary.querySelector("[data-save]").onclick=async()=>{try{const data=Object.fromEntries(["ur","ps","fa","en"].map(l=>[l,glossary.querySelector('[data-term="'+l+'"]').value.trim()]));if(Object.values(data).some(v=>!v))throw Error("ټولې څلور ژبې ډکې کړئ.");if(!confirm("د دې طبي اصطلاح علمي دقت تاییدوئ؟"))return;await api("/translation/glossary","POST",{...data,confirmed:true});await listTerms();gs.textContent="اصطلاح خوندي سوه."}catch(e){gs.textContent=e.message}};
 for(const b of glossary.querySelectorAll("button"))b.disabled=!translationEndpoint;
 const status=panel.querySelector('[role="status"]'),bar=panel.querySelector("progress"),summary=panel.querySelector("[data-summary]");
 const buttons=[...panel.querySelectorAll("button")];
 const key="ghazali-translation-job-"+(ctx.auth.currentUser?.uid||"");
 let job="";try{job=localStorage.getItem(key)||""}catch{}
 let busy=false,phase="";
 function controls(){for(const b of buttons)b.disabled=busy||!translationEndpoint||(b.dataset.action!=="start"&&!job)||(b.dataset.action==="start"&&!!job&&!["complete","complete_with_errors"].includes(phase))||(b.dataset.action==="pause"&&phase!=="running")||(b.dataset.action==="resume"&&phase!=="paused");}
 async function api(path,method="GET",body){
  if(!translationEndpoint)throw Error("سروري انجن لا نه دی فعال سوی.");
  const token=await ctx.auth.currentUser.getIdToken();
  const r=await fetch(translationEndpoint+path,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
  if(!r.ok)throw Error("سروري غوښتنه ناکامه سوه: "+r.status);
  return r.json();
 }
 async function refresh(){
  if(!job)return;
  const j=await api("/translation/jobs/"+encodeURIComponent(job));
  phase=j.state;bar.value=j.percent;
  const labels={running:"روانه ده",paused:"درېدلې ده",complete:"بشپړه سوه",complete_with_errors:"له ځینو ستونزو سره بشپړه سوه"};
  status.textContent=(labels[phase]||phase)+" · "+j.percent+"%";
  summary.textContent=["ps","fa","en"].map(l=>{const ts=j.tasks.filter(t=>t.lang===l),done=ts.filter(t=>t.state==="needs_human_review").length,failed=ts.filter(t=>t.state==="failed").length,skip=ts.filter(t=>t.state==="skipped").length;return ({ps:"پښتو",fa:"دري",en:"انګلیسي"}[l])+": "+done+"/"+ts.length+" · ناکام "+failed+" · پرېښودل سوي "+skip}).join(" | ");
 }
 panel.addEventListener("click",async e=>{
  const action=e.target.closest("button")?.dataset.action;if(!action||busy)return;
  busy=true;controls();
  try{
   if(action==="start"){
    const ids=ctx.rows.filter(r=>r.book===ctx.book&&Number(r.chapter)===ctx.chapter&&r.status==="draft"&&r.originalUrdu?.trim()&&["ps","fa","en"].some(l=>!r.titles?.[l]&&!r.translations?.[l]&&!(l==="ps"&&r.pashto))).map(r=>r.id);
    if(!ids.length)throw Error("د ژباړې وړ مسوده نسته.");
    if(ids.length>100)throw Error("په یوه دنده کې تر ۱۰۰ نسخو اجازه ده.");
    if(!confirm("د "+ids.length+" نسخو اتومات ژباړه پیل سي؟ د AI خدمت لګښت لرلای سي."))return;
    const j=await api("/translation/jobs","POST",{ids});job=j.id;try{localStorage.setItem(key,job)}catch{}
   }else if(action==="pause"||action==="resume"){await api("/translation/jobs/"+encodeURIComponent(job)+"/"+action,"POST");}
   await refresh();
  }catch(e){status.textContent=e.message}finally{busy=false;controls()}
 });
 ctx.enqueueTranslation=async ids=>{
  if(!translationEndpoint)throw Error("د ژباړې سرور لا فعال نه دی.");
  if(busy)throw Error("د ژباړې کنټرول بوخت دی.");
  busy=true;controls();
  try{
   if(job){await refresh();if(!["complete","complete_with_errors"].includes(phase))throw Error("لومړی موجوده ژباړه بشپړه کړئ.");}
   if(!ids.length||ids.length>100)throw Error("په یوه دنده کې له ۱ تر ۱۰۰ نسخو پورې.");
   const j=await api("/translation/jobs","POST",{ids});job=j.id;phase="running";try{localStorage.setItem(key,job)}catch{}await refresh();
  }finally{busy=false;controls()}
 };
 if(translationEndpoint){const timer=setInterval(()=>{if(!panel.isConnected||!ctx.active()){clearInterval(timer);return}if(!busy&&job&&phase==="running"){busy=true;refresh().catch(e=>{status.textContent=e.message}).finally(()=>{busy=false;controls()})}},10000);}
 controls();
 if(!translationEndpoint)status.textContent="د ژباړې سرور لا نه دی فعال سوی.";
 else if(job)refresh().catch(e=>{status.textContent=e.message}).finally(controls);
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
 mountTranslationPanel();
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
const reviewSnapshot=r=>JSON.stringify([r.status,r.title,r.originalUrdu,r.originalTitle,r.page,r.note,...["ps","fa","ur","en"].flatMap(l=>[r.titles?.[l]??"",r.translations?.[l]??""]),r.pashto??"",normalizeFields(r.fields),...["ps","fa","en"].map(l=>[r.translationReview?.[l]?.state??"",r.translationReview?.[l]?.flags??[]])]);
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
 '<label>اصلي اردو متن <textarea id="ma-original" rows="12"></textarea></label>'+
 '<div class="ma-languages"><h4>د څلورو ژبو مستقل فیلډونه</h4><div class="ma-language-tabs" role="tablist" aria-label="د ژبې ټاکنه">'+
 ['ps','fa','ur','en'].map(l=>'<button type="button" class="ma-language-tab" data-ma-lang="'+l+'" aria-pressed="false">'+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+'</button>').join('')+'</div>'+
 ['ps','fa','ur','en'].map(l=>'<section class="ma-language-content" data-ma-panel="'+l+'"><label>د نسخې سرلیک · '+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+' <input data-ma-title="'+l+'" maxlength="180" placeholder="ژباړل سوی سرلیک"></label><label>بشپړ متن · '+({ps:'پښتو',fa:'دري',ur:'اردو',en:'English'}[l])+' <textarea rows="8" data-ma-text="'+l+'" placeholder="که ژباړه نسته، ساحه تشه پرېږدئ"></textarea></label>'+Object.entries(maFields).map(([k,label])=>'<label>'+label+' <textarea rows="4" dir="'+(l==="en"?"ltr":"rtl")+'" data-ma-field="'+k+'" data-ma-field-lang="'+l+'"></textarea></label>').join("")+'</section>').join('')+'</div>'+
 '<label>د سرچینې یادونې <textarea id="ma-note" rows="3"></textarea></label>'+reviewMarkup(r)+
 '<p class="ma-warning">دا د تاریخي طبی کتاب متن دی؛ طبي تایید یا د ځان‌درملنې سپارښتنه نه ده. د خطرناکو اجزاوو نسخې له علمي بیاکتنې پرته مه خپروئ.</p>'+
 '<div class="ma-actions"><button type="button" class="ma-btn" id="ma-save">مسوده خوندي کړه</button><button type="button" class="ma-btn" id="ma-reviewed">بیاکتل سوه</button><button type="button" class="ma-btn ma-publish" id="ma-publish">'+(locked?"له خپرونې بېرته مسودې ته":"تایید او خپور کړه")+'</button></div></div>';
  $("ma-original").value=r.originalUrdu||"";$("ma-note").value=r.note||"";
 ["ps","fa","ur","en"].forEach(l=>{state.root.querySelector("[data-ma-title="+l+"]").value=r.titles?.[l]||"";state.root.querySelector("[data-ma-text="+l+"]").value=r.translations?.[l]||(l==="ps"?r.pashto||"":"")});
 state.root.querySelectorAll("[data-ma-field]").forEach(e=>{e.value=r.fields?.[e.dataset.maFieldLang]?.[e.dataset.maField]||""});
 const showLang=l=>{state.root.querySelectorAll("[data-ma-panel]").forEach(p=>p.hidden=p.dataset.maPanel!==l);state.root.querySelectorAll("[data-ma-lang]").forEach(b=>{b.classList.toggle("active",b.dataset.maLang===l);b.setAttribute("aria-pressed",String(b.dataset.maLang===l))})};
 state.root.querySelectorAll("[data-ma-lang]").forEach(b=>b.onclick=()=>showLang(b.dataset.maLang));showLang("ps");
 const collect=status=>validate({book:state.book,chapter:Number($("ma-edit-chapter").value),number:Number($("ma-number").value),title:$("ma-title").value,page:$("ma-page").value,originalUrdu:$("ma-original").value,titles:Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,state.root.querySelector("[data-ma-title="+l+"]").value])),translations:Object.fromEntries(["ps","fa","ur","en"].map(l=>[l,state.root.querySelector("[data-ma-text="+l+"]").value])),fields:Object.fromEntries(maLanguages.map(l=>[l,Object.fromEntries(Object.keys(maFields).map(k=>[k,state.root.querySelector("[data-ma-field-lang="+l+"][data-ma-field="+k+"]").value]))])),note:$("ma-note").value,status});
 const requireReview=()=>{const check=$("ma-review-confirm");if(check&&!check.checked)throw Error("لومړی د اتومات ژباړې علمي بیاکتنه تایید کړئ.");};
 $("ma-save").onclick=async()=>{try{await saveOne(collect("draft"),existing)}catch(e){message(e.message,true)}};
 $("ma-reviewed").onclick=async()=>{try{requireReview();await saveOne(collect("reviewed"),existing)}catch(e){message(e.message,true)}};
 $("ma-publish").onclick=async()=>{try{
  const row=collect(locked?"draft":"approved");
  if(!locked){requireReview();if(!confirm("دا نسخه به په ژوندۍ اپ کې خپره سي. اصلي متن او علمي دقت دې کتلی دی؟"))return;}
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
 const complete=rows.filter(r=>r.originalUrdu&&["ps","fa","ur","en"].every(l=>r.titles[l]&&Object.keys(maFields).every(k=>r.fields[l][k]))).length;
 const protectedRows=dup.filter(r=>["approved","reviewed"].includes(state.rows.find(x=>x.id===r.id)?.status));
 $("ma-preview").hidden=false;
 $("ma-preview").innerHTML='<h3>د واردولو مخکتنه · '+rows.length+' نسخې</h3><p>نوي: '+(rows.length-dup.length)+' · موجود: '+dup.length+' · بیاکتل/تایید سوي چې نه بدلېږي: '+protectedRows.length+' · څلور ژبې بشپړې: '+complete+'</p><div class="ma-import-list">'+rows.slice(0,100).map(r=>'<div><b>'+esc(r.id)+'</b> · '+esc(r.title)+' <small>'+esc(books[r.book])+'</small></div>').join("")+'</div>'+
 '<label><input type="checkbox" id="ma-fill-missing"> په موجودو مسودو کې یوازې تشې ژبې له تیار فایل څخه ډکې کړه</label><label><input type="checkbox" id="ma-auto-translate" '+(translationEndpoint?'checked':'disabled')+'> له واردولو وروسته اتومات ژباړه (د AI خدمت لګښت لرلای سي)</label><div class="ma-actions"><button class="ma-btn" id="ma-confirm">مسودې واردې کړه</button><button class="ma-btn ma-neutral" id="ma-cancel">لغوه کړه</button></div>';
 $("ma-cancel").onclick=()=>{$("ma-preview").hidden=true;state.preview=[]};
 $("ma-confirm").onclick=async()=>{if(!confirm("د "+rows.length+" نسخو په اړه د واردولو کتنه بشپړه ده؟ تایید سوې نسخې نه بدلېږي؛ د ټاکنې په صورت کې یوازې د مسودو تشې ژبې ډکېږي."))return;
 const button=$("ma-confirm");button.disabled=true;
 try{
   let count=0,skipped=0,filled=0;const importedIds=[];const autoTranslate=$("ma-auto-translate").checked,fillMissing=$("ma-fill-missing").checked;
   const ctx=state;
   for(const r of rows){
    const ref=doc(ctx.db,COLL,r.id);
    const outcome=await runTransaction(ctx.db,async tx=>{
     const snap=await tx.get(ref);
     const old=snap.exists()?snap.data():null;
     if(old){
      const same=old.originalUrdu===r.originalUrdu&&old.title===r.title;
      const patch={};
      if(fillMissing&&same&&old.status==="draft"){
       for(const l of ["ps","fa","ur","en"]){
        for(const k of Object.keys(maFields)){if(!old.fields?.[l]?.[k]&&r.fields[l][k])patch["fields."+l+"."+k]=r.fields[l][k];}
        if(!old.titles?.[l]&&r.titles[l])patch["titles."+l]=r.titles[l];
        if(!old.translations?.[l]&&!(l==="ps"&&old.pashto)&&r.translations[l]){patch["translations."+l]=r.translations[l];if(l==="ps")patch.pashto=r.translations[l];}
       }
       if(Object.keys(patch).length)tx.update(ref,{...patch,updatedAt:serverTimestamp()});
      }
      return {created:false,filled:Object.keys(patch).length>0,eligible:false};
     }
     const data={...r,status:"draft",updatedBy:ctx.auth.currentUser?.email||"",updatedAt:serverTimestamp()};delete data.id;
     tx.set(ref,data);
     return {created:true,eligible:!!data.originalUrdu&&["ps","fa","en"].some(l=>!data.titles[l]&&!data.translations[l])};
    });
    if(outcome.created)count++;else if(outcome.filled)filled++;else skipped++;
    if(outcome.eligible)importedIds.push(r.id);
   }
   $("ma-preview").hidden=true;state.preview=[];await load();
   message("واردول بشپړ سول: "+count+" نوې مسودې؛ "+filled+" مسودې تکمیل سوې؛ "+skipped+" موجودې نسخې نه دي بدلې سوي.");
   if(autoTranslate&&importedIds.length){try{await state.enqueueTranslation(importedIds);message("واردول بشپړ سول؛ اتومات ژباړه پیل سوه.")}catch(e){message("واردول خوندي سول؛ ژباړه لا نه ده پیل سوې: "+e.message,true)}}
 }catch(e){message("د واردولو ستونزه: "+e.message,true)}finally{button.disabled=false}};
}
export async function render({root,db,auth,active}){
 state={root,db,auth,active,book:"sabir",chapter:1,rows:[],selected:null,preview:[]};
 if(!active())return;begin();await load();
}
