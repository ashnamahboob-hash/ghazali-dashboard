(function(){
  try {
    if(typeof gkWInfo!=="function"||typeof gkPRWindows!=="function")return null;
    const info=gkWInfo(),c=info.c,day=gkWDay(new Date(),c),langCode=["ps","fa","ur","en"].includes(lang)?lang:"ps";
    const key=JSON.stringify(["widget07",c[0],c[2].toFixed(3),c[3].toFixed(3),c[5],gkWMethod,gkWAsrSchool,gkWAsr,gkWHigh,gkWAdjust,langCode,day[0],day[1],Math.floor((day[2]-1)/7)]);
    let windows=null,solar=null;
    if(key!==PREVIOUS_KEY){
      windows=[];solar=[];
      for(let i=-1;i<90;i++){
        const d=gkPRDay(day,i),t=gkWPrayerDate(c,d);
        const sunrise=gkPREpoch(c,d,t[1]),sunset=gkPREpoch(c,d,t.sunset);
        if(Number.isFinite(sunrise)&&Number.isFinite(sunset)&&sunset>sunrise)solar.push({rise:sunrise,set:sunset});
        for(const w of gkPRWindows(c,d)){
          if(Number.isFinite(w.start))windows.push({i:w.i,start:w.start,end:Number.isFinite(w.end)?w.end:0});
        }
      }
    }
    const p=info.point,valid=info.valid,kind=valid?gkWKind(p.s,info.night):"unknown";
    const weatherUrl="https://app.ghazalikhazana.com/v1/weather?"+(c[6]?"lat="+c[2].toFixed(2)+"&lon="+c[3].toFixed(2):"city="+encodeURIComponent(c[0]));
    const result={v:1,key,lang:langCode,city:gkWName(c),zone:c[5],clock12:gkWClockMode===12,weatherUrl,kind:info.night&&kind==="partly"?"partly-night":kind,temp:valid?String(Math.round(p.v))+"°C":"",weatherTime:valid?Date.parse(p.t):0,weatherSaved:valid?info.data.saved:0,seasonTitle:typeof gkHomeSeason==="function"?gkHomeSeason().title:""};
    if(windows){result.windows=windows;result.solar=solar;}
    return JSON.stringify(result);
  } catch(error){return null}
})()
