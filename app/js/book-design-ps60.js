/* ===== Ghazali book-style plant page: replaces the detail layout for all plants ===== */
(function(){
"use strict";
if(window.__gkBook)return;window.__gkBook=1;

var BK={
 ps:{chartT:"د کیمیاوي اجزاوو چارټ",chartS:"د مهمو فعالو مرکباتو اټکلي سلنه",chartH:"پر هر جز کلیک وکړئ",role:"فارماکولوژيکي رول",share:"٪ برخه",booklet:"د بوټي کتابچه",badge:"طبي مفردات",code:"کوډ",other:"نور نومونه",otherSub:"په بېلابېلو ژبو",
  ords:["لومړی فصل","دویم فصل","درېیم فصل","څلورم فصل","پنځم فصل"],
  c1:["پېژندنه","پېژندنه، ماهیت او د پیدا کېدو ځایونه"],c2:["مزاج او مقدار","طبي مزاج، زیانونه، مصلح، بدل او د خوراک مقدار"],
  c3:["دودیز استعمال","دودیز استعمال"],c4:["کیمیاوي اجزا","کیمیاوي اجزا او مرکبات"],c5:["احتیاط","احتیاطي تدابیر او خبرداری"],
  refs:["سرچینې","پاورقي او علمي سرچینې"],intro2:"د دودیز طب (حکمت) د اصولو پر بنسټ د بوټي طبیعي ځانګړنې او د کارونې کچه په لاندې جدول کې ترتیب شوې ده:",
  chemSub:"د کتاب له مخې ثبت شوي اجزا",warn:"مهم طبي خبرداری او منع استعمال",pro:"مسلکي مشوره",
  fm:"الف-",fp:"الف+",size:"د متن اندازه: ",min:"دا تر ټولو کوچنۍ اندازه ده",max:"دا تر ټولو لویه اندازه ده",
  night:"د شپې تیاره پاڼه فعاله شوه",day:"د ورځې کاغذي پاڼه فعاله شوه",favOn:"په خوښ شویو کې خوندي شو",favOff:"له خوښ شویو څخه لرې شو",
  aBack:"شاته",aSm:"متن کوچنی کول",aLg:"متن لوی کول",aTheme:"د ورځې او شپې پاڼه",aFav:"خوښول",aShare:"شریکول",aNav:"د فصلونو فهرست"},
 fa:{chartT:"نمودار اجزای کیمیایی",chartS:"درصد تقریبی ترکیبات فعال مهم",chartH:"روی هر جزء بزنید",role:"نقش دارویی",share:"٪ سهم",booklet:"کتابچهٔ گیاه",badge:"مفردات طبی",code:"کد",other:"نام‌های دیگر",otherSub:"به زبان‌های مختلف",
  ords:["فصل اول","فصل دوم","فصل سوم","فصل چهارم","فصل پنجم"],
  c1:["شناخت","شناخت، ماهیت و محل پیدایش"],c2:["مزاج و مقدار","مزاج طبی، زیان‌ها، مصلح، بدل و مقدار مصرف"],
  c3:["کاربرد سنتی","کاربرد سنتی"],c4:["اجزای کیمیایی","اجزای کیمیایی و ترکیبات"],c5:["احتیاط","تدابیر احتیاطی و هشدار"],
  refs:["منابع","پاورقی و منابع علمی"],intro2:"بر پایهٔ اصول طب سنتی (حکمت)، ویژگی‌های طبیعی و مقدار مصرف در جدول زیر آمده است:",
  chemSub:"اجزای ثبت‌شده در کتاب",warn:"هشدار مهم پزشکی و منع مصرف",pro:"مشورت تخصصی",
  fm:"الف-",fp:"الف+",size:"اندازهٔ متن: ",min:"این کوچک‌ترین اندازه است",max:"این بزرگ‌ترین اندازه است",
  night:"صفحهٔ شبانه فعال شد",day:"صفحهٔ روز فعال شد",favOn:"به علاقه‌مندی‌ها افزوده شد",favOff:"از علاقه‌مندی‌ها حذف شد",
  aBack:"بازگشت",aSm:"کوچک‌کردن متن",aLg:"بزرگ‌کردن متن",aTheme:"صفحهٔ روز و شب",aFav:"علاقه‌مندی",aShare:"اشتراک",aNav:"فهرست فصل‌ها"},
 ur:{chartT:"کیمیائی اجزا کا چارٹ",chartS:"اہم فعال مرکبات کا تخمینی فیصد",chartH:"کسی بھی جز پر کلک کریں",role:"دوائی کردار",share:"٪ حصہ",booklet:"پودے کا کتابچہ",badge:"طبی مفردات",code:"کوڈ",other:"دیگر نام",otherSub:"مختلف زبانوں میں",
  ords:["پہلا باب","دوسرا باب","تیسرا باب","چوتھا باب","پانچواں باب"],
  c1:["تعارف","تعارف، ماہیت اور مقام پیدائش"],c2:["مزاج اور مقدار","طبی مزاج، مضر اثرات، مصلح، بدل اور مقدارِ خوراک"],
  c3:["روایتی استعمال","روایتی استعمال"],c4:["کیمیائی اجزا","کیمیائی اجزا اور مرکبات"],c5:["احتیاط","احتیاطی تدابیر اور انتباہ"],
  refs:["ماخذ","حواشی اور علمی ماخذ"],intro2:"روایتی طب (حکمت) کے اصولوں کے مطابق قدرتی خصوصیات اور مقدارِ استعمال نیچے دی گئی ہیں:",
  chemSub:"کتاب میں درج اجزا",warn:"اہم طبی انتباہ اور ممانعت",pro:"ماہرانہ مشورہ",
  fm:"الف-",fp:"الف+",size:"متن کا سائز: ",min:"یہ سب سے چھوٹا سائز ہے",max:"یہ سب سے بڑا سائز ہے",
  night:"رات کا صفحہ فعال ہوا",day:"دن کا صفحہ فعال ہوا",favOn:"پسندیدہ میں محفوظ ہوا",favOff:"پسندیدہ سے ہٹا دیا گیا",
  aBack:"واپس",aSm:"متن چھوٹا کریں",aLg:"متن بڑا کریں",aTheme:"دن اور رات کا صفحہ",aFav:"پسندیدہ",aShare:"شیئر",aNav:"ابواب کی فہرست"},
 en:{chartT:"Constituents chart",chartS:"Approximate share of key active compounds",chartH:"Tap a constituent",role:"Pharmacological role",share:"% share",booklet:"Plant booklet",badge:"Medicinal simples",code:"Code",other:"Other names",otherSub:"In different languages",
  ords:["Chapter 1","Chapter 2","Chapter 3","Chapter 4","Chapter 5"],
  c1:["Overview","Identity, nature and where it grows"],c2:["Temperament & dose","Temperament, harms, corrective, substitute and dose"],
  c3:["Traditional use","Traditional use"],c4:["Constituents","Chemical constituents and preparations"],c5:["Cautions","Precautions and warnings"],
  refs:["Sources","Footnotes and sources"],intro2:"Following the principles of traditional medicine (hikmat), the natural properties and dose are set out below:",
  chemSub:"As recorded in the source book",warn:"Important medical warning",pro:"Professional advice",
  fm:"A-",fp:"A+",size:"Text size: ",min:"This is the smallest size",max:"This is the largest size",
  night:"Night page on",day:"Day page on",favOn:"Saved to favourites",favOff:"Removed from favourites",
  aBack:"Back",aSm:"Smaller text",aLg:"Larger text",aTheme:"Day / night page",aFav:"Favourite",aShare:"Share",aNav:"Chapter index"}
};
function X(){return BK[lang]||BK.ps}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function fonts(){
 if(document.getElementById("bk-fonts"))return;
 var l=document.createElement("link");l.id="bk-fonts";l.rel="stylesheet";
 l.href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600;700&display=swap";
 document.head.appendChild(l);
}

/* ---------- builders ---------- */

function gkAbsent(value){
 if(typeof value!=='string')return true;
 const v=value.normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200b-\u200f\u202a-\u202e]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/\s+/g,' ').replace(/^[\s.،۔؛:!?…\-–—]+|[\s.،۔؛:!?…\-–—]+$/g,'').trim().toLowerCase();
 if(!v)return true;
 return /^(?:په (?:اصلي |اصلی )?کتاب (?:کی|کې|کي) نه (?:دی|دي|دئ|ده) (?:ذکر|لیک?ل) (?:سوی|سوي|شوی|شوي)|در (?:کتاب اصلی|اصل کتاب|کتاب) (?:ذکر|نوشته|ثبت) نشده(?: است)?|(?:اصل )?کتاب میں (?:مذکور نہیں|ذکر نہیں (?:ہوا|ہے|کیا گیا)|نہیں لکھا گیا|درج نہیں(?: ہے)?)|not (?:stated|mentioned|recorded|specified|written|provided) in the (?:original |source )?book|not mentioned in the original text)$/.test(v);
}
function gkVisibleBlocks(value){
 if(typeof value==='string')return gkAbsent(value)?[]:[{text:value}];
 if(!Array.isArray(value))return [];
 return value.filter(b=>!gkAbsent(typeof b==='string'?b:b?.text)).map(b=>typeof b==='string'?{text:b}:b);
}


// Compact bibliographies; only presentation changes. Keep all citation text and destinations.
function gkRefEscape(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function gkRefNormalize(v){return String(v??'').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200b-\u200f\u202a-\u202e]/g,'').replace(/[يى]/g,'ی').replace(/[ۀہ]/g,'ه').replace(/ك/g,'ک').replace(/^\s*#{1,6}\s*/,'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim().toLowerCase()}
function gkRefHeading(line){
 const m=String(line??'').trim().match(/^([^:：\n]{1,65})(?:[:：]\s*(.*))?$/u);
 if(!m)return null;
 const n=gkRefNormalize(m[1]);
 return /^(?:(?:د )?(?:علمی )?سرچ[یې]ن[ېیيه]|(?:علمی )?سرچینه|(?:علمی )?منابع(?: و م[اآ]خذ)?|(?:علمی )?م[اآ]خذ|(?:علمی )?حوال[هې](?: جات)?|حوالے|مراجع|المصادر|المراجع|(?:scientific |scholarly |bibliographic )?(?:sources|references)|bibliography)$/iu.test(n)?{title:m[1].replace(/\*\*/g,'').replace(/^#+\s*/, '').trim(),rest:(m[2]||'').trim()}:null;
}
function gkIbnNoteHeading(line){
 const n=gkRefNormalize(line).replace(/[:：]\s*$/,'');
 return /^(?:(?:علمی )?حاشی[هې]|حاشی[هې] علمی(?: و طبی سنتی)?|علمی و روایتی طبی حاشی[هې]|(?:scholarly and traditional medical|scientific|scholarly|editorial|marginal) note|marginal note)$/iu.test(n);
}
function gkRefSplit(value){
 const lines=String(value??'').replace(/\r\n?/g,'\n').split('\n');
 for(let i=0;i<lines.length;i++){
  const h=gkRefHeading(lines[i]);if(!h)continue;
  const refs=[h.rest,...lines.slice(i+1)].join('\n').trim();
  if(refs)return {before:lines.slice(0,i).join('\n').trimEnd(),title:h.title,refs};
 }
 return null;
}
function gkRefSafeUrl(raw){
 let v=String(raw).replace(/[.,;:!?،؛۔»”\]\u200e\u200f]+$/u,'');
 while(v.endsWith(')')&&(v.match(/\)/g)||[]).length>(v.match(/\(/g)||[]).length)v=v.slice(0,-1);
 try{const u=new URL(v);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;return {url:v,host:u.hostname}}catch{return null}
}
function gkReferenceList(value){
 const rows=[];
 const numbered=/^\s*(?:[0-9۰-۹٠-٩]{1,4}\s*[.)۔:\-–]|[-•])\s*/u;
 for(let line of String(value??'').replace(/\r\n?/g,'\n').split('\n')){
  line=line.trim();if(!line)continue;
  const heading=gkRefHeading(line);
  if(heading){line=heading.rest;if(!line)continue}
  const continuation=/^(?:https?:\/\/|<https?:\/\/)/i.test(line);
  if(rows.length&&(continuation||(!numbered.test(line)&&numbered.test(rows.at(-1)))))rows[rows.length-1]+=' '+line;
  else rows.push(line);
 }
 if(!rows.length)return '';
 const html=rows.map(row=>{
  const links=[];
  // Accept plain URLs, angle-bracket URLs and ordinary Markdown citation links.
  let label=row.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s]+?)\)(?=\s|$|[.,;:،؛۔])/gi,(_,name,raw)=>{
   const safe=gkRefSafeUrl(raw);if(!safe)return name+' ('+raw+')';links.push(safe);return name;
  }).replace(/<?https?:\/\/[^\s<>"'،؛۔»“”]+>?/gi,raw=>{
   const safe=gkRefSafeUrl(raw.replace(/^</,'').replace(/>$/,''));if(!safe)return raw;links.push(safe);return '';
  }).replace(/\s+/g,' ').replace(/\s*[:：]\s*$/,'').trim();
  const seen=new Set(),unique=links.filter(x=>!seen.has(x.url)&&seen.add(x.url));
  if(!unique.length)return '<li>'+gkRefEscape(label)+'</li>';
  const anchor=(u,t)=>'<a class="gk-ref-link" href="'+gkRefEscape(u.url)+'" target="_blank" rel="noopener noreferrer">'+gkRefEscape(t)+'</a>';
  const main=anchor(unique[0],label||unique[0].host);
  const extras=unique.slice(1).map(u=>'<span class="gk-ref-extra" dir="ltr">'+anchor(u,u.host)+'</span>').join('');
  return '<li>'+main+extras+'</li>';
 }).join('');
 return '<ul class="gk-compact-ref-list" role="list">'+html+'</ul>';
}
function gkReferenceSection(value){
 const p=gkRefSplit(value);if(!p)return null;
 return {before:p.before,html:'<div class="gk-compact-references"><h4>'+gkRefEscape(p.title)+':</h4>'+gkReferenceList(p.refs)+'</div>'};
}

function paras(items,dir){return items&&items.length?detailParagraphs(items,dir):""}
function lead(label,html){
 if(!html)return "";
 var m=/^<p([^>]*)>/.exec(html);
 if(m)html=html.replace(/^<p([^>]*)>/,"<p$1><strong>"+esc(label)+":</strong> ");
 else html="<p><strong>"+esc(label)+":</strong></p>"+html;
 return "<li>"+html+"</li>";
}
function rowVal(items){
 var out=[],cs=null;
 items.forEach(function(it){
  var sub=it.subtitle||"",txt=esc(String(it.text||"").trim());
  if(sub&&sub!==cs)out.push('<span class="bk-sub">'+esc(sub)+':</span> '+txt);
  else if(out.length)out[out.length-1]+=" "+txt;
  else out.push(txt);
  cs=sub;
 });
 return out.join("<br>");
}
function plate(sci,name){
 var s=sci?'<text x="400" y="458" text-anchor="middle" fill="#1C221F" opacity=".7" font-size="20" font-style="italic" font-family="Georgia,serif">'+esc(sci)+'</text>':"";
 return '<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'" preserveAspectRatio="xMidYMid slice">'+
 '<defs><linearGradient id="bkPlateBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ECE6D6"/><stop offset="100%" stop-color="#DDD4C0"/></linearGradient></defs>'+
 '<rect width="800" height="500" fill="url(#bkPlateBg)"/>'+
 '<rect x="16" y="16" width="768" height="468" fill="none" stroke="#164A33" stroke-width="2" opacity=".35"/>'+
 '<rect x="23" y="23" width="754" height="454" fill="none" stroke="#164A33" stroke-width="1" opacity=".2"/>'+
 '<path d="M180 410 Q 400 396 620 410" stroke="#164A33" stroke-width="2.5" fill="none" opacity=".45"/>'+
 '<path d="M400 408 C 394 330 406 240 400 128" stroke="#164A33" stroke-width="5" fill="none" stroke-linecap="round"/>'+
 '<ellipse cx="352" cy="340" rx="62" ry="19" transform="rotate(-32 352 340)" fill="#23573D"/>'+
 '<ellipse cx="450" cy="318" rx="62" ry="19" transform="rotate(32 450 318)" fill="#2E6B4C"/>'+
 '<ellipse cx="346" cy="268" rx="58" ry="18" transform="rotate(-38 346 268)" fill="#1B4631"/>'+
 '<ellipse cx="456" cy="248" rx="58" ry="18" transform="rotate(38 456 248)" fill="#23573D"/>'+
 '<ellipse cx="358" cy="196" rx="52" ry="16" transform="rotate(-36 358 196)" fill="#2E6B4C"/>'+
 '<ellipse cx="446" cy="180" rx="52" ry="16" transform="rotate(36 446 180)" fill="#1B4631"/>'+
 '<ellipse cx="400" cy="124" rx="40" ry="15" transform="rotate(-90 400 124)" fill="#3B7E5C" opacity=".9"/>'+
 '<circle cx="318" cy="300" r="9" fill="#B5882A"/><circle cx="488" cy="282" r="9" fill="#B5882A"/><circle cx="402" cy="362" r="8" fill="#B5882A"/>'+
 s+'</svg>';
}
var IC={
 back:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M9 5l7 7-7 7"/>',
 moon:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>',
 sun:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>',
 heart:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>',
 share:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>',
 warn:'<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>'
};
function svg(k,cls){return '<svg'+(cls?' class="'+cls+'"':'')+' fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'}
function divider(){return '<div class="bk-div" aria-hidden="true"><span></span><span class="bk-orn">❖</span><span></span></div>'}


function nd(s){return lang==="en"?String(s):String(s).replace(/\d/g,function(d){return "۰۱۲۳۴۵۶۷۸۹"[d]})}
function parseChart(items){
 var out=[];
 (items||[]).forEach(function(it){
  String(it&&it.text!==undefined?it.text:it||"").split(/\n/).forEach(function(line){
   var p=line.split("|").map(function(s){return s.trim()});
   if(p.length<2||!p[0])return;
   if(p[1].startsWith("text:")){out.push({n:p[0],v:null,value:p[1].slice(5).trim(),d:p.slice(2).join(" | ").trim()});return;}
   var d=p[1].replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776}).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[٫,]/g,".");
   var m=/(\d+(?:\.\d+)?)/.exec(d);if(!m)return;
   var v=parseFloat(m[1]);if(!(v>=0))return;if(v>100)v=100;
   out.push({n:p[0],v:v,d:p.slice(2).join(" | ").trim()});
  });
 });
 return out.slice(0,out.some(function(r){return r.v===null})?40:12);
}
function chemBox(r,x){
 if(r.v===null)return '<div class="bk-ctop2"><span class="bk-ct">'+esc(r.n)+'</span><span class="bk-cs">'+esc(r.value||"—")+'</span></div><p class="bk-cd">'+esc(r.d||"")+'</p>';
 return '<div class="bk-ctop2"><span class="bk-ct">'+esc(r.n)+' — '+esc(x.role)+'</span><span class="bk-cs">'+esc(nd(r.v)+x.share)+'</span></div><p class="bk-cd"'+(r.d?'':' hidden')+'>'+esc(r.d)+'</p>';
}
function chartHtml(rows,x){
 var textRows=rows.some(function(r){return r.v===null}),sourceLabel={ps:"د اصلي کتاب ثبت شوي اجزا او شمېرې",fa:"اجزا و ارقام ثبت‌شده در کتاب اصلی",ur:"اصل کتاب میں درج اجزا اور اعداد",en:"Constituents and figures recorded in the source book"}[lang];
 var h='<div class="bk-card bk-chart"><div class="bk-card-head bk-chart-head"><div><h3>'+esc(x.chartT)+'</h3><p>'+esc(textRows?sourceLabel:x.chartS)+'</p></div><span class="bk-hint">'+esc(x.chartH)+'</span></div><div class="bk-bars">';
 rows.forEach(function(r,i){
  if(r.v===null){h+='<button type="button" class="bk-crow'+(i===0?" on":"")+'" data-n="'+esc(r.n)+'" data-v="" data-d="'+esc((r.value&&r.value!=="—"?r.value+" · ":"")+(r.d||""))+'" onclick="bkChem(this)"><div class="bk-ctop"><span>'+esc(r.n)+'</span><b dir="auto">'+esc(r.value||"—")+'</b></div></button>';return;}
  h+='<button type="button" class="bk-crow'+(i===0?" on":"")+'" data-n="'+esc(r.n)+'" data-v="'+r.v+'" data-d="'+esc(r.d)+'" onclick="bkChem(this)"><div class="bk-ctop"><span>'+esc(r.n)+'</span><b dir="ltr">~'+r.v+'%</b></div><div class="bk-ctrack"><i class="c'+(i%4)+'" style="width:'+r.v+'%"></i></div></button>';
 });
 return h+'</div><div class="bk-cbox" id="bk-cbox">'+chemBox(rows[0],x)+'</div></div>';
}

var SEED={};
const MODERN_FIELDS={"chem_profile":["د کیمیاوي اجزاوو چارټ","نمودار اجزای کیمیایی","کیمیائی اجزا کا چارٹ","Chemical composition chart"],"molecular_formulas":["مالیکولي فورمولونه","فرمول‌های مولکولی","سالماتی فارمولے","Molecular formulae"],"chem_reactions":["کیمیاوي تعاملات","واکنش‌های کیمیایی","کیمیائی تعاملات","Chemical reactions"],"mhy":["نباتي پېژندنه","شناخت گیاه‌شناسی","نباتاتی شناخت","Botanical description"],"origin":["جغرافیایي خپرېدنه","پراکندگی جغرافیایی","جغرافیائی پھیلاؤ","Geographical distribution"],"part":["کارېدونکې برخه","بخش مورد استفاده","مستعمل حصہ","Medicinal part"],"macro":["ظاهري ځانګړتیاوي","ویژگی‌های ظاهری","ظاہری خصوصیات","Macroscopic characteristics"],"micro":["مایکروسکوپي ځانګړتیاوي","ویژگی‌های میکروسکوپی","خوردبینی خصوصیات","Microscopic characteristics"],"chem":["کیمیاوي اجزا","اجزای کیمیایی","کیمیائی اجزا","Chemical constituents"],"pharmacology":["فارماکولوژیکي اغېزې","اثرات فارماکولوژیک","فارماکولوجیکل اثرات","Pharmacological effects"],"clinical":["کلینیکي شواهد","شواهد بالینی","طبی تحقیقی شواہد","Clinical evidence"],"use":["طبي استعمالونه","کاربردهای درمانی","طبی استعمالات","Medicinal indications"],"dose":["د خوراک مقدار او طریقه","مقدار و روش مصرف","مقدار اور طریقۂ استعمال","Dosage and administration"],"mzr":["جانبي عوارض","عوارض جانبی","ضمنی اثرات","Adverse effects"],"contraindications":["د استعمال ممانعتونه","موارد منع مصرف","ممانعتِ استعمال","Contraindications"],"interactions":["له درملو سره تعاملات","تداخلات دارویی","دواؤں کے ساتھ تعاملات","Drug interactions"],"safety":["احتیاطي تدابیر","احتیاط‌ها","احتیاطی تدابیر","Precautions"],"quality":["کیفیت او خالصوالی","کیفیت و خلوص","معیار اور خالص پن","Quality and purity"],"storage":["ساتنه","نگهداری","ذخیرہ کرنے کا طریقہ","Storage"],"refs":["علمي سرچینې","منابع علمی","علمی ماخذ","Scientific references"]},MODERN_GROUPS=[[["نباتي پېژندنه او تشخیص","شناخت و تشخیص گیاه","نباتاتی شناخت و تشخیص","Botanical identification"],["mhy","origin","part","macro","micro"]],[["کیمیا او فارماکولوژي","کیمیا و فارماکولوژی","کیمیا اور فارماکولوجی","Chemistry and pharmacology"],["chem","chem_profile","molecular_formulas","chem_reactions","pharmacology","clinical"]],[["طبي استعمال او خوراک","کاربرد و مقدار مصرف","طبی استعمال اور خوراک","Indications and dosage"],["use","dose"]],[["خوندیتوب","ایمنی","حفاظت","Safety"],["mzr","contraindications","interactions","safety"]],[["کیفیت او ساتنه","کیفیت و نگهداری","معیار اور ذخیرہ","Quality and storage"],["quality","storage"]],[["علمي سرچینې","منابع علمی","علمی ماخذ","Scientific references"],["refs"]]],MODERN_CORE=["mhy","part","use","mzr","refs"],MODERN_SOFT=["origin","macro","micro","chem","chem_profile","molecular_formulas","chem_reactions","pharmacology","clinical","dose","contraindications","interactions","safety","quality","storage"];

/* Modern-only composition profile; ranges are not pie-chart shares. */
var GK_POM_LINKS = ["https://om.ciheam.org/om/pdf/a103/a103.pdf#page=58","https://oaj.fupress.net/index.php/ahs/article/view/3072","https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg09.pdf#page=808","https://ir.cftri.res.in/5560/","https://ucanr.edu/site/uc-master-food-preservers-sonoma-county/article/pomegranates"];
var GK_POM_LOWER=[
 {
  identity:'ونه، موسم او افغاني ډولونه', store:'ټاکنه، مینځل او ساتنه',
  forms:[['تازه دانې','له کلک پوستکي او سپینو پردو یې جلا کړئ. همدا دانې تازه خوړل کېږي.'],['جوس','له تازه دانو څخه جوړېږي. د بوتل سوي جوس په ۱۰۰ ګرامه کي ۵۴ کیلوکالوري دي.'],['اناردانه','د تروش انار وچې دانې دي. په خوړو کي د تروش خوند لپاره کارېږي.']],
  tree:[['ونه او مېوه','د انار ګلان ډېری وخت سره وي. مېوه یې ګرده ده، کلک پوستکی او دننه اوبجنې دانې لري. د دانو رنګ او خوند یې له یوه ډول څخه بل ته بدلېږي.'],['د راټولولو موسم','په کندهار کي انار په مني کي ټولېږي.'],['محلي نومونه','«کندهاري» د څو جلا نمونو ګډ نوم دئ. «کندهاري مېخوش» او «بې‌دانه» هم د افغانستان د انارو په ملي ټولګه کي ثبت دي.']],
  steps:[['ټاکنه','د خپلي اندازې په پرتله دروند انار واخلئ. پوستکی یې باید کلک وي او نرم یا خراب ځای ونه لري.'],['مینځل','له پرې کولو مخکي بشپړ انار په روانو اوبو ووینځئ.'],['ساتنه','بشپړ انار او جلا دانې په یخچال کي وساتئ. دانې په تړلي لوښي کي واچوئ؛ د اوږدې مودې لپاره یې کنګل کړئ.']],
  sources:['د افغانستان د انارو ملي ټولګه','د افغاني انارو څېړنه','د بوتل سوي جوس غذایي جدول','د اناردانې څېړنه','د انار ټاکنه او ساتنه']
 },
 {
  identity:'درخت، فصل و ارقام افغانستان',store:'انتخاب، شست‌وشو و نگهداری',
  forms:[['دانه‌های تازه','آن‌ها را از پوست سخت و پرده‌های سفید جدا کنید و به صورت تازه بخورید.'],['آب انار','از دانهٔ تازه تهیه می‌شود. در ۱۰۰ گرام آب انار بوتلی ۵۴ کیلوکالری انرژی وجود دارد.'],['اناردانه','دانهٔ خشک انار ترش است و برای ترش‌کردن غذا به کار می‌رود.']],
  tree:[['درخت و میوه','درخت یا درختچه معمولاً گل سرخ دارد. میوه گرد است و پوست سخت و دانه‌های آبدار دارد.'],['فصل برداشت','در کندهار انار را در خزان برداشت می‌کنند.'],['نام‌های محلی','«کندهاری» نام مشترک چند نمونه است. «کندهاری میخوش» و «بیدانه» نیز در مجموعۀ ملی انار افغانستان ثبت شده‌اند.']],
  steps:[['انتخاب','اناری را بگیرید که نسبت به اندازۀ خود سنگین باشد و پوست سفت و بدون جای نرم یا خراب داشته باشد.'],['شست‌وشو','پیش از بریدن، انار کامل را زیر آب روان بشویید.'],['نگهداری','انار کامل و دانه‌های جداشده را در یخچال بگذارید. دانه‌ها را در ظرف دربسته نگه دارید یا برای مدت طولانی‌تر منجمد کنید.']],
  sources:['مجموعۀ ملی انار افغانستان','پژوهش ارقام انار افغانستان','جدول غذایی آب انار بوتلی','پژوهش اناردانه','انتخاب و نگهداری انار']
 },
 {
  identity:'درخت، موسم اور افغان اقسام',store:'انتخاب، دھلائی اور ذخیرہ',
  forms:[['تازہ دانے','انہیں سخت چھلکے اور سفید جھلیوں سے الگ کریں اور تازہ کھائیں۔'],['انار کا رس','تازہ دانوں سے نکالا جاتا ہے۔ بوتل بند رس کے ۱۰۰ گرام میں ۵۴ کلوکیلوری توانائی ہوتی ہے۔'],['انار دانہ','ترش انار کے خشک دانے ہیں۔ کھانوں میں کھٹا ذائقہ دینے کے لیے استعمال ہوتے ہیں۔']],
  tree:[['درخت اور پھل','درخت یا جھاڑی پر عموماً سرخ پھول آتے ہیں۔ پھل گول، چھلکا سخت اور دانے رس بھرے ہوتے ہیں۔'],['فصل','قندھار میں انار خزاں میں توڑے جاتے ہیں۔'],['مقامی نام','«قندھاری» کئی الگ نمونوں کا مشترک نام ہے۔ «قندھاری میخوش» اور «بے دانہ» بھی افغانستان کے قومی ذخیرے میں درج ہیں۔']],
  steps:[['انتخاب','اپنے حجم کے لحاظ سے بھاری انار چنیں جس کا چھلکا سخت ہو اور کوئی نرم یا خراب حصہ نہ ہو۔'],['دھلائی','کاٹنے سے پہلے پورے انار کو بہتے پانی سے دھوئیں۔'],['ذخیرہ','پورا انار اور الگ دانے فریج میں رکھیں۔ دانے بند برتن میں رکھیں اور زیادہ مدت کے لیے منجمد کریں۔']],
  sources:['افغانستان کا قومی انار ذخیرہ','افغان انار کی اقسام پر تحقیق','بوتل بند رس کی غذائی جدول','انار دانے کی تحقیق','انار کا انتخاب اور ذخیرہ']
 },
 {
  identity:'Tree, harvest and Afghan varieties',store:'Choose, wash and store',
  forms:[['Fresh arils','Separate the juicy arils from the tough rind and white membranes. Eat the arils fresh.'],['Juice','Pressed from fresh arils. The USDA reference for bottled juice lists 54 kcal per 100 g.'],['Anardana','Dried arils of sour pomegranate. They add tartness to food.']],
  tree:[['Tree and fruit','The tree or shrub usually has red flowers. The fruit is round and has a tough rind around juicy arils.'],['Harvest','Pomegranates are harvested in autumn in Kandahar.'],['Local names','Several distinct accessions share the name Kandahari. Kandahari May Khush and Bedana are also recorded in Afghanistan’s national collection.']],
  steps:[['Choose','Pick a pomegranate that feels heavy for its size, with a firm rind and no soft or damaged spots.'],['Wash','Rinse the whole pomegranate under running water before cutting it.'],['Store','Refrigerate whole fruit and separated arils. Keep arils in a closed container, or freeze for longer storage.']],
  sources:['Afghanistan’s national pomegranate collection','Research on Afghan pomegranate varieties','Bottled juice nutrient table','Anardana study','Choosing and storing pomegranates']
 }
];
function pomRows(rows){
 return '<dl class="gk-pom-rows">'+rows.map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>'}).join('')+'</dl>';
}
function pomStorage(rows){
 return '<ol class="gk-pom-steps">'+rows.map(function(r){return '<li><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p></li>'}).join('')+'</ol>';
}
var GK_POM_READER=[
 {basis:'په ۱۰۰ ګرامه تازه دانو کي', groups:['ویټامینونه','منرالونه','نور غذایي مواد'], benefits:'د غذایي موادو ګټې', explanations:['ویټامین سي د بدن د دفاعي سیستم په عادي کار کي برخه لري.','پوتاشیم د عضلو او عصبي سیستم د عادي کار لپاره اړین دئ.','فایبر د کولمو په منظم کار کي مرسته کوي.'], eating:'انار څنګه وخورو؟', serving:'تازه دانې همداسي وخورئ، پر سلاد یې واچوئ، یا یې له مستو سره ګډي کړئ.', recipe:'د انارو مستې', ingredients:['یوه پیاله ساده مستې','نیمه پیاله د انارو دانې','څو پاڼي تازه پودینه'], step:'مستې په کاسه کي واچوئ، دانې او میده سوې پودینه ورسره ګډي کړئ.', intro:'انار کلک پوستکی او دننه اوبجني دانې لري.', forms:'تازه دانې، جوس او اناردانه', safe:'د خوړو پاکوالی', refs:'سرچینې او د عکس پېژندنه'},
 {basis:'در هر ۱۰۰ گرام دانهٔ تازه', groups:['ویتامین‌ها','مواد معدنی','سایر مواد غذایی'], benefits:'نقش مواد مغذی', explanations:['ویتامین سی به کارکرد طبیعی دستگاه ایمنی کمک می‌کند.','پوتاشیم برای کارکرد طبیعی عضله‌ها و دستگاه عصبی ضروری است.','فیبر به کارکرد منظم روده کمک می‌کند.'], eating:'انار را چگونه بخوریم؟', serving:'دانه‌های تازه را ساده بخورید، روی سالاد بریزید یا با ماست مخلوط کنید.', recipe:'ماست و انار', ingredients:['یک پیاله ماست ساده','نیم پیاله دانهٔ انار','چند برگ نعناع تازه'], step:'ماست را در کاسه بریزید و دانه‌های انار و نعناع خردشده را با آن مخلوط کنید.', intro:'انار پوست سخت و دانه‌های آبدار دارد.', forms:'دانهٔ تازه، آب انار و اناردانه', safe:'بهداشت خوراک', refs:'منابع و مشخصات عکس'},
 {basis:'ہر ۱۰۰ گرام تازہ دانوں میں', groups:['وٹامن','معدنیات','دیگر غذائی اجزا'], benefits:'غذائی اجزا کے فائدے', explanations:['وٹامن سی مدافعتی نظام کے معمول کے کام میں مدد دیتا ہے۔','پوٹاشیم پٹھوں اور اعصابی نظام کے معمول کے کام کے لیے ضروری ہے۔','فائبر آنتوں کی باقاعدگی میں مدد دیتا ہے۔'], eating:'انار کیسے کھائیں؟', serving:'تازہ دانے سادہ کھائیں، سلاد پر ڈالیں یا دہی کے ساتھ ملائیں۔', recipe:'انار کا دہی', ingredients:['ایک پیالی سادہ دہی','آدھی پیالی انار کے دانے','تازہ پودینے کے چند پتے'], step:'دہی پیالے میں ڈالیں اور اس میں انار کے دانے اور کٹا ہوا پودینہ ملا دیں۔', intro:'انار کا چھلکا سخت اور اندر کے دانے رس بھرے ہوتے ہیں۔', forms:'تازہ دانے، رس اور انار دانہ', safe:'خوراک کی صفائی', refs:'حوالے اور تصویر کی تفصیل'},
 {basis:'Per 100 g of fresh arils', groups:['Vitamins','Minerals','Other nutrients'], benefits:'What the nutrients do', explanations:['Vitamin C supports normal immune function.','Potassium is essential for normal muscle and nerve function.','Fiber helps keep bowel movements regular.'], eating:'How to eat pomegranate', serving:'Eat the fresh arils as they are, scatter them over a salad, or stir them into yogurt.', recipe:'Pomegranate yogurt', ingredients:['1 cup plain yogurt','½ cup pomegranate arils','A few fresh mint leaves'], step:'Put the yogurt in a bowl and stir in the arils and chopped mint.', intro:'A firm rind surrounds the juicy edible arils.', forms:'Fresh arils, juice and anardana', safe:'Food hygiene', refs:'Sources and photo credit'}
];
var GK_POM_MIZAJ=[{"label":"مزاج په یوناني طب کي","note":"د تاج‌المفردات له مخي، د انار مزاج د خوند له ډول سره توپیر لري.","rows":[["خواږه انار","په لومړۍ درجه کي ساړه او لامده دي."],["تروش انار","په دوهمه درجه کي سوړ او وچ دی."],["تروه خواږه انار","په لومړۍ درجه کي ساړه او لامده دي. د حکیم کبیرالدین صاحب په وینا، مزاج یې اعتدال ته مایل دی."]],"credit":"د انار انځور د مصنوعي ځیرکتیا په مرسته جوړ سوی."},{"label":"مزاج در طب یونانی","note":"در تاج‌المفردات، مزاج انار بر اساس نوع مزه فرق دارد.","rows":[["انار شیرین","در درجۀ اول سرد و تر است."],["انار ترش","در درجۀ دوم سرد و خشک است."],["انار میخوش (انار ترش و شیرین)","در درجۀ اول سرد و تر است. به گفتۀ حکیم کبیرالدین، مزاج آن مایل به اعتدال است."]],"credit":"تصویر انار با هوش مصنوعی ساخته شده است."},{"label":"طبِ یونانی میں مزاج","note":"تاج المفردات میں انار کا مزاج ذائقے کی قسم کے مطابق درج ہے۔","rows":[["انار شیریں","انار شیریں پہلے درجے میں سرد، تر ہے۔"],["انار ترش","سرد و خشک بدرجہ دوئم۔"],["انار میخوش","سرد و تر درجہ اول بقول حکیم کبیر الدین صاحب مائل بہ اعتدال۔"]],"credit":"انار کی تصویر مصنوعی ذہانت سے بنائی گئی ہے۔"},{"label":"Temperament in Unani medicine","note":"Taj al-Mufradat describes temperament separately for each taste category.","rows":[["Sweet pomegranate","Cold and moist in the first degree."],["Sour pomegranate","Cold and dry in the second degree."],["Sweet-and-sour pomegranate","Cold and moist in the first degree. According to Hakim Kabiruddin, its temperament tends towards equilibrium."]],"credit":"Pomegranate image generated with AI."}];
var GK_FOOD_LAYOUT=[
 {nav:['عمومي کتنه','غذایي ارزښت','کارونه او ګټې','ډولونه او ساتنه'],facts:[['د یوناني طب مزاج','د خوند له ډول سره'],['موسم','منی · کندهار'],['خوراکي برخه','تازه دانې']],modes:['لنډه کتنه','دقیق ارقام'],cols:['افغاني نوم','د ثبت معلومات'],varieties:[['کندهاري','په ملي ټولګه کي په دې نوم څو جلا نمونې ثبت دي.'],['کندهاري مېخوش','په جلال‌اباد کي د ثبت سوې نمونې د پخېدو وخت د اکتوبر درېیمه اوونۍ ده.'],['بې‌دانه','د انارو په افغاني ملي ټولګه کي ثبت نوم دئ.']],expanded:'برخه خلاصه یا بنده کړئ'},
 {nav:['نمای کلی','ارزش غذایی','کاربرد و فواید','ارقام و نگهداری'],facts:[['مزاج طب یونانی','بر اساس نوع مزه'],['فصل','خزان · کندهار'],['بخش خوراکی','دانه‌های تازه']],modes:['نگاه کوتاه','ارقام دقیق'],cols:['نام افغانی','اطلاعات ثبت'],varieties:[['کندهاری','در مجموعۀ ملی چند نمونۀ جداگانه با این نام ثبت شده‌اند.'],['کندهاری میخوش','نمونۀ ثبت‌شده در جلال‌آباد در هفتۀ سوم اکتبر می‌رسد.'],['بیدانه','در مجموعۀ ملی انار افغانستان ثبت شده است.']],expanded:'بخش را باز یا بسته کنید'},
 {nav:['جائزہ','غذائی قدر','استعمال اور فائدے','اقسام اور ذخیرہ'],facts:[['طبِ یونانی کا مزاج','ذائقے کے مطابق'],['موسم','خزاں · قندھار'],['خوردنی حصہ','تازہ دانے']],modes:['مختصر جائزہ','درست اعداد'],cols:['افغان نام','اندراج کی تفصیل'],varieties:[['قندھاری','قومی ذخیرے میں اس نام سے کئی الگ نمونے درج ہیں۔'],['قندھاری میخوش','جلال آباد میں درج نمونہ اکتوبر کے تیسرے ہفتے میں پکتا ہے۔'],['بے دانہ','افغانستان کے قومی انار ذخیرے میں درج نام ہے۔']],expanded:'حصہ کھولیں یا بند کریں'},
 {nav:['Overview','Nutrition','Uses & benefits','Varieties & storage'],facts:[['Unani temperament','Depends on taste'],['Harvest','Autumn · Kandahar'],['Edible part','Fresh arils']],modes:['At a glance','Exact amounts'],cols:['Afghan name','Collection record'],varieties:[['Kandahari','The national collection lists several distinct accessions under this name.'],['Kandahari May Khush','The recorded Jalalabad accession matures in the third week of October.'],['Bedana','Registered in Afghanistan’s national pomegranate collection.']],expanded:'Expand or collapse section'}
];

function gkModernFieldText(items){
 return (items||[]).map(function(b){return String(b.text||"")}).join("\n").trim();
}
function gkModernNutrientRows(items){
 var seen=new Set();
 return gkModernFieldText(items).split(/\r?\n/).map(function(line){
  var r=line.split("|").map(function(v){return v.trim()});
  if(r.length!==4||!/^[a-z0-9-]{1,36}$/.test(r[0])||!r[1]||!/^\d+(?:\.\d+)?$/.test(r[2])||!Number.isFinite(+r[2])||!/^(g|mg|mcg|µg|μg|kcal)$/.test(r[3])||seen.has(r[0]))return null;
  seen.add(r[0]);r[3]=r[3].replace(/^[µμ]g$/,'mcg');
  return r;
 }).filter(Boolean).slice(0,80);
}
function gkModernNutrientGroup(key){
 var canonical=({ 'vitamin-b1':'thiamin','vitamin-b2':'riboflavin','vitamin-b3':'niacin','vitamin-b5':'pantothenic-acid'})[key]||key;
 return Object.hasOwn(GK_MICRO_ROLES,canonical)?GK_MICRO_ROLES[canonical][0]:key.startsWith('vitamin-')||key==='choline'?0:2;
}
function gkModernNutritionBasis(basis,ml){
 var prefix=['په ۱۰۰ ګرامه خوراکي برخه کي','در هر ۱۰۰ گرام بخش خوراکی','فی ۱۰۰ گرام خوردنی حصے میں','Per 100 g of edible portion'][ml];
 return basis?prefix+' ('+basis.replace(/[.۔]+$/,'')+')':prefix;
}
function gkModernUnit(ml,u){
 return [{kcal:'کیلوکالوري',g:'ګرامه',mg:'ملي ګرامه',mcg:'مایکروګرامه'},{kcal:'کیلوکالری',g:'گرام',mg:'میلی‌گرام',mcg:'میکروگرام'},{kcal:'کلوکیلوری',g:'گرام',mg:'ملی گرام',mcg:'مائیکرو گرام'},{kcal:'kcal',g:'g',mg:'mg',mcg:'µg'}][ml][u]||u;
}
// Vitamin identifiers are international; keep the translated heading and lock Latin order in RTL.
function gkVitaminLabel(key,label,ml){
 var code=/^vitamin-([a-ek]|b(?:1[012]|[1-9]))$/i.exec(key)?.[1]||
  ({thiamin:'b1',thiamine:'b1',riboflavin:'b2',niacin:'b3','pantothenic-acid':'b5',pyridoxine:'b6',biotin:'b7',cobalamin:'b12'})[key];
 if(!code)return esc(label);
 var lead=['ویټامین','ویتامین','وٹامن','Vitamin'][ml];
 return esc(lead)+' <bdi dir="ltr" lang="en">'+esc(code.toUpperCase())+'</bdi>';
}
// Local fruit-use notes: food portion and use are deliberately separated. Source links stay in the footer.
const GK_REGIONAL_FRUIT={"MD0002":["pomegranate",["د انار اوبجنې دانې خوړل کېږي. کلک پوستکی او دننه سپیني پردې ځني جلا کړئ.","په کندهار کي له دانو جوس جوړوي. په پاکستان او د هند په هیماچل پردېش کي په خوړو کي اناردانه اچوي چي تروه سي. د ایران په ګیلان کي د انار غلیظه شیره په فسنجان کي کاروي."],["دانه‌های آبدار انار خوراکی‌اند. پوست سخت و پرده‌های سفید را جدا کنید.","دانه‌های تازه را به همان صورت می‌خورند. در کندهار از دانه‌ها آب انار می‌گیرند. در هیماچل پرادش هند از دانهٔ خشک انار ترش (اناردانه) برای ترش‌کردن چتنی استفاده می‌کنند."],["انار کے رسیلے دانے کھائے جاتے ہیں۔ سخت چھلکا اور سفید جھلیاں الگ کریں۔","تازہ دانے سادہ کھائے جاتے ہیں۔ قندھار میں ان سے رس بھی نکالا جاتا ہے۔ بھارتی ہماچل پردیش میں ترش انار کے خشک دانے (انار دانہ) چٹنی میں کھٹاس کے لیے استعمال ہوتے ہیں۔"],["The juicy arils are edible. Separate them from the tough rind and white membranes.","Eat the arils fresh. Juice is made from the arils in Kandahar. In Himachal Pradesh, India, dried sour pomegranate arils (anardana) are used to give chutney a tart taste."]],"MD0003":["raisins",["پخې دانې له وږي جلا کړئ. که زړي لري، د خوړلو پر وخت یې بېلولای سئ.","انګور تازه خوړل کېږي. په افغانستان او پاکستان کي له ځینو ډولونو ممیز هم جوړوي."],["حبه‌های رسیدهٔ انگور خوراکی‌اند. آن‌ها را از خوشه جدا کنید؛ اگر هسته داشته باشند، می‌توانید هنگام خوردن هسته را جدا کنید.","انگور تازه خورده می‌شود. در افغانستان و پاکستان بعضی رقم‌ها را خشک می‌کنند و از آن‌ها کشمش می‌سازند."],["پکے ہوئے انگور کھائے جاتے ہیں۔ دانے گچھے سے الگ کریں۔ اگر بیج ہوں تو کھاتے وقت نکال سکتے ہیں۔","انگور تازہ کھائے جاتے ہیں۔ افغانستان اور پاکستان میں کچھ اقسام خشک کرکے کشمش بنائی جاتی ہے۔"],["The ripe grapes are edible. Pick them off the bunch; seeds can be removed when eating.","Grapes are eaten fresh. In Afghanistan and Pakistan some varieties are dried to make raisins."]],"MD0004":["tnau",["د مڼې منځ او نری پوستکی خوړل کېږي. ډنډر، زړي او د منځ کلکه برخه ځني ليري کړئ.","مڼه تازه خوړل کېږي. په هند کي له مڼې مربا هم جوړوي."],["گوشت و پوست نازک سیب خوراکی‌اند. دم، دانه‌ها و بخش سخت وسط را جدا کنید.","سیب تازه خورده می‌شود. در هند از سیب برای تهیهٔ مربا و قطعات شیرینِ نگهداری‌شدهٔ میوه نیز استفاده می‌کنند."],["سیب کا گودا اور باریک چھلکا کھائے جاتے ہیں۔ ڈنڈی، بیج اور درمیان کا سخت حصہ نکال دیں۔","سیب تازہ کھایا جاتا ہے۔ بھارت میں اسے جام اور میٹھے محفوظ پھل کی تیاری میں بھی استعمال کیا جاتا ہے۔"],["The apple flesh and thin peel are edible. Remove the stem, seeds, and tough core.","Apples are eaten fresh. In India, apples are also used to make jam and sweet fruit preserves."]],"MD0005":["dried",["د زردالو نری پوستکی او د ډبري شاوخوا نرمه برخه خوړل کېږي. کلکه ډبره ځني وباسئ.","زردالو هم تازه خوړل کېږي او هم وچ. په افغانستان کي وچو زردالو ته کشته هم وایي."],["گوشت رسیده و پوست نازک زردآلو خوراکی‌اند. هستهٔ سخت وسط را جدا کنید.","زردآلو را تازه می‌خورند. در افغانستان زردآلو را برای تهیهٔ کِشته خشک می‌کنند. اگر زردآلوی خشک هنوز هسته دارد، آن را جدا کنید."],["خوبانی کا پکا گودا اور باریک چھلکا کھائے جاتے ہیں۔ درمیان کی سخت گٹھلی الگ کریں۔","خوبانی تازہ کھائی جاتی ہے۔ افغانستان میں اسے خشک کرکے کِشتہ بناتے ہیں۔ اگر خشک خوبانی میں گٹھلی موجود ہو تو الگ کریں۔"],["The ripe apricot flesh and thin skin are edible. Remove the hard stone.","Apricots are eaten fresh. In Afghanistan, apricots are dried to make keshta. Remove the stone if it is still present in a dried apricot."]],"MD0006":["tnau",["د شفتالو نرمه برخه او نری پوستکی خوړل کېږي. د منځ کلکه ډبره ځني وباسئ.","شفتالو تازه خوړل کېږي. په هند کي له شفتالو مربا هم جوړوي."],["گوشت شفتالو خوراکی است. پوست نازک آن را نیز می‌توان خورد؛ هستهٔ سخت وسط را جدا کنید.","شفتالوی رسیده تازه خورده می‌شود. در هند از شفتالو مربا نیز تهیه می‌کنند."],["آڑو کا گودا کھایا جاتا ہے۔ باریک چھلکا بھی کھایا جا سکتا ہے؛ درمیان کی سخت گٹھلی نکال دیں۔","پکا آڑو تازہ کھایا جاتا ہے۔ بھارت میں آڑو سے جام بھی بنایا جاتا ہے۔"],["Peach flesh is edible, as is the thin skin. Remove the hard stone.","Ripe peaches are eaten fresh. In India, peaches are also used to make jam."]],"MD0007":["fig",["د پاخه انځر نرم پوستکی او خوږ منځ یې له وړو زړو سره خوړل کېږي. کلک ډنډر ځني ليري کړئ.","انځر هم تازه خوړل کېږي او هم وچ. په افغانستان کي پاخه انځر وچوي او د وچې مېوې په توګه یې ساتي."],["پوست نرم انجیر رسیده و بخش شیرین درون آن با دانه‌های ریز خوراکی‌اند. دم سخت را جدا کنید.","انجیر را تازه یا خشک می‌خورند. انجیر خشک از جمله میوه‌های خشک افغانستان است."],["پکے انجیر کا نرم چھلکا اور اندر کا میٹھا حصہ باریک دانوں سمیت کھائے جاتے ہیں۔ سخت ڈنڈی الگ کریں۔","انجیر تازہ یا خشک کھایا جاتا ہے۔ خشک انجیر افغانستان کی خشک میوہ جات میں شامل ہے۔"],["The soft skin and sweet interior, including the tiny seeds, are edible. Remove the tough stalk.","Figs are eaten fresh or dried. Dried figs are part of Afghanistan’s dried-fruit trade."]],"MD0008":["tnau",["د ناک نرم منځ او پوستکی خوړل کېږي. ډنډر، زړي او د منځ کلکه برخه ځني ليري کړئ.","پوخ ناک تازه خوړل کېږي. په هند کي له ناکه مربا هم جوړوي او ټوټې یې په خوږو اوبو کي هم ساتي."],["گوشت و پوست ناک رسیده خوراکی‌اند. دانه‌ها، دم و بخش سخت وسط را جدا کنید.","ناک رسیده تازه خورده می‌شود. در هند با آن مربا و قطعات شیرینِ نگهداری‌شدهٔ میوه نیز تهیه می‌کنند."],["پکی ناشپاتی کا گودا اور چھلکا کھائے جاتے ہیں۔ بیج، ڈنڈی اور درمیان کا سخت حصہ نکال دیں۔","پکی ناشپاتی تازہ کھائی جاتی ہے۔ بھارت میں اسے جام اور میٹھے محفوظ پھل کے لیے بھی استعمال کرتے ہیں۔"],["The flesh and skin of a ripe pear are edible. Remove the seeds, stalk, and tough core.","Ripe pears are eaten fresh. In India, pears are also used to prepare jam and sweet fruit preserves."]],"MD0009":["quince",["د بهۍ د خوړلو برخه یې د زړو شاوخوا ده. زړي او کلک منځ یې ليري کړئ. د مربا لپاره یې پوستکی هم ایستلای سئ.","بهی اکثره خامه کلکه او تریوه وي. ټوټې یې په لږو اوبو کي پخې کړئ چي نرمي سي؛ مربا هم ځني جوړېږي."],["گوشت به خوراکی است. دانه‌ها و بخش سخت وسط را جدا کنید؛ برای مربا می‌توانید پوست آن را نیز بگیرید.","بسیاری از به‌ها خام سفت و گس‌اند. قطعات آن را بپزید تا نرم شوند؛ از گوشت پختهٔ آن مربا هم تهیه می‌شود."],["بہی کا گودا کھایا جاتا ہے۔ بیج اور درمیان کا سخت حصہ نکال دیں؛ مربے کے لیے چھلکا بھی اتار سکتے ہیں۔","بہی اکثر کچی حالت میں سخت اور کسیلی ہوتی ہے۔ ٹکڑوں کو پکا کر نرم کریں؛ پکے گودے سے مربہ بھی بنتا ہے۔"],["The quince flesh is edible. Remove the seeds and tough core; the peel can also be removed for a preserve.","Raw quince is often hard and astringent. Cook the pieces until soft; the cooked flesh can also be made into a preserve."]],"MD0010":["mulberry",["پاخه تور توت له وړو زړو سره همداسي خوړل کېږي. اوږد ډنډر ځني ليري کړئ.","تور توت تازه خوړل کېږي. په افغانستان کي توت د ډېري مودې لپاره وچوي."],["میوهٔ نرم و رسیدهٔ توت سیاه با دانه‌های ریز خوراکی است. دم بلند را جدا کنید.","توت سیاه رسیده تازه خورده می‌شود. در افغانستان توت به صورت میوهٔ خشک هم آماده می‌شود."],["پکے کالے توت کا نرم پھل باریک دانوں سمیت کھایا جاتا ہے۔ لمبی ڈنڈی الگ کریں۔","پکا کالا توت تازہ کھایا جاتا ہے۔ افغانستان میں توت خشک میوے کی صورت میں بھی تیار کیا جاتا ہے۔"],["The soft ripe black mulberry, including the tiny seeds, is edible. Remove any long stalk.","Ripe black mulberries are eaten fresh. In Afghanistan, mulberries are also prepared as dried fruit."]],"MD0011":["mulberry",["پاخه سپین توت له وړو زړو سره همداسي خوړل کېږي. اوږد ډنډر ځني ليري کړئ.","سپین توت تازه خوړل کېږي. په افغانستان کي توت د وچې مېوې په توګه هم ساتي."],["میوهٔ رسیدهٔ توت سفید با دانه‌های ریز خوراکی است. دم بلند را جدا کنید.","توت سفید رسیده تازه خورده می‌شود. در افغانستان توت به صورت میوهٔ خشک هم آماده می‌شود."],["پکے سفید توت کا پھل باریک دانوں سمیت کھایا جاتا ہے۔ لمبی ڈنڈی الگ کریں۔","پکا سفید توت تازہ کھایا جاتا ہے۔ افغانستان میں توت خشک میوے کی صورت میں بھی تیار کیا جاتا ہے۔"],["The ripe white mulberry, including the tiny seeds, is edible. Remove any long stalk.","Ripe white mulberries are eaten fresh. In Afghanistan, mulberries are also prepared as dried fruit."]],"MD0012":["cherry",["د ګیلاس پوستکی او د ډبري شاوخوا نرمه برخه خوړل کېږي. ډنډر او ډبره ځني ليري کړئ.","خوږ ګیلاس تازه خوړل کېږي. د پاکستان د ګلګت‌بلتستان ګیلاس تازه بازار ته وړل کېږي."],["گوشت و پوست گیلاس خوراکی‌اند. دم و هستهٔ سخت وسط را جدا کنید.","گیلاس تازه خورده می‌شود. گیلاس گلگت‌بلتستان پاکستان به عنوان میوهٔ تازه به بازار عرضه می‌شود."],["میٹھی چیری کا گودا اور چھلکا کھائے جاتے ہیں۔ ڈنڈی اور درمیان کی گٹھلی نکال دیں۔","میٹھی چیری تازہ کھائی جاتی ہے۔ پاکستان کے گلگت بلتستان میں چیری تازہ پھل کے طور پر بازار بھیجی جاتی ہے۔"],["The flesh and skin of sweet cherries are edible. Remove the stem and hard stone.","Sweet cherries are eaten fresh. Cherries from Gilgit-Baltistan, Pakistan, are marketed as fresh fruit."]],"MD0013":["sour",["د الو بالو پوستکی او دننه نرمه برخه خوړل کېږي. ډنډر او د منځ ډبره ځني ليري کړئ.","تازه الو بالو تروش خوند لري. ډبره ځني وباسئ؛ بیا یې تازه خوړلای یا پخولای سئ."],["گوشت و پوست آلبالو خوراکی‌اند. دم و هستهٔ وسط را جدا کنید.","آلبالوی تازه ترش‌مزه است. پس از گرفتن هسته، آن را تازه بخورید یا بپزید."],["آلو بالو کا گودا اور چھلکا کھائے جاتے ہیں۔ ڈنڈی اور گٹھلی الگ کریں۔","تازہ آلو بالو کھٹا ہوتا ہے۔ گٹھلی نکال کر تازہ کھائیں یا پکا لیں۔"],["The flesh and skin of sour cherries are edible. Remove the stem and stone.","Fresh sour cherries are tart. After removing the stones, eat them fresh or cook them."]],"MD0014":["plum",["د پاخه الو بخارا نرم منځ او پوستکی خوړل کېږي. کلکه ډبره ځني ليري کړئ.","الو بخارا هم تازه خوړل کېږي او هم وچ. په پاکستان کي له الو څخه مربا هم جوړوي."],["گوشت و پوست آلوی بخارای رسیده خوراکی‌اند. هستهٔ سخت وسط را جدا کنید.","آلوی بخارا را تازه یا خشک می‌خورند. در پاکستان از آلو مربا هم تهیه می‌شود."],["پکے آلو بخارے کا گودا اور چھلکا کھائے جاتے ہیں۔ درمیان کی سخت گٹھلی نکال دیں۔","آلو بخارا تازہ یا خشک کھایا جاتا ہے۔ پاکستان میں آلو سے جام بھی بنایا جاتا ہے۔"],["The flesh and skin of a ripe European plum are edible. Remove the hard stone.","European plums are eaten fresh or dried. In Pakistan plums are also used to make jam."]],"MD0015":["plum",["د پاخه شنه الو پوستکی او دننه نرمه برخه یې خوړل کېږي. کلکه ډبره ځني وباسئ.","پوخ الو تازه خوړل کېږي. ځیني ډولونه یې تر پخېدو وروسته هم شین پوستکی لري؛ که پوستکی شین وي، دا تل د دې نښه نه ده چي الو لا پوخ نه دی."],["گوشت و پوست آلوی سبزِ رسیده خوراکی‌اند. هستهٔ وسط را جدا کنید. پوست سبز همیشه نشانهٔ نارس‌بودن نیست.","آلوی رسیده تازه خورده می‌شود. کاربرد میوهٔ ترش و نارس با آلوی رسیدهٔ سبزپوست یکسان نیست."],["پکے سبز آلو کا گودا اور چھلکا کھائے جاتے ہیں۔ گٹھلی نکال دیں۔ سبز چھلکا ہمیشہ کچا ہونے کی علامت نہیں۔","پکا آلو تازہ کھایا جاتا ہے۔ کچے کھٹے آلو کا استعمال پکے سبز چھلکے والے آلو جیسا نہیں۔"],["The flesh and skin of a ripe green-skinned plum are edible. Remove the stone. Green skin is not always a sign of immaturity.","Eat ripe plums fresh. The uses of tart unripe fruit should not be confused with those of ripe green-skinned plums."]],"MD0016":["tnau",["د خټکي خوږ منځ خوړل کېږي. کلک پوستکی او زړي یې ليري کړئ.","پوخ خټکی په ټوټو کي تازه خوړل کېږي. په هند کي ترې مربا هم جوړېږي."],["گوشت شیرین درون خربزه خوراکی است. پوست سخت و دانه‌های وسط را جدا کنید.","خربزهٔ رسیده را تکه‌تکه و تازه می‌خورند. در هند از خربزه مربا نیز تهیه می‌کنند."],["خربوزے کا اندرونی میٹھا گودا کھایا جاتا ہے۔ سخت چھلکا اور بیج الگ کریں۔","پکا خربوزہ ٹکڑوں میں تازہ کھایا جاتا ہے۔ بھارت میں خربوزے سے جام بھی تیار کرتے ہیں۔"],["The sweet inner melon flesh is edible. Remove the tough rind and the central seeds.","Ripe muskmelon is eaten fresh in pieces. In India it is also used to make jam."]],"MD0017":["watermelon",["د هندواڼې دننه اوبجنه برخه خوړل کېږي. کلک پوستکی ځني ليري کړئ. که غټ زړي لري، له ټوټو یې وباسئ.","هندواڼه په ټوټو کي تازه خوړل کېږي. له منځه یې جوس هم جوړېږي."],["گوشت آبدار درون تربوز خوراکی است. پوست سخت را جدا کنید و اگر تخم‌های سخت دارد، آن‌ها را از قطعات بیرون بیاورید.","تربوز رسیده را به صورت برش‌های تازه می‌خورند. از گوشت آن آب‌میوه هم می‌گیرند."],["تربوز کا اندرونی رسیلا گودا کھایا جاتا ہے۔ سخت چھلکا الگ کریں اور اگر سخت بیج ہوں تو ٹکڑوں سے نکال دیں۔","پکا تربوز تازہ ٹکڑوں میں کھایا جاتا ہے۔ گودے سے رس بھی نکالا جاتا ہے۔"],["The juicy inner flesh is edible. Remove the hard rind and pick out any hard seeds from the pieces.","Ripe watermelon is eaten fresh in slices. Juice is also made from its flesh."]]};
const GK_REGIONAL_FRUIT_SOURCES={"pomegranate":["https://mail.gov.af/ps/دکندهار-دکرنې-ریاست-د-انارو-سږنۍ-حاصل-لس-سلنه-زیاته-شوې","https://hpbiodiversity.gov.in/Pdf/Wild%20Edible%20Fruits%20of%20Himachal%20Pradesh.pdf#page=60"],"raisins":["https://boustan.af/facilities/","https://phdec.gov.pk/introduction/"],"tnau":["https://agritech.tnau.ac.in/postharvest/pht_fruits_intro.html"],"dried":["https://www.fondazioneslowfood.com/en/ark-of-taste-slow-food/dried-apricot-keshta/","https://boustan.af/facilities/"],"fig":["https://noorazar.af/dehydrated-fruit/","https://dpmea.gov.af/sites/default/files/2025-12/NewsLetter%20%2834%29.pdf#page=2"],"quince":["https://www.tandfonline.com/doi/full/10.1080/10942912.2018.1514631"],"mulberry":["https://boustan.af/facilities/"],"cherry":["https://pc.gov.pk/uploads/report/Cherry_Cluster_Report.pdf#page=31"],"sour":["https://www.tipp.gov.pk/index.php?id=15570&r=tradeInfo%2Fview"],"plum":["https://www.pc.gov.pk/uploads/report/Plum_Cluster_Report.pdf#page=18"],"watermelon":["https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2044754&lang=2&reg=48"]};
const GK_FRUIT4_HEAD=[["خوراکي برخه","د خوړلو بڼه","د خوړلو مناسب وخت او اندازه","اړین احتیاط او د چمتو کولو لارښوونه"],["بخش خوراکی","شیوهٔ مصرف","زمان و مقدار مناسب مصرف","احتیاط و روش آماده‌سازی"],["خوردنی حصہ","کھانے کا طریقہ","کھانے کا مناسب وقت اور مقدار","ضروری احتیاط اور تیاری کا طریقہ"],["Edible part","How it is eaten","When and how much to eat","Preparation and precautions"]];
const GK_FRUIT4_PORTION=["د دې مېوې لپاره ځانګړی وخت یا ثابته ورځنۍ اندازه نه ده ټاکل سوې. د هند د خوراک لارښود ۱۰۰ ګرامه د ورځې د ټولو تازه مېوو لپاره ښيي، نه یوازې د دې مېوې لپاره.","برای این میوه ساعت یا مقدار روزانۀ ثابتی تعیین نشده است. در نمونۀ راهنمای تغذیۀ هند، ۱۰۰ گرام برای مجموع میوه‌های تازۀ روز است، نه فقط این میوه.","اس پھل کے لیے کوئی خاص وقت یا مقررہ روزانہ مقدار طے نہیں۔ بھارتی غذائی رہنما کی مثال میں ۱۰۰ گرام دن بھر کے تمام تازہ پھلوں کے لیے ہیں، صرف اس پھل کے لیے نہیں۔","No special time or fixed daily amount is set for this fruit. India’s example meal plan uses 100 g for all fresh fruit that day, not for this fruit alone."];
const GK_FRUIT4_WASH=["مېوه تر پرې کولو یا خوړلو مخکي په پاکو روانو اوبو ووینځئ.","پیش از بریدن یا خوردن، میوه را با آب پاک روان بشویید.","کاٹنے یا کھانے سے پہلے پھل کو پینے کے صاف بہتے پانی سے دھوئیں۔","Wash the fruit under clean running water before cutting or eating it."];
const GK_FRUIT4_EXTRA={"MD0002":["که شکره لرئ، تازه دانې تر جوس غوره کړئ او اندازه له خپل خوراکي پلان سره برابره کړئ.","اگر دیابت دارید، دانهٔ تازه را به آب انار ترجیح دهید و مقدار را طبق برنامۀ خوراکی خود تنظیم کنید.","اگر ذیابیطس ہے تو رس کے بجائے تازہ دانے کھائیں اور مقدار اپنے غذائی منصوبے کے مطابق رکھیں۔","If you have diabetes, choose fresh arils rather than juice and follow your meal plan for portion size."],"MD0005":["د زردالو د کلکي ډبري دننه ترخه زړي مه خورئ.","مغز تلخ درون هستۀ سخت زردآلو را نخورید.","خوبانی کی سخت گٹھلی کے اندر کا کڑوا مغز نہ کھائیں۔","Do not eat bitter kernels inside the hard apricot stone."],"MD0016":["پوستکی هم ووینځئ، که څه هم نه یې خورئ.","پوست را هم بشویید، حتی اگر آن را نمی‌خورید.","چھلکا بھی دھوئیں، چاہے اسے کھانا نہ ہو۔","Wash the rind even though you do not eat it."],"MD0017":["شنه پوستکی هم ووینځئ، که څه هم نه یې خورئ.","پوست سبز را هم بشویید، حتی اگر آن را نمی‌خورید.","سبز چھلکا بھی دھوئیں، چاہے اسے کھانا نہ ہو۔","Wash the green rind even though you do not eat it."]};
const GK_FRUIT4_POM=["په کندهار کي له دانو جوس جوړوي. په پاکستان او د هند په هیماچل پردېش کي په خوړو کي اناردانه اچوي چي تروه سي. د ایران په ګیلان کي د انار غلیظه شیره په فسنجان کي کاروي.","در کندهار از دانه‌ها آب انار می‌گیرند. در پاکستان و هیماچل پرادش هند، اناردانه برای ترش‌کردن غذا به‌کار می‌رود. در گیلان ایران رب انار را به فسنجان می‌افزایند.","قندھار میں دانوں سے رس نکالتے ہیں۔ پاکستان اور بھارتی ہماچل پردیش میں انار دانہ کھٹاس کے لیے استعمال ہوتا ہے۔ ایرانی گیلان میں فسنجان میں انار کا گاڑھا رس ڈالتے ہیں۔","In Kandahar, juice is made from the arils. In Pakistan and Himachal Pradesh, India, anardana adds tartness to food. In Gilan, Iran, pomegranate paste is used in fesenjan."];

function gkRegionalFruitCard(code,record,ml,unani,fields){
 var local=record[ml+1],extra=Object.hasOwn(GK_FRUIT4_EXTRA,code)?GK_FRUIT4_EXTRA[code][ml]:'';
 var part=local[0],use=code==='MD0002'?GK_FRUIT4_POM[ml]:local[1];
 if(ml===0&&fields){
  // The edited catalogue text wins in Pashto; legacy cards are only a fallback.
  // Older records included recipes and duplicated nutrient rows after the first line.
  var editedPart=gkModernFieldText(fields.part).split(/\r?\n/)[0]?.trim()||'';
  var editedUse=gkModernFieldText(fields.use).split(/\r?\n/)[0]?.trim()||'';
  if(editedPart&&!/نارس|مستو/.test(editedPart))part=editedPart;
  if(editedUse&&!/نارس|مستو/.test(editedUse))use=editedUse;
 }
 var vals=[part,use,GK_FRUIT4_PORTION[ml],GK_FRUIT4_WASH[ml]+(extra?' '+extra:'')];
 return '<dl class="gk-pom-rows gk-fruit-four">'+GK_FRUIT4_HEAD[ml].map(function(heading,i){
  return '<div data-fruit-row="'+(i+1)+'"><dt>'+esc(heading)+'</dt><dd>'+esc(vals[i])+(i===2?unani:'')+'</dd></div>';
 }).join('')+'</dl>';
}
function gkRegionalFruitRefs(record,ml,code){
 if(!record)return '';
 var name=['د مېوې د استعمال سرچینه','منبع کاربرد میوه','پھل کے استعمال کا ماخذ','Source for fruit use'][ml];
 var links=GK_REGIONAL_FRUIT_SOURCES[record[0]].concat([
  'https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf#page=23',
  'https://www.fao.org/4/x0799e/x0799e0g.htm'
 ]);
 if(code==='MD0002')links.push('https://www.fao.org/4/y1797e/y1797e15.htm','https://pmc.ncbi.nlm.nih.gov/articles/PMC10598818/','https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI07052024P.pdf#page=65');
 if(code==='MD0005')links.push('https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/1086');
 return links.map(function(url,i){return name+' '+(i+1)+': '+url}).join('\n');
}
function gkModernFoodChart(rows,ml,basis,key,roles){
 if(!rows.length)return '';
 var labels=GK_POM_READER[ml],modes=GK_FOOD_LAYOUT[ml].modes;
 var preferred=['energy','fiber'].concat(roles||[],['vitamin-a','vitamin-c','potassium','protein','folate']);
 var choices=Array.from(new Set(preferred.concat(rows.map(function(r){return r[0]})))).map(function(k){return rows.find(function(r){return r[0]===k&&+r[2]>0})}).filter(Boolean).slice(0,4);
 if(!choices.length)choices=rows.slice(0,4);
 var name='gk-food-amount-'+key;
 var cards=[0,1,2].map(function(group){
  var picked=rows.filter(function(r){return gkModernNutrientGroup(r[0])===group});
  if(!picked.length)return '';
  return '<article class="gk-pom-nutrient gk-pom-nutrient-'+group+'"><h3>'+mdIcon(['chem_profile','chem','nutrition'][group])+esc(labels.groups[group])+'</h3><dl>'+picked.map(function(r){
   return '<div><dt>'+gkVitaminLabel(r[0],r[1],ml)+'</dt><dd><strong><bdi>'+esc(r[2])+'</bdi></strong> <span>'+esc(gkModernUnit(ml,r[3]))+'</span></dd></div>';
  }).join('')+'</dl></article>';
 }).join('');
 return '<div class="gk-pom-nutrition"><div class="gk-pom-nutri-top"><p class="gk-food-basis gk-pom-basis">'+esc(gkModernNutritionBasis(basis,ml))+'</p><div class="gk-pom-mode"><button type="button" data-mode="simple" aria-pressed="true" aria-controls="'+name+'-simple" onclick="gkPomNutritionMode(this)">'+esc(modes[0])+'</button><button type="button" data-mode="exact" aria-pressed="false" aria-controls="'+name+'-exact" onclick="gkPomNutritionMode(this)">'+esc(modes[1])+'</button></div></div><ul class="gk-pom-quick-nutrients" id="'+name+'-simple">'+choices.map(function(r){return '<li>'+mdIcon(['flask','chem','nutrition'][gkModernNutrientGroup(r[0])])+'<div><span>'+gkVitaminLabel(r[0],r[1],ml)+'</span><strong><bdi>'+esc(r[2])+'</bdi> <small>'+esc(gkModernUnit(ml,r[3]))+'</small></strong></div></li>'}).join('')+'</ul><div class="gk-pom-full-nutrients" id="'+name+'-exact" hidden><div class="gk-pom-nutrients">'+cards+'</div></div></div>';
}
function gkModernFoodRoles(rows,items,ml){
 var raw=gkModernFieldText(items).split(/\r?\n/).map(function(l){return l.split('|').map(function(x){return x.trim()})});
 var seen=new Set();
 return raw.flatMap(function(x){
  if(x.length!==3||!x[2]||seen.has(x[0]))return [];
  var r=rows.find(function(a){return a[0]===x[0]&&+a[2]>0});
  if(!r)return [];
  seen.add(x[0]);return [[r[0],r[1],gkModernNutrientGroup(r[0]),x[2]]];
 }).slice(0,50);
}
function gkModernFoodRoleCards(roles,ml){
 return [0,1,2].map(function(g){
  var r=roles.filter(function(x){return x[2]===g});
  if(!r.length)return '';
  return '<section class="gk-micro-card"><h3>'+mdIcon(g===1?'chem':'flask')+esc(GK_POM_READER[ml].groups[g])+'</h3><dl>'+r.map(function(x){
   return '<div class="gk-micro-row"><dt><strong>'+gkVitaminLabel(x[0],x[1],ml)+'</strong></dt><dd>'+esc(x[3])+'</dd></div>';
  }).join('')+'</dl></section>';
 }).join('');
}
function gkModernProduction(items,ml){
 var lines=gkModernFieldText(items).split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean);
 if(!lines.length)return '';
 var heading=lines.shift(),notes=[];
 var rows=lines.flatMap(function(s){
  var m=/^(.{1,80}?)[:：]\s*([\d۰-۹٠-٩][\d۰-۹٠-٩,٬.٫ ]*)\s*$/u.exec(s);
  if(!m){notes.push(s);return [];}
  var n=+m[2].replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632))).replace(/[,\s٬]/g,'').replace(/٫/g,'.');
  if(!Number.isFinite(n)||n<0){notes.push(s);return [];}
  return [[m[1],m[2].trim(),n]];
 });
 var max=Math.max(0,...rows.map(function(r){return r[2]}));
 if(!rows.length)return '<p>'+esc(heading)+'</p>'+notes.map(function(s){return '<p>'+esc(s)+'</p>'}).join('');
 return '<p class="gk-pom-world-label">'+esc(heading)+'</p><ol class="gk-food-production">'+rows.map(function(r){
  var pc=max?Math.min(100,r[2]/max*100):0;
  return '<li><div><strong>'+esc(r[0])+'</strong><bdi>'+esc(r[1])+'</bdi></div><span aria-hidden="true"><i style="inline-size:'+pc.toFixed(2)+'%"></i></span></li>';
 }).join('')+'</ol>'+notes.map(function(s){return '<p class="gk-pom-world-label">'+esc(s)+'</p>'}).join('');
}

// Catalogue-code bindings for the approved-food cutout batch; no generic substitutes.
const GK_FOOD_CUTOUTS=Object.freeze({"MD0003":"/data/md0003-food-leaves.png","MD0004":"/data/md0004-food-leaves.png","MD0005":"/data/md0005-food-leaves.png","MD0006":"/data/md0006-food-leaves.png","MD0007":"/data/md0007-food-leaves.png","MD0152":"/data/md0152-food-leaves.png","MD0153":"/data/md0153-food-leaves.png","MD0261":"/data/md0261-food-leaves.png","MD0262":"/data/md0262-food-leaves.png","MD0008":"/data/md0008-food-leaves.png","MD0009":"/data/md0009-food-leaves.png","MD0010":"/data/md0010-food-leaves.png","MD0011":"/data/md0011-food-leaves.png","MD0012":"/data/md0012-food-leaves.png","MD0013":"/data/md0013-food-leaves.png","MD0014":"/data/md0014-food-leaves.png","MD0015":"/data/md0015-food-leaves.png","MD0016":"/data/md0016-food-leaves.png","MD0017":"/data/md0017-food-leaves.png"});
function foodDemoOverview(name,sci,fam,fig){
 return '<section id="bk-food-overview" class="gk-pom-overview" data-bk-sec="1"><div class="gk-pom-overview-top'+(fig?(fig.includes('gk-food-leaf-cutout')?' gk-food-leaf-layout':''):' gk-food-no-photo')+'"><div class="gk-pom-identity"><h2>'+esc(name)+'</h2>'+(sci?'<p class="gk-pom-latin"><bdi dir="ltr"><i>'+esc(sci)+'</i>'+(fam?'<span> · '+esc(fam)+'</span>':'')+'</bdi></p>':'')+'</div>'+fig+'</div></section>';
}
function foodDemoVarieties(d,pom){
 return pomRows(pom.tree.slice(0,2))+'<table class="gk-pom-variety-table"><thead><tr>'+d.cols.map(function(c){return '<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+d.varieties.map(function(row){return '<tr><th scope="row">'+esc(row[0])+'</th><td>'+esc(row[1])+'</td></tr>'}).join('')+'</tbody></table>';
}
// Country order as listed by UNECE (2022); the source does not give comparable tonnages.
var GK_POM_WORLD=[
 ['په نړۍ کي د انارو کرنه','د انارو لوی تولیدوونکي هېوادونه · ۲۰۲۲',['هند','چین','ایران','ترکیه','افغانستان'],'د ملګرو ملتونو اقتصادي کمېسیون (۲۰۲۲)'],
 ['کشت انار در جهان','کشورهای عمدۀ تولیدکنندۀ انار · ۲۰۲۲',['هند','چین','ایران','ترکیه','افغانستان'],'کمیسیون اقتصادی ملل متحد (۲۰۲۲)'],
 ['دنیا میں انار کی کاشت','انار پیدا کرنے والے نمایاں ممالک · ۲۰۲۲',['بھارت','چین','ایران','ترکیہ','افغانستان'],'اقوام متحدہ کا اقتصادی کمیشن (۲۰۲۲)'],
 ['Pomegranate cultivation worldwide','Major pomegranate-producing countries · 2022',['India','China','Iran','Türkiye','Afghanistan'],'UNECE (2022)']
];
var GK_POM_WORLD_SOURCE='https://unece.org/media/Sustainable-Development/SDGs/press/365488';
function pomWorld(d,ml){
 var ranks=['۱۲۳۴۵','۱۲۳۴۵','۱۲۳۴۵','12345'][ml];
 return '<p class="gk-pom-world-label">'+esc(d[1])+'</p><ol class="gk-pom-world-list">'+d[2].map(function(country,i){
  return '<li><span aria-hidden="true">'+ranks[i]+'</span><strong>'+esc(country)+'</strong></li>';
 }).join('')+'</ol>';
}
function foodDemoCard(c){
 var heading='<h2 class="bk-serif">'+mdIcon(c.icon)+esc(c.t[1])+'</h2>';
 if(c.id==='bk-food-nutrition')return '<section id="'+c.id+'" class="bk-sec gk-pom-card" data-bk-sec="1"><div class="gk-pom-card-head">'+heading+'</div><div class="gk-pom-card-body">'+c.html+'</div></section>';
 return '<details open id="'+c.id+'" class="bk-sec gk-pom-card" data-bk-sec="1"><summary class="gk-pom-card-head">'+heading+'<span class="gk-pom-disclosure" aria-hidden="true"></span></summary><div class="gk-pom-card-body">'+c.html+'</div></details>';
}
window.gkPomNutritionMode=function(button){
 var box=button.closest('.gk-pom-nutrition');if(!box)return;
 var exact=button.dataset.mode==='exact';box.querySelectorAll('[data-mode]').forEach(function(b){b.setAttribute('aria-pressed',String(b===button))});
 box.querySelector('.gk-pom-quick-nutrients').hidden=exact;box.querySelector('.gk-pom-full-nutrients').hidden=!exact;
};
var GK_POM_EDUCATION=['https://ods.od.nih.gov/factsheets/VitaminC-Consumer/','https://ods.od.nih.gov/factsheets/Potassium-Consumer/','https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/eating-diet-nutrition'];
// Nutrient functions (FDA) are independent of food-specific measured amounts (USDA).
var GK_MICRO_ROLES={"vitamin-c":[0,["ویټامین سي","ویتامین سی","وٹامن سی","Vitamin C"],["د بدن له دفاعي سیستم سره مرسته کوي او د کولاجن په جوړولو کي ونډه لري؛ کولاجن د پوستکي او زخمونو په رغېدو کي مهم دی.","به کار دستگاه ایمنی کمک می‌کند و در ساخت کلاژن، پروتئینی مهم برای پوست و ترمیم زخم، نقش دارد.","مدافعتی نظام کے کام اور کولیجن بنانے میں مدد دیتا ہے؛ کولیجن جلد اور زخم بھرنے کے لیے اہم ہے.","Supports immune function and helps make collagen, a protein important for skin and wound healing."]],"vitamin-k":[0,["ویټامین کې","ویتامین کا","وٹامن کے","Vitamin K"],["د ویني د ټینګېدو لپاره د اړینو پروټینونو په جوړولو کي ونډه لري او د هډوکو په روغتیا کي مرسته کوي.","در ساخت پروتئین‌های لازم برای لخته‌شدن خون و سلامت استخوان‌ها نقش دارد.","خون جمنے کے لیے ضروری پروٹین بنانے اور ہڈیوں کی صحت میں کردار ادا کرتا ہے.","Helps make the proteins needed for blood clotting and supports bone health."]],"vitamin-e":[0,["ویټامین اې","ویتامین ای","وٹامن ای","Vitamin E"],["د بدن حجرې له اکسیډېټیفي زیان څخه ساتي او د دفاعي سیستم له عادي کار سره مرسته کوي.","از سلول‌ها در برابر آسیب اکسیداتیو محافظت می‌کند و به کار طبیعی دستگاه ایمنی کمک می‌کند.","خلیوں کو آکسیڈیٹیو نقصان سے بچانے اور مدافعتی نظام کے معمول کے کام میں مدد دیتا ہے.","Helps protect cells from oxidative damage and supports normal immune function."]],"folate":[0,["فولېټ (بي ۹)","فولات (ب ۹)","فولیٹ (بی ۹)","Folate (B9)"],["د نویو حجرو د جوړېدو او وېش، او د ویني د سرو حجرو د جوړېدو لپاره اړین دی.","برای ساخت و تقسیم سلول‌های نو و تشکیل گلبول‌های سرخ خون ضروری است.","نئے خلیوں کی تشکیل اور تقسیم، اور سرخ خون کے خلیے بنانے کے لیے ضروری ہے.","Supports the formation and division of new cells and the production of red blood cells."]],"thiamin":[0,["تایامین (بي ۱)","تیامین (ب ۱)","تھایامین (بی ۱)","Thiamin (B1)"],["له خوړو، په ځانګړي ډول له کاربوهایډرېټونو، څخه د انرژۍ په ترلاسه کولو او د اعصابو په عادي کار کي مرسته کوي.","به دریافت انرژی از غذا، به‌ویژه کربوهیدرات‌ها، و کار طبیعی اعصاب کمک می‌کند.","غذا، خاص طور پر کاربوہائیڈریٹ، سے توانائی حاصل کرنے اور اعصاب کے کام میں مدد دیتا ہے.","Helps the body obtain energy from food, particularly carbohydrates, and supports normal nerve function."]],"riboflavin":[0,["ریبوفلاوین (بي ۲)","ریبوفلاوین (ب ۲)","رائبوفلیون (بی ۲)","Riboflavin (B2)"],["بدن ته له خوړو څخه د انرژۍ په ترلاسه کولو او د حجرو په وده او عادي کار کي مرسته کوي.","به دریافت انرژی از غذا و رشد و کار طبیعی سلول‌ها کمک می‌کند.","غذا سے توانائی حاصل کرنے اور خلیوں کی نشوونما اور معمول کے کام میں مدد دیتا ہے.","Helps release energy from food and supports normal cell growth and function."]],"niacin":[0,["نیاسین (بي ۳)","نیاسین (ب ۳)","نیاسین (بی ۳)","Niacin (B3)"],["د خوړو په انرژۍ بدلولو او د هاضمې او اعصابو په عادي کار کي مرسته کوي.","به تبدیل غذا به انرژی و کار طبیعی دستگاه گوارش و اعصاب کمک می‌کند.","غذا کو توانائی میں بدلنے اور نظامِ ہضم اور اعصاب کے معمول کے کام میں مدد دیتا ہے.","Helps convert food into energy and supports normal digestive and nervous system function."]],"pantothenic-acid":[0,["پانتوتینیک اسید (بي ۵)","اسید پانتوتنیک (ب ۵)","پینٹوتھینک ایسڈ (بی ۵)","Pantothenic acid (B5)"],["بدن ترې د خوړو د ماتولو، د انرژۍ د ترلاسه کولو او د غوړو د جوړولو لپاره کار اخلي.","بدن برای تجزیۀ غذا، دریافت انرژی و ساخت چربی‌ها از آن استفاده می‌کند.","جسم اسے غذا توڑنے، توانائی حاصل کرنے اور چکنائیاں بنانے کے لیے استعمال کرتا ہے.","Helps break down food for energy and plays a role in making fats."]],"vitamin-b6":[0,["ویټامین بي ۶","ویتامین ب ۶","وٹامن بی ۶","Vitamin B6"],["له بدن سره د پروټینونو په کارولو، د سرو وینوي حجرو په جوړولو او د اعصابو په عادي کار کي مرسته کوي.","به استفاده از پروتئین‌ها، ساخت گلبول‌های سرخ و کار طبیعی اعصاب کمک می‌کند.","پروٹین کے استعمال، خون کے سرخ خلیے بنانے اور اعصاب کے کام میں مدد دیتا ہے.","Helps the body use protein, form red blood cells and keep the nervous system working normally."]],"potassium":[1,["پوتاشیم","پوتاشیم","پوٹاشیم","Potassium"],["د بدن د مایعاتو په انډول، د عضلو په راټولېدو او د اعصابو د پیغامونو په لېږد کي ونډه لري.","در تعادل مایعات بدن، انقباض عضله و انتقال پیام‌های عصبی نقش دارد.","جسمانی سیالوں کے توازن، پٹھوں کے سکڑنے اور اعصابی پیغامات کی ترسیل میں کردار ادا کرتا ہے.","Helps balance body fluids, contract muscles and transmit nerve signals."]],"phosphorus":[1,["فاسفورس","فسفر","فاسفورس","Phosphorus"],["د هډوکو او غاښونو په جوړښت او په حجرو کي د انرژۍ په زېرمه کولو او کارولو کي برخه لري.","در ساختار استخوان و دندان و در ذخیره و مصرف انرژی سلول نقش دارد.","ہڈیوں اور دانتوں کی ساخت اور خلیوں میں توانائی ذخیرہ اور استعمال کرنے میں کردار ادا کرتا ہے.","Helps form bones and teeth and is involved in storing and using energy within cells."]],"magnesium":[1,["مګنیزیم","مگنیزیم","میگنیشیم","Magnesium"],["د عضلو او اعصابو په عادي کار، د پروټینونو په جوړولو او د انرژۍ په ترلاسه کولو کي مرسته کوي.","به کار طبیعی عضله و اعصاب، ساخت پروتئین و تولید انرژی کمک می‌کند.","پٹھوں اور اعصاب کے کام، پروٹین بنانے اور توانائی پیدا کرنے میں مدد دیتا ہے.","Supports normal muscle and nerve function, protein formation and energy production."]],"calcium":[1,["کلسیم","کلسیم","کیلشیم","Calcium"],["د هډوکو او غاښونو په جوړښت، د عضلو په راټولېدو او د اعصابو د پیغامونو په لېږد کي ونډه لري.","در ساختار استخوان و دندان، انقباض عضله و انتقال پیام‌های عصبی نقش دارد.","ہڈیوں اور دانتوں کی ساخت، پٹھوں کے سکڑنے اور اعصابی پیغامات کی ترسیل میں کردار ادا کرتا ہے.","Helps build bones and teeth and supports muscle contraction and nerve signalling."]],"sodium":[1,["سوډیم","سدیم","سوڈیم","Sodium"],["د بدن د مایعاتو په انډول او د عضلو او اعصابو په عادي کار کي برخه لري.","در تعادل مایعات بدن و کار طبیعی عضله و اعصاب نقش دارد.","جسمانی سیالوں کے توازن اور پٹھوں اور اعصاب کے معمول کے کام میں کردار ادا کرتا ہے.","Helps maintain fluid balance and supports normal muscle and nerve function."]],"zinc":[1,["جست (زنک)","روی (زینک)","زنک","Zinc"],["د دفاعي سیستم په کار، د پروټینونو په جوړولو او د زخم په رغېدو کي برخه لري.","در کار دستگاه ایمنی، ساخت پروتئین و ترمیم زخم نقش دارد.","مدافعتی نظام کے کام، پروٹین بنانے اور زخم بھرنے میں کردار ادا کرتا ہے.","Supports the immune system, protein production and wound healing."]],"iron":[1,["اوسپنه","آهن","آئرن","Iron"],["د هیموګلوبین برخه ده، هغه پروټین چي د ویني په سرو حجرو کي اکسیجن د بدن نورو برخو ته وړي.","بخشی از هموگلوبین است، پروتئینی که اکسیژن را در گلبول‌های سرخ به بخش‌های بدن می‌رساند.","ہیموگلوبن کا حصہ ہے، وہ پروٹین جو سرخ خلیوں میں آکسیجن جسم کے دوسرے حصوں تک پہنچاتا ہے.","Forms part of haemoglobin, the protein in red blood cells that carries oxygen around the body."]],"copper":[1,["مس","مس","تانبا","Copper"],["د اوسپني په کارولو، د انرژۍ په جوړولو او د بدن د نښلوونکو نسجونو په جوړښت کي ونډه لري.","در استفاده از آهن، تولید انرژی و ساخت بافت‌های پیوندی نقش دارد.","آئرن کے استعمال، توانائی کی پیداوار اور جسم کے جڑنے والے بافتوں کی تشکیل میں کردار ادا کرتا ہے.","Helps the body use iron and is involved in energy production and connective tissue formation."]],"manganese":[1,["منګنیز","منگنز","مینگنیز","Manganese"],["د بدن له انزایمونو سره د خوړو د موادو په کارولو او د هډوکو او غضروف په جوړېدو کي مرسته کوي.","به آنزیم‌ها در استفاده از مواد غذایی و به تشکیل استخوان و غضروف کمک می‌کند.","خامروں کو غذائی اجزا استعمال کرنے میں مدد دیتا ہے اور ہڈی اور غضروف کی تشکیل میں کردار ادا کرتا ہے.","Helps enzymes process nutrients and supports bone and cartilage formation."]],"selenium":[1,["سیلینیم","سلنیوم","سیلینیم","Selenium"],["د هغو پروټینونو برخه ده چي حجرې له اکسیډېټیفي زیان څخه ساتي او د تایرایډ د غدې له عادي کار سره مرسته کوي.","بخشی از پروتئین‌هایی است که سلول‌ها را از آسیب اکسیداتیو محافظت می‌کنند و به کار طبیعی تیروئید کمک می‌کنند.","ایسے پروٹین کا حصہ ہے جو خلیوں کو آکسیڈیٹیو نقصان سے بچاتے ہیں اور تھائرائڈ کے کام میں مدد دیتے ہیں.","Forms part of proteins that protect cells from oxidative damage and support normal thyroid function."]]};
var GK_FOOD_MICRO_PROFILES={MD0002:{"vitamin-c":["10.2","mg"],"vitamin-k":["16.4","mcg"],"vitamin-e":["0.60","mg"],"folate":["38","mcg"],"thiamin":["0.067","mg"],"riboflavin":["0.053","mg"],"niacin":["0.293","mg"],"pantothenic-acid":["0.377","mg"],"vitamin-b6":["0.075","mg"],"potassium":["236","mg"],"phosphorus":["36","mg"],"magnesium":["12","mg"],"calcium":["10","mg"],"sodium":["3","mg"],"zinc":["0.35","mg"],"iron":["0.30","mg"],"copper":["0.158","mg"],"manganese":["0.119","mg"],"selenium":["0.5","mcg"]}};
var GK_MICRO_ROLE_SOURCE='https://www.accessdata.fda.gov/scripts/InteractiveNutritionFactsLabel/assets/InteractiveNFL_Vitamins%26MineralsChart_October2021.pdf';
var GK_MICRO_ROLE_CREDIT=['د ویټامینونو او منرالونو دندې: د امریکا د خوړو او درملو اداره','نقش ویتامین‌ها و مواد معدنی: ادارۀ غذا و داروی آمریکا','وٹامن اور معدنیات کے کام: امریکی ادارۂ خوراک و ادویات','Nutrient roles: U.S. Food and Drug Administration'];
function foodRoleRows(code,ml){
 var profile=GK_FOOD_MICRO_PROFILES[code]||{};
 return Object.entries(profile).flatMap(function(pair){
  var role=GK_MICRO_ROLES[pair[0]],v=pair[1][0],u=pair[1][1];
  return role&&Number(v)>0&&/^(mg|mcg)$/.test(u)?[[pair[0],role[1][ml],v,u,role[0],role[2][ml]]]:[];
 });
}
function foodNutrientRoles(rows,ml,d){
 if(!rows.length)return '';
 var units=[{mg:'ملي ګرامه',mcg:'مایکروګرامه'},{mg:'میلی‌گرام',mcg:'میکروگرام'},{mg:'ملی گرام',mcg:'مائیکرو گرام'},{mg:'mg',mcg:'µg'}][ml];
 return '<p class="gk-pom-basis gk-micro-basis">'+esc(d.basis)+'</p>'+[0,1].map(function(group){
  var picked=rows.filter(function(r){return r[4]===group});
  if(!picked.length)return '';
  return '<section class="gk-micro-card"><h3>'+mdIcon(group?'chem':'flask')+esc(d.groups[group])+'</h3><dl>'+picked.map(function(r){
   return '<div class="gk-micro-row" data-nutrient="'+esc(r[0])+'"><dt><strong>'+gkVitaminLabel(r[0],r[1],ml)+'</strong><span><bdi>'+esc(r[2])+'</bdi> '+esc(units[r[3]])+'</span></dt><dd>'+esc(r[5])+'</dd></div>';
  }).join('')+'</dl></section>';
 }).join('')+'<ul class="gk-pom-benefits"><li>'+esc(d.explanations[2])+'</li></ul>';
}
function pomEating(d){return '<p class="gk-pom-serving">'+esc(d.serving)+'</p><article class="gk-pom-recipe"><h3>'+mdIcon('part')+esc(d.recipe)+'</h3><ul>'+d.ingredients.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p>'+esc(d.step)+'</p></article>'}
function foodNutrition(items,ml,pom,micronutrients){
 var icon={energy:'<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>',carbohydrate:'<path d="M4 13c0-5 3-9 8-9s8 4 8 9v5H4zM8 11l2-2m3 2 2-2"/>',protein:'<path d="M6 17 18 7M7 6l11 12"/><circle cx="7" cy="6" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="6" cy="17" r="2"/>',fat:'<path d="M12 3c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z"/>',fiber:'<path d="M5 19c4-7 9-9 15-12M10 15C7 8 11 4 21 4c0 9-4 13-11 11z"/>','vitamin-c':'<circle cx="12" cy="12" r="9"/><path d="M15 9a4 4 0 1 0 0 6"/>',sugars:'<path d="m12 3 8 5v8l-8 5-8-5V8zM4 8l8 5 8-5m-8 5v8"/>',potassium:'<path d="m12 3 8 5v8l-8 5-8-5V8zM10 8v8m5-8-5 4 5 4"/>'};
 var rows=(items||[]).flatMap(function(b){return String(b.text||'').split(/\n/)}).map(function(l){return l.split('|').map(function(v){return v.trim()})}).filter(function(r){return r.length===4&&Object.hasOwn(icon,r[0])&&r[1]&&/^\d+(?:\.\d+)?$/.test(r[2])&&/^(kcal|g|mg)$/.test(r[3])}).slice(0,pom?8:7);
 if(!rows.length)return '';
 var title=['په ۱۰۰ ګرامه تازه خوراکي برخه کي','در هر ۱۰۰ گرام بخش خوراکی تازه','ہر ۱۰۰ گرام تازہ خوردنی حصے میں','Per 100 g of edible raw fruit'][ml];
 var unit=[{kcal:'کیلوکالوري',g:'ګرامه',mg:'ملي ګرامه'},{kcal:'کیلوکالری',g:'گرام',mg:'میلی‌گرام'},{kcal:'کلوکیلوری',g:'گرام',mg:'ملی گرام'},{kcal:'kcal',g:'g',mg:'mg'}][ml];
 if(pom){
  // Render the same measured values in the exact chart and in nutrient role cards.
  unit.mcg=['مایکروګرامه','میکروگرام','مائیکرو گرام','µg'][ml];
  var micro=micronutrients||[];
  var sugar=['sugars',['طبیعي بوره','قند طبیعی','قدرتی شکر','Naturally occurring sugar'][ml],'13.67','g'];
  var override=new Map(micro.map(function(r){return [r[0],r.slice(0,4)]}).concat([[sugar[0],sugar]]));
  rows=rows.filter(function(r){return !override.has(r[0])}).concat(Array.from(override.values()));
  var groups=[0,1].map(function(group){return micro.filter(function(r){return r[4]===group}).map(function(r){return r[0]})});
  groups.push(['energy','fiber','sugars','carbohydrate','protein','fat']);
  var mode=GK_FOOD_LAYOUT[ml].modes;
  var quick=['vitamin-c','potassium','fiber','energy'].map(function(k){return rows.find(function(r){return r[0]===k})}).filter(Boolean);
  return '<div class="gk-pom-nutrition"><div class="gk-pom-nutri-top"><p class="gk-food-basis gk-pom-basis">'+esc(pom.basis)+'</p><div class="gk-pom-mode"><button type="button" data-mode="simple" aria-controls="gk-pom-nutri-simple" aria-pressed="true" onclick="gkPomNutritionMode(this)">'+esc(mode[0])+'</button><button type="button" data-mode="exact" aria-controls="gk-pom-nutri-exact" aria-pressed="false" onclick="gkPomNutritionMode(this)">'+esc(mode[1])+'</button></div></div><ul id="gk-pom-nutri-simple" class="gk-pom-quick-nutrients">'+quick.map(function(r){return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon[r[0]]+'</svg><div><span>'+gkVitaminLabel(r[0],r[1],ml)+'</span><strong><bdi>'+esc(r[2])+'</bdi> <small>'+esc(unit[r[3]])+'</small></strong></div></li>'}).join('')+'</ul><div id="gk-pom-nutri-exact" class="gk-pom-full-nutrients" hidden><div class="gk-pom-nutrients">'+groups.map(function(keys,i){
   var picked=keys.map(function(key){return rows.find(function(r){return r[0]===key})}).filter(Boolean);
   if(!picked.length)return '';
   return '<article class="gk-pom-nutrient gk-pom-nutrient-'+i+'"><h3>'+mdIcon(['chem_profile','chem','nutrition'][i])+esc(pom.groups[i])+'</h3><dl>'+picked.map(function(r){return '<div><dt>'+gkVitaminLabel(r[0],r[1],ml)+'</dt><dd><strong><bdi>'+esc(r[2])+'</bdi></strong> <span>'+esc(unit[r[3]])+'</span></dd></div>'}).join('')+'</dl></article>';
  }).join('')+'</div></div></div>';
 }
 return '<p class="gk-food-basis">'+esc(title)+'</p><ul class="gk-food-grid" role="list">'+rows.map(function(r){return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon[r[0]]+'</svg><span>'+gkVitaminLabel(r[0],r[1],ml)+'</span><strong><bdi>'+esc(r[2])+'</bdi> <small>'+esc(unit[r[3]])+'</small></strong></li>'}).join('')+'</ul><p class="gk-food-basis">'+esc(['عمومي غذایي شمېرې دي، نه د یوه ځانګړي سیمه‌ییز ډول اندازه.','ارقام عمومی‌اند، نه اندازه‌گیری یک رقم محلی.','یہ عام قدریں ہیں، کسی مقامی قسم کی الگ پیمائش نہیں۔','Generic nutrient values, not measurements of a regional cultivar.'][ml])+'</p>';
}
function modernChemRows(items){
 return (items||[]).flatMap(function(block){return String(block.text||'').split(/\n/)}).map(function(line){
  var p=line.split('|').map(function(x){return x.trim()});
  if(p.length<2||!p[0])return null;
  if(p.length===4&&/^(?:\d+(?:\.\d+)?(?:\s*[-–—]\s*\d+(?:\.\d+)?)?%?)?$/.test(p[1]))p.splice(1,0,'');
  var amount=(p[2]||'').replace(/%/g,'').replace(/[–—]/g,'-').trim();
  var m=/^(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?$/.exec(amount);
  var lo=m?+m[1]:null,hi=m?+(m[2]||m[1]):null;
  if(!p[3]||!p[4]||lo===null||lo<0||hi>100||hi<lo){lo=null;hi=null;}
  return {name:p[0],formula:p[1],lo:lo,hi:hi,scope:p[3]||'',source:p[4]||''};
 }).filter(Boolean).slice(0,40);
}
function modernFormula(v){return esc(v).replace(/\d+/g,function(n){return '<sub>'+n+'</sub>'});}
function modernChemHtml(items,ml,molecules){
 var rows=modernChemRows(items);if(!rows.length)return '';
 var labels=[['مستندي سلنې یوازې د ښودل سوې نمونې لپاره دي.','درصدهای مستند فقط مربوط به نمونه مشخص‌شده‌اند.','مستند فیصد صرف درج کردہ نمونے کے لیے ہیں۔','Documented composition values refer only to the specified sample.'],['سرچینه','منبع','ماخذ','Source'],['مستنده سلنه نسته','درصد مستند موجود نیست','مستند فیصد دستیاب نہیں','Documented percentage unavailable'],['فورمول نه دئ ثبت سوی','فرمول ثبت نشده','فارمولا درج نہیں','Formula unavailable'],['تفصیل او سرچینه','جزئیات و منبع','تفصیل اور ماخذ','Details and source']];
 var formulas=new Map();
 (molecules||[]).flatMap(function(b){return String(b.text||'').split(/\n/)}).forEach(function(line){
  var p=line.split('|').map(function(v){return v.trim()});if(!p[0]||!p[1])return;
  var key=p[0].normalize('NFKC').toLowerCase();if(!formulas.has(key))formulas.set(key,p[1]);else if(formulas.get(key)!==p[1])formulas.set(key,'');
 });
 var palette=['#168575','#397eb4','#997128','#8762b6','#b55c70','#337f91'];
 return '<div class="md-chem-grid md-gauge-grid">'+rows.map(function(r,i){
  var valid=r.lo!==null,range=valid?(r.lo===r.hi?r.lo+'%':r.lo+'–'+r.hi+'%'):'';
  var formula=r.formula||formulas.get(r.name.normalize('NFKC').toLowerCase())||'';
  var source=/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(r.source)?'<a href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer">'+esc(labels[1][ml])+'</a>':esc(r.source);
  var arc='';
  if(valid){
   if(r.lo===r.hi){var angle=Math.PI*(1-r.lo/100);arc='<circle cx="'+(70+56*Math.cos(angle)).toFixed(3)+'" cy="'+(67-56*Math.sin(angle)).toFixed(3)+'" r="4" fill="currentColor"/>';}
   else{arc='<path d="M14 67 A56 56 0 0 1 126 67" pathLength="100" stroke="currentColor" stroke-width="9" stroke-dasharray="0 '+r.lo+' '+(r.hi-r.lo)+' '+(100-r.hi)+'"/>';}
  }
  return '<article class="md-compound md-gauge-card" style="--md-gauge-color:'+palette[i%palette.length]+'"><div class="md-gauge" dir="ltr">'+
   '<svg viewBox="0 0 140 88" aria-hidden="true" focusable="false" fill="none"><path d="M14 67 A56 56 0 0 1 126 67" stroke="var(--bk-track)" stroke-width="9" stroke-linecap="round"/>'+arc+'</svg>'+
   '<div class="md-gauge-center"><b>'+(valid?esc(range):'—')+'</b><span class="md-gauge-formula" dir="ltr">'+(formula?modernFormula(formula):'—')+'</span></div><div class="md-gauge-scale"><span>0%</span><span>100%</span></div></div>'+
   '<strong class="md-gauge-name" dir="auto">'+esc(r.name)+'</strong>'+
   (!valid?'<p class="md-note">'+esc(labels[2][ml])+'</p>':'')+(!formula?'<p class="md-note">'+esc(labels[3][ml])+'</p>':'')+
   (r.scope||source?'<details class="md-gauge-details"><summary>'+esc(labels[4][ml])+'</summary>'+(r.scope?'<p class="md-scope">'+esc(r.scope)+'</p>':'')+(source?'<p class="md-source">'+source+'</p>':'')+'</details>':'')+'</article>';
 }).join('')+'</div><p class="md-note">'+esc(labels[0][ml])+'</p>';
}

/* Independent molecule cards. A molecular formula alone never identifies a structure. */
function moleculeCid(source){
 var s=String(source||'').trim(),m=/https:\/\/pubchem\.ncbi\.nlm\.nih\.gov\/compounds?\/(\d{1,10})(?=[/?#\s,;.)\]]|$)/i.exec(s);
 if(!m)m=/\bPubChem\s*(?:CID\s*)?[:#]?\s*(\d{1,10})\b/i.exec(s);
 if(!m)m=/\bCID\s*[:#]?\s*(\d{1,10})\b/i.exec(s);
 return m?m[1]:'';
}
function moleculeReference(name,f){
 var aliases={
 'menthol':'1254','l-menthol':'16666','(-)-menthol':'16666','(-)menthol':'16666','منتول':'1254','مینتھول':'1254','منتھول':'1254',
 'menthone':'26447','l-menthone':'26447','(-)-menthone':'26447','منتون':'26447','منتھون':'26447','مینتھون':'26447',
 'isomenthone':'70962','(+)-isomenthone':'70962','ایزومنتون':'70962','ايزومنتون':'70962','آئسومینتھون':'70962','آئیسومینتھون':'70962',
 'menthyl acetate':'27867','l-menthyl acetate':'220674','(-)-menthyl acetate':'220674','منتایل اسیتات':'27867','منتيل اسيتات':'27867','منتیل استات':'27867','منتھائل ایسیٹیٹ':'27867',
 '1,8-cineole':'2758','1,8 cineole':'2758','1,8-cineol':'2758','eucalyptol':'2758','۱،۸ سینئول':'2758','1,8 سینئول':'2758','سینئول':'2758','یوکالیپتول':'2758',
 'limonene':'22311','لیمونین':'22311','لیمونینے':'22311',
 'menthofuran':'329983','منتوفوران':'329983','منتوفوران':'329983','مینتھوفیوران':'329983',
 'pulegone':'442495','(+)-pulegone':'442495','پولیګون':'442495','پولگون':'442495','پولے گون':'442495',
 'carvone':'7439','کاروون':'7439','کارون':'7439','کاروین':'7439',
 'rosmarinic acid':'5281792','rosemary acid':'5281792','روزمارینیک اسید':'5281792','روسمارینیک اسید':'5281792','روزمارینیک اسیډ':'5281792','روسمارینیک اسیډ':'5281792','رزمارینیک اسید':'5281792','اسید رزمارینیک':'5281792','اسید روزمارینیک':'5281792','روزمارینک ایسڈ':'5281792','روسمارینک ایسڈ':'5281792','isopulegol':'170833','(-)-isopulegol':'170833','ایزوپولیګول':'170833','ایزوپولگول':'170833','آئیسوپولیگول':'170833'};
 var n=String(name||'').normalize('NFKC').toLowerCase().trim().replace(/−/g,'-').replace(/\s+/g,' ');
 var candidate=aliases[n]||'';
 if(!candidate){var p=/\(([a-z][a-z0-9 ,\-]+)\)$/i.exec(n);if(p)candidate=aliases[p[1].trim()]||'';}
 var record=(window.GHAZALI_MOLECULES||{})[candidate];
 return record&&record.formula===f?candidate:'';
}
function moleculeMass(f){
 if(f.length>120||! /^(?:[A-Z][a-z]?\d*)+$/.test(f))return '';
 var weights={C:12.011,H:1.008,O:15.999,N:14.007,S:32.06,P:30.974,F:18.998,Cl:35.45,Br:79.904,I:126.904,Na:22.990,K:39.098,Ca:40.078,Mg:24.305,Fe:55.845,Zn:65.38,Si:28.085,B:10.81};
 var mass=0,m,re=/([A-Z][a-z]?)(\d*)/g;
 while((m=re.exec(f))){var n=m[2]?Number(m[2]):1;if(!Object.prototype.hasOwnProperty.call(weights,m[1])||n<1||n>10000)return '';mass+=weights[m[1]]*n;}
 return mass?mass.toFixed(2):'';
}
function moleculeLocal(cid,f){
 var rec=(window.GHAZALI_MOLECULES||{})[cid];
 if(!rec||rec.formula!==f)return '';
 var paths=Object.keys(rec.paths).map(function(k){
  var color=k[1]==='r'?'#bc4545':'currentColor';
  return '<path d="'+rec.paths[k]+'" fill="'+(k[0]==='f'?color:'none')+'" stroke="'+color+'" stroke-width="'+(k[2]==='1'?'1':(rec.bondWidth||2))+'" stroke-linecap="round" stroke-linejoin="round"/>';
 }).join('');
 var labels=rec.labels.map(function(v){return '<text x="'+v[0]+'" y="'+v[1]+'" fill="#bc4545" font-family="system-ui,sans-serif" font-size="'+(rec.labelSize||15)+'">'+v[2]+'</text>';}).join('');
 return '<svg viewBox="0 0 190 150" role="img" aria-label="PubChem CID '+cid+' — 2D reference" xmlns="http://www.w3.org/2000/svg">'+paths+labels+'</svg>';
}
function modernMolecules(items,legacy,ml){
 var rows=(items||[]).flatMap(function(b){return String(b.text||'').split(/\n/)}).map(function(line){
  var p=line.split('|').map(function(s){return s.trim()});
  return p[0]&&p[1]?{name:p[0],formula:p[1],source:p.slice(2).filter(Boolean).join(' | ')}:null;
 }).filter(Boolean);
 modernChemRows(legacy).forEach(function(r){if(r.formula&&!rows.some(function(x){return x.name.toLowerCase()===r.name.toLowerCase()&&x.formula===r.formula}))rows.push(r)});
 if(!rows.length)return paras(items,ml===3?'ltr':'rtl');
 var L={mass:['مالیکولي وزن','وزن مولکولی','سالماتی وزن','Molecular weight'],class:['کیمیاوي ډله','گروه کیمیایی','کیمیائی گروہ','Chemical class'],details:['علمي تفصیل','جزئیات علمی','علمی تفصیل','Scientific details'],missing:['مالیکولي شکل نه دئ ثبت سوی','ساختار مولکولی ثبت نشده','سالماتی ساخت درج نہیں','Structure unavailable'],offline:['شکل اوس نه ښکاري','تصویر فعلاً در دسترس نیست','تصویر فی الحال دستیاب نہیں','Structure currently unavailable'],simple:['ساده ۲D شکل؛ فضایي جهتونه نه دي ښودل سوي','شکل سادهٔ دوبعدی؛ آرایش فضایی نمایش داده نشده','سادہ دو بعدی شکل؛ فضائی ترتیب نہیں دکھائی گئی','2D connectivity; stereochemistry omitted'],alcohol:['الکول','الکل','الکحل','Alcohol'],ketone:['کیټون','کتون','کیٹون','Ketone']};
 return '<div class="md-chem-grid md-molecule-grid">'+rows.map(function(r){
  var f=String(r.formula).trim().replace(/[₀₁₂₃₄₅₆₇₈₉]/g,function(n){return '₀₁₂₃₄₅₆₇₈₉'.indexOf(n)}),explicitCid=moleculeCid(r.source),cid=explicitCid||moleculeReference(r.name,f),mass=moleculeMass(f),rec=(window.GHAZALI_MOLECULES||{})[cid],local=moleculeLocal(cid,f);
  var groups={phenolicacid:['فینولي اسید','اسید فنولی','فینولک ایسڈ','Phenolic acid'],alcohol:L.alcohol,ketone:L.ketone,ester:['اسټر','استر','ایسٹر','Ester'],ether:['ایتر','اتر','ایتھر','Ether'],hydrocarbon:['هایدروکاربن','هیدروکربن','ہائیڈروکاربن','Hydrocarbon'],furan:['فوران','فوران','فیوران','Furan']};
  var group=local&&rec&&groups[rec.group]?groups[rec.group][ml]:'';
  if(rec&&rec.formula!==f)cid='';
  var note=['د PubChem مرجع شکل؛ د نمونې فضایي جوړښت نه ثابتوي','ساختار مرجع PubChem؛ آرایش فضایی نمونه را اثبات نمی‌کند','PubChem کا حوالہ جاتی ساخت؛ نمونے کی فضائی ترتیب ثابت نہیں کرتا','PubChem reference structure; not proof of sample stereochemistry'][ml];
  var url=cid?'https://pubchem.ncbi.nlm.nih.gov/compound/'+cid:/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(r.source)?r.source:'';
  var visual=local||(cid?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="'+esc(r.name)+'" src="https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/'+cid+'/PNG?record_type=2d&amp;image_size=300x300" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="md-molecule-placeholder" hidden>'+esc(L.offline[ml])+'</span>':'<span class="md-molecule-placeholder">'+esc(L.missing[ml])+'</span>');
  return '<article class="md-compound md-molecule-card"><strong class="md-molecule-name" dir="auto">'+esc(r.name)+'</strong><div class="md-molecule-visual" dir="ltr">'+visual+'</div>'+(local?'<small class="md-molecule-caption">'+esc(note+' · CID '+cid)+'</small>':'')+'<span class="md-formula" dir="ltr">'+modernFormula(f)+'</span>'+
   (mass?'<div class="md-molecule-meta"><small>'+esc(L.mass[ml])+'</small><b dir="ltr">≈ '+mass+' g/mol</b></div>':'')+
   (group?'<div class="md-molecule-meta"><small>'+esc(L.class[ml])+'</small><b>'+esc(group)+'</b></div>':'')+
   (url?'<a class="md-molecule-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(L.details[ml])+' ↗</a>':r.source?'<p class="md-source">'+esc(r.source)+'</p>':'')+'</article>';
 }).join('')+'</div>';
}
function modernInteractions(items,ml){
 var labels=[["درمل یا ډله","د تعامل ډول","احتمالي اغېز","احتیاط","علمي سرچینه"],["دارو یا گروه","نوع تداخل","اثر احتمالی","احتیاط","منبع علمی"],["دوا یا گروہ","تعامل کی نوعیت","ممکنہ اثر","احتیاط","علمی ماخذ"],["Drug or class","Interaction type","Potential effect","Precaution","Scientific source"]][ml],empty=["د تعاملاتو مستند معلومات لا نه دي ثبت سوي.","اطلاعات مستند تداخلات هنوز ثبت نشده است.","تعاملات کی مستند معلومات ابھی درج نہیں ہوئیں۔","Documented interaction information has not yet been recorded."][ml],rows=[],legacy=[];
 (items||[]).forEach(function(b){String(b.text||'').split(/\n/).forEach(function(line){
  if(!line.trim())return;var p=line.split('|').map(function(x){return x.trim()});
  if(p.length===5&&p[0]&&p[4])rows.push(p);else legacy.push(line);
 })});
 var h=rows.length?'<div class="md-interactions">'+rows.map(function(p){return '<article class="md-compound md-interaction"><div class="md-compound-head"><strong dir="auto">'+esc(p[0])+'</strong></div><dl>'+p.slice(1).map(function(v,i){var val=esc(v);if(i===3&&/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(v))val='<a href="'+esc(v)+'" target="_blank" rel="noopener noreferrer">'+esc(labels[4])+'</a>';return '<div><dt>'+esc(labels[i+1])+'</dt><dd dir="auto">'+(val||'—')+'</dd></div>'}).join('')+'</dl></article>'}).join('')+'</div>':'';
 return h+legacy.map(function(line){return '<p>'+esc(line)+'</p>'}).join('')||'<p class="md-note">'+esc(empty)+'</p>';
}
var MD_ICONS={
 leaf:'<path d="M20 4C9 3 3 9 5 15s12 5 15-11ZM4 20l10-10"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 microscope:'<path d="M6 21h14M10 21v-4m-4-5 4 4h5a5 5 0 0 0 0-10M8 3l5 5-4 4-5-5Z"/>',
 flask:'<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
 chart:'<path d="M3 3v18h18M7 17v-5m5 5V6m5 11v-8"/>',
 molecule:'<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="12" cy="21" r="2"/><path d="m6 7 4 3m8-3-4 3m-2 5v4"/>',
 arrows:'<path d="M3 7h17l-4-4m4 14H3l4 4M20 7l-4 4M3 17l4-4"/>',
 pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M8 13l3 3 5-6"/>',
 pill:'<path d="M5 19a5 5 0 0 1 0-7l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0ZM9 8l7 7"/>',
 warning:'<path d="M12 3 2 21h20L12 3Zm0 6v5m0 3v1"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
 shield:'<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-3Zm-4 9 3 3 5-6"/>',
 box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10"/>',
 book:'<path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/>'
};
var MD_FIELD_ICONS={mhy:'leaf',origin:'globe',part:'leaf',macro:'eye',micro:'microscope',chem:'flask',chem_profile:'chart',molecular_formulas:'molecule',chem_reactions:'arrows',pharmacology:'pulse',clinical:'clipboard',use:'pill',dose:'pill',mzr:'warning',contraindications:'ban',interactions:'arrows',safety:'shield',quality:'clipboard',storage:'box',refs:'book'};
function mdIcon(k){if(k==='nutrition')k='chem_profile';return '<svg class="md-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(MD_ICONS[MD_FIELD_ICONS[k]||k]||MD_ICONS.book)+'</svg>';}


var gkOriginalArabicLabels={"ps":["عربي اصلي متن","عربي متن را اخیستل کېږي…","متن ترلاسه نه سو؛ کړکۍ وتړه او بیا یې خلاصه کړه."],"fa":["متن اصلی عربی","متن عربی در حال دریافت است…","متن دریافت نشد؛ بخش را ببندید و دوباره باز کنید."],"ur":["اصل عربی متن","عربی متن حاصل کیا جا رہا ہے…","متن حاصل نہیں ہوا؛ حصہ بند کر کے دوبارہ کھولیں۔"],"en":["Original Arabic text","Loading Arabic text…","Unable to load the text. Close and reopen this section."]};
function gkOriginalArabicCard(code){
 var l=gkOriginalArabicLabels[lang]||gkOriginalArabicLabels.ps;
 return '<details class="bk-sec bk-original-arabic" id="bk-ibn-arabic" data-bk-sec="1" data-original-code="'+esc(code)+'" data-loading="'+esc(l[1])+'" data-error="'+esc(l[2])+'"><summary>'+esc(l[0])+'</summary><div class="bk-arabic-status" role="status"></div><div class="bk-arabic-body" lang="ar" dir="rtl" hidden></div></details>';
}
async function gkLoadOriginalArabic(el){
 if(!el.open||el.dataset.state==='loading'||el.dataset.state==='loaded')return;
 var code=el.dataset.originalCode,status=el.querySelector('.bk-arabic-status'),body=el.querySelector('.bk-arabic-body');
 if(!code||!status||!body)return;
 el.dataset.state='loading';status.hidden=false;status.textContent=el.dataset.loading;body.hidden=true;
 try{
  var res=await fetch('/v1/entry-original?code='+encodeURIComponent(code),{cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error('original unavailable');
  var data=await res.json();
  if(data.code!==code||data.language!=='ar'||typeof data.full_text!=='string'||!data.full_text.trim())throw Error('invalid original');
  body.textContent=data.full_text;body.hidden=false;status.hidden=true;status.textContent='';el.dataset.state='loaded';
 }catch(e){el.dataset.state='error';status.textContent=el.dataset.error;body.hidden=true;}
}
document.addEventListener('toggle',function(e){var el=e.target;if(el?.matches?.('details.bk-original-arabic'))gkLoadOriginalArabic(el)},true);

// Compact marginalia presentation only; keep every original heading and value.
function gkIbnCompactNote(items,dir){
 const lines=items.map(b=>[b.subtitle,b.text].filter(Boolean).join(': '));
 const other=new Set(['نور نومونه','نام‌های دیگر','نامهای دیگر','نام های دیگر','دیگر نام‌ها','دیگر نام','Other names'].map(gkRefNormalize));
 const names=new Set(['عربي','عربی','بربري','بربری','پښتو','پشتو','فارسي','فارسی','دري','دری','اردو','هندي','هندی','انګلیسي','انګليسي','انگلیسی','انگریزی','یوناني','يوناني','یونانی','لاتین','سنګسکرت','سنسکرت','ترکي','ترکی','عبراني','عبرانی','سریاني','سریانی','Arabic','Berber','Pashto','Persian','Dari','Urdu','Hindi','English','Greek','Latin','Sanskrit','Turkish','Hebrew','Syriac'].map(gkRefNormalize));
 const field=line=>{const m=String(line).match(/^([^:：\n]{1,65})[:：]\s*(.*)$/u);return m&&!/^(https?|ftp)$/i.test(m[1])?{label:m[1],value:m[2],key:gkRefNormalize(m[1])}:null};
 let html='',inNames=false;
 for(let i=0;i<lines.length;i++){
  const line=lines[i],m=field(line);
  if(m&&other.has(m.key)){
   inNames=true;
   html+='<div class="bk-note-other-heading"><strong>'+esc(m.label)+':</strong>'+(m.value?' '+esc(m.value):'')+'</div>';
   continue;
  }
  if(m&&inNames&&names.has(m.key)){
   let value=m.value;
   if(!value&&i+1<lines.length&&!field(lines[i+1]))value=lines[++i];
   html+='<div class="bk-note-name-row"><strong>'+esc(m.label)+':</strong><span>'+esc(value)+'</span></div>';
   continue;
  }
  if(m){
   inNames=false;
   let value=m.value;
   if(!value&&i+1<lines.length&&!field(lines[i+1]))value=lines[++i];
   html+='<p class="bk-note-field" dir="'+dir+'"><strong>'+esc(m.label)+':</strong>'+(value?' '+esc(value):'')+'</p>';
  }else{
   html+='<p class="bk-note-field" dir="'+dir+'">'+esc(line)+'</p>';
  }
 }
 return html;
}

function build(plant,previewRecord,indexOnly){
 var code=plant.taj?.[0]||"",isTaj=/^(?:TM-(?:PL|AN|MN|OL|MF)-\d{4}|T\d+)$/i.test(code);
 var stored=wordDetailLayout.records[code];
 var emptyTaj=isTaj&&!previewRecord&&(indexOnly||!stored);
 var rec=previewRecord||(emptyTaj?{scientific:plant.s||plant.taj?.[2]||"",family:"",names:{},fields:{},name_notes:{},identity_note:{},tables:{}}:stored);
 var F=rec.fields?.[lang]||(emptyTaj?{}:rec.fields?.ps)||{},dir=lang==="en"?"ltr":"rtl",
  LB=wordDetailLayout.labels[lang]||wordDetailLayout.labels.ps,MT=wordDetailLayout.meta[lang]||wordDetailLayout.meta.ps,x=X();
 // Filter only the public rendering copy, never mutate stored editor records.
 F=Object.fromEntries(Object.entries(F).map(function(pair){return [pair[0],gkVisibleBlocks(pair[1])]}).filter(function(pair){return pair[1].length}));
 LB={...LB};
 Object.keys(LB).forEach(function(k){if(typeof LB[k]==='string')LB[k]=LB[k].replace(/\bHistorical\s+/gi,'').replace(/\s*(?:تاریخي|تاریخی)\s*/g,' ').trim();});
 var has=function(k){return !!(F[k]&&F[k].length)};
 var modern=/^MD\d{4,}$/.test(plant.taj[0]), ml=['ps','fa','ur','en'].indexOf(lang);
 var pomReader=modern&&code==='MD0002'&&has('nutrition')?GK_POM_READER[ml]:null,pomSources="",foodDemo=pomReader?GK_FOOD_LAYOUT[ml]:null;
 var modernShared=modern&&!pomReader&&ml>=0&&!indexOnly,modernRefs='';
 var modernFood=modernShared&&(has('nutrition_full')||has('nutrition')||has('nutrition_panel_pending')||['fruit','vegetable','grain'].includes(plant.modernCategory||rec.category));
 var regional=modern&&ml>=0?GK_REGIONAL_FRUIT[code]:null;
 var foodBasis=gkModernFieldText(F.nutrition_basis),modernMizaj=gkModernFieldText(F.mzj);
 var mzHead=['د طب یوناني مزاج','مزاج در طب یونانی','طبِ یونانی کا مزاج','Temperament in Unani medicine'][ml];
 if(modernShared){
  foodDemo={nav:GK_FOOD_LAYOUT[ml].nav};
  modernRefs=gkReferenceList((F.refs||[]).map(function(b){return [b.subtitle,b.text].filter(Boolean).join(': ')}).concat(gkRegionalFruitRefs(regional,ml,code)).filter(Boolean).join('\n'));
 }
 var nameRows=[];try{nameRows=gkEntryNameRows(rec.names?.[lang]||rec.names?.ps||[],lang)}catch(e){}
 if(emptyTaj&&plant.nm?.ur)nameRows=[[{ps:"اردو",fa:"اردو",ur:"اردو",en:"Urdu"}[lang]||"Urdu",plant.nm.ur]];
 

 /* lean output used only for full-text search indexing */
 if(window.__bkLean){
  return '<div>'+nameRows.map(function(r){return '<p>'+esc(r[0])+" "+esc(r[1])+'</p>'}).join("")+
   Object.keys(F).map(function(k){return '<div data-field="'+k+'"><h3>'+esc((modern&&MODERN_FIELDS[k]?MODERN_FIELDS[k][ml]:LB[k])||k)+'</h3>'+paras(F[k],dir)+'</div>'}).join("")+'</div>';
 }

 var idx=H.indexOf(plant),isFav=idx>-1&&fav.indexOf(idx)>-1;
 var name=previewRecord?rec.name[lang]:herbDisplay(plant),sci=rec.scientific||"",fam=rec.family||"";
 var chapters=[],ibnNoteRefs="";
 var ibn=/^IB(?:-[TAMOFS])?\d{4,}$/.test(plant.taj[0]);
 if(ibn){
  var fullLabel=["بشپړ متن","متن کامل","مکمل متن","Full text"][ml];
  var missing=["بشپړ متن لا نه دئ ثبت سوی.","متن کامل هنوز ثبت نشده است.","مکمل متن ابھی درج نہیں ہوا۔","Full text has not yet been entered."][ml];
  var noteLabel=["حاشیه","حاشیه","حاشیہ","Marginal note"][ml];
  var splitIbn=function(blocks){
   var parts={body:[],note:[]},inNote=false;
   (blocks||[]).forEach(function(b){
    var subtitle=String(b.subtitle||"").trim(),isMarker=gkIbnNoteHeading;
    if(isMarker(subtitle)){inNote=true;subtitle=""}
    String(b.text||"").split(/\r?\n/).forEach(function(line){
     var t=line.trim();if(!t)return;
     var m=t.match(/^علم[یي]\s+حاش[یي][هېہ]\s*[:：]\s*(.*)$/u);
     if(isMarker(t)||m){if(!inNote&&/^[\sـ_\-–—]+$/u.test(parts.body.at(-1)?.text||''))parts.body.pop();inNote=true;t=m?m[1].trim():'';if(!t)return}
     parts[inNote?"note":"body"].push({text:t,subtitle:subtitle});subtitle="";
    });
   });return parts;
  };
  var parts=splitIbn(F.full_text),noteDir=dir,noteLang=lang;
  if(!parts.note.length&&lang!=="ps"){parts.note=splitIbn(gkVisibleBlocks(rec.fields?.ps?.full_text)).note;noteDir="rtl";noteLang="ps"}
  var renderIbn=function(items,d,isNote){var src=null;
   if(isNote){var at=items.findIndex(function(b){return gkRefHeading(b.text)||gkRefHeading(b.subtitle)});if(at>=0){var first=items[at],joined=items.slice(at).map(function(b){return (b.subtitle?b.subtitle+": ":"")+b.text}).join("\n");src=gkReferenceSection(joined);if(src){items=items.slice(0,at);ibnNoteRefs=src.html;}}}
   if(isNote)return gkIbnCompactNote(items,d);
   return items.map(function(b){
   var t=b.text,m=isNote?t.match(/^([^:：\n]{1,36})[:：]\s*(.*)$/u):null;
   if(m&&/^(?:https?|ftp)$/i.test(m[1]))m=null;
   return '<p dir="'+d+'">'+(b.subtitle?'<strong>'+esc(b.subtitle)+'</strong> ':'')+(m?'<strong>'+esc(m[1])+':</strong> '+esc(m[2]):esc(t))+'</p>';
  }).join("")};
  var body=renderIbn(parts.body,dir,false),note=renderIbn(parts.note,noteDir,true),safety=paras(F.safety,dir);
  if(body||safety)chapters.push({id:"bk-c1",t:[fullLabel,fullLabel],html:'<div class="bk-ed">'+body+'</div>'+(safety?'<div class="bk-warn">'+safety+'</div>':'')});
  if(plant.hasOriginalArabic===true&&!indexOnly&&!previewRecord)chapters.push({id:"bk-ibn-arabic",t:[(gkOriginalArabicLabels[lang]||gkOriginalArabicLabels.ps)[0]],originalArabic:true});
  if(note)chapters.push({id:"bk-ibn-note",t:[noteLabel,noteLabel],html:'<div class="bk-ed bk-ibn-note" dir="'+noteDir+'" lang="'+noteLang+'">'+note+'</div>'});
 }else if(modern&&(pomReader||modernFood||has("nutrition"))){
  var foodLabels={
   a:["پېژندنه او موسم","شناخت و فصل","پہچان اور موسم","Identification & season"],
   b:["خوراکي برخه او استعمال","بخش خوراکی و کاربرد","خوردنی حصہ اور استعمال","Edible part & use"],
   c:["غذایي ارزښت","ارزش غذایی","غذائی قدر","Nutrition"],
   d:["ساتنه او پاکوالی","نگهداری و پاکیزگی","ذخیرہ اور صفائی","Storage & handling"],
   e:["سرچینې","منابع","حوالے","Sources"]
  };
  var foodChapter=function(id,k,ico,body){if(body)chapters.push({id:id,icon:ico,t:[foodLabels[k][ml],foodLabels[k][ml]],html:body})};
  var pom=pomReader?GK_POM_LOWER[ml]:null;
  var regionalUnani='';
  if(regional){
   var m=GK_POM_MIZAJ[ml], pending=['مزاج لا نه دی ثبت سوی.','مزاج هنوز ثبت نشده است.','مزاج ابھی درج نہیں ہوا۔','Temperament has not been recorded yet.'][ml];
   var u=paras(F.mzj,dir)||(pomReader?'<p>'+esc(m.note)+'</p>'+pomRows(m.rows):'');
   regionalUnani='<details id="bk-food-mizaj" class="gk-fruit-unani" style="margin-block-start:.5rem"><summary>'+esc(mzHead)+'</summary>'+(u||'<p>'+esc(pending)+'</p>')+'</details>';
  }
  var foodRefs=(F.refs||[]).map(b=>[b.subtitle,b.text].filter(Boolean).join(': ')).concat(gkRegionalFruitRefs(regional,ml,code)).filter(Boolean).join('\n');
  if(pom){
   var mizaj=GK_POM_MIZAJ[ml],micro=foodRoleRows(code,ml);
   [["benefits",pomReader.benefits],["eating",pomReader.eating],["forms",pomReader.forms],["temperament",mizaj.label],["a",pom.identity],["d",pom.store]].forEach(function(pair){foodLabels[pair[0]]=Array(4).fill(pair[1])});
   foodChapter('bk-food-nutrition','c','flask',foodNutrition(F.nutrition,ml,pomReader,micro));
   foodChapter('bk-food-benefits','benefits','heart',foodNutrientRoles(micro,ml,pomReader));
   foodChapter('bk-food-eating','b','leaf',gkRegionalFruitCard(code,regional,ml,regionalUnani,F));
   foodChapter('bk-food-forms','forms','leaf',pomRows(pom.forms));
   foodChapter('bk-food-identity','a','globe',foodDemoVarieties(foodDemo,pom));
   foodChapter('bk-food-storage','d','box',pomStorage(pom.steps));
   var world=GK_POM_WORLD[ml];
   foodLabels.world=Array(4).fill(world[0]);
   foodChapter('bk-food-world','world','globe',pomWorld(world,ml));
   var extra=GK_POM_LINKS.map(function(url,i){return pom.sources[i]+': '+url}).concat([GK_MICRO_ROLE_CREDIT[ml]+': '+GK_MICRO_ROLE_SOURCE, ['خوراکي فایبر','فیبر غذایی','غذائی ریشہ','Dietary fibre'][ml]+': '+GK_POM_EDUCATION[2]],mizaj.rows.map(function(r,i){return 'تاج‌المفردات · '+r[0]+' · '+['TM-PL-0051','TM-PL-0049','TM-PL-0053'][i]+' ('+['9–11','12','11–12'][i]+')'}).concat([world[3]+': '+GK_POM_WORLD_SOURCE,mizaj.credit]));
   pomSources=gkReferenceList((foodRefs?foodRefs+'\n':'')+extra.filter(function(x){var at=x.indexOf('https://');return at<0||!foodRefs.includes(x.slice(at))}).join('\n'));
  }else{
   var textBy=function(field){return gkModernFieldText(F[field]);};
   var worldRaw=textBy('cultivation_stats'),origin=textBy('origin'),use=textBy('use');
   if(worldRaw&&origin.includes(worldRaw))origin=origin.replace(worldRaw,'').trim();
   if(modernMizaj&&origin.includes(mzHead+': '+modernMizaj))origin=origin.replace(mzHead+': '+modernMizaj,'').trim();
   var raw=F.nutrition_full||F.nutrition||F.nutrition_panel_pending, nv=gkModernNutrientRows(raw);
   var secondary=gkModernNutrientRows(F.nutrition_secondary),roles=gkModernFoodRoles(nv,F.nutrient_functions,ml);
   var input=use.split(/\r?\n+/);
   // First-batch manuscripts duplicate generated numbers and role summaries in the use field.
   // Only remove those mechanically duplicated paragraphs if their own data panels are present.
   if(input.length>1&&nv.length&&foodBasis){
    var prefix=gkModernNutritionBasis('',ml);
    var altText=textBy('food_forms');
    var coreRoles=new Set(roles.map(function(r){return r[3]}));
    input=input.filter(function(t,i){
     var clean=t.trim();
     if(!i)return true;
     if(clean===altText&&secondary.length)return false;
     if(clean.startsWith(prefix+' (')&&clean.includes(foodBasis.replace(/[.۔]+$/,'')))return false;
     if(clean&&clean.split(/\r?\n/).every(function(line){return coreRoles.has(line.trim())}))return false;
     return true;
    });
   }
   var foodCopy=input.join('\n\n').trim();
   foodLabels.benefits=[GK_POM_READER[0].benefits,GK_POM_READER[1].benefits,GK_POM_READER[2].benefits,GK_POM_READER[3].benefits];
   foodLabels.forms=['د خوراک بله بڼه','شکل دیگر خوراک','خوراک کی دوسری صورت','Another food form'];
   foodLabels.temperament=GK_POM_MIZAJ.map(function(v){return v.label});
   foodLabels.world=['په نړۍ کي تولید','تولید در جهان','دنیا میں پیداوار','Production worldwide'];
   foodChapter('bk-food-nutrition','c','flask',gkModernFoodChart(nv,ml,foodBasis,'primary',roles.map(function(r){return r[0]})));
   foodChapter('bk-food-benefits','benefits','heart',gkModernFoodRoleCards(roles,ml));
   foodChapter('bk-food-edible','b','leaf',regional?gkRegionalFruitCard(code,regional,ml,regionalUnani,F):paras(foodCopy?[{text:foodCopy}]:F.part,dir));
   foodChapter('bk-food-forms','forms','nutrition',secondary.length?gkModernFoodChart(secondary,ml,textBy('nutrition_secondary_basis'),'secondary'):paras(F.food_forms,dir));
   foodChapter('bk-food-identity','a','globe',pomRows([[['پېژندنه','شناخت','پہچان','Identification'][ml],textBy('mhy')], [ ['سیمه او موسم','منطقه و فصل','علاقہ اور موسم','Region and season'][ml],origin]].filter(function(r){return r[1]})));
   foodChapter('bk-food-storage','d','box',paras(F.storage,dir)+paras(F.mzr,dir));
   foodChapter('bk-food-world','world','globe',gkModernProduction(F.cultivation_stats,ml));
   if(!modernShared)foodChapter('bk-food-sources','e','book',gkReferenceList(foodRefs));
  }
 }else if(modern){
  MODERN_GROUPS.forEach(function(g,i){
   var cards=g[1].map(function(k){
    if(modernShared&&k==='refs')return '';
    var content=k==='chem_profile'?modernChemHtml(F[k],ml,F.molecular_formulas):k==='molecular_formulas'?modernMolecules(F[k],F.chem_profile,ml):k==='interactions'?(has(k)?modernInteractions(F[k],ml):''):k==='refs'?gkReferenceList((F[k]||[]).map(b=>[b.subtitle,b.text].filter(Boolean).join(': ')).join('\n')):paras(F[k],dir);
    if(!content)return '';
    return '<article class="md-field md-field-'+k+'" data-field="'+k+'"><h3>'+mdIcon(k)+esc(MODERN_FIELDS[k][ml])+'</h3><div class="md-field-body">'+content+'</div></article>';
   }).join('');

   if(cards)chapters.push({id:'bk-c'+(i+1),icon:['leaf','flask','pill','shield','box','book'][i],t:[g[0][ml],g[0][ml]],html:'<div class="md-fields">'+cards+'</div>'});
  });
 }else{
 /* chapter 1: identity / origin */
 (function(){
  var body=paras(F.mhy,dir);if(body)body=body.replace("<p ",'<p class="bk-dropcap" ');
  var li="";
  li+=lead(LB.origin,paras(F.origin,dir));
  li+=lead(LB.color,paras(F.color,dir));
  var idn=rec.identity_note&&rec.identity_note[lang];if(gkAbsent(idn))idn="";
  var sn=(idn?"<p>"+esc(idn)+"</p>":"")+paras(F.source_note,dir);
  li+=lead(LB.source_note,sn);
  var h=(body?'<div class="bk-ed">'+body+'</div>':"")+(li?'<ul class="bk-list bk-ed">'+li+'</ul>':"");
  if(h)chapters.push({id:"bk-c1",t:x.c1,html:h});
 })();

 /* chapter 2: temperament, harms, corrective, substitute, dose */
 (function(){
  var rows="";
  ["mzj","mzr","msl","bdl","dose"].forEach(function(k){
   if(k==="mzr"){
    if(has(k))rows+='<div class="bk-row" data-field="'+k+'"><span class="bk-k">'+esc(LB[k])+'</span><div class="bk-v">'+paras(F[k],dir)+'</div></div>';
    return;
   }
   if(has(k))rows+='<div class="bk-row" data-field="'+k+'"><span class="bk-k">'+esc(LB[k])+'</span><span class="bk-v">'+(has(k)?rowVal(F[k]):"")+'</span></div>';
  });
  if(rows)chapters.push({id:"bk-c2",t:x.c2,html:'<div class="bk-rows">'+rows+'</div>'});
 })();

 /* chapter 3: traditional use */
 (function(){
  var li="";
  ["khs","benefit","use","experience","history","notes"].forEach(function(k){li+=lead(LB[k],paras(F[k],dir))});
  if(li)chapters.push({id:"bk-c3",t:x.c3,html:'<ul class="bk-list bk-ed">'+li+'</ul>'});
 })();

 /* chapter 4: chemistry and preparations */
 (function(){
  var chem="",table=(rec.tables&&rec.tables[lang])||null;
  if(has("chem")||table){
   chem=(rec.chemistry_science&&rec.chemistry_science[lang])?detailChemistry(rec):paras(F.chem,dir);
   if(table)chem+='<h4>'+esc(table.title)+'</h4><p class="bk-note">'+esc(table.note)+'</p><div class="bk-tbl-wrap"><table class="bk-tbl"><tbody>'+
    table.rows.map(function(r){return '<tr><th scope="row">'+esc(r[0])+'</th><td dir="ltr">'+esc(r[1])+'</td></tr>'}).join("")+'</tbody></table></div>';
  }
  var h="",rows=parseChart(F.chart);
  if(!rows.length&&SEED[plant.taj[0]]&&SEED[plant.taj[0]][lang])rows=parseChart([{text:SEED[plant.taj[0]][lang]}]);
  if(rows.length)h+=chartHtml(rows,x);
  /* The legacy chem text remains in stored records, but the chart is the sole visible chemistry card. */
  var comp=lead(LB.compounds,paras(F.compounds,dir));
  if(comp)h+='<ul class="bk-list bk-ed">'+comp+'</ul>';
  if(h)chapters.push({id:"bk-c4",t:x.c4,html:h});
 })();

 /* chapter 5: entry-specific cautions only */
 (function(){
  var li="";
  ["poison_signs","poison_treatment","excretion","safety"].forEach(function(k){li+=lead(LB[k],paras(F[k],dir))});
  if(li)chapters.push({id:"bk-c5",t:x.c5,html:'<div class="bk-warn"><div class="bk-warn-h">'+svg("warn")+'<span>'+esc(x.warn)+'</span></div><ul class="bk-list">'+li+'</ul></div>'});
 })();

 }
 if((modernShared||pomReader)&&!regional){
  const mizaj=GK_POM_MIZAJ[ml];
  const legacy=pomReader?'<p class="gk-pom-mizaj-note">'+esc(mizaj.note)+'</p>'+pomRows(mizaj.rows):'';
  const pending=['مزاج لا نه دی ثبت سوی.','مزاج هنوز ثبت نشده است.','مزاج ابھی درج نہیں ہوا۔','Temperament has not been recorded yet.'][ml];
  const body=paras(F.mzj,dir)||legacy||'<p class="gk-pom-mizaj-note">'+esc(pending)+'</p>';
  chapters.push({id:'bk-food-mizaj',icon:'book',t:[mzHead,mzHead],html:body});
 }
 /* names + photos */
 var hasNames=nameRows.length||!gkAbsent(rec.name_notes?.[lang]);
 var names=hasNames?'<section id="bk-names" class="bk-names" data-bk-sec="1"><div class="bk-names-head"><h3 class="bk-serif">'+esc(x.other)+'</h3></div>'+
  (nameRows.length?'<div class="bk-grid">'+nameRows.map(function(r,i){return '<div class="bk-cell"'+(!modern&&i>=4?' hidden style="display:none" data-bk-extra="1"':'')+'><small>'+esc(r[0])+'</small><strong dir="auto">'+esc(r[1])+'</strong></div>'}).join("")+'</div>'+(!modern&&nameRows.length>4?'<button type="button" class="bk-chip" style="display:block;margin:12px auto 0" aria-expanded="false" onclick="var b=this,e=b.getAttribute(\'aria-expanded\')!==\'true\';b.parentElement.querySelectorAll(\'[data-bk-extra]\').forEach(function(n){n.hidden=!e;n.style.display=e?\'\':\'none\'});b.setAttribute(\'aria-expanded\',String(e));b.textContent=e?b.dataset.less:b.dataset.more" data-more="'+esc(({ps:"نور وښیه",fa:"بیشتر نشان بده",ur:"مزید دکھائیں",en:"Show more"})[lang]||"Show more")+'" data-less="'+esc(({ps:"لږ وښیه",fa:"کمتر نشان بده",ur:"کم دکھائیں",en:"Show less"})[lang]||"Show less")+'">'+esc(({ps:"نور وښیه",fa:"بیشتر نشان بده",ur:"مزید دکھائیں",en:"Show more"})[lang]||"Show more")+'</button>':'')
   :'')+
  (!gkAbsent(rec.name_notes?.[lang])?'<p class="bk-note">'+esc(rec.name_notes[lang])+'</p>':"")+'</section>':'';

 var hasPhoto=false;
 try{var ph=window.HERB_PHOTOS&&window.HERB_PHOTOS[plant.taj[0]];hasPhoto=!!(ph&&PH_KEYS.some(function(k){return ph[k]}))}catch(e){}
 const cutout=pomReader?'/data/md0002-fruit.png':modernShared&&Object.hasOwn(GK_FOOD_CUTOUTS,code)?GK_FOOD_CUTOUTS[code]:'';
 var fig=hasPhoto?'<div class="bk-photos">'+stagePhotoSlots(false,plant)+'</div>'
  :cutout?'<figure class="bk-plate gk-food-hero gk-pom-cutout'+(pomReader?'':' gk-food-leaf-cutout')+'"><img width="'+(pomReader?720:480)+'" height="'+(pomReader?480:320)+'" src="'+cutout+'" alt="'+esc(name)+'" fetchpriority="high" decoding="async"></figure>'
  :ibn||modernShared?'':'<figure class="bk-plate"><div class="bk-svgbox">'+plate(sci,name)+'</div><figcaption>'+(sci?'<em>'+esc(sci)+'</em>':'')+'</figcaption></figure>';

 /* references */
 var refs="";try{if(!previewRecord)refs=librarySource(plant).replace(/<h3>.*?<\/h3>/,"")}catch(e){}
 try{if(gkRefSafeUrl(plant.link))refs+='<p><a href="'+esc(plant.link)+'" target="_blank" rel="noopener noreferrer">'+esc((typeof GK_ENTRY_VERIFY_LABEL!=="undefined"&&GK_ENTRY_VERIFY_LABEL[lang])||plant.link)+'</a></p>'}catch(e){}
 if(!modern&&has("refs"))refs+=gkReferenceList(F.refs.map(b=>[b.subtitle,b.text].filter(Boolean).join(": ")).join("\n"));
 var refsHtml=ibn?'<footer id="bk-refs" class="bk-refs bk-ibn-refs" data-bk-sec="1"><details><summary>'+esc(x.refs[0])+'</summary><div class="bk-ibn-ref-body">'+ibnNoteRefs+'<div class="bk-ibn-book-ref">'+refs+'</div></div></details></footer>':'<footer id="bk-refs" class="bk-refs" data-bk-sec="1"><h3 class="bk-serif">'+esc(x.refs[1])+'</h3>'+refs+'</footer>';

 if(pomReader)refsHtml='<footer id="bk-refs" class="bk-refs gk-pom-refs" data-bk-sec="1"><details><summary>'+esc(pomReader.refs)+'</summary><div>'+pomSources+refs+'</div></details></footer>';
 if(modernShared)refsHtml=modernRefs||refs?'<footer id="bk-refs" class="bk-refs gk-pom-refs" data-bk-sec="1"><details><summary>'+esc(x.refs[0])+'</summary><div>'+modernRefs+refs+'</div></details></footer>':'';

 /* nav chips */
 var jumpChip=function(id,label,on){return '<button type="button" class="bk-chip'+(on?' on':'')+'" data-t="'+id+'" onclick="bkJump(\''+id+'\')">'+esc(label)+'</button>'};
 var chips='';
 if(pomReader){
  ['bk-food-overview','bk-food-nutrition','bk-food-benefits','bk-food-identity'].forEach(function(id,i){chips+=jumpChip(id,foodDemo.nav[i],i===0)});
  if(regional){var c=chapters.find(function(c){return c.id==='bk-food-eating'});if(c)chips+=jumpChip(c.id,c.t[0],false);}
  if(!regional)chips+=jumpChip('bk-food-mizaj',mzHead,false);
 }else if(modernShared){
  chips=jumpChip('bk-food-overview',foodDemo.nav[0],true);
  chapters.forEach(function(c){chips+=jumpChip(c.id,c.t[0],false)});
  if(refsHtml)chips+=jumpChip('bk-refs',x.refs[0],false);
 }else{
  if(hasNames)chips=jumpChip('bk-names',x.other,true);
  chapters.forEach(function(c){chips+=jumpChip(c.id,c.t[0],false)});
  chips+=jumpChip('bk-refs',x.refs[0],false);
 }

 var secs=chapters.map(function(c,i){
  if(foodDemo)return foodDemoCard(c);
  if(c.originalArabic)return gkOriginalArabicCard(code);
  return '<section id="'+c.id+'" class="bk-sec" data-bk-sec="1"><div class="bk-sec-head"><small>'+esc(ibn?"":modern?String(i+1).padStart(2,'0'):x.ords[i]||"")+'</small><h2 class="bk-serif">'+(modern?mdIcon(c.icon):'')+esc(c.t[1])+'</h2></div>'+c.html+'</section>';
 }).join(modern?'':divider());

 var paper=ls("gk_bkpaper")||(typeof th!=="undefined"&&th==="night"?"night":"day");
 var fs=+ls("gk_bkfs")||17;if(fs<14||fs>23)fs=17;
 return '<div class="bk'+(modern?' md-monograph':ibn?' ibn-reader':'')+(foodDemo?' gk-pom-reader':'')+'" dir="'+dir+'" lang="'+lang+'" data-paper="'+paper+'" data-i="'+idx+'" style="--bk-fs:'+fs+'px">'+
  '<header class="bk-head"><div class="bk-bar"><div class="bk-left">'+
   '<button type="button" class="bk-btn bk-back" onclick="bkBack()" aria-label="'+esc(x.aBack)+'">'+svg("back")+'</button>'+
   '<div class="bk-ttl"><h1>'+esc(name)+(modern||ibn?'':' — '+esc(x.booklet))+'</h1><p>'+esc(t().title)+'</p></div></div>'+
   '<div class="bk-ctl"><div class="bk-sz"><button type="button" onclick="bkFont(-1)" aria-label="'+esc(x.aSm)+'">'+esc(x.fm)+'</button><span id="bk-fsb">'+fs+'</span><button type="button" onclick="bkFont(1)" aria-label="'+esc(x.aLg)+'">'+esc(x.fp)+'</button></div>'+
   '<button type="button" class="bk-btn" onclick="bkPaper()" aria-label="'+esc(x.aTheme)+'">'+svg("moon","bk-moon")+svg("sun","bk-sun")+'</button>'+
   '<button type="button" class="bk-btn bk-fav'+(isFav?" on":"")+'" onclick="bkFav()" aria-label="'+esc(x.aFav)+'">'+svg("heart")+'</button>'+
   '<button type="button" class="bk-btn" onclick="bkShare()" aria-label="'+esc(x.aShare)+'">'+svg("share")+'</button></div></div>'+
   '<nav class="bk-nav" aria-label="'+esc(x.aNav)+'">'+chips+'</nav><div class="bk-prog" aria-hidden="true"><i></i></div></header>'+
  '<main class="bk-main">'+(foodDemo?foodDemoOverview(name,sci,fam,fig)+secs+names+refsHtml:
'<section class="bk-title"><span class="bk-badge">'+esc(ibn?libraryBooks.ibn[lang]:modern?libraryBooks.modern[lang]:x.badge)+' · '+esc(x.code)+': '+esc(plant.taj[0])+'</span>'+
   '<h2 class="bk-serif">'+esc(name)+'</h2>'+
   (sci||fam?'<p class="bk-sci" dir="ltr">'+(sci?esc(sci):"")+(sci&&fam?" — ":"")+(fam?esc((['کورنۍ','تیره','خاندان','Family'][ml]||'Family'))+': <b>'+esc(fam)+'</b>':"")+'</p>':"")+'</section>'+
   (previewRecord?'<article class="md-field md-warning" role="note"><h3>'+esc(previewRecord.warning[lang])+'</h3><p><a href="../index.html">'+esc(x.aBack)+'</a></p></article>':'')+fig+names+(modern?'':divider())+secs+refsHtml)+'</main></div>';
}


/* new dashboard field "chart": register it so imported/edited data is accepted */
try{
 var LO=wordDetailLayout,CL={ps:"د اجزاوو چارټ",fa:"نمودار اجزا",ur:"اجزا کا چارٹ",en:"Constituents chart"};
 if(LO.order.indexOf("chart")<0)LO.order.push("chart");
 ["ps","fa","ur","en"].forEach(function(l){if(LO.labels&&LO.labels[l]&&!LO.labels[l].chart)LO.labels[l].chart=CL[l]});
 Object.keys(LO.records).forEach(function(c){var r=LO.records[c];["ps","fa","ur","en"].forEach(function(l){if(r.fields&&r.fields[l]&&!r.fields[l].chart)r.fields[l].chart=[]})});
}catch(e){}

/* ---------- hook into the app ---------- */
var _bkOrig=wordOrderedPlantDetails;
wordOrderedPlantDetails=function(plant,indexOnly){try{return build(plant,null,indexOnly)}catch(e){try{console.warn("book design fallback",e)}catch(_){}return _bkOrig(plant,indexOnly)}};

var _ck0=contentKey;
contentKey=function(p){window.__bkLean=1;try{return _ck0.apply(this,arguments)}finally{window.__bkLean=0}};
try{_ck={}}catch(e){}

/* ---------- interactions ---------- */
function root(){return document.querySelector("#app .bk")}
window.bkBack=function(){goBack()};
window.bkShare=function(){var b=root();if(b&&b.dataset.i!=="-1")shareHerb(+b.dataset.i)};
window.bkJump=function(id){
 var el=document.getElementById(id),b=root();if(!el||!b)return;
 if(el.matches("details.bk-original-arabic")){el.open=true;gkLoadOriginalArabic(el);}
 if(el.matches('details.gk-pom-card'))el.open=true;
 if(el.matches(".bk-ibn-refs")){var details=el.querySelector("details");if(details)details.open=true;}
 var hd=b.querySelector(".bk-head"),y=el.getBoundingClientRect().top+window.scrollY-(hd?hd.getBoundingClientRect().height:0)-8;
 window.scrollTo({top:Math.max(0,y),behavior:"smooth"});
};
window.bkFont=function(step){
 var b=root();if(!b)return;
 var cur2=parseInt(getComputedStyle(b).getPropertyValue("--bk-fs"),10)||17,n=cur2+step,x=X();
 if(n<14||n>23){try{toast(step>0?x.max:x.min)}catch(e){}return}
 b.style.setProperty("--bk-fs",n+"px");ls("gk_bkfs",String(n));
 var s=document.getElementById("bk-fsb");if(s)s.textContent=n;
 try{toast(x.size+n+"px")}catch(e){}
};
window.bkPaper=function(){
 var b=root();if(!b)return;
 var night=b.getAttribute("data-paper")!=="night";
 b.setAttribute("data-paper",night?"night":"day");ls("gk_bkpaper",night?"night":"day");
 try{toast(night?X().night:X().day)}catch(e){}
};
window.bkChem=function(btn){
 var b=root();if(!b)return;
 [].forEach.call(b.querySelectorAll(".bk-crow"),function(r){r.classList.toggle("on",r===btn)});
 var box=document.getElementById("bk-cbox");if(!box)return;
 box.innerHTML=chemBox({n:btn.getAttribute("data-n"),v:btn.getAttribute("data-v"),d:btn.getAttribute("data-d")},X());
};
window.bkFav=function(){
 var b=root();if(!b)return;var i=+b.dataset.i;if(!(i>-1))return;
 var j=fav.indexOf(i);if(j>-1)fav.splice(j,1);else fav.push(i);
 sv("gk_fav",JSON.stringify(fav));
 var btn=b.querySelector(".bk-fav");if(btn)btn.classList.toggle("on",j===-1);
 try{toast(j===-1?X().favOn:X().favOff)}catch(e){}
};

var ticking=false;
function onScroll(){
 var b=root();if(!b)return;
 var st=window.scrollY||document.documentElement.scrollTop||0,mx=document.documentElement.scrollHeight-window.innerHeight;
 var pct=mx>0?Math.min(100,Math.max(0,st/mx*100)):100;
 var bar=b.querySelector(".bk-prog i");if(bar)bar.style.width=pct+"%";
 var hd=b.querySelector(".bk-head"),off=(hd?hd.getBoundingClientRect().height:0)+30,act=null;
 [].forEach.call(b.querySelectorAll("[data-bk-sec]"),function(s){if(s.getBoundingClientRect().top<=off)act=s.id});
 if(mx>0&&st>=mx-4)act="bk-refs";
 if(b.classList.contains('gk-pom-reader')){
  act=({'bk-food-overview':'bk-food-overview','bk-food-nutrition':'bk-food-nutrition','bk-food-benefits':'bk-food-benefits','bk-food-eating':'bk-food-benefits','bk-food-forms':'bk-food-benefits','bk-food-mizaj':'bk-food-benefits','bk-food-identity':'bk-food-identity','bk-food-storage':'bk-food-identity','bk-names':'bk-food-identity','bk-refs':'bk-food-identity'})[act]||'bk-food-overview';
 }else if(!act)act="bk-names";
 [].forEach.call(b.querySelectorAll(".bk-chip"),function(c){
  var on=c.getAttribute("data-t")===act;
  if(on!==c.classList.contains("on")){c.classList.toggle("on",on);if(on){var n=c.parentNode;try{n.scrollTo({left:c.offsetLeft-n.clientWidth/2+c.clientWidth/2,behavior:"smooth"})}catch(e){}}}
 });
}
window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll()})}},{passive:true});

function init(){
 var a=document.getElementById("app");if(!a)return;
 if(a.querySelector(".bk")){a.classList.add("bkpage");fonts();
  // Modern monographs use the scientific chapters directly, without traditional classification chips.
  if(!a.querySelector(".bk.md-monograph")){
   try{var g=glanceRow(H[cur]);var nm=a.querySelector("#bk-names");if(g&&nm&&!a.querySelector(".glance"))nm.after(g)}catch(e){}
  }
  onScroll();
 }
}

/* Isolated design preview: never inserted into H, wordDetailLayout or Firebase. */
var MD_DEMO_ROWS={"mhy":["څوکلن خوشبویه بوټی؛ د Lamiaceae کورنۍ. د نوعې دقیق تشخیص لا مقابلې ته اړتیا لري.","گیاه معطر چندساله از خانواده نعناعیان؛ تشخیص دقیق نیازمند تطبیق است.","خوشبودار بارہماسی پودا، خاندان Lamiaceae؛ درست شناخت کی تطبیق باقی ہے.","Aromatic perennial in Lamiaceae; precise identity criteria await verification."],"origin":["جغرافیایي اصل، اوسنی خپرېدنه او د افغانستان د کرنې شواهد جلا ثبت کړئ.","خاستگاه، پراکندگی و شواهد کشت افغانستان جدا ثبت شود.","آبائی علاقہ، پھیلاؤ اور افغانستان میں کاشت کے شواہد الگ درج کریں۔","Record native range, current distribution and Afghan cultivation evidence separately."],"part":["وچي پاڼي؛ اسانسي غوړي د ګل لرونکي هوايي برخو څخه جلا تعریف کړئ.","برگ خشک؛ اسانس اندام هوایی گلدار جدا تعریف شود.","خشک پتے؛ پھول دار فضائی حصوں کا تیل الگ بیان کریں۔","Dried leaf; define essential oil from flowering aerial parts separately."],"macro":["د پاڼي شکل، څنډې، رګونه، رنګ او بوی؛ دقیق معیارونه وروسته تاییدېږي.","شکل، حاشیه، رگبرگ، رنگ و بو؛ معیار دقیق نیازمند تأیید است.","پتے کی شکل، کنارے، رگیں، رنگ اور بو؛ معیار کی تصدیق باقی ہے۔","Leaf shape, margins, veins, colour and odour; exact criteria pending."],"micro":["د سطحي حجرو، تنفسي سوریو، غدوي او غیرغدوي وېښتانو او پوډر نښې ثبت کړئ؛ نوعه او اندازه لا نه دي تایید سوي.","سلول‌های اپیدرم، روزنه‌ها، کرک غده‌ای و غیرغده‌ای و نشانه‌های پودر؛ نوع و اندازه هنوز تأیید نشده‌اند.","سطحی خلیات، روزن، غدودی و غیرغدودی بال اور سفوف کی نشانیاں؛ قسم اور جسامت کی تصدیق باقی ہے۔","Record epidermal cells, stomata, glandular and non-glandular trichomes and powder markers; exact types and dimensions pending."],"chem":["په اسانسي غوړیو کي مهم مرکبات منتول او منتون دي.","منتول و منتون از اجزای عمده اسانس‌اند.","اسینشل آئل کے اہم مرکبات مینتھول اور مینتھون ہیں۔","Menthol and menthone are major essential-oil constituents."],"chem_reactions":["د پېژندني ازموینې، TLC او د تعامل شرایط د معتبرې طریقې له مخې ثبت کړئ.","آزمون‌های شناسایی، TLC و شرایط واکنش طبق روش معتبر ثبت شود.","شناختی آزمائشیں، TLC اور تعامل کی شرائط معتبر طریقے سے درج کریں۔","Record identity tests, TLC and reaction conditions from validated methods."],"pharmacology":["د اغېز میکانیزم، تجربوي ماډل او د شواهدو کچه جلا ثبت کړئ.","سازوکار اثر، مدل آزمایش و سطح شواهد جدا ثبت شود.","طریقۂ اثر، تجرباتی ماڈل اور شواہد کی سطح الگ درج کریں۔","Distinguish mechanisms, experimental models and evidence level."],"clinical":["کلینیکي څېړنه، ګډونوال، پایله او محدودیتونه؛ د پاڼي او غوړیو شواهد جلا کړئ.","مطالعه بالینی، شرکت‌کنندگان، نتیجه و محدودیت؛ شواهد برگ و اسانس جدا شود.","طبی تحقیق، شرکاء، نتائج اور حدود؛ پتے اور تیل کے شواہد الگ رکھیں۔","Record clinical study design, participants, outcomes and limitations; distinguish leaf from oil."],"use":["د پاڼي او اسانسي غوړیو تایید سوی یا دودیز استعمال جلا ولیکئ؛ لا نهایي سوی نه دئ.","کاربرد تأییدشده یا سنتی برگ و اسانس جدا؛ هنوز نهایی نشده است.","پتے اور تیل کے منظور شدہ یا روایتی استعمال الگ؛ حتمی نہیں۔","Separate authorized and traditional indications for leaf and oil; not finalized."],"dose":["د درملو بڼه، عمر، لاره، مقدار او موده د رسمي سند مطابق؛ فعلاً مقدار نه ټاکل کېږي.","شکل دارو، سن، راه مصرف، مقدار و مدت مطابق سند رسمی؛ فعلاً بدون مقدار.","دوا کی شکل، عمر، طریقہ، مقدار اور مدت سرکاری دستاویز کے مطابق؛ فی الحال مقدار نہیں۔","Specify formulation, age, route, dose and duration from the official monograph; no dose assigned in this draft."],"mzr":["جانبي عوارض د استعمال له طریقې او شواهدو سره ثبت کړئ؛ وروستی لېست لا نه دئ تایید سوی.","عوارض با راه مصرف و شواهد ثبت شود؛ فهرست نهایی تأیید نشده است.","ضمنی اثرات طریقۂ استعمال اور شواہد سمیت؛ حتمی فہرست غیر مصدقہ ہے۔","Record adverse effects with route and evidence; final list pending."],"contraindications":["حساسیت، عمر، ځانګړي ناروغان او د استعمال ممانعتونه د رسمي متن له مخې.","حساسیت، سن، گروه‌های خاص و منع مصرف از متن رسمی.","حساسیت، عمر، مخصوص مریض اور ممانعتیں سرکاری متن سے۔","Record allergy, age and population-specific contraindications from the official text."],"interactions":["مستند تعاملات، د شواهدو ډول او نامعلوم معلومات جلا کړئ.","تداخلات مستند، نوع شواهد و موارد نامعلوم جدا شود.","مصدقہ تداخلات، نوعیتِ شواہد اور نامعلوم معلومات الگ کریں۔","Separate documented interactions, evidence type and unknowns."],"safety":["د امیندوارۍ، شیدو ورکولو او ماشومانو احتیاطونه جلا تایید کړئ؛ دا مسوده طبي لارښوونه نه ده.","احتیاط بارداری، شیردهی و کودکان جدا تأیید شود؛ این پیش‌نویس توصیه پزشکی نیست.","حمل، رضاعت اور بچوں کی احتیاطیں الگ تصدیق کریں؛ یہ مسودہ طبی ہدایت نہیں۔","Verify pregnancy, lactation and pediatric precautions separately; not medical instructions."],"quality":["د هویت ازموینه، پردي مواد، رطوبت، اېرې او د اسانسي غوړیو اندازه؛ حدود له اصلي فارماکوپیا څخه تایید کړئ.","هویت، مواد خارجی، رطوبت، خاکستر و مقدار اسانس؛ حدود از فارماکوپه تأیید شود.","شناخت، غیر متعلقہ مواد، نمی، راکھ اور تیل کی مقدار؛ حدود فارماکوپیا سے تصدیق کریں۔","Identity testing, foreign matter, moisture, ash and oil content; verify limits against the original pharmacopoeia."],"storage":["ظرف، رڼا، رطوبت، تودوخه او د ساتني موده د اصلي سند له مخې ثبت کړئ.","ظرف، نور، رطوبت، دما و مدت نگهداری طبق سند اصلی.","برتن، روشنی، نمی، حرارت اور مدت اصل دستاویز سے درج کریں۔","Record container, light, humidity, temperature and shelf life from the original source."],"refs":["لومړنۍ سرچینې: EMA/HMPC/522409/2013، د ترکیب برخه؛ PubChem CID 1254 او 26447. اصلي فارماکوپیا سره بشپړه مقابله پاته ده.","منابع اولیه: EMA/HMPC/522409/2013 و PubChem CID 1254 و 26447؛ تطبیق کامل با فارماکوپه باقی است.","ابتدائی ماخذ: EMA/HMPC/522409/2013 اور PubChem CID 1254، 26447؛ اصل فارماکوپیا سے تطبیق باقی ہے۔","Preliminary sources: EMA/HMPC/522409/2013 and PubChem CID 1254 and 26447; full original-pharmacopoeia comparison pending."],"chem_profile":["Menthol | 30-55 | اسانسي غوړي | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf\nMenthone | 14-32 | اسانسي غوړي | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf","Menthol | 30-55 | اسانس | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf\nMenthone | 14-32 | اسانس | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf","Menthol | 30-55 | اسینشل آئل | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf\nMenthone | 14-32 | اسینشل آئل | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf","Menthol | 30-55 | Essential oil | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf\nMenthone | 14-32 | Essential oil | https://www.ema.europa.eu/system/files/documents/herbal-report/menthae_piperitae_aetheroleum_and_folium_-_ar_en.pdf"],"molecular_formulas":["Menthol | C10H20O | https://pubchem.ncbi.nlm.nih.gov/compound/1254\nMenthone | C10H18O | https://pubchem.ncbi.nlm.nih.gov/compound/26447","Menthol | C10H20O | https://pubchem.ncbi.nlm.nih.gov/compound/1254\nMenthone | C10H18O | https://pubchem.ncbi.nlm.nih.gov/compound/26447","Menthol | C10H20O | https://pubchem.ncbi.nlm.nih.gov/compound/1254\nMenthone | C10H18O | https://pubchem.ncbi.nlm.nih.gov/compound/26447","Menthol | C10H20O | https://pubchem.ncbi.nlm.nih.gov/compound/1254\nMenthone | C10H18O | https://pubchem.ncbi.nlm.nih.gov/compound/26447"]};
var MD_DEMO_NAMES=["نعناع فلفلي","نعناع فلفلی","پودینہ فلفلی","Peppermint"];
var MD_DEMO_WARN=["آزمایښتي مسوده — د اصلي فارماکوپیا سره بشپړه مقابله لا نه ده سوې؛ د طبي استعمال لپاره نه ده.","پیش‌نویس آزمایشی — تطبیق کامل با فارماکوپه باقی است؛ برای مصرف پزشکی نیست.","آزمائشی مسودہ — اصل فارماکوپیا سے مکمل تطبیق باقی ہے؛ طبی استعمال کے لیے نہیں۔","DESIGN PREVIEW — original pharmacopoeia verification pending; not for medical use."];
function modernDemo(){
 var langs=['ps','fa','ur','en'],rec={name:{},names:{},fields:{},warning:{},scientific:'Mentha × piperita L.',family:'Lamiaceae'};
 langs.forEach(function(l,i){rec.name[l]=MD_DEMO_NAMES[i];rec.names[l]=[['Latin','Mentha × piperita L.'],['English','Peppermint']];rec.warning[l]=MD_DEMO_WARN[i];rec.fields[l]={};Object.keys(MD_DEMO_ROWS).forEach(function(k){rec.fields[l][k]=MD_DEMO_ROWS[k][i].split('\n').map(function(text){return {text:text,subtitle:'',source_ref:'design-preview'}})})});
 var p={taj:['MD0000'],nm:rec.name,s:rec.scientific};
 var el=document.getElementById('app'),nav=document.getElementById('nav');
 if(!el)return;var requested=new URLSearchParams(location.search).get('lang');if(langs.includes(requested))lang=requested;
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 el.className='app bkpage';if(nav)nav.hidden=true;el.innerHTML=build(p,rec);
 var controls=el.querySelector('.bk-ctl');if(controls)controls.innerHTML=langs.map(function(l,i){return '<a class="bk-chip" href="?modern-preview=1&amp;lang='+l+'">'+['پښتو','فارسی','اردو','English'][i]+'</a>'}).join('');
 var back=el.querySelector('.bk-back');if(back){back.removeAttribute('onclick');back.addEventListener('click',function(){location.href='../index.html'})}fonts();onScroll();
}
var _bkRender=render;
var mdPreview=new URLSearchParams(location.search).get('modern-preview')==='1';
render=function(){if(mdPreview){modernDemo();return;}_bkRender.apply(this,arguments);try{if(view==="lib"&&cur!==null)init()}catch(e){}};
if(mdPreview)modernDemo();
})();
