// Apply the app's stored theme before the Pharmacopoeia first paints.
(function(){
 const palettes=new Set(['green','night','light','sand']);
 function applyTheme(){
  let next='green';
  try{const saved=localStorage.getItem('gk_th');if(palettes.has(saved))next=saved}catch{}
  if(document.documentElement.dataset.theme!==next)document.documentElement.dataset.theme=next;
 }
 function syncBrowserBar(){
  applyTheme();
  const color=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if(color)document.querySelector('meta[name="theme-color"]')?.setAttribute('content',color);
 }
 applyTheme();
 document.addEventListener('DOMContentLoaded',syncBrowserBar,{once:true});
 window.addEventListener('pageshow',syncBrowserBar);
 window.addEventListener('storage',e=>{if(e.key===null||e.key==='gk_th')syncBrowserBar()});
})();
