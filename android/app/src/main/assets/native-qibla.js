(function(){
"use strict";
if(location.origin!=="https://app.ghazalikhazana.com"||window.top!==window.self||typeof gkQ!=="object"||typeof gkQEvent!=="function")return;
if(window.gkNativeQiblaResume){window.gkNativeQiblaResume();return;}
const active=()=>view==="weather"&&gkWTab==="qibla"&&!document.hidden;
const signal=on=>location.assign(location.origin+"/__native/qibla?active="+(on?"1":"0"));
const texts={
 ps:["د حسګر دقت","مقناطیسي ساحه","حسګر ته انتظار","لوړ","منځنی","کم","باوري نه دی","د حسګر سمول","موبایل له فلزي شیانو لیري وساتئ او د ۸ په شکل یې څو ځله وڅرخوئ؛ بیا یې هوار ونیسئ.","بندول","قطب‌نما نسته"],
 fa:["دقت حسگر","میدان مغناطیسی","در انتظار حسگر","زیاد","متوسط","کم","نامطمئن","کالیبره کردن حسگر","گوشی را از فلز دور کنید، چند بار به شکل ۸ حرکت دهید و سپس افقی بگیرید.","بستن","قطب‌نما در دسترس نیست"],
 ur:["سینسر کی درستگی","مقناطیسی میدان","سینسر کا انتظار","زیادہ","درمیانی","کم","ناقابل اعتماد","سینسر کی تصحیح","فون دھات سے دور رکھیں، کئی بار ۸ کی شکل میں گھمائیں، پھر ہموار رکھیں۔","بند کریں","قطب نما دستیاب نہیں"],
 en:["Sensor accuracy","Magnetic field","Waiting for sensor","High","Medium","Low","Unreliable","Calibrate sensor","Keep the phone away from metal, move it several times in a figure of eight, then hold it flat.","Close","Compass unavailable"]
};
let sample=null,expanded=false;
const t=()=>texts[lang]||texts.ps;
function mk(tag,txt){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;return el}
function details(){
 const parent=document.querySelector(".gk-pr-qibla");if(!active()||!parent)return;
 let card=parent.querySelector(".gk-native-qibla-status");
 if(!card){
  card=mk("section");card.className="gk-native-qibla-status";
  card.style.cssText="margin:.9rem 0 0;padding:.85rem 1rem;border:1px solid var(--gk-ui-border,#D4AF37);border-radius:14px;text-align:start";
  const status=mk("p");status.className="gk-native-qibla-meter";status.style.cssText="margin:0;font-size:.93rem;line-height:1.75";
  const button=mk("button");button.type="button";button.className="gk-w-today gk-native-qibla-calibrate";button.style.cssText="width:100%;margin-top:.65rem";button.addEventListener("click",()=>{expanded=!expanded;details()});
  const help=mk("div");help.className="gk-native-qibla-help";help.style.cssText="text-align:center;margin-top:.7rem;line-height:1.6";
  const figure=document.createElementNS("http://www.w3.org/2000/svg","svg");figure.setAttribute("viewBox","0 0 180 94");figure.setAttribute("width","150");figure.setAttribute("role","img");figure.setAttribute("aria-label","8");const path=document.createElementNS(figure.namespaceURI,"path");path.setAttribute("d","M90 47C65 13 40 14 25 27C8 42 17 70 40 73C62 77 78 61 90 47S119 16 141 21C165 25 171 51 155 66C138 81 115 79 90 47Z");path.setAttribute("fill","none");path.setAttribute("stroke","#D4AF37");path.setAttribute("stroke-width","7");figure.append(path);const text=mk("p");text.className="gk-native-qibla-guide";text.style.margin="4px 0 0";help.append(figure,text);
  card.append(status,button,help);parent.append(card);
 }
 const a=t(),meter=card.querySelector(".gk-native-qibla-meter"),btn=card.querySelector(".gk-native-qibla-calibrate"),help=card.querySelector(".gk-native-qibla-help");
 const label=sample&&sample.supported!==false?({3:a[3],2:a[4],1:a[5],0:a[6]}[sample.accuracy]||a[2]):sample?a[10]:a[2];
 meter.textContent=a[0]+": "+label+" · "+a[1]+": "+(Number.isFinite(sample?.field)?Math.round(sample.field*10)/10+" μT":"—");
 btn.textContent=expanded?a[9]:a[7];btn.setAttribute("aria-expanded",String(expanded));help.hidden=!expanded;help.style.display=expanded?"block":"none";help.querySelector(".gk-native-qibla-guide").textContent=a[8];
}
const stopOriginal=gkQStop;
gkQStop=function(state=-1,repaint=true){const was=gkQ.running;stopOriginal(state,repaint);sample=null;if(was)signal(false);details()};
gkQStart=async function(){
 if(gkQ.running||!active())return;
 if(!gkQModel(gkWCityRow())){gkQStop(11);return}
 ++gkQ.serial;gkQ.pending=false;gkQ.running=true;gkQ.state=2;gkQ.heading=NaN;gkQ.accuracy=NaN;gkQ.last=0;gkQ.start=Date.now();sample=null;gkQPaint();details();
 signal(true);
 gkQ.timer=setInterval(()=>{if(!active()){gkQExit();return}if(Date.now()-(gkQ.last||gkQ.start)>6500){gkQStop(5);return}details()},900);
};
window.gkNativeQiblaReading=function(data){
 if(!active()||!gkQ.running)return;
 if(!data||typeof data!=="object")return;
 if(data.supported===false){gkQStop(5);sample=data;details();return}
 sample=data;gkQ.last=Date.now();
 if(!data.valid||!Number.isFinite(data.magnetic)||!Number.isFinite(data.pitch)||!Number.isFinite(data.roll)||data.accuracy<=1){
   gkQ.state=!data.valid?3:10;gkQ.heading=NaN;gkQ.accuracy=NaN;gkQPaint();
 }else {
   // Android's status enum is not a degree estimate. Do not claim exact alignment.
   gkQEvent({webkitCompassHeading:data.magnetic,beta:data.pitch,gamma:data.roll});
 }
 details();
};
window.gkNativeQiblaResume=function(){
 if(!active())return;
 details();
 if(gkQ.running){signal(true);return;}
 gkQPageReady();
};
// Take over a web session already started before native injection.
if(active()){
 if(gkQ.running){stopOriginal(-1,false);gkQ.autoTried=false}
 window.gkNativeQiblaResume();
}
})()
