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
let sample=null,expanded=false,latest=null,paintFrame=0;
const alignmentText={ps:"د قبلې لور ته نږدې برابر یاست",fa:"تقریباً رو به قبله هستید",ur:"آپ تقریباً قبلہ رخ ہیں",en:"Approximately facing Qibla"};
const mediumText={ps:"قبلې ته نږدې یاست؛ د حسګر دقت منځنی دی",fa:"نزدیک به قبله؛ دقت حسگر متوسط است",ur:"قبلہ رخ کے قریب؛ سینسر کی درستگی درمیانی ہے",en:"Near Qibla; medium sensor accuracy"};
const originalFeedback=gkQFeedback;
function nearAligned(delta){return sample?.valid===true&&sample.accuracy>=2&&Number.isFinite(sample.pitch)&&Number.isFinite(sample.roll)&&Math.abs(sample.pitch)<=35&&Math.abs(sample.roll)<=35&&Math.abs(delta)<=5}
gkQFeedback=function(delta,accuracy){
 if(active()&&nearAligned(delta)){const labels=sample.accuracy===3?alignmentText:mediumText;return {aligned:false,label:labels[lang]||labels.ps}}
 return originalFeedback(delta,accuracy)
};
const originalPaint=gkQPaint;
function put(el,attr,val){if(el&&el.getAttribute(attr)!==String(val))el.setAttribute(attr,String(val))}
function iconAndColor(){
 const q=document.getElementById("gkQCompass"),needle=document.getElementById("gkQNeedle");
 if(!q||!needle||!active())return;
 const aligned=gkQ.running&&gkQ.state===0&&Number.isFinite(gkQ.heading)&&nearAligned(gkQDelta(gkWQibla(gkWCityRow()),gkQ.heading));
 q.classList.toggle("gk-native-near",aligned&&sample.accuracy===3);
 q.classList.toggle("gk-native-near-medium",aligned&&sample.accuracy===2);
 // Kaaba glyph follows the Qibla needle, not the north dial. Keep upright.
 let glyph=needle.querySelector(".gk-native-kaaba");
 if(!glyph){
  const ns="http://www.w3.org/2000/svg";
  glyph=document.createElementNS(ns,"g");glyph.setAttribute("class","gk-native-kaaba");glyph.setAttribute("aria-hidden","true");
  glyph.innerHTML='<circle cx="120" cy="38" r="13" fill="#F8F6EF" stroke="#D4AF37" stroke-width="1.5"/><path d="M111 33l9-4 9 4v11l-9 4-9-4Z" fill="#1B2520" stroke="#D4AF37" stroke-width=".8"/><path d="M120 29v19M111 36l9-3 9 3" fill="none" stroke="#D4AF37" stroke-width="1.4"/>';
  needle.append(glyph);
 }
 let delta=gkQ.running&&gkQ.state===0&&Number.isFinite(gkQ.heading)?gkQDelta(gkWQibla(gkWCityRow()),gkQ.heading):gkWQibla(gkWCityRow());
 put(glyph,"transform","rotate("+(-delta)+" 120 38)");
}
const style=mk("style");style.id="gk-native-qibla-color";style.textContent="#gkQCompass.gk-native-near{color:#20a668!important;background:#16834f14;border-radius:50%;box-shadow:0 0 0 3px #20a66899}#gkQCompass.gk-native-near #gkQNeedle>path:first-child{fill:#20a668;stroke:#08663a} .gk-pr-qibla:has(#gkQCompass.gk-native-near) #gkQStatus{color:#0B6738!important;background:#E3F8E8;border-radius:8px;padding:4px 8px;font-weight:700}#gkQCompass.gk-native-near-medium{color:#D4AF37!important;background:#d4af3714;border-radius:50%;box-shadow:0 0 0 3px #d4af3799}#gkQCompass.gk-native-near-medium #gkQNeedle>path:first-child{fill:#F0BC50;stroke:#996200}.gk-pr-qibla:has(#gkQCompass.gk-native-near-medium) #gkQStatus{color:#754500!important;background:#FFF0CD;border-radius:8px;padding:4px 8px;font-weight:700}";document.head.append(style);
gkQPaint=function(){originalPaint();iconAndColor()};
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
 const line=a[0]+": "+label+" · "+a[1]+": "+(Number.isFinite(sample?.field)?Math.round(sample.field)+" μT":"—");if(meter.textContent!==line)meter.textContent=line;
 const title=expanded?a[9]:a[7];if(btn.textContent!==title)btn.textContent=title;put(btn,"aria-expanded",expanded);if(help.hidden===expanded)help.hidden=!expanded;const display=expanded?"block":"none";if(help.style.display!==display)help.style.display=display;const guide=help.querySelector(".gk-native-qibla-guide");if(guide.textContent!==a[8])guide.textContent=a[8];
}
const stopOriginal=gkQStop;
gkQStop=function(state=-1,repaint=true){const was=gkQ.running;stopOriginal(state,repaint);sample=null;latest=null;if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0}iconAndColor();if(was)signal(false);details()};
gkQStart=async function(){
 if(gkQ.running||!active())return;
 if(!gkQModel(gkWCityRow())){gkQStop(11);return}
 ++gkQ.serial;gkQ.pending=false;gkQ.running=true;gkQ.state=2;gkQ.heading=NaN;gkQ.accuracy=NaN;gkQ.last=0;gkQ.start=Date.now();sample=null;gkQPaint();details();
 signal(true);
 gkQ.timer=setInterval(()=>{if(!active()){gkQExit();return}if(Date.now()-(gkQ.last||gkQ.start)>6500){gkQStop(5);return}details()},900);
};
function frame(){
 paintFrame=0;
 const data=latest;latest=null;
 if(!data||!active()||!gkQ.running)return;
 sample=data;
 if(data.supported===false){gkQStop(5);sample=data;details();return}
 if(!data.valid||!Number.isFinite(data.magnetic)||!Number.isFinite(data.pitch)||!Number.isFinite(data.roll)){
   gkQ.state=3;gkQ.heading=NaN;gkQ.accuracy=NaN;
 }else if(Math.abs(data.pitch)>35||Math.abs(data.roll)>35){
   gkQ.state=3;gkQ.heading=NaN;gkQ.accuracy=NaN;
 }else if(data.accuracy<=1){
   gkQ.state=10;gkQ.heading=NaN;gkQ.accuracy=NaN;
 }else if(gkQModel(gkWCityRow())){
   const angle=Number(window.screen?.orientation?.angle??window.orientation??0)||0;
   const magnetic=gkQNorm(data.magnetic+angle),heading=gkQTrueHeading(magnetic,gkQ.correction);
   // Rotation vector is already fused by Android. Fallback magnetic/accel readings get one circular filter only.
   gkQ.heading=Number.isFinite(gkQ.heading)&&!data.fused?gkQNorm(gkQ.heading+gkQDelta(heading,gkQ.heading)*.72):heading;
   gkQ.accuracy=NaN;gkQ.state=0;
 }else{gkQStop(11);return}
 // Keep the existing dial/needle IDs, but avoid rewriting DOM status on every sample.
 const q=document.getElementById("gkQCompass"),valid=gkQ.state===0&&Number.isFinite(gkQ.heading);
 if(q){
   const target=gkWQibla(gkWCityRow()),head=valid?gkQ.heading:0,delta=valid?gkQDelta(target,head):target,t=gkQT();
   put(document.getElementById("gkQNeedle"),"transform","rotate("+delta+" 120 120)");
   put(document.getElementById("gkQDial"),"transform","rotate("+(-head)+" 120 120)");
   q.classList.remove("aligned");q.classList.toggle("live",valid);q.classList.toggle("waiting",!valid);
   const label=valid?gkQFeedback(delta,NaN).label:t[gkQ.state],status=document.getElementById("gkQStatus"),value=document.getElementById("gkQHeading");
   if(status){if(status.textContent!==label)status.textContent=label;if(status.hidden!==!label)status.hidden=!label}
   if(value){const line=valid?t[12]+": "+Math.round(head)%360+"°":"";if(value.textContent!==line)value.textContent=line;if(value.hidden===valid)value.hidden=!valid}
   iconAndColor();
 }
 details();
}
window.gkNativeQiblaReading=function(data){
 if(!active()||!gkQ.running||!data||typeof data!=="object")return;
 latest=data;gkQ.last=Date.now();
 if(!paintFrame)paintFrame=requestAnimationFrame(frame);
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
