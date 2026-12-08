(()=>{"use strict";
const q=id=>document.getElementById(id), search=q("plant-search"),language=q("plant-language"),status=q("plant-status"),results=q("plant-results"),more=q("plant-more");
if(!search||!language||!status||!results||!more)return;
const records=new Map();let cursor="",busy=false,complete=false,visible=24,failed=false,filteredCount=0;
const string=v=>typeof v==="string"?v.trim():"";
const norm=v=>string(v).normalize("NFKC").toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,"").replace(/[يى]/g,"ی").replace(/ك/g,"ک");
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const gallery=window.GhazaliPlantPhotos||{};
const photo=p=>Object.hasOwn(gallery,string(p.scientific_name))?gallery[string(p.scientific_name)]:null;
function visual(p){
 const frame=el("div","");frame.className="plant-visual";
 const ref=photo(p);
 const icon=el("span","");icon.className="plant-symbol";icon.setAttribute("aria-hidden","true");
 const ns="http://www.w3.org/2000/svg", glyph=document.createElementNS(ns,"svg"), path=document.createElementNS(ns,"path");
 glyph.setAttribute("viewBox","0 0 24 24");glyph.setAttribute("fill","none");glyph.setAttribute("stroke","currentColor");glyph.setAttribute("stroke-width","1.25");
 path.setAttribute("d","M12 21v-8m0 3C6 16 3 13 3 8c5 0 9 2 9 8Zm0-3c0-5 3-9 9-10 0 5-3 10-9 10Z");
 glyph.append(path);icon.append(glyph);frame.append(icon);
 if(ref){const img=el("img","");img.src=ref.photo;img.alt="";img.width=390;img.height=240;img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>img.remove(),{once:true});frame.append(img);}
 return frame;
}
function render(){
 const lang=language.value,term=norm(search.value),list=[...records.values()].filter(p=>!term||["name_ps","name_fa","name_ur","name_en","scientific_name"].some(k=>norm(p[k]).includes(term)));
 if(!term)list.sort((a,b)=>Number(!!photo(b))-Number(!!photo(a)));filteredCount=list.length;const shown=list.slice(0,visible);results.replaceChildren();
 const labels={ps:["تفصیل ولولئ","د ودې ځای","احتیاط","سرچینه"],fa:["مطالعهٔ جزئیات","زیستگاه","احتیاط","منبع"],ur:["تفصیل پڑھیں","مسکن","احتیاط","حوالہ"],en:["Read details","Habitat","Precautions","Source"]};
 const t=labels[lang]||labels.ps;
 for(const p of shown){
   const article=el("article","");article.className="entry plant-entry";article.append(visual(p));
   const card=el("div","");card.className="plant-copy";article.append(card);
   card.append(el("h3",string(p["name_"+lang])||string(p.name_ps)||string(p.scientific_name)||"—"));
   const sci=el("bdi",string(p.scientific_name));sci.dir="ltr";sci.className="taxonomy";card.append(sci);
   const pairs=[["location_"+lang,t[1]],["warning_"+lang,t[2]],["source",t[3]]].filter(([k])=>string(p[k]));
   const urls=(Array.isArray(p.source_links)?p.source_links:[]).filter(u=>typeof u==="string"&&/^https?:\/\//i.test(u)).slice(0,5);
   if(pairs.length||urls.length){
     const detail=el("details","");detail.lang=lang;detail.dir=lang==="en"?"ltr":"rtl";detail.append(el("summary",t[0]));
     for(const [k,label] of pairs)detail.append(el("h4",label),el("p",string(p[k])));
     for(const [i,u] of urls.entries()){const a=el("a",t[3]+" "+(i+1));a.href=u;a.rel="noopener noreferrer";const line=el("p","");line.append(a);detail.append(line);}
     card.append(detail);
   }
   const ref=photo(p);if(ref){
     const credit=el("div","");credit.className="plant-credit";credit.dir="auto";
     const origin=el("a",ref.author);origin.href=ref.source;origin.rel="noopener noreferrer";
     const license=el("a",ref.license);license.href=ref.licenseURL;license.rel="license noopener";
     credit.append(origin,document.createTextNode(" · "),license);credit.title="Wikimedia Commons · cropped and resized";card.append(credit);
   }
   results.append(article);
 }
 status.textContent=busy?"معلومات را اخیستل کېږي…":failed?(records.size?"ځینې معلومات ښکاري؛ د پاتې ریکارډونو لپاره بیا هڅه وکړئ.":"ژوندي معلومات اوس نه شي اخیستل کېدای؛ بیا هڅه وکړئ."):complete?list.length+" ریکارډونه وموندل شول؛ "+shown.length+" ښکاري.":list.length+" ریکارډونه تر اوسه ترلاسه شوي.";
 more.hidden=busy||(!failed&&complete&&shown.length>=list.length);more.textContent=failed?"بیا هڅه وکړئ":shown.length<list.length?"نور ریکارډونه":"نور معلومات راواخلئ";
}
async function load(all=false){if(busy||complete)return;busy=true;failed=false;render();try{let pages=0;do{const url=new URL("/v1/afghan-plants",location.origin);if(cursor)url.searchParams.set("after",cursor);const res=await fetch(url,{headers:{Accept:"application/json"},cache:"no-store",credentials:"omit"});if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();if(!Array.isArray(data.plants)||!(data.next===null||typeof data.next==="string"))throw Error("invalid response");for(const p of data.plants){if(p&&p.id!=null)records.set(String(p.id),p)}for(const id of Array.isArray(data.removed)?data.removed:[])records.delete(String(id));if(data.next===cursor)throw Error("repeated cursor");cursor=data.next;complete=cursor===null;pages++;render();}while(!complete&&(all||norm(search.value))&&pages<5);}catch(e){failed=true;}finally{busy=false;render();}}
search.addEventListener("input",()=>{visible=24;render();if(norm(search.value)&&!complete&&!busy)load(true)});language.addEventListener("change",()=>{visible=24;render()});more.addEventListener("click",()=>{if(failed){load(!!norm(search.value));return;}if(filteredCount>visible){visible+=24;render();}else if(!complete){visible+=24;load(!!norm(search.value));}});const requested=new URLSearchParams(location.search).get("q");if(requested&&requested.length<=80)search.value=requested;load(!!norm(search.value));
})();