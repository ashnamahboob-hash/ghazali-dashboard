(function(){
  if(location.origin!=="https://app.ghazalikhazana.com"||window.top!==window.self)return false;
  const r=NATIVE_ROUTE;
  if(typeof go!=="function"||typeof gkHomeOpenUtility!=="function"||!document.querySelector("#app")?.children.length)return false;
  if(["weather","prayer","qibla","calendar","refresh-location"].includes(r)){
    const tab=r==="refresh-location"?"prayer":r;
    if(typeof view!=="undefined"&&view==="weather")gkWSetTab(tab);else gkHomeOpenUtility(tab);
    if(r==="refresh-location"){
      if(!gkWPlaceOpen)gkWTogglePlace();
      gkWGetGPS(false);
    }
  }else go(r==="foods"?"modern":r==="health"?"health":"home");
  return true;
})()
