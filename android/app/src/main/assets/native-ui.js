(function(){
  "use strict";
  const host="https://app.ghazalikhazana.com", destination=host+"/__native/notifications";
  if(location.origin!==host || window.top!==window.self)return;
  // Native-only read protection, installed once per first-party document (including
  // standalone book readers). Editable personal fields and explicit share actions
  // remain usable. This is a UI deterrent, not DRM.
  if(!window.__gkNativeReadProtection){
    window.__gkNativeReadProtection=true;
    const css=document.createElement("style");css.id="gkNativeReadProtection";
    css.textContent=`
      html,body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
      input:not([readonly]):not([disabled]),textarea:not([readonly]):not([disabled]),[contenteditable="true"],[contenteditable="true"] *,[contenteditable="plaintext-only"],[contenteditable="plaintext-only"] *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}
    `;
    (document.head||document.documentElement).append(css);
    const editable=node=>{
      const el=node?.nodeType===1?node:node?.parentElement;
      return !!el&&(el.isContentEditable||!!el.closest?.('input:not([readonly]):not([disabled]),textarea:not([readonly]):not([disabled])'));
    };
    const selectedEditable=()=>{
      const sel=window.getSelection();
      if(sel&&!sel.isCollapsed)return editable(sel.anchorNode)&&editable(sel.focusNode);
      return editable(document.activeElement);
    };
    for(const name of ["contextmenu","selectstart","dragstart"])document.addEventListener(name,e=>{if(!editable(e.target))e.preventDefault()},true);
    for(const name of ["copy","cut"])document.addEventListener(name,e=>{if(!selectedEditable()){e.preventDefault();e.stopImmediatePropagation()}},true);
    document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&["a","c","x"].includes(String(e.key).toLowerCase())&&!editable(document.activeElement)){e.preventDefault();e.stopImmediatePropagation()}},true);
    document.addEventListener("selectionchange",()=>{const sel=getSelection();if(sel&&!sel.isCollapsed&&!selectedEditable())sel.removeAllRanges()});
  }
  window.__gkNativeBack=function(){
    if(typeof view!=="string"||typeof go!=="function")return "reload";
    // A native back closes an active photo viewer first, then returns directly to
    // the Home page once. The existing top-bar arrows retain page-by-page navigation.
    if(history.state?.gkPhotoLayer&&typeof goBack==="function"){goBack();return "overlay"}
    if(view==="home"&&(typeof cur==="undefined"||cur===null))return "exit";
    go("home");
    return view==="home"?"home":"reload";
  };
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
  if(!document.getElementById("gkAndroidHomeLayout")){
    const css=document.createElement("style");css.id="gkAndroidHomeLayout";css.textContent=`
      #app .gk-native-wisdom-foot>span{white-space:nowrap;flex-shrink:0;direction:ltr;unicode-bidi:isolate}
      @media(max-width:370px){
        #app .gk-native-wisdom-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
        #app .gk-native-wisdom-foot>div{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px!important;width:100%;align-items:stretch!important}
        #app .gk-native-wisdom-foot button{min-width:0!important;padding:7px 4px;line-height:1.35;white-space:normal;display:flex;align-items:center;justify-content:center;text-align:center;min-height:46px;align-self:stretch!important}
        #app .gk-hn-dailyactions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.70fr);gap:5px;width:100%}
        #app .gk-hn-dailyactions button{min-width:0;padding:6px 4px;white-space:normal;line-height:1.35;justify-content:center;min-height:36px;font-size:12px}
        #app .gk-hn-dailytools button{min-height:32px}
      }`;
    document.head.append(css)
  }
  // The account adapter keeps its original save/retry behavior; only change the visual notice.
  if(typeof toast==="function"&&!window.__gkNativeToast){
    window.__gkNativeToast=true;
    let timer;
    toast=function(message){
      let el=document.getElementById("gk-native-toast");
      if(!el){
        el=document.createElement("div");el.id="gk-native-toast";
        el.setAttribute("role","status");el.setAttribute("aria-live","polite");
        el.style.cssText="position:fixed;inset-inline:16px;bottom:calc(78px + env(safe-area-inset-bottom,0px));margin-inline:auto;max-width:380px;width:max-content;max-inline-size:min(380px,calc(100vw - 32px));box-sizing:border-box;padding:10px 14px;border:1px solid #D4AF37;border-radius:12px;background:#064E3B;color:#FFF8E6;font-size:14px;line-height:1.55;font-weight:600;z-index:99998;text-align:center;box-shadow:0 6px 20px #0003;pointer-events:none;overflow-wrap:anywhere";
        document.body.append(el);
      }
      el.dir="auto";el.textContent=String(message??"");
      clearTimeout(timer);timer=setTimeout(()=>el.remove(),el.textContent.length>65?3400:2200);
    };
  }
  // Administrative datasets can contain several language aliases separated by a slash.
  // Choose the locale's place label without altering coordinates or claiming village precision.
  if(typeof gkWName==="function"&&!window.__gkNativePlaceLabel){
    window.__gkNativePlaceLabel=true;
    const originalName=gkWName;
    gkWName=function(c){
      c=c||gkWCityRow();
      const value=originalName(c);
      if(!Array.isArray(c)||c[8]!=="admin"||lang==="en"||typeof value!=="string")return value;
      return value.split(/([،,])/).map(part=>{
        const names=part.split(/\s*\/\s*/).map(s=>s.trim()).filter(Boolean);
        if(names.length<2)return part;
        return (part.match(/^\s*/)?.[0]||"")+(lang==="fa"?names[names.length-1]:names[0])+(part.match(/\s*$/)?.[0]||"");
      }).join("");
    };
  }
  if(!window.__gkNativeGoogleClick){
    // Account remains the real web account; only a genuine user click requests the system browser.
    window.__gkNativeGoogleClick=true;
    document.addEventListener("click",event=>{
      const button=event.target.closest?.(".a2-google");
      if(!button||!event.isTrusted||button.disabled||!root.contains(button)||typeof view!=="string"||view!=="usr"||!googleReady||accountSignedIn)return;
      event.preventDefault();event.stopImmediatePropagation();
      location.assign(host+"/__native/google");
    },true);
  }
  function reconcile(){
    const nextWisdom=root.querySelector('[data-hn-action="nextWisdom"]');
    if(nextWisdom?.parentElement?.parentElement)nextWisdom.parentElement.parentElement.classList.add("gk-native-wisdom-foot");
    const shareLabel={ps:"شریکول",fa:"اشتراک‌گذاری",ur:"شیئر کریں",en:"Share"}[document.documentElement.lang]||"شریکول";
    root.querySelectorAll('[data-hn-action="shareWisdom"],[data-hn-action="sharePlant"]').forEach(button=>{
      for(const node of button.childNodes)if(node.nodeType===3&&node.textContent.trim()&&node.textContent.trim()!==shareLabel)node.textContent=shareLabel;
      if(button.getAttribute("aria-label")!==shareLabel)button.setAttribute("aria-label",shareLabel);
    });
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
