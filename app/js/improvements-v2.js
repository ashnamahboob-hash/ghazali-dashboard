/* ===== v2 improvements ===== */
var SOON={ps:"ډیر ژر",fa:"به‌زودی",ur:"جلد",en:"Soon"};
var DONE={ps:"بشپړ",fa:"کامل",ur:"مکمل",en:"Detailed"};
var MORE={ps:"نور وښایه",fa:"نمایش بیشتر",ur:"مزید دیکھیں",en:"Show more"};
var LESS={ps:"لږ وښایه",fa:"نمایش کمتر",ur:"کم دکھائیں",en:"Show less"};
var SUMM={ps:"لنډیز",fa:"خلاصه",ur:"خلاصہ",en:"Summary"};
I.cross='<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>';
I.mortar='<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M14 11l5-6"/>';
H.forEach(function(p){if(p.s)p.s=p.s.replace(/\s*\(to be verified\)/i,"")});
function isReal(p){return !!(p&&p.taj&&Object.prototype.hasOwnProperty.call(wordDetailLayout.records,p.taj[0]))}
function isRich(p){return isReal(p)}
var _card=card;
card=function(p){var h=_card(p);if(!isRich(p))return h;var k=h.lastIndexOf("</i></div></div>");if(k<0)return h;
 return h.slice(0,k)+'</i><span class="badge-done">✓ '+(DONE[lang]||DONE.en)+'</span></div></div>'};
function enhanceDetail(){
 var a=document.getElementById("app"),T=t();if(!a)return;
 var bar=a.querySelector(".bar");if(!bar)return;
 var pp=H[cur],pid=pp&&pp.taj&&pp.taj[0];
 var ident=a.querySelector(".detail-identity-card");
 // old-style pages: put photos first, compact title
 if(!ident&&pid&&HERB_PHOTOS[pid]&&!a.querySelector(".pslots")){
  var tmp=document.createElement("div");tmp.innerHTML=stagePhotoSlots();
  var hero=a.querySelector(".hero"),anchor=bar;
  if(hero){var si=hero.querySelector("i"),sl=document.createElement("p");sl.className="sci-line";sl.setAttribute("dir","ltr");sl.textContent=si?si.textContent:"";hero.remove();bar.after(sl);anchor=sl}
  anchor.after(tmp.firstChild);
 }
 // other names: show first 4
 if(ident){
  var rows=[].slice.call(ident.querySelectorAll(".other-names dl>div"));
  if(rows.length>4){
   rows.slice(4).forEach(function(r){r.classList.add("more-hidden")});
   var on=ident.querySelector(".other-names"),b=document.createElement("button");b.type="button";b.className="show-more";
   b.textContent=(MORE[lang]||MORE.en)+" ("+(rows.length-4)+")";var op=false;
   b.onclick=function(){op=!op;rows.slice(4).forEach(function(r){r.classList.toggle("more-hidden",!op)});b.textContent=op?(LESS[lang]||LESS.en):(MORE[lang]||MORE.en)+" ("+(rows.length-4)+")"};
   on.appendChild(b);
  }
  var props=a.querySelector('[data-card="properties"]');if(props)ident.after(props);
 }
 // collect cards up to the first note
 var cards=[];
 for(var k=0;k<a.children.length;k++){
  var c=a.children[k];
  if(c.classList.contains("note"))break;
  if(!c.classList.contains("sec")||c.classList.contains("pslots")||c.classList.contains("detail-identity-card"))continue;
  var hh=c.querySelector("h3");if(hh&&/^\s*(سرچین|Source|منبع|ماخذ|مصدر)/.test(hh.textContent))continue;
  if(c.classList.contains("word-detail-field")||(!ident&&c.querySelector("h3")))cards.push(c);
 }
 var ICON={description:"book",origin:"pin",properties:"heart",chemistry:"flask",preparations:"mortar",uses:"cup",notes:"book",poisoning:"warn",history:"book",safety:"warn"};
 var jump=document.createElement("nav");jump.className="jump";jump.setAttribute("aria-label","sections");
 var firstOpen=false;
 cards.forEach(function(c){
  var id=c.getAttribute("data-card")||"",h3=c.querySelector("h3"),svg=h3&&h3.querySelector("svg");
  var title=id==="properties"?(SUMM[lang]||SUMM.en):(h3?h3.textContent.replace(/\s*:\s*$/,"").trim():"");
  var icon=ICON[id]?ic(ICON[id]):(svg?svg.outerHTML:ic("book"));
  var warn=id==="poisoning"||id==="safety"||c.classList.contains("warn");
  if(warn&&!ICON[id])icon=ic("warn");
  var det=document.createElement("details");det.className=c.className+" acc"+(id==="properties"?" summary-card":" acc-sub");
  if(warn)det.classList.add("warn");
  if(id)det.setAttribute("data-card",id);
  var sm=document.createElement("summary");sm.innerHTML='<span class="acc-t">'+icon+'<span></span></span>';sm.querySelector(".acc-t>span").textContent=title;
  var body=document.createElement("div");body.className="acc-body";while(c.firstChild)body.appendChild(c.firstChild);
  det.appendChild(sm);det.appendChild(body);
  var open=id==="properties"||warn||(!firstOpen&&id!=="properties");
  if(id!=="properties"&&!warn)firstOpen=true;
  det.open=open;c.replaceWith(det);
  var btn=document.createElement("button");btn.type="button";btn.innerHTML=icon+"<span></span>";btn.querySelector("span").textContent=title;
  btn.onclick=function(){det.open=true;sm.scrollIntoView({behavior:"smooth",block:"start"})};
  jump.appendChild(btn);
 });
 if(cards.length>1){
  var ps=a.querySelector(".pslots");(ps||bar).after(jump);
  var topbar=bar.getBoundingClientRect().height;if(topbar)jump.style.top=Math.round(topbar*0.62/(+fz||1))+"px";
 }
 // share button
 if(!bar.querySelector(".share-btn")){
  var sb=document.createElement("button");sb.className="back share-btn";sb.type="button";
  sb.setAttribute("aria-label",SHARE[lang]||SHARE.en);sb.innerHTML=ic("share");sb.onclick=function(){shareHerb(cur)};
  bar.appendChild(sb);
 }
}
var _render=render;
render=function(){_render.apply(this,arguments);if(view==="lib"&&cur!==null)enhanceDetail()};
render();

/* ===== v2.1: full-text search + share ===== */
var SHARE={ps:"شریک کړه",fa:"اشتراک",ur:"شیئر",en:"Share"};
var COPIED={ps:"کاپي شو",fa:"کپی شد",ur:"کاپی ہو گیا",en:"Copied"};
I.share='<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>';
var _ck={};
function contentKey(p){
 var k=lang+"|"+(p.taj?p.taj[0]:p.s);
 if(_ck[k]!==undefined)return _ck[k];
 var txt="";
 try{
  if(p.taj&&inStage(p)){var d=document.createElement("div");d.innerHTML=stagePlantDetails(p);txt=d.textContent}
  else{["ben","use","cau"].forEach(function(f){if(p[f])txt+=" "+(p[f][lang]||p[f].ps||"")})}
 }catch(e){txt=""}
 return _ck[k]=librarySearchKey(txt);
}
var _lm=libraryMatches;
libraryMatches=function(p,q){
 if(_lm(p,q))return true;
 return q.length>=3&&isRich(p)&&contentKey(p).indexOf(q)>-1;
};
function toast(msg){
 var el=document.createElement("div");el.textContent=msg;
 el.style.cssText="position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:var(--gold);color:#173b2d;padding:8px 18px;border-radius:999px;font-weight:700;z-index:99;font-size:14px";
 document.body.appendChild(el);setTimeout(function(){el.remove()},1600);
}
function shareHerb(i){
 var p=H[i],T=t(),a=document.getElementById("app");
 var sm=a.querySelector('[data-card="properties"] .acc-body');
 var body=sm?sm.innerText.replace(/\s*\n+\s*/g," · ").trim().slice(0,300):"";
 var text=herbDisplay(p)+(p.s?" ("+p.s+")":"")+"\n"+(body?body+"…\n":"")+"\n— "+T.title+"\n"+T.disc;
 if(navigator.share){navigator.share({title:herbDisplay(p),text:text}).catch(function(){})}
 else if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){toast(COPIED[lang]||COPIED.en)},function(){toast(text.slice(0,40))})}
 else toast(text.slice(0,40));
}
var _render2=render;
render=function(){
 _render2.apply(this,arguments);

};
render();

/* ===== v2.2: photos ===== */
window.HERB_PHOTOS=window.HERB_PHOTOS||{};
var PH_KEYS=["plant","leaf","flower","fruit","used"];
var PH_SOON={ps:"عکسونه ډیر ژر اضافه کېږي.",fa:"عکس‌ها به‌زودی اضافه می‌شوند.",ur:"تصاویر جلد شامل کی جائیں گی۔",en:"Photos coming soon."};
I.flower='<circle cx="12" cy="6.5" r="3"/><circle cx="17.5" cy="12" r="3"/><circle cx="12" cy="17.5" r="3"/><circle cx="6.5" cy="12" r="3"/><circle cx="12" cy="12" r="1.4"/>';
I.fruit='<path d="M12 7.5c-5-2.2-8.5 1.5-8.5 5.8 0 4 3 7.7 5.2 7.7 1.2 0 2-.7 3.3-.7s2.1.7 3.3.7c2.2 0 5.2-3.7 5.2-7.7 0-4.3-3.5-8-8.5-5.8z"/><path d="M12 7.5c0-2 1-3.3 3-4.2"/>';
function applyPhotos(){H.forEach(function(p){var id=p.taj&&p.taj[0],e=id&&HERB_PHOTOS[id];if(!e)return;var f=e.plant||e.leaf||e.flower||e.fruit||e.used;if(f)p.img=f})}
applyPhotos();pickFt();
const GK_PHOTO_WORDS={
 ps:{photo:"انځور",close:"انځور بند کړه",ai:"انځور د ای‌آی په مرسته جوړ سوی"},
 fa:{photo:"تصویر",close:"بستن تصویر",ai:"تصویر با کمک هوش مصنوعی ساخته شده است"},
 ur:{photo:"تصویر",close:"تصویر بند کریں",ai:"تصویر مصنوعی ذہانت کی مدد سے بنائی گئی ہے"},
 en:{photo:"Image",close:"Close image",ai:"AI-generated illustration"}
};
function gkPhotoWords(){return GK_PHOTO_WORDS[lang]||GK_PHOTO_WORDS.en}
function gkPhotoButton(cls,src,part,credit,code,detail){
 if(/^(TM-(AN|MF|MN|OL)-|IB-[AMOFS])/.test(code||'')&&["بشپړ بوټی","گیاه کامل","مکمل پودا","Whole plant"].includes(part))part=gkPhotoWords().photo;
 const brand=gkCanBrandPhoto(credit);
 return '<button type="button" class="'+cls+(brand?' gk-owned-photo':'')+'" data-photo="'+esc(src)+'" data-part="'+esc(part||'')+'" data-credit="'+esc(credit||'')+'" data-entry="'+esc(code||'')+'" '+(detail?'data-detail-photo="'+esc(detail.src)+'" data-detail-part="'+esc(detail.part)+'" data-detail-credit="'+esc(detail.credit)+'" ':'')+'aria-label="'+esc(part||gkPhotoWords().photo)+'"><img loading="lazy" '+(brand?'draggable="false" ':'')+'src="'+esc(src)+'" alt=""></button>';
}
const GK_PHOTO_SAVE_WORDS={
  ps:{save:"عکس ډاونلوډ کړه",preparing:"عکس چمتو کېږي…",failed:"عکس خوندي نه سو. لږ وروسته بیا هڅه وکړه."},
  fa:{save:"دانلود تصویر",preparing:"تصویر در حال آماده‌شدن است…",failed:"تصویر ذخیره نشد. کمی بعد دوباره تلاش کنید."},
  ur:{save:"تصویر ڈاؤن لوڈ کریں",preparing:"تصویر تیار ہو رہی ہے…",failed:"تصویر محفوظ نہیں ہوئی۔ دوبارہ کوشش کریں۔"},
  en:{save:"Download image",preparing:"Preparing the image…",failed:"The image could not be saved. Try again."}
 };
 // Brand only Ghazali-created images. Third-party originals keep their own attribution and appearance.
 function gkCanBrandPhoto(credit){return /(?:^| — )(?:AI-generated \(ChatGPT\)|Own work)\s*$/i.test(credit||"")}
 async function gkReadyPhoto(img){
  if(typeof img.decode==="function"){try{await img.decode()}catch(e){if(!img.complete||!img.naturalWidth)throw e}}
  else if(!img.complete)await new Promise((ok,fail)=>{img.addEventListener("load",ok,{once:true});img.addEventListener("error",fail,{once:true})});
  if(!img.naturalWidth||!img.naturalHeight)throw Error("image_not_ready");
 }
 async function gkStampedPhoto(photo){
  const logo=new Image();logo.src="ghazali-logo-256-v1.webp";
  await Promise.all([gkReadyPhoto(photo),gkReadyPhoto(logo)]);
  const w=photo.naturalWidth,h=photo.naturalHeight,ratio=logo.naturalWidth/logo.naturalHeight;
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("canvas_not_ready");ctx.drawImage(photo,0,0,w,h);
  const markW=Math.min(w*.28,h*.43*ratio),markH=markW/ratio,pad=Math.min(w,h)*.019,inset=Math.min(w,h)*.035;
  const x=w-inset-pad-markW,y=h-inset-pad-markH;
  ctx.fillStyle="rgba(251,246,228,.46)";
  if(typeof ctx.roundRect==="function"){ctx.beginPath();ctx.roundRect(x-pad,y-pad,markW+pad*2,markH+pad*2,pad);ctx.fill()}
  else ctx.fillRect(x-pad,y-pad,markW+pad*2,markH+pad*2);
  ctx.globalAlpha=.62;ctx.drawImage(logo,x,y,markW,markH);ctx.globalAlpha=1;
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("image_encode")),"image/png"));
 }
 function gkSaveStampedPhoto(blob,code){
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=(/^[A-Za-z0-9_-]{1,55}$/.test(code)?code:"ghazali-photo")+"-ghazali.png";
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
function openPhoto(button){
 if(document.getElementById("lightbox"))return;
 const words=gkPhotoWords(),saveWords=GK_PHOTO_SAVE_WORDS[lang]||GK_PHOTO_SAVE_WORDS.en;
 const code=button.dataset.entry||"",isNonPlant=/^(TM-(AN|MF|MN|OL)-|IB-[AMOFS])/.test(code);
 const wholePlant=["بشپړ بوټی","گیاه کامل","مکمل پودا","Whole plant"];
 const captions={ps:["د کارېدونکې برخې عکس وګوره","د بشپړ بوټي عکس وګوره"],fa:["نمایش تصویر بخش کاربردی","نمایش تصویر گیاه کامل"],ur:["استعمال ہونے والے حصے کی تصویر دیکھیں","مکمل پودے کی تصویر دیکھیں"],en:["View image of the used part","View image of the whole plant"]}[lang];
 const primary={src:button.dataset.photo,part:button.dataset.part,credit:button.dataset.credit,noDownload:button.dataset.noDownload==="true"};
 const detail=button.dataset.detailPhoto?{src:button.dataset.detailPhoto,part:button.dataset.detailPart,credit:button.dataset.detailCredit,noDownload:true}:null;
 const o=document.createElement("div");o.id="lightbox";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",words.photo);
 o.innerHTML='<button class="gk-lightbox-close" type="button"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="gk-lightbox-content"><div class="gk-lightbox-image"><img class="gk-lightbox-photo" alt=""><img class="gk-lightbox-watermark" alt="" aria-hidden="true"></div><p class="gk-lightbox-note" dir="auto"></p><button class="gk-lightbox-switch" type="button" style="position:static;width:auto;height:auto;min-height:44px;padding:8px 18px;border:1px solid #b8d7c7;border-radius:11px;background:#075644;color:white;font:inherit;font-weight:650;cursor:pointer" hidden></button><button class="gk-lightbox-download" type="button" hidden></button><span class="gk-lightbox-download-status" role="status" hidden></span></div>';
 const closeBtn=o.querySelector("button"),photo=o.querySelector(".gk-lightbox-photo"),logo=o.querySelector(".gk-lightbox-watermark"),note=o.querySelector(".gk-lightbox-note");
 const save=o.querySelector("button.gk-lightbox-download"),status=o.querySelector(".gk-lightbox-download-status"),swap=o.querySelector(".gk-lightbox-switch");
 closeBtn.setAttribute("aria-label",words.close);
 const frame=o.querySelector(".gk-lightbox-image");
 let showingDetail=false,brand=false,serial=0,exportFile;
 function paint(){
  const ticket=++serial,{src,part:stored,credit="",noDownload}=showingDetail?detail:primary;
  const part=isNonPlant&&wholePlant.includes(stored)?words.photo:stored, isAI=/AI-generated\s*\(ChatGPT\)/i.test(credit);
  brand=gkCanBrandPhoto(credit);
  o.classList.toggle("gk-branded-photo-viewer",brand);
  photo.draggable=!brand;
  photo.alt=part||words.photo;photo.src=src;
  note.textContent=[part&&part!==words.photo?part:"",isAI?words.ai:credit].filter(Boolean).join(" · ");note.hidden=!note.textContent;
  status.hidden=true;exportFile=undefined;
  save.hidden=!(brand&&!noDownload);save.disabled=false;save.textContent=saveWords.save;
  if(showingDetail)save.remove();else if(!save.isConnected)status.before(save);
  swap.hidden=!detail;if(detail)swap.textContent=captions[showingDetail?1:0];
  save.onclick=save.hidden?null:async()=>{
   if(save.disabled)return;save.disabled=true;save.textContent=saveWords.preparing;status.hidden=true;
   try{const file=exportFile||await gkStampedPhoto(photo);if(ticket===serial&&o.isConnected){exportFile=file;gkSaveStampedPhoto(file,code)}}
   catch(_){if(ticket===serial&&o.isConnected){status.hidden=false;status.textContent=saveWords.failed}}
   finally{if(ticket===serial){save.disabled=false;save.textContent=saveWords.save}}
  };
 }
 swap.onclick=()=>{if(detail){showingDetail=!showingDetail;paint()}};
 frame.addEventListener("contextmenu",e=>{if(brand)e.preventDefault()});
 logo.src="ghazali-logo-128-v1.webp";
 function dismiss(){o.remove();document.removeEventListener("keydown",key);if(button.isConnected)button.focus({preventScroll:true})}
 function close(){if(!window.gkPhotoLayer?.close(dismiss))dismiss()}
 function key(e){
  if(e.key==="Escape"){e.preventDefault();close()}
  else if(e.key==="Tab"){
   e.preventDefault();const actions=[closeBtn,swap,save].filter(a=>a.isConnected&&!a.hidden&&!a.disabled);
   const index=actions.indexOf(document.activeElement),next=(index+(e.shiftKey?-1:1)+actions.length)%actions.length;actions[next].focus();
  }
 }
 closeBtn.onclick=close;o.addEventListener("click",e=>{if(e.target===o||e.target===photo||(brand&&e.target===frame))close()});
 document.addEventListener("keydown",key);document.body.appendChild(o);paint();window.gkPhotoLayer?.open(dismiss);closeBtn.focus({preventScroll:true});
}
document.addEventListener("click",function(e){const b=e.target.closest("[data-photo]");if(b)openPhoto(b)});
document.addEventListener("contextmenu",function(e){if(e.target.closest(".gk-owned-photo"))e.preventDefault()});
stagePhotoSlots=function(all,plant){
 var p=plant||H[cur],id=p&&p.taj&&p.taj[0],e=(HERB_PHOTOS&&id&&HERB_PHOTOS[id])||{};
 // A Taj used-part photo is not an independent card or a downloadable hero.
 if(/^TM-PL-\d{4}$/.test(id||"")&&e.used&&!e.plant){
  var other=PH_KEYS.filter(function(k){return k!=="used"&&e[k]});
  if(!other.length)return "";
  var licences={...e.lic};delete licences.used;
  e={...e,used:null,lic:licences,licCredit:[...new Set(Object.values(licences))].join(" · ")};
 }
 var caps={ps:["بشپړ بوټی","پاڼه","ګل","مېوه یا کارېدونکې برخه"],fa:["گیاه کامل","برگ","گل","میوه یا بخش کاربردی"],ur:["مکمل پودا","پتّا","پھول","پھل یا استعمال شدہ حصہ"],en:["Whole plant","Leaf","Flower","Fruit or used part"]}[lang];
 var icons=["sprout","leaf","flower","fruit","fruit"];caps=caps.concat([{ps:"وچه یا کارېدونکې برخه",fa:"خشک یا بخش کاربردی",ur:"خشک یا استعمال شدہ حصہ",en:"Dried or used part"}[lang]]);
 if(e.partKeys)caps=PH_KEYS.map(function(slot){const i=PH_KEYS.indexOf(e.partKeys[slot]);return i<0?gkPhotoWords().photo:caps[i]});
 var has=PH_KEYS.some(function(k){return e[k]}),first=all?null:PH_KEYS.find(function(k){return e[k]}),hero="";
 if(first){var hi=PH_KEYS.indexOf(first);hero=gkPhotoButton('ps-hero',e[first],caps[hi],e.lic?.[first],id)}
 // The separate used-part photo opens at full size only when requested.
 if(/^TM-PL-\d{4}$/.test(id||"")&&e.plant&&e.used&&e.plant!==e.used){
  var detail={src:e.used,part:caps[4],credit:e.lic?.used||""};
  return '<section class="sec pslots"><h3>'+figCopy[lang][1]+'</h3>'+gkPhotoButton('ps-hero',e.plant,caps[0],e.lic?.plant,id,detail)+(e.lic?.plant?'<p class="ps-credit">📷 '+esc(e.lic.plant)+'</p>':'')+'</section>';
 }
 var row=PH_KEYS.map(function(k,i){
  if(k===first)return"";
  if(!e[k]&&(has||k==="used"))return"";
  return e[k]?'<figure>'+gkPhotoButton('ps-img',e[k],caps[i],e.lic?.[k],id)+'<figcaption>'+esc(caps[i])+'</figcaption></figure>'
   :'<figure><div class="ps-empty" aria-hidden="true">'+ic(icons[i])+'</div><figcaption>'+esc(caps[i])+'</figcaption></figure>';
 }).join("");
 return '<section class="sec pslots"><h3>'+figCopy[lang][1]+'</h3>'+hero+'<div class="ps-row" style="grid-template-columns:repeat('+Math.max(1,Math.min(4,PH_KEYS.filter(function(k){return k!==first&&(e[k]||(!has&&k!=="used"))}).length))+',minmax(0,1fr))">'+row+'</div>'+
  (has?'':'<p class="ps-soon">'+(PH_SOON[lang]||PH_SOON.en)+'</p>')+(e.credit?'<p class="ps-credit">'+esc(e.credit)+'</p>':'')+(e.licCredit?'<p class="ps-credit">📷 '+esc(e.licCredit)+'</p>':'')+'</section>';
};
/* ===== v2.2: temperament filter ===== */
var MZL={ps:["ګرم","سوړ","وچ","لوند"],fa:["گرم","سرد","خشک","مرطوب"],ur:["گرم","سرد","خشک","تر"],en:["Hot","Cold","Dry","Moist"]};
var MZT={ps:"مزاج",fa:"مزاج",ur:"مزاج",en:"Temperament"};
var MZN={ps:"د کتاب لومړی یاد سوی مزاج؛ بشپړو بوټو ته.",fa:"نخستین مزاج ذکرشده در کتاب؛ برای گیاهان کامل.",ur:"کتاب میں پہلے مذکور مزاج؛ مکمل اندراجات کے لیے۔",en:"First temperament stated in the book; detailed herbs only."};
var mzSel={hot:false,cold:false,dry:false,wet:false},_mzc={};
function mzActive(){return mzSel.hot||mzSel.cold||mzSel.dry||mzSel.wet}
function mzOf(p){
 var id=p.taj&&p.taj[0];if(!id||!inStage(p))return null;
 if(_mzc[id]!==undefined)return _mzc[id];
 var r=null,sv=lang;
 try{lang="ps";var d=document.createElement("div");d.innerHTML=stagePlantDetails(p);var el=d.querySelector('[data-field="mzj"]');
  if(el){var tx=el.textContent.replace(/^\s*مزاج\s*:?/,"");
   var h=tx.search(/ګرم|سوړ|سړ|معتدل/),m=tx.search(/وچ|لوند/);
   r={};
   var hm=h>-1?tx.slice(h).match(/ګرم|سوړ|سړ|معتدل/)[0]:"";
   r.heat=/ګرم/.test(hm)?"hot":(/سوړ|سړ/.test(hm)?"cold":(/معتدل/.test(hm)?"neutral":null));
   var mm=m>-1?tx.slice(m).match(/وچ|لوند/)[0]:"";
   r.moist=mm==="وچ"?"dry":(mm==="لوند"?"wet":null);
  }}catch(e){r=null}
 lang=sv;return _mzc[id]=r;
}
function mzOK(p){
 if(!mzActive())return true;var r=mzOf(p);if(!r)return false;
 if(mzSel.hot&&r.heat!=="hot")return false;if(mzSel.cold&&r.heat!=="cold")return false;
 if(mzSel.dry&&r.moist!=="dry")return false;if(mzSel.wet&&r.moist!=="wet")return false;return true;
}
function mzRow(){
 var l=MZL[lang]||MZL.en,ks=["hot","cold","dry","wet"];
 return '<div class="mz-row" id="mz-row" role="group" aria-label="'+(MZT[lang]||MZT.en)+'"><span>'+(MZT[lang]||MZT.en)+'</span>'+
  ks.map(function(k,i){return '<button data-mz="'+k+'" aria-pressed="'+mzSel[k]+'" class="'+(mzSel[k]?'on':'')+'">'+l[i]+'</button>'}).join("")+'</div>'+(mzActive()?'<p class="mz-note">'+(MZN[lang]||MZN.en)+'</p>':'');
}
/* ===== v2.2: offline ===== */
try{if(/^https?:$/.test(location.protocol)&&"serviceWorker" in navigator){window.addEventListener("load",function(){try{navigator.serviceWorker.register("sw.js").catch(function(){})}catch(e){}})}}catch(e){}

var UNV={ps:"هویت لا تایید نه دی",fa:"هویت هنوز تأیید نشده",ur:"شناخت ابھی تصدیق شدہ نہیں",en:"Identity not yet confirmed"};
var PRD={ps:"محصول",fa:"فرآورده",ur:"مصنوعات",en:"Product"};
var HEATL={neutral:{ps:"معتدل",fa:"معتدل",ur:"معتدل",en:"Neutral"}};
var KIND={A:{ps:"حیواني",fa:"حیوانی",ur:"حیوانی",en:"Animal"},M:{ps:"معدني",fa:"معدنی",ur:"معدنی",en:"Mineral"}};
var HEATC={hot:"#e8956b",cold:"#6fb3d6",neutral:"#9bc28a"};
function glanceRow(p){
 var id=p&&p.taj&&p.taj[0];if(!id)return null;
 var g=document.createElement("div");g.className="glance";var n=0;
 var T=t(),L=MZL[lang]||MZL.en,rec=null;try{rec=tajRecords.find(function(r){return r[0]===id})}catch(e){}
 var note=rec&&rec[4]||"";
 if(KIND[id[0]]){g.insertAdjacentHTML("beforeend",'<span class="gchip"><i style="--c:#b49be0"></i>'+(KIND[id[0]][lang]||KIND[id[0]].en)+'</span>');n++}
 var mz=mzOf(p);
 if(mz&&mz.heat){var w=mz.heat==="hot"?L[0]:mz.heat==="cold"?L[1]:(HEATL.neutral[lang]||HEATL.neutral.en);
  g.insertAdjacentHTML("beforeend",'<span class="gchip"><i style="--c:'+HEATC[mz.heat]+'"></i>'+(MZT[lang]||MZT.en)+': <b>'+w+'</b> <small>('+({ps:"د کتاب لومړی یاد سوی",fa:"نخستین ذکرشده",ur:"پہلے مذکور",en:"first stated"}[lang])+')</small></span>');n++}
 if(/محصول|مه ورسره/.test(note)){g.insertAdjacentHTML("beforeend",'<span class="gchip"><i style="--c:#d9b873"></i>'+(PRD[lang]||PRD.en)+'</span>');n++}
 // Verification is managed by the dashboard; do not show an unverified-identity chip on plant pages.
 return n?g:null;
}
function clampIt(p){
 if(p.closest(".other-names")||p.closest(".detail-identity-card")||p.classList.contains("clamp"))return;
 if(p.textContent.length<300)return;
 p.classList.add("clamp");
 var b=document.createElement("button");b.type="button";b.className="more-btn";
 var m=(MORE[lang]||MORE.en),l=(LESS[lang]||LESS.en);b.textContent=m;
 b.onclick=function(){var o=p.classList.toggle("open");b.textContent=o?l:m};
 p.after(b);
}
var _enh2=enhanceDetail;
enhanceDetail=function(){
 _enh2();
 var a=document.getElementById("app"),ident=a.querySelector(".detail-identity-card");
 if(ident){var g=glanceRow(H[cur]);if(g)ident.after(g)}
 [].forEach.call(a.querySelectorAll(".detail-summary-row h3"),function(h){h.textContent=h.textContent.replace(/\s*[:：]\s*$/,"")});
 [].forEach.call(a.querySelectorAll('.detail-summary-row[data-field="mzr"]'),function(r){r.classList.add("is-harm")});
 [].forEach.call(a.querySelectorAll(".detail-summary-row p, .acc-body p"),clampIt);
};

/* ===== v3.1: source line + feedback ===== */
// ---- ډاټا: د نظرونو د ترلاسه کولو لار. دلته خپل شمېره (د هېواد کوډ سره، پرته له +) یا ایمیل ولیکئ ----
var FEEDBACK={whatsapp:"",email:""};
var FB={
 title:{ps:"ستاسو نظر",fa:"نظر شما",ur:"آپ کی رائے",en:"Your feedback"},
 hint:{ps:"د دې مدخل په اړه سمون، نوې معلومات، عکس یا وړاندیز ولیکئ.",fa:"درباره این مدخل اصلاح، اطلاعات تازه، عکس یا پیشنهاد بنویسید.",ur:"اس اندراج کے بارے میں اصلاح، نئی معلومات، تصویر یا تجویز لکھیں۔",en:"Write a correction, new information, a photo or a suggestion about this entry."},
 types:{ps:["سمون","نوې معلومات","عکس","نور"],fa:["اصلاح","اطلاعات تازه","عکس","دیگر"],ur:["اصلاح","نئی معلومات","تصویر","دیگر"],en:["Correction","New info","Photo","Other"]},
 ph:{ps:"خپل نظر دلته ولیکئ…",fa:"نظر خود را اینجا بنویسید…",ur:"اپنی رائے یہاں لکھیں…",en:"Write your feedback here…"},
 nm:{ps:"نوم (اختیاري)",fa:"نام (اختیاری)",ur:"نام (اختیاری)",en:"Name (optional)",ar:"الاسم (اختياري)"},
 send:{ps:"نظر ولیږه",fa:"ارسال نظر",ur:"رائے بھیجیں",en:"Send feedback"},
 empty:{ps:"لومړی نظر ولیکئ",fa:"ابتدا نظر را بنویسید",ur:"پہلے رائے لکھیں",en:"Please write something first"},
 saved:{ps:"ستاسو نظر ثبت شو. مننه!",fa:"نظر شما ثبت شد. سپاس!",ur:"آپ کی رائے محفوظ ہو گئی۔ شکریہ!",en:"Saved. Thank you!"},
 copied:{ps:"نظر کاپي شو او په دې وسیله کې ثبت شو",fa:"نظر کپی و ذخیره شد",ur:"رائے کاپی اور محفوظ ہو گئی",en:"Copied and saved on this device"},
 mine:{ps:"ستاسو پخواني نظرونه (په دې وسیله کې)",fa:"نظرهای قبلی شما (در این دستگاه)",ur:"آپ کی پچھلی آراء (اس ڈیوائس پر)",en:"Your earlier notes (on this device)"}
};
function fbLoad(){try{return JSON.parse(localStorage.getItem(window.gkStorageKey?window.gkStorageKey("gk_feedback"):"gk_feedback")||"[]")}catch(e){return[]}}
function fbSave(a){try{localStorage.setItem(window.gkStorageKey?window.gkStorageKey("gk_feedback"):"gk_feedback",JSON.stringify(a.slice(-200)))}catch(e){}try{if(window.gkSendFb&&a.length)window.gkSendFb(a[a.length-1])}catch(e){}}
function fbUrl(msg){
 var f=FEEDBACK||{};
 if(f.whatsapp)return "https://wa.me/"+String(f.whatsapp).replace(/\D/g,"")+"?text="+encodeURIComponent(msg);
 if(f.email)return "mailto:"+f.email+"?subject="+encodeURIComponent("غزالي خزانه نظر")+"&body="+encodeURIComponent(msg);
 return "";
}
function fbTid(box,id){return box._tg?box._tg().id:id}
function fbHead(box,id,nm){var t=box._tg?box._tg():{id:id,nm:nm};return "[غزالي خزانه] "+(t.id?t.id+" — "+t.nm:"عمومي / General")}
function buildFeedback(p){
 var id=(p&&p.taj&&p.taj[0])||"",nm=herbDisplay(p);
 var box=document.createElement("section");box.className="sec fb";
 var tp=FB.types[lang]||FB.types.en,sel=0;
 box.innerHTML='<h3></h3><p class="fb-hint"></p><div class="fb-types"></div><textarea rows="4"></textarea><input type="text" autocomplete="name"><button type="button" class="fb-send"></button><div class="fb-list" hidden><h4></h4><div></div></div>';
 box.querySelector("h3").textContent=FB.title[lang]||FB.title.en;
 box.querySelector(".fb-hint").textContent=FB.hint[lang]||FB.hint.en;
 var ta=box.querySelector("textarea"),inp=box.querySelector("input");ta.placeholder=FB.ph[lang]||FB.ph.en;inp.placeholder=FB.nm[lang]||FB.nm.en;
 box.querySelector(".fb-send").textContent=FB.send[lang]||FB.send.en;
 var tb=box.querySelector(".fb-types");
 tp.forEach(function(x,i){var b=document.createElement("button");b.type="button";b.textContent=x;if(!i)b.className="on";b.onclick=function(){sel=i;[].forEach.call(tb.children,function(c,j){c.className=j===i?"on":""})};tb.appendChild(b)});
 function renderList(){
  var mine=fbLoad().filter(function(x){return x.id===id}),L=box.querySelector(".fb-list");
  L.hidden=!mine.length;if(!mine.length)return;
  L.querySelector("h4").textContent=FB.mine[lang]||FB.mine.en;var d=L.querySelector("div");d.innerHTML="";
  mine.slice(-5).reverse().forEach(function(x){var e=document.createElement("div");e.className="fb-item";e.textContent=x.text;var sm=document.createElement("small");sm.textContent=x.type+" · "+new Date(x.ts).toLocaleDateString();e.appendChild(sm);d.appendChild(e)});
 }
 box.querySelector(".fb-send").onclick=function(){
  var text=ta.value.trim();if(!text){toast(FB.empty[lang]||FB.empty.en);ta.focus();return}
  var who=inp.value.trim(),type=tp[sel];
  var msg=fbHead(box,id,nm)+"\n"+type+"\n\n"+text+(who?"\n\n— "+who:"");
  var a=fbLoad();a.push({id:fbTid(box,id),type:type,text:text,name:who,ts:Date.now()});fbSave(a);
  var url=fbUrl(msg);
  if(url){window.open(url,"_blank");toast(FB.saved[lang]||FB.saved.en)}
  else if(!window.gkSendFb&&navigator.clipboard){navigator.clipboard.writeText(msg).then(function(){toast(FB.copied[lang]||FB.copied.en)},function(){toast(FB.saved[lang]||FB.saved.en)})}
  else toast(FB.saved[lang]||FB.saved.en);
  ta.value="";renderList();
 };
 renderList();return box;
}
var _enh3=enhanceDetail;
enhanceDetail=function(){
 _enh3();
 var a=document.getElementById("app");if(!a||a.querySelector(".fb"))return;
 var note=a.querySelector(".note"),line=null;
 {
  var srcs=[],seen=[];
  if(note)for(var n=note.nextElementSibling;n;n=n.nextElementSibling)if(n.classList.contains("sec")&&!n.classList.contains("fb"))srcs.push(n);
  [].forEach.call(a.children,function(c){if(c.classList.contains("sec")&&!c.classList.contains("acc")&&!c.classList.contains("pslots")&&!c.classList.contains("fb")&&!c.classList.contains("detail-identity-card")&&srcs.indexOf(c)<0){var h=c.querySelector("h3");if(h&&/سرچین|Source|منبع|ماخذ|مصدر/.test(h.textContent))srcs.push(c)}});
  if(srcs.length){
   line=document.createElement("p");line.className="src-line";
   var parts=[];
   srcs.forEach(function(c){
    var h=c.querySelector("h3");var lab=h?h.textContent.trim():"";
    [].forEach.call(c.querySelectorAll("p,a,li"),function(e){if(e.tagName==="P"&&e.querySelector("a"))return;if(e.tagName==="A"&&!e.closest("p")&&!e.closest("li")){}
     var tx=e.textContent.replace(/\s+/g," ").trim();if(!tx)return;
     if(e.tagName==="A"){var l=document.createElement("a");l.href=e.href;l.target="_blank";l.rel="noopener";l.textContent=tx;parts.push(l)}else if(!e.querySelector("a"))parts.push(tx)});
    if(lab&&parts.length){parts.unshift({lab:lab+":"})}
    c.remove();
   });
   var first=true;parts.forEach(function(x){if(x&&x.lab){line.appendChild(document.createTextNode(x.lab+" "));first=true;return}
    if(!first)line.appendChild(document.createTextNode(" · "));first=false;
    if(typeof x==="string")line.appendChild(document.createTextNode(x));else line.appendChild(x)});
   (note||a.lastElementChild).after(line);
  }
 }
 /* feedback form removed from entry pages */
};

/* ===== v4: only T001–T045 carry content; all others use the blank template ===== */
(function(){
 var drop=["ben","use","cau","mzj","mhy","khs","mzr","src","msl","bdl","otherNames","gal","gl","poster"];
 H.forEach(function(p){if(isReal(p))return;drop.forEach(function(k){delete p[k]});p.s=""});
 _ck={};
})();
var PEND={ps:"معلومات به وروسته زیات شي.",fa:"اطلاعات بعداً افزوده می‌شود.",ur:"معلومات بعد میں شامل کی جائیں گی۔",en:"Information will be added later."};
var NMLBL={ur:{ps:"اردو",fa:"اردو",ur:"اردو",en:"Urdu",ar:"الأردية"},en:{ps:"انګلیسي",fa:"انگلیسی",ur:"انگریزی",en:"English",ar:"الإنجليزية"}};
var BLANK_CARDS=[["description",["mhy"]],["origin",["origin"]],["properties",["mzj","khs","benefit","mzr","msl","bdl"]],["chemistry",["chem"]],["preparations",["experience"]],["uses",["use"]],["notes",["notes"]]];
function blankPlantDetails(p){
 var copy=wordDetailLayout.meta[lang],labels=wordDetailLayout.labels[lang],pend=PEND[lang]||PEND.en,rec=p.taj||[];
 var head=function(key,body){return '<div class="detail-identity-block" data-field="'+key+'"><h3>'+esc(copy[key])+'</h3>'+body+'</div>'};
 var empty='<p class="empty-field">'+esc(pend)+'</p>';
 var strip=function(x){return String(x||"").replace(/\s*\([^)]*\)/g,"").trim()};
 var names=[];if(rec[1])names.push([NMLBL.ur[lang]||NMLBL.ur.en,rec[1]]);if(rec[2])names.push([NMLBL.en[lang]||NMLBL.en.en,strip(rec[2])||rec[2]]);
 var html=bar(esc(herbDisplay(p)))+stagePhotoSlots();
 html+='<section class="sec word-detail-field detail-identity-card" data-card="identity">'+
  head("scientific",'<p class="scientific-name empty-field" dir="ltr" lang="la">—</p>')+
  head("family",'<p class="empty-field" dir="ltr" lang="la">—</p>')+
  head("names",names.length?'<div class="other-names"><dl>'+names.map(function(n){return '<div><dt>'+esc(n[0])+'</dt><dd dir="auto">'+esc(n[1])+'</dd></div>'}).join("")+'</dl></div>':empty)+'</section>';
 BLANK_CARDS.forEach(function(g){
  var id=g[0],body=g[1].map(function(k){return '<div class="'+(id==="properties"?"detail-summary-row":"detail-subsection")+'" data-field="'+k+'"><h3>'+esc(labels[k])+(id==="properties"?" :":"")+'</h3>'+empty+'</div>'}).join("");
  html+='<section class="sec word-detail-field" data-card="'+id+'">'+body+'</section>';
 });
 var src="";try{src=librarySource(p)}catch(e){}
 return html+'<div class="note">'+t().disc+'</div>'+src;
}
var _spd=stagePlantDetails;
stagePlantDetails=function(p){return isReal(p)?_spd(p):blankPlantDetails(p)};

/* ===== v4.1 ===== */
// code search: T45 / t045 / M44 → exact code
var _lm2=libraryMatches;
libraryMatches=function(p,q){
 var m=/^([tam])0*(\d{1,3})$/.exec(q);
 if(m)return !!(p.taj&&p.taj[0].toLowerCase()===m[1]+("00"+m[2]).slice(-3));
 return _lm2(p,q);
};
// typing mode (hide fixed nav while keyboard is open)
document.addEventListener("focusin",function(e){var t=e.target;if(t&&t.matches&&t.matches(".fb textarea,.fb input")){document.body.classList.add("typing");setTimeout(function(){try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(x){}},350)}});
document.addEventListener("focusout",function(e){var t=e.target;if(t&&t.matches&&t.matches(".fb textarea,.fb input"))setTimeout(function(){if(!document.activeElement||!document.activeElement.matches||!document.activeElement.matches(".fb textarea,.fb input"))document.body.classList.remove("typing")},150)});
// photo attach in feedback card
FB.photo={ps:"عکس ورزیات کړئ",fa:"افزودن عکس",ur:"تصویر شامل کریں",en:"Add a photo"};
FB.rm={ps:"لرې کړه",fa:"حذف",ur:"ہٹائیں",en:"Remove"};
FB.manual={ps:"په واټساپ کې عکس په لاس ور ضمیمه کړئ",fa:"عکس را در واتساپ دستی پیوست کنید",ur:"واٹس ایپ میں تصویر خود منسلک کریں",en:"Please attach the photo manually in WhatsApp"};
FB.pnote={ps:"عکس د شریکولو له لارې (Share) لېږل کېږي؛ هلته واټساپ وټاکئ.",fa:"عکس از طریق اشتراک‌گذاری ارسال می‌شود؛ واتساپ را انتخاب کنید.",ur:"تصویر شیئر کے ذریعے بھیجی جاتی ہے؛ واٹس ایپ منتخب کریں۔",en:"The photo is sent via Share — choose WhatsApp there."};
function shrinkImage(file,cb){
 try{var img=new Image(),u=URL.createObjectURL(file);
  img.onload=function(){var m=1280,r=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
   c.toBlob(function(b){cb(b?new File([b],"photo.jpg",{type:"image/jpeg"}):file,c.toDataURL("image/jpeg",.6))},"image/jpeg",.82)};
  img.onerror=function(){cb(file,u)};img.src=u}catch(e){cb(file,"")}
}
var _bf=buildFeedback;
buildFeedback=function(p){
 var box=_bf(p),send=box.querySelector(".fb-send"),id=(p&&p.taj&&p.taj[0])||"",nm=herbDisplay(p);
 var row=document.createElement("div");row.className="fb-photo";
 row.innerHTML='<label class="fb-add filelabel">'+ic("cam")+'<span></span><input type="file" accept="image/*"></label><img alt="" hidden><button type="button" class="fb-rm" hidden></button>';
 row.querySelector(".fb-add span").textContent=FB.photo[lang]||FB.photo.en;
 var fi=row.querySelector("input[type=file]");
 var im=row.querySelector("img"),rm=row.querySelector(".fb-rm");rm.textContent=FB.rm[lang]||FB.rm.en;
 var picked=null;
 fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;shrinkImage(f,function(file,url){picked=file;im.src=url;im.hidden=false;rm.hidden=false})};
 rm.onclick=function(){picked=null;fi.value="";im.hidden=true;rm.hidden=true};
 var note=document.createElement("p");note.className="fb-note";note.textContent=FB.pnote[lang]||FB.pnote.en;
 send.before(row);send.before(note);
 // wrap send to support sharing the photo
 var ta=box.querySelector("textarea"),inp=box.querySelector("input[type=text]");
 var orig=send.onclick;
 if(window.gkUpload){note.textContent=({ps:"عکس د نظر سره یو ځای ایډمین ته لېږل کېږي.",fa:"عکس همراه نظر برای مدیر ارسال می‌شود.",ur:"تصویر رائے کے ساتھ ایڈمن کو بھیجی جاتی ہے۔",en:"The photo is sent to the admin together with your note."})[lang]||""}
 send.onclick=function(ev){
  if(window.gkUpload){
   if(!window.gkWebUser&&!window.NativeAccount){toast(authText().sign_in_required);go('usr');return}
   var text0=ta.value.trim();if(!text0){toast(FB.empty[lang]||FB.empty.en);ta.focus();return}
   var tp0=box.querySelector(".fb-types .on"),who0=inp.value.trim();
   var e0={id:fbTid(box,id),type:tp0?tp0.textContent:"",text:text0,name:who0,ts:Date.now(),sent:true};
   var f0=picked;send.disabled=true;
   window.gkUpload(e0,f0).then(function(ok){send.disabled=false;if(ok){var a0=fbLoad();a0.push(e0);fbSave(a0);ta.value='';rm.onclick()}toast(ok?(FB.saved[lang]||FB.saved.en):({ps:"نظر ونه لېږل سو، بیا هڅه وکړئ",fa:"ارسال نشد، دوباره تلاش کنید",ur:"نہیں بھیجا جا سکا، دوبارہ کوشش کریں",en:"Could not send, please try again"})[lang])});
   return;
  }
  if(picked&&navigator.canShare&&navigator.canShare({files:[picked]})){
   var text=ta.value.trim();if(!text){toast(FB.empty[lang]||FB.empty.en);ta.focus();return}
   var tp=box.querySelector(".fb-types .on"),who=inp.value.trim();
   var msg=fbHead(box,id,nm)+"\n"+(tp?tp.textContent:"")+"\n\n"+text+(who?"\n\n— "+who:"");
   var a=fbLoad();a.push({id:fbTid(box,id),type:tp?tp.textContent:"",text:text,name:who,ts:Date.now()});fbSave(a);
   navigator.share({files:[picked],text:msg,title:"غزالي خزانه"}).then(function(){toast(FB.saved[lang]||FB.saved.en)}).catch(function(){});
   ta.value="";rm.onclick();var r=box.querySelector(".fb-list");if(r){}
   return;
  }
  var had=!!picked;orig.call(this,ev);if(had&&!(navigator.canShare)){toast(FB.manual[lang]||FB.manual.en)}
  if(had){rm.onclick()}
 };
 return box;
};
/* ===== v5: About page (replaces account button) ===== */
window.ABOUT={
 ps:{title:"د ایپ په اړه",link:"د ایپ په اړه، نظر او شریکول",prog:"د ثبت پرمختګ",share:"ایپ شریک کړئ",fbT:"نظر او وړاندیز",fbH:"د ایپ یا کوم بوټي په اړه نظر، سمون، نوي معلومات یا عکس ولیکئ. که د یو ځانګړي بوټي په اړه وي، لاندې یې وټاکئ.",pick:"د کوم بوټي په اړه؟ (اختیاري)",pph:"بوټی یا کوډ ولټوئ…",gen:"عمومي نظر",src:"سرچینه او اخطار",ver:"نسخه",shareTxt:"غزالي خزانه — د طبي بوټو علمي کتابتون"},
 fa:{title:"درباره برنامه",link:"درباره برنامه، نظر و اشتراک",prog:"پیشرفت ثبت",share:"اشتراک برنامه",fbT:"نظر و پیشنهاد",fbH:"درباره برنامه یا یک گیاه نظر، اصلاح، اطلاعات تازه یا عکس بنویسید. اگر درباره گیاه مشخصی است، آن را در پایین انتخاب کنید.",pick:"درباره کدام گیاه؟ (اختیاری)",pph:"نام یا کد گیاه را جستجو کنید…",gen:"نظر عمومی",src:"منبع و هشدار",ver:"نسخه",shareTxt:"گنجینه غزالی — کتابخانه علمی گیاهان دارویی"},
 ur:{title:"ایپ کے بارے میں",link:"ایپ کے بارے میں، رائے اور شیئر",prog:"اندراج کی پیش رفت",share:"ایپ شیئر کریں",fbT:"رائے اور تجویز",fbH:"ایپ یا کسی بوٹی کے بارے میں رائے، اصلاح، نئی معلومات یا تصویر لکھیں۔ اگر کسی خاص بوٹی کے بارے میں ہے تو نیچے منتخب کریں۔",pick:"کس بوٹی کے بارے میں؟ (اختیاری)",pph:"بوٹی یا کوڈ تلاش کریں…",gen:"عمومی رائے",src:"ماخذ اور انتباہ",ver:"ورژن",shareTxt:"غزالی خزانہ — طبی جڑی بوٹیوں کی علمی لائبریری"},
 en:{title:"About",link:"About, feedback & share",prog:"Entries completed",share:"Share the app",fbT:"Feedback & suggestions",fbH:"Write feedback, a correction, new information or a photo about the app or a herb. If it is about a specific herb, pick it below.",pick:"About which herb? (optional)",pph:"Search herb name or code…",gen:"General feedback",src:"Source & notice",ver:"Version",shareTxt:"Ghazali's Treasury — a scientific library of medicinal herbs"}
};
Object.assign(ABOUT.ps,{abT:"د ایپ په اړه",abP1:"«غزالي خزانه» د دودیز او عصري طب پر بنسټ د طبي بوټو د پېژندنې یو منظم او علمي مرکز دی. موخه مو دا ده چې د بوټو پېژندنه، سیمه‌ییز نومونه او علمي کارونې په اسانه او معیاري بڼه په پښتو ژبه وړاندې شي.",abP2:"د ایپ علمي ذخیره په پرله‌پسې ډول پراخېږي، او نوي بوټي، انځورونه او کره معلومات وخت پر وخت ورزیاتېږي."});
Object.assign(ABOUT.fa,{abT:"درباره برنامه",abP1:"«گنجینه غزالی» یک مرکز منظم و علمی برای شناخت گیاهان طبی بر پایه طب سنتی و مدرن است. هدف ما این است که شناخت گیاهان، نام‌های محلی و کاربردهای علمی آن‌ها به شکل ساده و معیاری ارائه شود.",abP2:"ذخیره علمی برنامه به‌طور پیوسته گسترش می‌یابد و گیاهان، تصاویر و اطلاعات دقیق جدید هر از چندی افزوده می‌شود."});
Object.assign(ABOUT.ur,{abT:"ایپ کے بارے میں",abP1:"«غزالی خزانہ» روایتی اور جدید طب کی بنیاد پر طبی جڑی بوٹیوں کی پہچان کا ایک منظم اور علمی مرکز ہے۔ ہمارا مقصد یہ ہے کہ جڑی بوٹیوں کی پہچان، مقامی نام اور علمی استعمال آسان اور معیاری انداز میں پیش کیے جائیں۔",abP2:"ایپ کا علمی ذخیرہ مسلسل وسیع ہو رہا ہے، اور نئی جڑی بوٹیاں، تصاویر اور مستند معلومات وقتاً فوقتاً شامل کی جاتی ہیں۔"});
Object.assign(ABOUT.en,{abT:"About the app",abP1:"“Ghazali’s Treasury” is an organised scientific centre for identifying medicinal plants, based on traditional and modern medicine. Our aim is to present plant identification, local names and scientific uses in a simple and standard way.",abP2:"The app’s scientific collection keeps growing, and new plants, images and verified information are added from time to time."});
I.info='<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>';
function shareApp(){
 var A=ABOUT[lang]||ABOUT.en,url=/^https?:$/.test(location.protocol)?location.href.split("#")[0]:"";
 var text=A.shareTxt+(url?"\n"+url:"");
 if(navigator.share){navigator.share({title:t().title,text:A.shareTxt,url:url||undefined}).catch(function(){})}
 else window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");
}
const officialContactLabels={
 ps:["رسمي اړیکې","رسمي وېبپاڼه","رسمي ایمیل","فېسبوک پاڼه"],
 fa:["راه‌های رسمی تماس","وب‌سایت رسمی","ایمیل رسمی","صفحۀ فیسبوک"],
 ur:["رابطے کے سرکاری ذرائع","سرکاری ویب سائٹ","سرکاری ای میل","فیس بک صفحہ"],
 en:["Official contact","Official website","Official email","Facebook page"]
};
function officialContactCard(language){
 var c=officialContactLabels[language]||officialContactLabels.en;
 var globe='<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>';
 var mail='<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>';
 var facebook='<path fill="currentColor" stroke="none" d="M14.2 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.6V3.7c-.3 0-1.3-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.3v2.1H8v3.1h2.8v8z"/>';
 var external='<path d="M7 17 17 7M7 7h10v10"/>';
 function svg(shape){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+shape+'</svg>'}
 function link(href,label,address,shape,isWeb){return '<a href="'+href+'"'+(isWeb?' target="_blank" rel="noopener noreferrer"':'')+'>'+
  '<span class="gk-contact-icon">'+svg(shape)+'</span><span class="gk-contact-text"><strong>'+label+'</strong><bdi dir="ltr">'+address+'</bdi></span>'+
  '<span class="gk-contact-out">'+svg(isWeb?external:'<path d="m9 6 6 6-6 6"/>')+'</span></a>'}
 return '<section class="sec gk-official-contact" aria-labelledby="gk-official-contact-title">'+
  '<div class="gk-contact-heading"><span class="gk-contact-logo"><img src="ghazali-logo.png" width="30" height="30" alt=""></span><h3 id="gk-official-contact-title">'+c[0]+'</h3></div>'+
  '<div class="gk-official-contact-links">'+link('https://ghazalikhazana.com/',c[1],'ghazalikhazana.com',globe,true)+
  link('mailto:info@ghazalikhazana.com',c[2],'info@ghazalikhazana.com',mail,false)+
  link('https://www.facebook.com/profile.php?id=61581061088704',c[3],'Facebook',facebook,true)+'</div></section>';
}
function aboutPage(){
 var T=t(),u=ui[lang],A=ABOUT[lang]||ABOUT.en,real=H.filter(isPublished).length,total=tajRecords.length;
 return bar(A.title)+
  '<section class="sec about-top"><div class="about about-brand">'+appEmblem()+'<strong>'+T.title+'</strong><p>'+T.tag+'</p><p>'+A.ver+' <b dir="ltr">2.1</b></p></div>'+
  '<div class="prog"><div class="prog-t"><span>'+A.prog+'</span><b dir="ltr">'+real+' / '+total+'</b></div><div class="prog-bar"><i style="width:'+(real/total*100).toFixed(1)+'%"></i></div></div>'+
  '<button class="share-app" onclick="shareApp()">'+ic("share")+'<span>'+A.share+'</span></button></section>'+
  '<section class="sec about-text"><h3>'+A.abT+'</h3><p>'+A.abP1+'</p><p>'+A.abP2+'</p></section>'+
  officialContactCard(lang)+
  '<section class="sec"><p class="fb-hint"><b>'+u.offline+'</b> '+u.privacy+'</p></section>';
}
function buildGeneralFeedback(){
 var A=ABOUT[lang]||ABOUT.en,dummy={nm:{ps:"",fa:"",ur:"",en:""},s:""};
 var box=buildFeedback(dummy),sel=null;
 box.querySelector("h3").textContent=A.fbT;box.querySelector(".fb-hint").textContent=A.fbH;
 var wrap=document.createElement("div");
 wrap.innerHTML='<p class="pick-lbl"></p><div class="pick-chip"></div><input type="search" class="pick-in" autocomplete="off"><div class="pick-res" hidden></div>';
 wrap.querySelector(".pick-lbl").textContent=A.pick;
 var inp=wrap.querySelector(".pick-in"),res=wrap.querySelector(".pick-res"),chip=wrap.querySelector(".pick-chip");inp.placeholder=A.pph;
 box._tg=function(){return sel?{id:sel.id,nm:sel.nm}:{id:"",nm:""}};
 function show(){chip.innerHTML="";if(sel){var c=document.createElement("span");c.className="pick-sel";c.innerHTML='<span></span><button type="button" aria-label="x">×</button>';c.firstChild.textContent=sel.id+" — "+sel.nm;c.querySelector("button").onclick=function(){sel=null;show()};chip.appendChild(c)}inp.hidden=!!sel}
 inp.oninput=function(){
  var q=librarySearchKey(inp.value);res.innerHTML="";if(!q){res.hidden=true;return}
  var n=0;H.forEach(function(p){if(n>=6||!isPublished(p)||!libraryMatches(p,q))return;n++;var b=document.createElement("button");b.type="button";var s1=document.createElement("span");s1.textContent=herbDisplay(p);b.appendChild(s1);if(p.taj){var sm=document.createElement("small");sm.textContent=p.taj[0];b.appendChild(sm)}
   b.onclick=function(){sel={id:p.taj?p.taj[0]:"",nm:herbDisplay(p)};inp.value="";res.hidden=true;show()};res.appendChild(b)});
  res.hidden=!n;
 };
 box.querySelector(".fb-hint").after(wrap);show();
 var ph=box.querySelector(".fb-list");if(ph)ph.style.display="none";
 return box;
}
var _render5=render;
render=function(){
 _render5.apply(this,arguments);
 if(view==="about"||view==="feedback"){var h=document.getElementById("about-fb");if(h&&!h.firstChild)h.appendChild(buildGeneralFeedback())}
};
render();
