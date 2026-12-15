(function(){
 'use strict';
 const labels={
  ps:'اپ پرانیستل کېږي…',fa:'برنامه باز می‌شود…',ur:'ایپ کھل رہی ہے…',en:'Opening the app…'
 };
 const escape=s=>String(s).replace(/[&<>"]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[k]));
 const source=new URL('../ghazali-logo-256-v1.webp',document.currentScript.src).href;
 window.gkLoadingMarkup=(label,live=true)=>'<span class="gk-wait"'+(live?' role="status"':'')+'><span class="gk-wait-mark" aria-hidden="true"><img src="'+escape(source)+'" width="64" height="72" alt=""></span><span class="gk-wait-label">'+escape(label)+'</span></span>';
 const boot=document.getElementById('gk-boot');
 if(!boot)return;
 let language='ps';try{language=localStorage.getItem('gk_lang')||'ps'}catch{}
 const initial=boot.querySelector('.gk-wait-label');
 if(initial)initial.textContent=labels[language]||labels.ps;
 boot.lang=Object.hasOwn(labels,language)?language:'ps';
 function done(){
  boot.setAttribute('aria-hidden','true');
  boot.classList.add('gk-boot-ready');
  setTimeout(()=>boot.remove(),220);
 }
 // End as soon as the app renders, not after a fixed splash delay.
 const app=document.getElementById('app');
 if(app?.firstElementChild)done();
 else if(app){
  const observer=new MutationObserver(()=>{if(app.firstElementChild){observer.disconnect();done()}});
  observer.observe(app,{childList:true});
  setTimeout(()=>{observer.disconnect();boot.remove()},7300);
 }else boot.remove();
})();
