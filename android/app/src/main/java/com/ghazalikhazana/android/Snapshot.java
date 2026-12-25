package com.ghazalikhazana.android;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

final class Snapshot {
    static final String PREF="ghazali_native_daily_v1";
    static SharedPreferences prefs(Context c){return c.getSharedPreferences(PREF,Context.MODE_PRIVATE);}
    final JSONObject data; final JSONArray windows; final String lang, city, zone; final boolean clock12;
    Snapshot(Context c){data=parse(prefs(c).getString("snapshot","{}"));windows=data.optJSONArray("windows")==null?new JSONArray():data.optJSONArray("windows");lang=Arrays.asList("ps","fa","ur","en").contains(data.optString("lang"))?data.optString("lang"):"ps";city=data.optString("city","");String z=data.optString("zone",ZoneId.systemDefault().getId());String valid;try{valid=ZoneId.of(z).getId();}catch(Exception e){valid=ZoneId.systemDefault().getId();}zone=valid;clock12=data.optBoolean("clock12",false);}
    static JSONObject parse(String s){try{return new JSONObject(s);}catch(Exception e){return new JSONObject();}}
    static String clean(String s,int n){if(s==null)return "";s=s.replaceAll("[\\p{Cntrl}]"," ").trim();return s.length()>n?s.substring(0,n):s;}
    static boolean save(Context c,JSONObject n) {
        if(n==null||n.optInt("v")!=1)return false;
        Snapshot old=new Snapshot(c);
        String city=clean(n.optString("city"),120),zone=n.optString("zone"),lang=n.optString("lang"),key=clean(n.optString("key"),220);
        if(city.isEmpty()||key.isEmpty()||!Arrays.asList("ps","fa","ur","en").contains(lang))return false;
        try{ZoneId.of(zone);}catch(Exception e){return false;}
        try{
            JSONArray rows=n.optJSONArray("windows");
            if(rows==null){if(!key.equals(old.data.optString("key")))return false;rows=old.windows;}
            if(rows.length()>1000)return false;
            JSONArray accepted=new JSONArray(); long now=System.currentTimeMillis(),max=now+100L*86400000L;
            for(int i=0;i<rows.length();i++){JSONObject r=rows.optJSONObject(i);if(r==null)continue;int id=r.optInt("i",-1);long start=r.optLong("start",0),end=r.optLong("end",0);if(!Arrays.asList(0,2,3,4,5).contains(id)||start<now-3L*86400000L||start>max)continue;
                JSONObject o=new JSONObject();o.put("i",id);o.put("start",start);if(end>start&&end<=max+86400000L)o.put("end",end);accepted.put(o);}
            JSONObject d=new JSONObject();d.put("v",1);d.put("city",city);d.put("zone",zone);d.put("lang",lang);d.put("key",key);d.put("clock12",n.optBoolean("clock12"));d.put("windows",accepted);d.put("sync",now);d.put("seasonTitle",clean(n.optString("seasonTitle",old.data.optString("seasonTitle","")),60));
            JSONArray sun=n.optJSONArray("solar");if(sun==null&&key.equals(old.data.optString("key")))sun=old.data.optJSONArray("solar");
            if(sun!=null&&sun.length()<=100){JSONArray acceptedSolar=new JSONArray();for(int i=0;i<sun.length();i++){JSONObject r=sun.optJSONObject(i);if(r==null)continue;long rise=r.optLong("rise"),set=r.optLong("set");if(rise>=now-3L*86400000L&&set>rise&&set-rise<=24*3600000L&&set<=max+86400000L)acceptedSolar.put(new JSONObject().put("rise",rise).put("set",set));}d.put("solar",acceptedSolar);}
            String url=n.optString("weatherUrl");if(url.matches("^https://app\\.ghazalikhazana\\.com/v1/weather\\?(city=[a-z0-9_%.-]{1,90}|lat=-?[0-9]{1,2}(\\.[0-9]{1,2})?&lon=-?[0-9]{1,3}(\\.[0-9]{1,2})?)$"))d.put("weatherUrl",url);
            String temp=clean(n.optString("temp"),12),kind=clean(n.optString("kind"),20);long observed=n.optLong("weatherTime",0),saved=n.optLong("weatherSaved",0);
            if(temp.matches("[-+]?\\d{1,3}°C")&&observed>now-90*60000L&&observed<now+90*60000L&&saved>now-12*3600000L){d.put("temp",temp);d.put("kind",kind);d.put("weatherTime",observed);d.put("weatherSaved",saved);}
            else if(d.optString("weatherUrl").equals(old.data.optString("weatherUrl"))){for(String k:new String[]{"temp","kind","weatherTime","weatherSaved"})if(old.data.has(k))d.put(k,old.data.get(k));}
            prefs(c).edit().putString("snapshot",d.toString()).apply();return true;
        }catch(Exception e){return false;}
    }
    boolean isNight(){
        long now=System.currentTimeMillis();ZoneId z=ZoneId.of(zone);LocalDate date=Instant.ofEpochMilli(now).atZone(z).toLocalDate();
        JSONArray sun=data.optJSONArray("solar");
        if(sun!=null)for(int j=0;j<sun.length();j++){JSONObject r=sun.optJSONObject(j);if(r==null)continue;long a=r.optLong("rise"),b=r.optLong("set");if(a>0&&b>a&&Instant.ofEpochMilli(a).atZone(z).toLocalDate().equals(date))return now<a||now>=b;}
        JSONObject fajr=today(0),maghrib=today(4);if(fajr!=null&&maghrib!=null){long a=fajr.optLong("end"),b=maghrib.optLong("start");if(a>0&&b>a)return now<a||now>=b;}
        return kind().equals("night")||kind().equals("partly-night");
    }
    boolean weatherAvailable(){long t=data.optLong("weatherTime"),saved=data.optLong("weatherSaved"),now=System.currentTimeMillis();return data.has("temp")&&Math.abs(t-now)<=90*60000L&&now-saved<=12*3600000L;}
    String temp(){return weatherAvailable()?data.optString("temp"):"—";}
    String kind(){return weatherAvailable()?data.optString("kind"):"unknown";}
    String weatherIcon(){switch(kind()){case "sun":return "☀";case "night":return "☾";case "partly":case "partly-night":return "☁";case "rain":return "☂";case "thunder":return "ϟ";case "snow":return "❄";case "cloud":return "☁";default:return "—";}}
    String weatherText(){switch(kind()){case "sun":return l("لمر","آفتابی","دھوپ","Sunny");case "night":return l("صافه شپه","شب صاف","صاف رات","Clear night");case "partly":case "partly-night":return l("نیمه ورېځ","نیمه ابری","جزوی ابر آلود","Partly cloudy");case "rain":return l("باران","باران","بارش","Rain");case "thunder":return l("تالنده","رعد و برق","آندھی","Thunder");case "snow":return l("واوره","برف","برف","Snow");case "cloud":return l("ورېځ","ابری","ابر آلود","Cloudy");default:return l("معلومات لا نسته","داده در دسترس نیست","معلومات دستیاب نہیں","No recent forecast");}}
    String l(String ps,String fa,String ur,String en){switch(lang){case "fa":return fa;case "ur":return ur;case "en":return en;default:return ps;}}
    String displayCity(){return city.isEmpty()?l("اپ خلاص کړئ","برنامه را باز کنید","ایپ کھولیں","Open app to sync"):city;}
    String prayer(int i){switch(i){case 0:return l("سهار (فجر)","فجر","فجر","Fajr");case 2:return l("ماپښین (ظهر)","ظهر","ظہر","Dhuhr");case 3:return l("مازدیګر (عصر)","عصر","عصر","Asr");case 4:return l("ماښام (مغرب)","مغرب","مغرب","Maghrib");case 5:return l("ماخستن (عشاء)","عشا","عشاء","Isha");default:return "—";}}
    String shortPrayer(int i){switch(i){case 0:return l("فجر","فجر","فجر","Fajr");case 2:return l("ظهر","ظهر","ظہر","Dhuhr");case 3:return l("عصر","عصر","عصر","Asr");case 4:return l("مغرب","مغرب","مغرب","Maghrib");case 5:return l("عشاء","عشا","عشاء","Isha");default:return "—";}}
    String time(long ms){if(ms<=0)return "—";try{return DateTimeFormatter.ofPattern(clock12?"hh:mm a":"HH:mm",Locale.US).format(Instant.ofEpochMilli(ms).atZone(ZoneId.of(zone)));}catch(Exception e){return "—";}}
    String clockPattern(){return clock12?"hh:mm a":"HH:mm";}
    JSONObject current(long now){JSONObject best=null;long latest=Long.MIN_VALUE;for(int j=0;j<windows.length();j++){JSONObject w=windows.optJSONObject(j);if(w==null)continue;long t=w.optLong("start"),end=w.optLong("end");if(t<=now&&now<end&&t>latest){latest=t;best=w;}}return best;}
    JSONObject next(long now){JSONObject best=null;long min=Long.MAX_VALUE;for(int j=0;j<windows.length();j++){JSONObject w=windows.optJSONObject(j);if(w==null)continue;long t=w.optLong("start");if(t>now&&t<min){min=t;best=w;}}return best;}
    JSONObject today(int i){LocalDate day=LocalDate.now(ZoneId.of(zone));for(int j=0;j<windows.length();j++){JSONObject w=windows.optJSONObject(j);if(w!=null&&w.optInt("i")==i&&Instant.ofEpochMilli(w.optLong("start")).atZone(ZoneId.of(zone)).toLocalDate().equals(day))return w;}return null;}
    String dayName(){int i=LocalDate.now(ZoneId.of(zone)).getDayOfWeek().getValue()%7;String[] ps={"یکشنبه","دوشنبه","سه شنبه","چهارشنبه","پنجشنبه","جمعه","شنبه"},fa={"یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه","شنبه"},ur={"اتوار","پیر","منگل","بدھ","جمعرات","جمعہ","ہفتہ"},en={"Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"};return (lang.equals("fa")?fa:lang.equals("ur")?ur:lang.equals("en")?en:ps)[i];}
}
