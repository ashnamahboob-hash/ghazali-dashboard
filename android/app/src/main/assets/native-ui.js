(function(){
  "use strict";
  const host="https://app.ghazalikhazana.com", destination=host+"/__native/notifications";
  if(location.origin!==host || window.top!==window.self)return;
  const root=document.querySelector("#app");
  if(!root)return;
  const labels={ps:"خبرتیاوې او اذان",fa:"اعلان‌ها و اذان",ur:"اطلاعات اور اذان",en:"Notifications & adhan"};
  const icons='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2 2 0 0 0 4 0"/></svg>';
  function text(){return labels[document.documentElement.lang]||labels.ps}
  function link(mode){
    const a=document.createElement("button");a.type="button";a.dataset.gkNativeNotification=mode;a.addEventListener("click",()=>location.assign(destination));
    if(mode==="more"){
      a.className="gk-hn-more-card";
      const icon=document.createElement("span");icon.className="gk-hn-icon";icon.setAttribute("aria-hidden","true");icon.innerHTML=icons;
      const title=document.createElement("strong");title.textContent=text();
      const arrow=document.createElement("span");arrow.setAttribute("aria-hidden","true");arrow.textContent=document.documentElement.dir==="ltr"?"›":"‹";
      a.append(icon,title,arrow);
    }else{
      a.className="gk-hn-more-card";a.style.width="100%";a.style.boxSizing="border-box";a.style.minHeight="52px";
      const icon=document.createElement("span");icon.className="gk-hn-icon";icon.setAttribute("aria-hidden","true");icon.innerHTML=icons;
      const title=document.createElement("strong");title.textContent=text();
      const arrow=document.createElement("span");arrow.setAttribute("aria-hidden","true");arrow.textContent=document.documentElement.dir==="ltr"?"›":"‹";
      a.append(icon,title,arrow);
    }
    return a;
  }
  function reconcile(){
    // Keep the separate browser/PWA reminder configuration intact on disk, but
    // in the Android shell let the operating-system scheduler alone handle alerts.
    try { if(typeof gkPR==="object"&&gkPR){gkPR.start=false;gkPR.before=false;gkPR.end=false;gkPR.adhan=false;} }catch(e){}
    const more=Array.from(root.querySelectorAll(".gk-hn-more-grid")).find(g=>g.querySelector('button[onclick="go(\'set\')"]'));
    if(more && !more.querySelector('[data-gk-native-notification="more"]')){
      const a=link("more"),settings=more.querySelector('button[onclick="go(\'set\')"]');
      more.insertBefore(a,settings.nextSibling);
    }
    const prayer=root.querySelector(".gk-pr-settings");
    if(prayer && !prayer.querySelector('[data-gk-native-notification="prayer"]')){
      // Use the existing card position, with one action rather than the web-only controls.
      const section=document.createElement("section");section.className="gk-w-card gk-native-prayer-notice";
      section.append(link("prayer"));prayer.replaceWith(section);
    }
  }
  if(window.__gkNativeUiObserver){reconcile();return;}
  window.__gkNativeUiObserver=new MutationObserver(reconcile);
  window.__gkNativeUiObserver.observe(root,{childList:true,subtree:true});
  reconcile();
})()
