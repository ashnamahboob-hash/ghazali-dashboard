import {detailSEO} from './detail-seo.mjs';
// Public materia medica detail renderer. Reads only the existing public entries API.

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

const langs=['en','ps','fa','ur'];
const labels={
en:{library:'Materia Medica Library',home:'Home',brand:'Ghazali Khazana',back:'Back to library',contents:'On this page',names:'Other names',scientific:'Scientific name',family:'Family',source:'Source',pages:'Pages',code:'Entry code',reference:'Source information',link:'Source link',historical:'Information',index:'Index only — the full text has not been published.',missing:'This record has no published text in the selected language.',notFound:'Published entry not found',unavailable:'The library is temporarily unavailable. Please try again.',photo:'Published image',photoCredit:'Image credit',license:'License',full:'Published entry',field:{mhy:'Identity and description',origin:'Origin',color:'Colour, taste and odour',mzj:'Traditional temperament',khs:'Properties',benefit:'Specific benefit',use:'Uses',dose:'Dosage',mzr:'Adverse effects and precautions',msl:'Correctives',bdl:'Substitutes',chem:'Chemical constituents',chart:'Chemical constituent chart',compounds:'Traditional formulations',preparation:'Preparation',experience:'Experiences of earlier physicians',notes:'Notes',refs:'References'}},
ps:{library:'د مفرداتو علمي کتابتون',home:'کور',brand:'غزالي خزانه',back:'بېرته کتابتون ته',contents:'د مفرد منځپانګه',names:'نور نومونه',scientific:'علمي نوم',family:'نباتي کورنۍ',source:'سرچینه',pages:'مخونه',code:'د مفرد کوډ',reference:'سرچینه او حوالې',link:'د سرچینې لینک',historical:'معلومات',index:'یوازي فهرست — بشپړ متن لا نه دی خپور سوی.',missing:'په ټاکلې ژبه کي د دې ثبت متن نه دی خپور سوی.',notFound:'خپور سوی مفرد ونه موندل سو',unavailable:'کتابتون اوس د لاسرسي وړ نه دی. بیا هڅه وکړئ.',photo:'خپور سوی انځور',photoCredit:'د انځور سرچینه',license:'جواز',full:'خپور سوی مفرد',field:{mhy:'ماهیت او پېژندنه',origin:'د پیدایښت ځای',color:'رنګ، خوند او بوی',mzj:'طبي مزاج',khs:'خواص',benefit:'ځانګړې ګټه',use:'استعمال',dose:'مقدار خوراک',mzr:'زیانونه او احتیاط',msl:'مصلح',bdl:'بدل',chem:'کیمیاوي اجزا',chart:'کیمیاوي اجزاوو څارټ',compounds:'مشهور مرکبات',preparation:'د جوړولو طریقه',experience:'د پخوانیو حکیمانو تجربې',notes:'یادوني',refs:'حوالې'}},
fa:{library:'کتابخانۀ علمی مفردات',home:'خانه',brand:'غزالی خزانه',back:'بازگشت به کتابخانه',contents:'محتوای مفرد',names:'نام‌های دیگر',scientific:'نام علمی',family:'خانواده',source:'منبع',pages:'صفحه‌ها',code:'کد مفرد',reference:'منبع و مراجع',link:'پیوند منبع',historical:'اطلاعات',index:'فقط فهرست — متن کامل هنوز منتشر نشده است.',missing:'متن این ثبت به زبان انتخاب‌شده منتشر نشده است.',notFound:'مفرد منتشرشده یافت نشد',unavailable:'کتابخانه موقتاً در دسترس نیست. دوباره تلاش کنید.',photo:'تصویر منتشرشده',photoCredit:'منبع تصویر',license:'جواز',full:'مفرد منتشرشده',field:{mhy:'ماهیت و شناخت',origin:'خاستگاه',color:'رنگ، طعم و بو',mzj:'مزاج طبی',khs:'خواص',benefit:'فایدۀ خاص',use:'کاربرد',dose:'مقدار مصرف',mzr:'زیان‌ها و احتیاط',msl:'مصلح',bdl:'بدل',chem:'ترکیبات کیمیایی',chart:'جدول اجزای کیمیایی',compounds:'ترکیبات مشهور',preparation:'روش تهیه',experience:'تجربه‌های حکمای پیشین',notes:'یادداشت‌ها',refs:'مراجع'}},
ur:{library:'مفردات کا علمی کتب خانہ',home:'صفحۂ اول',brand:'غزالی خزانہ',back:'کتب خانے میں واپس جائیں',contents:'مفرد کے مندرجات',names:'دیگر نام',scientific:'سائنسی نام',family:'خاندان',source:'ماخذ',pages:'صفحات',code:'مفرد کا کوڈ',reference:'ماخذ اور حوالے',link:'ماخذ کا لنک',historical:'معلومات',index:'صرف فہرست — مکمل متن ابھی شائع نہیں ہوا۔',missing:'اس اندراج کا متن منتخب زبان میں شائع نہیں ہوا۔',notFound:'شائع شدہ مفرد نہیں ملا',unavailable:'کتب خانہ عارضی طور پر دستیاب نہیں۔ دوبارہ کوشش کریں۔',photo:'شائع شدہ تصویر',photoCredit:'تصویر کا ماخذ',license:'لائسنس',full:'شائع شدہ مفرد',field:{mhy:'ماہیت اور شناخت',origin:'مقام پیدائش',color:'رنگ، ذائقہ اور بو',mzj:'طبی مزاج',khs:'خواص',benefit:'خاص فائدہ',use:'استعمال',dose:'مقدار خوراک',mzr:'مضر اثرات اور احتیاط',msl:'مصلح',bdl:'بدل',chem:'کیمیائی اجزا',chart:'کیمیائی اجزا کا جدول',compounds:'مشہور مرکبات',preparation:'تیاری کا طریقہ',experience:'قدیم حکما کے تجربات',notes:'نوٹس',refs:'حوالے'}}
};
const books={taj:'تاج المفردات',qanun:'القانون في الطب',saghir:'قانونچه',ibn_baytar:'ابن البیطار'};
const extraLabels={"en":{"full_text":"Full text","source_note":"Source note","history":"History","part":"Parts used","macro":"Macroscopic description","micro":"Microscopic description","chem_profile":"Chemical profile","molecular_formulas":"Molecular formulas","chem_reactions":"Chemical reactions","pharmacology":"Pharmacology","clinical":"Clinical research","poison_signs":"Signs of poisoning","poison_treatment":"Poisoning treatment in source","excretion":"Excretion","contraindications":"Contraindications","interactions":"Interactions","safety":"Safety","warning":"Warning","quality":"Quality","storage":"Storage"},"ps":{"full_text":"بشپړ متن","source_note":"د سرچینې یادونه","history":"تاریخچه","part":"کارېدونکې برخه","macro":"ظاهري ځانګړتیاوي","micro":"مایکروسکوپي ځانګړتیاوي","chem_profile":"کیمیاوي پروفایل","molecular_formulas":"مالیکولي فورمولونه","chem_reactions":"کیمیاوي تعاملات","pharmacology":"درمل‌پوهنه","clinical":"کلینیکي څېړني","poison_signs":"د مسمومیت نښي","poison_treatment":"په سرچینه کي د مسمومیت درملنه","excretion":"د اطراح طریقه","contraindications":"د استعمال ممانعتونه","interactions":"تعاملات","safety":"خوندیتوب","warning":"خبرتیا","quality":"کیفیت","storage":"ساتنه"},"fa":{"full_text":"متن کامل","source_note":"یادداشت منبع","history":"تاریخچه","part":"بخش مورد استفاده","macro":"ویژگی‌های ظاهری","micro":"ویژگی‌های میکروسکوپی","chem_profile":"پروفایل کیمیایی","molecular_formulas":"فرمول‌های مولکولی","chem_reactions":"واکنش‌های کیمیایی","pharmacology":"داروشناسی","clinical":"پژوهش بالینی","poison_signs":"نشانه‌های مسمومیت","poison_treatment":"درمان مسمومیت در منبع","excretion":"دفع","contraindications":"موارد منع مصرف","interactions":"تداخلات","safety":"ایمنی","warning":"هشدار","quality":"کیفیت","storage":"نگهداری"},"ur":{"full_text":"مکمل متن","source_note":"ماخذ کا نوٹ","history":"تاریخچہ","part":"استعمال شدہ حصہ","macro":"ظاہری خصوصیات","micro":"خوردبینی خصوصیات","chem_profile":"کیمیائی پروفائل","molecular_formulas":"سالماتی فارمولے","chem_reactions":"کیمیائی تعاملات","pharmacology":"علم الادویہ","clinical":"کلینیکل تحقیق","poison_signs":"زہر کی علامات","poison_treatment":"ماخذ میں زہر کا علاج","excretion":"اخراج","contraindications":"ممانعت استعمال","interactions":"تعاملات","safety":"حفاظت","warning":"خبر داری","quality":"معیار","storage":"ذخیرہ"}};
const fields=['full_text','mhy','origin','color','source_note','mzj','mzr','msl','bdl','dose','khs','benefit','use','experience','history','notes','chem','chart','compounds','preparation','part','macro','micro','chem_profile','molecular_formulas','chem_reactions','pharmacology','clinical','poison_signs','poison_treatment','excretion','contraindications','interactions','safety','warning','quality','storage','refs'];
const str=x=>typeof x==='string'?x.trim():'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=l=>(l==='en'?'':'/'+l)+'/library/';
const entryPath=(l,code)=>base(l)+encodeURIComponent(code)+'/';
const book=d=>Object.hasOwn(books,d.sourceBook)?books[d.sourceBook]:str(d.sourceBook);
const text=x=>esc(x).replace(/\r\n/g,'\n');
function safeLink(x){try{const u=new URL(x);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}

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

const gkIbnNoteLabels={ps:'\u0639\u0644\u0645\u064a \u062d\u0627\u0634\u06cc\u0647',fa:'\u062d\u0627\u0634\u06cc\u06c0 \u0639\u0644\u0645\u06cc',ur:'\u0639\u0644\u0645\u06cc \u062d\u0627\u0634\u06cc\u06c1',en:'Scholarly note'};
function gkSplitIbnNote(value){
 const lines=String(value??'').replace(/\r\n?/g,'\n').split('\n');
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim().replace(/^#{1,6}\s*/,'');
  const colon=line.search(/[:\uff1a]/);
  const title=(colon<0?line:line.slice(0,colon)).replace(/\*\*/g,'').trim();
  if(!gkIbnNoteHeading(title))continue;
  const inline=colon<0?'':line.slice(colon+1).replace(/^\s*\*\*\s*/,'').trim();
  const body=[inline,...lines.slice(i+1)].join('\n').trim();
  if(!body)continue;
  const original=lines.slice(0,i);
  // Remove only a decorative dividing rule immediately before the note.
  while(original.length&&!original.at(-1).trim())original.pop();
  if(/^[\s\u0640_\-=??]{3,}$/u.test(original.at(-1)||''))original.pop();
  return {original:original.join('\n').trimEnd(),title,body};
 }
 return null;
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

function safeImage(x,code){try{const u=new URL(x,'https://ghazalikhazana.com');return u.origin==='https://ghazalikhazana.com'&&u.pathname==='/v1/media'&&u.searchParams.get('code')===code&&/^[a-f0-9-]{36}$/.test(u.searchParams.get('id')||'')?u.pathname+u.search:''}catch{return ''}}
function paragraph(s){return text(s).split(/\n{2,}/).map(v=>'<p class="gk-entry-text">'+v+'</p>').join('')}

// Emphasize only established marginal-note headings, not the historical text or citations.
const gkNoteHeadings=new Set(["مشهور نوم","اصلي نوم","نور نومونه","ماهیت","رنګ او خوند","رنګ، خوند او بوی","مزاج","بدل","مضر","مصلح","دودیز افعال","ترکیب او استعمال","نام مشهور","نام اصلی","نام‌های دیگر","نامهای دیگر","دیگر نام‌ها","ماهیت و شناخت","رنگ و طعم","رنگ و مزه","رنگ، طعم و بو","افعال سنتی","افعال و خواص سنتی","ترکیب و استعمال","ترکیب و کاربرد","مشہور نام","معروف نام","اصل نام","دیگر نام","ماہیت","رنگ و ذائقہ","رنگ اور ذائقہ","روایتی افعال","ترکیب اور استعمال","Common name","Original name","Other names","Nature","Identity and description","Colour and taste","Color and taste","Colour, taste and odour","Temperament","Substitute","Substitutes","Harmful effects","Adverse effects","Corrective","Correctives","Traditional actions","Traditional uses","Preparations and uses","Formulations and uses","Composition and uses"].map(gkRefNormalize));
function gkNoteParagraph(s){
 return String(s??'').replace(/\r\n?/g,'\n').split(/\n{2,}/).map(p=>{
  const body=p.split('\n').map(line=>{
   const m=line.match(/^([ \t]*)(?:\*\*)?([^:：\n]{1,65}?)(?:\*\*)?([:：])(?:\*\*)?(.*)$/u);
   if(m&&gkNoteHeadings.has(gkRefNormalize(m[2])))return esc(m[1])+'<strong class="gk-note-heading">'+esc(m[2].replace(/\*\*/g,'')+m[3])+'</strong>'+esc(m[4]);
   if(gkNoteHeadings.has(gkRefNormalize(line)))return '<strong class="gk-note-heading">'+esc(line.replace(/\*\*/g,''))+'</strong>';
   return esc(line);
  }).join('\n');
  return '<p class="gk-entry-text">'+body+'</p>';
 }).join('');
}

function template(pages,l,code,title,description,main,status){
 const t=labels[l],path=entryPath(l,code);
 let h=pages[base(l)+'index.html'];
 h=h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main);
 h=h.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(title+' | '+t.brand)+'</title>');
 h=h.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,(_,a,b)=>a+esc(description)+b);
 h=h.replace(/(<meta property="og:title" content=")[^"]*(")/,(_,a,b)=>a+esc(title+' | '+t.brand)+b);
 h=h.replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]*(")/g,(_,a,b)=>a+'https://ghazalikhazana.com'+path+b);
 h=h.replace(/(<link rel="alternate" hreflang="(en|ps|fa|ur|x-default)" href=")[^"]*(")/g,(_,a,x,b)=>a+'https://ghazalikhazana.com'+entryPath(x==='x-default'?'en':x,code)+b);
 h=h.replace(/(<a href=")\/(?:ps\/|fa\/|ur\/)?library\/(" hreflang="(en|ps|fa|ur)")/g,(_,a,b,x)=>a+entryPath(x,code)+b);
 if(main.includes('id="gk-taj-chart-title"'))h=h.replace('</head>',()=>gkTajChartStyles+'</head>');
 if(status!==200)h=h.replace('</head>','<meta name="robots" content="noindex"></head>');
 return h;
}
const gkOriginalArabicLabels={"ps":"عربي اصلي متن","fa":"متن اصلی عربی","ur":"اصل عربی متن","en":"Original Arabic text"};
const gkTajChartCopy={
 ps:['کیمیاوي اجزا','{n} اجزا','ټول {n} اجزا وښیه','لږ اجزا وښیه'],
 fa:['اجزای کیمیایی','{n} جزء','نمایش هر {n} جزء','نمایش اجزای کمتر'],
 ur:['کیمیائی اجزا','{n} اجزا','تمام {n} اجزا دکھائیں','کم اجزا دکھائیں'],
 en:['Chemical constituents','{n} constituents','Show all {n} constituents','Show fewer constituents']
};
function gkTajChartRows(blocks){
 const rows=[];
 for(const block of gkVisibleBlocks(blocks))for(const line of block.text.split(/\r?\n/)){
  const [name,raw,...rest]=line.split('|').map(s=>s.trim());
  if(!name||raw===undefined)continue;
  const desc=rest.join(' | ');
  const amount=raw.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)-(d>='۰'?1776:1632))).replace(/[٫,]/g,'.').trim();
  const number=/^(\d+(?:\.\d+)?)\s*[%٪]?$/.exec(amount);
  const percent=number?Number(number[1]):null;
  if(percent!==null&&percent>=0&&percent<=100)rows.push({name,amount:'~'+percent+'%',percent,desc});
  else if(raw||desc)rows.push({name,amount:raw.replace(/^text:\s*/i,'').trim()||'—',percent:null,desc});
 }
 return rows;
}
function gkTajChartSection(rows,l){
 const [title,count,more,less]=gkTajChartCopy[l],num=new Intl.NumberFormat(l==='ps'?'ps-AF':l==='fa'?'fa-AF':l).format(rows.length);
 const phrase=s=>esc(s.replace('{n}',num));
 const icon='<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m6 7 6-3 6 3v7l-6 4-6-4zM12 18v3m6-7 3 2M6 14l-3 2"/><circle cx="12" cy="11" r="1.8"/></svg>';
 const arrow='<svg class="gk-taj-chart-chevron" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m4 6 4 4 4-4"/></svg>';
 const grid=group=>'<ul class="gk-taj-chart-rows">'+group.map(r=>{
  const amount=r.amount==='—'?'':r.amount;
  // In this book a localized name often includes its supplied Latin label in parentheses.
  const alias=/^(.+?)\s*[（(]([\p{Script=Latin}\p{Script=Greek}\d .,′'’+\-–/]+)[）)]$/u.exec(r.name);
  const split=alias&&/\p{Script=Arabic}/u.test(alias[1])&&/[\p{Script=Latin}\p{Script=Greek}]/u.test(alias[2]);
  const primary=split?alias[1].trim():r.name, secondary=split?alias[2].trim():'';
  const inlineDesc=!amount&&!secondary&&r.desc.length<=80&&!/[\|؛;\r\n]/.test(r.desc)?r.desc:'';
  const detail=r.desc!==inlineDesc&&r.desc!==amount?r.desc:'';
  const stat='<div class="gk-taj-chart-stat"><strong dir="auto">'+esc(primary)+'</strong>'+(secondary?'<bdi dir="ltr">'+esc(secondary)+'</bdi>':'')+((amount||inlineDesc)&&amount!==secondary?'<bdi>'+esc(amount||inlineDesc)+'</bdi>':'')+'</div>';
  const bar=r.percent===null?'':'<div class="gk-taj-chart-track" aria-hidden="true"><i style="width:'+r.percent+'%"></i></div>';
  return '<li>'+(detail?'<details class="gk-taj-chart-row"><summary>'+stat+bar+arrow+'</summary><p class="gk-taj-chart-detail" dir="auto">'+esc(detail)+'</p></details>':'<div class="gk-taj-chart-cell">'+stat+bar+'</div>')+'</li>';
 }).join('')+'</ul>';
 const tail=rows.length>6?'<details class="gk-taj-chart-more"><summary><span class="gk-taj-chart-show">'+phrase(more)+'</span><span class="gk-taj-chart-hide">'+phrase(less)+'</span>'+arrow+'</summary>'+grid(rows.slice(6))+'</details>':'';
 return '<section class="gk-entry-section gk-taj-chart" id="field-chart" aria-labelledby="gk-taj-chart-title"><header class="gk-taj-chart-head"><span class="gk-taj-chart-icon">'+icon+'</span><h2 id="gk-taj-chart-title">'+esc(title)+'</h2><span class="gk-taj-chart-count">'+phrase(count)+'</span></header>'+grid(rows.slice(0,6))+tail+'</section>';
}
const gkTajChartStyles='<style id="gk-taj-chart-styles">'+`
.gk-entry-page #field-chart.gk-taj-chart{border:1px solid #dbe8de;border-radius:16px;overflow:hidden;background:#fff;padding:0!important;min-width:0}
.gk-taj-chart-head{display:flex;align-items:center;gap:10px;background:#064e3b;color:#fff;padding:10px 14px;border-block-end:2px solid #d4af37}
.gk-entry-page #field-chart .gk-taj-chart-head h2{font-size:clamp(18px,2.2vw,22px);line-height:1.3;margin:0!important;color:#fff;border:0;padding:0;flex:1;min-width:0;overflow-wrap:anywhere}
.gk-taj-chart-icon{display:grid;place-items:center;border:1px solid #ffffff58;border-radius:8px;width:34px;height:34px;color:#f5d776;flex:none}
.gk-taj-chart-count{margin-inline-start:auto;border:1px solid #ffffff66;padding:2px 7px;border-radius:6px;white-space:nowrap;font-size:13px}
.gk-entry-page #field-chart .gk-taj-chart-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:10px!important;margin:0!important;align-items:start;list-style:none}
.gk-entry-page #field-chart .gk-taj-chart-rows>li{min-width:0;list-style:none;margin:0;padding:0}
.gk-taj-chart-cell,.gk-taj-chart-row{min-width:0;position:relative;border:1px solid #dbe8de;background:#f6faf7;border-radius:9px;color:#064e3b}
.gk-taj-chart-cell::before,.gk-taj-chart-row::before{content:'';position:absolute;inset-inline-start:0;top:10px;height:34px;width:2px;background:#b89129;border-radius:2px;pointer-events:none}
.gk-taj-chart-cell,.gk-taj-chart-row>summary{display:grid;align-content:center;gap:3px;min-height:53px;padding:6px 10px}
.gk-taj-chart-row>summary{position:relative;padding-inline-end:28px}
.gk-taj-chart summary{cursor:pointer;list-style:none}
.gk-taj-chart summary::-webkit-details-marker{display:none}
.gk-taj-chart summary:focus-visible{outline:2px solid #064e3b;outline-offset:-3px;border-radius:8px}
.gk-taj-chart-stat{display:grid;gap:1px;min-width:0;line-height:1.35;overflow-wrap:anywhere}
.gk-taj-chart-stat strong{font-weight:750}
.gk-taj-chart-stat bdi{justify-self:start;font-family:system-ui,sans-serif;font-size:.8em;color:#485c52}
.gk-taj-chart-track{height:4px;border-radius:99px;background:#e1e9df;overflow:hidden}
.gk-taj-chart-track i{height:100%;display:block;background:#29735a;border-radius:99px}
.gk-entry-page #field-chart .gk-taj-chart-detail{margin:0;padding:7px 10px;border-block-start:1px solid #dbe8de;line-height:1.5;color:#344d42;white-space:pre-line;overflow-wrap:anywhere}
.gk-taj-chart-row>summary .gk-taj-chart-chevron{position:absolute;inset-inline-end:8px;inset-block-start:12px}
.gk-taj-chart-more>summary{display:flex;justify-content:center;align-items:center;gap:7px;width:max-content;max-width:calc(100% - 20px);min-height:42px;margin:0 auto 9px;padding:5px 14px;border:1px solid #dbe8de;border-radius:8px;color:#064e3b;font-weight:700}
.gk-taj-chart-more>summary:hover{background:#eff7f1}
.gk-taj-chart-more>.gk-taj-chart-rows{padding-block-start:0!important}
.gk-taj-chart-more[open]>summary .gk-taj-chart-show,.gk-taj-chart-more:not([open])>summary .gk-taj-chart-hide{display:none}
.gk-taj-chart details[open]>summary .gk-taj-chart-chevron{transform:rotate(180deg)}
@media(min-width:900px){.gk-entry-page #field-chart .gk-taj-chart-rows{grid-template-columns:repeat(3,minmax(0,1fr))}}
`+'</style>';

function renderEntry(r,l){
 const d=r.data,t=labels[l], code=r.code, found=langs.find(x=>x===l&&str(d.names?.[x]))||langs.find(x=>str(d.names?.[x])),title=str(d.names?.[found])||code;
 const f=r.kind==='full'&&d.fields?.[l]&&typeof d.fields[l]==='object'?d.fields[l]:{};
 const source=book(d), sections=[], collectedRefs=[];
 if(!gkAbsent(d.otherNames?.[l]))sections.push({id:'names',title:t.names,body:str(d.otherNames[l])});
 const sourceText=x=>gkVisibleBlocks(x).map(b=>[str(b.subtitle),b.text].filter(Boolean).join(': ')).join('\n\n');
 const isIbn=d.sourceBook==='ibn'||/^IB(?:-[TAMOFS])?\d{4,}$/.test(code);
 const isTaj=d.sourceBook==='taj'||/^TM-/i.test(code);
 const tajChart=isTaj?gkTajChartRows(f.chart):[];
 for(const key of fields){
  if(isTaj&&key==='chart'&&tajChart.length){sections.push({id:key,title:gkTajChartCopy[l][0]});continue}
  if(isTaj&&key==='chem'&&tajChart.length)continue;
  const v=sourceText(f[key]);if(!v)continue;
  const note=isIbn&&key==='full_text'?gkSplitIbnNote(v):null;
  const title=t.field[key]||extraLabels[l][key];
  if(isIbn&&key==='refs'){collectedRefs.push('<div class="gk-compact-references"><h4>'+esc(title)+'</h4>'+gkReferenceList(v)+'</div>');continue}
  if(!note){sections.push({id:key,title,body:v});}else if(note.original)sections.push({id:key,title,body:note.original});
  if(isIbn&&key==='full_text'&&r.kind==='full'&&typeof r.originalArabic==='string'&&r.originalArabic.trim())sections.push({id:'original-arabic',title:gkOriginalArabicLabels[l],body:r.originalArabic});
  if(note)sections.push({id:'marginal-note',title:note.title,tocTitle:gkIbnNoteLabels[l],body:note.body});
 }
 let media=r.kind==='full'&&Array.isArray(r.images)?r.images.filter(x=>x&&str(x.license)&&safeImage(x.url,code)):[];
 // On the website, plant entries show only the main published photo.
 if(/^TM-PL-\d{4}$/.test(code)&&media.length>1)media=[media.find(x=>str(x.label)==='بشپړ بوټی')||media[0]];
 const info=[[t.scientific,str(d.scientific),'la'],[t.family,str(d.family),'la'],[t.source,source,'ar'],[t.pages,str(d.pages),''],[t.code,code,'en']].filter(x=>x[1]);
 const facts='<dl class="gk-entry-facts">'+info.map(([k,v,language])=>'<div><dt>'+esc(k)+'</dt><dd><bdi'+(language?' lang="'+language+'"':'')+'>'+esc(v)+'</bdi></dd></div>').join('')+'</dl>';
 const closePhoto={"en":"Close image","ps":"انځور بند کړه","fa":"بستن تصویر","ur":"تصویر بند کریں"}[l],photoWords={"en":["Download image","Preparing image…","The image could not be prepared. Try again."],"ps":["عکس ډاونلوډ کړه","عکس چمتو کېږي…","عکس چمتو نه سو. بیا هڅه وکړئ."],"fa":["دانلود تصویر","تصویر در حال آماده‌سازی است…","تصویر آماده نشد. دوباره تلاش کنید."],"ur":["تصویر ڈاؤن لوڈ کریں","تصویر تیار ہو رہی ہے…","تصویر تیار نہیں ہوئی۔ دوبارہ کوشش کریں۔"]}[l];
 const images=media.length?'<div class="gk-entry-gallery">'+media.map(x=>{const src=esc(safeImage(x.url,code)),alt=esc(str(x.label)||title),credit=[str(x.label),str(x.author)&&t.photoCredit+': '+str(x.author),t.license+': '+str(x.license)].filter(Boolean).map(esc).join(' · '),owned=/^(?:AI-generated \(ChatGPT\)|Own work)$/i.test(str(x.license));return '<figure><a class="gk-photo-open" href="'+src+'" data-owned="'+(owned?'1':'0')+'" data-credit="'+credit+'"><img loading="lazy" decoding="async" src="'+src+'" alt="'+alt+'"></a></figure>'}).join('')+'</div>':'';
 const photoDialog=media.length?'<dialog class="gk-photo-dialog" aria-label="'+esc(t.photo)+'" data-preparing="'+esc(photoWords[1])+'" data-failed="'+esc(photoWords[2])+'" data-code="'+esc(code)+'"><form method="dialog"><a class="gk-photo-download" hidden download><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'+esc(photoWords[0])+'</a><button class="gk-photo-close" aria-label="'+esc(closePhoto)+'" title="'+esc(closePhoto)+'"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></form><div class="gk-photo-frame"><img class="gk-photo-large" alt="" hidden></div><p class="gk-photo-status" role="status" hidden></p><p class="gk-photo-credit"></p></dialog><script>(()=>{const d=document.querySelector(".gk-photo-dialog");if(!d||typeof d.showModal!=="function")return;const large=d.querySelector(".gk-photo-large"),credit=d.querySelector(".gk-photo-credit"),save=d.querySelector(".gk-photo-download"),status=d.querySelector(".gk-photo-status");let opener,serial=0,objectUrl="";function reset(){if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=""}large.hidden=true;large.removeAttribute("src");save.hidden=true;save.removeAttribute("href");status.hidden=true}async function load(src){const img=new Image();img.src=src;if(img.decode)await img.decode();else if(!img.complete)await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});if(!img.naturalWidth||!img.naturalHeight)throw Error("image_load");return img}async function stamp(src){const [photo,logo]=await Promise.all([load(src),load("/ghazali-logo.png")]);const w=photo.naturalWidth,h=photo.naturalHeight,r=logo.naturalWidth/logo.naturalHeight,c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");if(!ctx)throw Error("canvas");ctx.drawImage(photo,0,0,w,h);const mw=Math.min(w*.36,h*.50*r),mh=mw/r;ctx.globalAlpha=.42;ctx.drawImage(logo,(w-mw)/2,(h-mh)/2,mw,mh);ctx.globalAlpha=1;return await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("encode")),"image/png"))}document.querySelectorAll(".gk-photo-open").forEach(a=>a.addEventListener("click",async e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();reset();const current=++serial;opener=a;large.alt=a.querySelector("img").alt;credit.textContent=a.dataset.credit||"";d.showModal();status.textContent=d.dataset.preparing;status.hidden=false;try{if(a.dataset.owned==="1"){const blob=await stamp(a.href);if(current!==serial||!d.open)return;objectUrl=URL.createObjectURL(blob);large.src=objectUrl;save.href=objectUrl;save.download=d.dataset.code+"-ghazali.png"}else{await load(a.href);if(current!==serial||!d.open)return;large.src=a.href;save.href=a.href;save.download=""}large.hidden=false;save.hidden=false;status.hidden=true}catch(_){if(current===serial&&d.open){status.textContent=d.dataset.failed;status.hidden=false}}}));d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("close",()=>{serial++;reset();opener?.focus()})})();</script>':'';
 const toc='<nav class="gk-entry-toc" aria-label="'+esc(t.contents)+'"><h2>'+esc(t.contents)+'</h2>'+sections.map(s=>'<a href="#field-'+s.id+'">'+esc(s.tocTitle||s.title)+'</a>').join('')+'<a href="#entry-source">'+esc(t.reference)+'</a></nav>';

 const blocks=sections.map(s=>{
    if(s.id==='names'&&images){const w={"en":["Show more names","Show fewer names"],"ps":["نور نومونه ښکاره کړه","نومونه لنډ کړه"],"fa":["نمایش نام‌های بیشتر","نمایش نام‌های کمتر"],"ur":["مزید نام دکھائیں","کم نام دکھائیں"]}[l];return '<section class="gk-entry-section" id="field-names"><h2>'+esc(s.title)+'</h2><div class="gk-names-body" id="gk-names-body">'+paragraph(s.body)+'</div><button class="gk-names-more" type="button" aria-expanded="false" aria-controls="gk-names-body" data-more="'+esc(w[0])+'" data-less="'+esc(w[1])+'" hidden>'+esc(w[0])+' <span aria-hidden="true">⌄</span></button></section>';}
  if(isTaj&&s.id==='chart'&&tajChart.length)return gkTajChartSection(tajChart,l);
  if(s.id==='original-arabic')return '<section class="gk-entry-section gk-original-arabic" id="field-original-arabic"><details><summary>'+esc(s.title)+'</summary><div class="gk-arabic-body" lang="ar" dir="rtl">'+esc(s.body)+'</div></details></section>';
  const split=isIbn&&(s.id==='full_text'||s.id==='marginal-note')?gkReferenceSection(s.body):null;
  const renderParagraph=s.id==='marginal-note'?gkNoteParagraph:paragraph;
  if(split)collectedRefs.push(split.html);
  const body=s.id==='refs'?gkReferenceList(s.body):split?(split.before?renderParagraph(split.before):''):renderParagraph(s.body);
  if(s.id==='refs')return '<section class="gk-entry-section gk-entry-ref-section gk-closed-references" id="field-refs"><details><summary>'+esc(s.title)+'</summary><div class="gk-reference-body">'+body+'</div></details></section>';
  return '<section class="gk-entry-section'+(s.id==='mzr'?' gk-entry-caution':s.id==='marginal-note'?' gk-entry-marginal-note':'')+'" id="field-'+s.id+'"><h2>'+esc(s.title)+'</h2>'+body+'</section>';
 });
 const namesIndex=sections.findIndex(s=>s.id==='names');
 const mobileToc=toc.replace('class="gk-entry-toc"','class="gk-entry-toc gk-entry-toc-mobile"');
 const desktopToc=toc.replace('class="gk-entry-toc"','class="gk-entry-toc gk-entry-toc-desktop"');
 const intro=images&&namesIndex>=0?'<div class="gk-entry-intro">'+blocks[namesIndex]+images+mobileToc+'</div>':images+mobileToc;
 const bodyBlocks=blocks.filter((_,i)=>!images||i!==namesIndex).join('');
 const namesScript=images&&namesIndex>=0?'<script>(()=>{const intro=document.querySelector(".gk-entry-intro");if(!intro)return;const gallery=intro.querySelector(".gk-entry-gallery"),section=intro.querySelector("#field-names"),body=section.querySelector(".gk-names-body"),button=section.querySelector(".gk-names-more");let expanded=false;function update(){const h=gallery.getBoundingClientRect().height;if(h<80)return;body.style.maxHeight="";section.classList.remove("gk-names-capped");button.hidden=true;const total=section.getBoundingClientRect().height;if(total<=h+1){expanded=false;section.classList.remove("gk-names-expanded");button.setAttribute("aria-expanded","false");body.removeAttribute("tabindex");return}button.hidden=false;const extra=section.getBoundingClientRect().height-body.getBoundingClientRect().height;const paragraph=body.querySelector("p");const line=paragraph?parseFloat(getComputedStyle(paragraph).lineHeight):0;let cap=Math.max(0,h-extra-1);if(line>0&&cap>=line)cap=Math.floor(cap/line)*line;body.style.maxHeight=cap+"px";section.classList.add("gk-names-capped");section.classList.toggle("gk-names-expanded",expanded);button.setAttribute("aria-expanded",String(expanded));button.firstChild.nodeValue=(expanded?button.dataset.less:button.dataset.more)+" ";if(expanded)body.tabIndex=0;else{body.removeAttribute("tabindex");body.scrollTop=0}}button.addEventListener("click",()=>{expanded=!expanded;update();if(expanded)body.focus({preventScroll:true})});if(typeof ResizeObserver==="function")new ResizeObserver(update).observe(gallery);gallery.querySelectorAll("img").forEach(img=>img.addEventListener("load",update));window.addEventListener("resize",update);document.fonts?.ready.then(update);update()})();</script>':'';
 const url=safeLink(str(d.link));
 const bookReference=facts+(url?'<a class="gk-source-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.link)+' ↗</a>':'');
 const reference='<section class="gk-entry-section gk-entry-source gk-closed-references" id="entry-source"><details><summary>'+esc(t.reference)+'</summary><div class="gk-reference-body">'+(isIbn?collectedRefs.join(''):'')+'<div class="gk-book-reference">'+bookReference+'</div></div></details></section>';
 const missing=r.kind==='index'?t.index:!sections.length?t.missing:'';
 const article='<main id="main" class="shell gk-library gk-entry-page" tabindex="-1"><section class="gk-entry-hero"><div><h1><bdi lang="'+esc(found||l)+'">'+esc(title)+'</bdi></h1>'+(str(d.scientific)?'<p class="gk-entry-scientific"><bdi lang="la" dir="ltr">'+esc(d.scientific)+'</bdi></p>':'')+(r.kind==='index'?'<small class="gk-index-status">'+esc(t.index.split(' — ')[0])+'</small>':'')+'</div><a class="gk-entry-back" href="'+base(l)+'" aria-label="'+esc(t.back)+'" title="'+esc(t.back)+'"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(l==='en'?'M19 12H5m6 6-6-6 6-6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg></a></section><div class="gk-entry-layout"><article class="gk-entry-article">'+intro+bodyBlocks+reference+'</article>'+desktopToc+'</div>'+photoDialog+namesScript+'</main>';
 return {title,description:[title,str(d.scientific),source,str(d.pages)&&t.pages+' '+d.pages].filter(Boolean).join(' · '),main:article};
}
export async function serveLibraryEntry(request,env,pages,match,formatFood){
 const l=match[1]||'en',code=match[2],t=labels[l];
 const u=new URL(request.url);
 if(!u.pathname.endsWith('/'))return Response.redirect(new URL(u.pathname+'/'+u.search,u),301);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 let r,status=200;
 try{
  // Read only the requested public entry.
  const api=new URL('/v1/entries',u);api.searchParams.set('codes',code);
  const a=await env.APP.fetch(new Request(api,{headers:{Accept:'application/json'}}));
  if(!a.ok)throw Error('public API');
  const payload=await a.json();
  if(!Array.isArray(payload.entries))throw Error('public API response');
  r=payload.entries.find(x=>x&&x.code===code&&['full','index'].includes(x.kind)&&x.data&&typeof x.data==='object');
  if(!r)status=404;
 }catch{status=503}
 let result;
 if(r){
  if(r.kind==='full'&&r.data.hasOriginalArabic===true&&/^IB(?:-[TAMOFS])?\d{4,}$/.test(code)){try{const a=new URL('/v1/entry-original',u);a.searchParams.set('code',code);const response=await env.APP.fetch(new Request(a,{headers:{Accept:'application/json'}}));if(response.ok){const original=await response.json();if(original.code===code&&original.language==='ar'&&typeof original.full_text==='string')r={...r,originalArabic:original.full_text}}}catch{}}
  result=renderEntry(r,l)
 }
 else {const title=status===404?t.notFound:t.unavailable;result={title,description:title,main:'<main id="main" class="shell gk-library gk-entry-page" tabindex="-1"><section class="gk-entry-hero"><div><h1>'+esc(title)+'</h1></div><a class="gk-entry-back" href="'+base(l)+'">'+esc(t.back)+'</a></section></main>'}}
 const original=template(pages,l,code,result.title,result.description,result.main,status);
 const {html:h,indexable}=detailSEO(r && formatFood ? formatFood(original,r,l) : original,{section:'library',language:l,id:code,record:r,status,title:result.title,description:result.description,
 source:r?book(r.data):'',scientific:r?str(r.data.scientific):'',otherNames:r&&!gkAbsent(r.data.otherNames?.[l])?str(r.data.otherNames[l]):''});
 return new Response(request.method==='HEAD'?null:h,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(!indexable?{'X-Robots-Tag':'noindex, follow'}:{}),...(status===503?{'Retry-After':'30'}:{})}});
}
