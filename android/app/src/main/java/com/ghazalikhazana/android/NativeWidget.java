package com.ghazalikhazana.android;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.Build;
import android.widget.RemoteViews;
import org.json.JSONObject;

abstract class NativeWidget extends AppWidgetProvider {
    abstract String type();
    private static final String PASSIVE="com.ghazalikhazana.android.WIDGET_PASSIVE";
    @Override public void onReceive(Context c,Intent intent){if(PASSIVE.equals(intent.getAction()))return;super.onReceive(c,intent);}
    static PendingIntent passive(Context c,int id){
        Intent intent=new Intent(c,HomeWidget.class).setAction(PASSIVE);
        // Same immutable broadcast on every passive surface of this widget. It
        // launches no activity, writes no data, and performs no refresh/network work.
        return PendingIntent.getBroadcast(c,id,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){for(int id:ids)draw(c,m,id,type());PrayerAlarm.schedule(c);WeatherJob.consider(c);}
    @Override public void onEnabled(Context c){PrayerAlarm.schedule(c);WeatherJob.consider(c);}
    @Override public void onDisabled(Context c){PrayerAlarm.schedule(c);WeatherJob.consider(c);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager m,int id,android.os.Bundle opts){draw(c,m,id,type());}
    static final Class<?>[] PROVIDERS={HomeWidget.class,WeatherWidget.class,PrayerWidget.class,CalendarWidget.class,RoundClockWidget.class,ClassicClockWidget.class,DigitalClockWidget.class};
    static final String[] TYPES={"home","weather","prayer","calendar","round","classic","digital"};
    static boolean any(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(Class<?> p:PROVIDERS)if(m.getAppWidgetIds(new ComponentName(c,p)).length>0)return true;return false;}
    static void refresh(Context c){AppWidgetManager m=AppWidgetManager.getInstance(c);for(int i=0;i<PROVIDERS.length;i++)for(int id:m.getAppWidgetIds(new ComponentName(c,PROVIDERS[i])))draw(c,m,id,TYPES[i]);}
    static synchronized String locationActionToken(Context c){android.content.SharedPreferences p=Snapshot.prefs(c);String token=p.getString("location_action_token","");if(token.isEmpty()){token=java.util.UUID.randomUUID().toString();p.edit().putString("location_action_token",token).commit();}return token;}
    static PendingIntent open(Context c,int id,String route){Intent intent=new Intent(c,MainActivity.class).putExtra("route",route).setAction("com.ghazalikhazana.android.OPEN."+route+"."+id);if("refresh-location".equals(route))intent.putExtra("location_action_token",locationActionToken(c));return PendingIntent.getActivity(c,id,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static void put(RemoteViews v,int id,String s){v.setTextViewText(id,s);}
    static String widgetZone(Context c,Snapshot s,int id,String type){boolean clock=type.equals("round")||type.equals("classic")||type.equals("digital");return clock&&Snapshot.prefs(c).getBoolean("widget_device_zone_"+id,false)?java.time.ZoneId.systemDefault().getId():s.zone;}
    static String widgetFormat(Context c,Snapshot s,int id){int format=Snapshot.prefs(c).getInt("widget_format_"+id,0);return (format==12||(format==0&&s.clock12))?"hh:mm a":"HH:mm";}
    static String widgetTime(Context c,Snapshot s,int id,long t){if(t<=0)return "—";try{return java.time.format.DateTimeFormatter.ofPattern(widgetFormat(c,s,id),java.util.Locale.US).format(java.time.Instant.ofEpochMilli(t).atZone(java.time.ZoneId.of(s.zone)));}catch(Exception e){return "—";}}
    static void clock(Context c,RemoteViews v,Snapshot s,int id,String type){v.setString(R.id.clock,"setTimeZone",widgetZone(c,s,id,type));String format=widgetFormat(c,s,id);v.setCharSequence(R.id.clock,"setFormat12Hour",format);v.setCharSequence(R.id.clock,"setFormat24Hour",format);}
    @Override public void onDeleted(Context c,int[] ids){android.content.SharedPreferences.Editor e=Snapshot.prefs(c).edit();for(int id:ids)e.remove("widget_format_"+id).remove("widget_device_zone_"+id);e.apply();}

    static int chooseLayout(AppWidgetManager m,int id,String type){
        android.os.Bundle o=m.getAppWidgetOptions(id);
        int h=o==null?0:o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,0);
        int w=o==null?0:o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,0);
        boolean compactHome=(h>0&&h<268)||(w>0&&w<270);
        switch(type){
            case "home":return compactHome?R.layout.widget_home_compact:R.layout.widget_home;
            case "weather":return (h>0&&h<140)||(w>0&&w<128)?R.layout.widget_weather_compact:R.layout.widget_weather;
            case "prayer":return h>0&&h<145?R.layout.widget_prayer_compact:R.layout.widget_prayer;
            case "calendar":return h>0&&h<152?R.layout.widget_calendar_compact:R.layout.widget_calendar;
            case "round":return R.layout.widget_round;
            case "classic":return R.layout.widget_classic;
            case "digital":return R.layout.widget_digital;
            default:return R.layout.widget_home;
        }
    }
    static int weatherArt(Snapshot s){
        switch(s.kind()){
            case "sun":return s.isNight()?R.drawable.w_icon_night:R.drawable.w_icon_sun;
            case "night":return s.isNight()?R.drawable.w_icon_night:R.drawable.w_icon_sun;
            case "partly":case "partly-night":return s.isNight()?R.drawable.w_icon_partly_night:R.drawable.w_icon_partly;
            case "cloud":return R.drawable.w_icon_cloud;
            case "rain":return R.drawable.w_icon_rain;
            case "thunder":return R.drawable.w_icon_thunder;
            case "snow":return R.drawable.w_icon_snow;
            default:return R.drawable.w_icon_unknown;
        }
    }
    // Android launcher widgets are RemoteViews, not a WebView. Use the same
    // real local sunrise/sunset and current weather to update the scene; native
    // TextClock keeps time live without a background animation process.
    static int sceneOverlay(Snapshot s,long now){
        org.json.JSONArray solar=s.data.optJSONArray("solar");
        java.time.ZoneId zone=java.time.ZoneId.of(s.zone);
        java.time.LocalDate day=java.time.Instant.ofEpochMilli(now).atZone(zone).toLocalDate();
        if(solar!=null)for(int j=0;j<solar.length();j++){
            JSONObject row=solar.optJSONObject(j);if(row==null)continue;
            long rise=row.optLong("rise"),set=row.optLong("set");
            if(rise<=0||set<=rise||!java.time.Instant.ofEpochMilli(rise).atZone(zone).toLocalDate().equals(day))continue;
            if(now>=rise-30*60000L&&now<rise+30*60000L)return R.drawable.widget_overlay_dawn;
            if(now>=set-30*60000L&&now<set+30*60000L)return R.drawable.widget_overlay_dusk;
            break;
        }
        if(s.isNight())return R.drawable.widget_overlay_night;
        String weather=s.kind();
        if(weather.equals("cloud")||weather.equals("rain")||weather.equals("snow")||weather.equals("thunder"))return R.drawable.widget_overlay_cloud;
        return R.drawable.widget_overlay;
    }
    static void draw(Context c,AppWidgetManager m,int id,String type){
        if(Build.VERSION.SDK_INT>=31){
            int small=0,large=0;float lowW=0,lowH=0,highW=0,highH=0;
            switch(type){
                case "home":small=R.layout.widget_home_compact;large=R.layout.widget_home;lowW=220;lowH=190;highW=270;highH=268;break;
                case "weather":small=R.layout.widget_weather_compact;large=R.layout.widget_weather;lowW=100;lowH=100;highW=128;highH=140;break;
                case "prayer":small=R.layout.widget_prayer_compact;large=R.layout.widget_prayer;lowW=220;lowH=100;highW=245;highH=145;break;
                case "calendar":small=R.layout.widget_calendar_compact;large=R.layout.widget_calendar;lowW=100;lowH=100;highW=128;highH=152;break;
            }
            if(small!=0){java.util.Map<android.util.SizeF,RemoteViews> views=new java.util.LinkedHashMap<>();views.put(new android.util.SizeF(lowW,lowH),build(c,id,type,small));views.put(new android.util.SizeF(highW,highH),build(c,id,type,large));m.updateAppWidget(id,new RemoteViews(views));return;}
        }
        m.updateAppWidget(id,build(c,id,type,chooseLayout(m,id,type)));
    }
    static RemoteViews build(Context c,int id,String type,int layout){
        Snapshot s=new Snapshot(c);JSONObject n=s.next(System.currentTimeMillis());
        boolean compact=layout==R.layout.widget_home_compact||layout==R.layout.widget_prayer_compact;
        String prayer=n==null?"—":((compact&&!type.equals("home"))?s.shortPrayer(n.optInt("i")):s.prayer(n.optInt("i"))),pt=n==null?"—":widgetTime(c,s,id,n.optLong("start"));
        if(n!=null&&java.time.Instant.ofEpochMilli(n.optLong("start")).atZone(java.time.ZoneId.of(s.zone)).toLocalDate().isAfter(java.time.LocalDate.now(java.time.ZoneId.of(s.zone))))prayer+=" · "+s.l("سبا","فردا","کل","Tomorrow");
        RemoteViews v=new RemoteViews(c.getPackageName(),layout);
        v.setInt(R.id.widget_root,"setLayoutDirection",s.lang.equals("en")?android.view.View.LAYOUT_DIRECTION_LTR:android.view.View.LAYOUT_DIRECTION_RTL);
        // Some launchers retain an earlier PendingIntent after a null reapply.
        // Overwrite the root with a real, inert broadcast instead of a null action.
        PendingIntent inert=passive(c,id);
        v.setOnClickPendingIntent(R.id.widget_root,inert);
        if(type.equals("home")||type.equals("weather")){
            put(v,R.id.city,s.displayCity());put(v,R.id.temperature,s.temp());put(v,R.id.condition,s.weatherText());clock(c,v,s,id,type);
            v.setImageViewResource(R.id.weather_icon,weatherArt(s));
            v.setImageViewResource(R.id.widget_shade,sceneOverlay(s,System.currentTimeMillis()));
            // Subtle host-only motion. Each frame stays within the actual weather
            // category and uses an immutable resource, not a network request.
            int[] sky;
            String k=s.kind();
            if(k.equals("rain")||k.equals("thunder"))sky=new int[]{R.drawable.widget_sky_rain_0,R.drawable.widget_sky_rain_1,R.drawable.widget_sky_rain_2};
            else if(k.equals("snow"))sky=new int[]{R.drawable.widget_sky_snow_0,R.drawable.widget_sky_snow_1,R.drawable.widget_sky_snow_2};
            else if(k.equals("cloud")||k.equals("partly")||k.equals("partly-night"))sky=new int[]{R.drawable.widget_sky_cloud_0,R.drawable.widget_sky_cloud_1,R.drawable.widget_sky_cloud_2};
            else if(s.isNight())sky=new int[]{R.drawable.widget_sky_night_0,R.drawable.widget_sky_night_1,R.drawable.widget_sky_night_2};
            else if(k.equals("unknown"))sky=new int[]{0,0,0};
            else sky=new int[]{R.drawable.widget_sky_clear_0,R.drawable.widget_sky_clear_1,R.drawable.widget_sky_clear_2};
            int[] frames={R.id.sky_frame_0,R.id.sky_frame_1,R.id.sky_frame_2};
            for(int j=0;j<frames.length;j++)v.setImageViewResource(frames[j],sky[j]);
            v.setViewVisibility(R.id.sky_flipper,sky[0]==0?android.view.View.GONE:android.view.View.VISIBLE);
            put(v,R.id.date,s.dayName()+" · "+NativeDates.date(s,"persian"));
            for(int passiveId:new int[]{R.id.date,R.id.city,R.id.clock,R.id.temperature,R.id.condition,R.id.widget_scenery,R.id.widget_shade,R.id.sky_flipper,R.id.sky_frame_0,R.id.sky_frame_1,R.id.sky_frame_2})v.setOnClickPendingIntent(passiveId,inert);
            v.setOnClickPendingIntent(R.id.weather_icon,open(c,id,"weather"));
            v.setContentDescription(R.id.weather_icon,s.l("موسم","هوا","موسم","Weather"));
        }
        if(type.equals("home")){
            put(v,R.id.next_title,s.l("راتلونکی لمونځ","نماز بعدی","اگلی نماز","Next prayer"));
            put(v,R.id.prayer_name,prayer);put(v,R.id.prayer_time,pt);
            int[] views={R.id.shortcut_calendar,R.id.shortcut_qibla,R.id.shortcut_health,R.id.shortcut_foods};
            int[] labelViews={R.id.shortcut_calendar_label,R.id.shortcut_qibla_label,R.id.shortcut_health_label,R.id.shortcut_foods_label};
            String[] routes={"calendar","qibla","health","foods"};
            String season=s.data.optString("seasonTitle","");if(season.isEmpty())season=s.l("پاملرنه","مراقبت","صحت","Care");
            String[] labels={s.l("جنتري","تقویم","تقویم","Calendar"),s.l("قبله","قبله","قبلہ","Qibla"),season,s.l("بوټي او خواړه","گیاه و غذا","پودے اور غذا","Plants & Foods")};
            for(int j=0;j<views.length;j++){put(v,labelViews[j],labels[j]);v.setOnClickPendingIntent(views[j],open(c,id,routes[j]));}
            for(int passiveId:new int[]{R.id.widget_body,R.id.weather_panel,R.id.location_icon,R.id.prayer_panel,R.id.next_title,R.id.prayer_name,R.id.prayer_time})v.setOnClickPendingIntent(passiveId,inert);
            // Only the four labeled shortcuts, weather icon and prayer icon open
            // the app. Clock, date, location, weather text and blank artwork don't.
            v.setOnClickPendingIntent(R.id.prayer_open,open(c,id,"prayer"));
            v.setContentDescription(R.id.prayer_open,s.l("د لمانځه وختونه","اوقات نماز","نماز کے اوقات","Prayer times"));
        }
        if(type.equals("prayer")){
            put(v,R.id.next_title,s.l("راتلونکی لمونځ","نماز بعدی","اگلی نماز","Next prayer"));put(v,R.id.prayer_name,prayer);put(v,R.id.prayer_time,pt);put(v,R.id.city,s.displayCity());
            int[] lids={R.id.p_label_0,R.id.p_label_1,R.id.p_label_2,R.id.p_label_3,R.id.p_label_4},tids={R.id.p_time_0,R.id.p_time_1,R.id.p_time_2,R.id.p_time_3,R.id.p_time_4},cells={R.id.prayer_cell_0,R.id.prayer_cell_1,R.id.prayer_cell_2,R.id.prayer_cell_3,R.id.prayer_cell_4},prays={0,2,3,4,5};
            for(int j=0;j<5;j++){JSONObject x=s.today(prays[j]);put(v,lids[j],s.shortPrayer(prays[j]));String cell=x==null?"—":widgetTime(c,s,id,x.optLong("start"));if(cell.endsWith(" AM")||cell.endsWith(" PM"))cell=cell.substring(0,cell.length()-3)+"\n"+cell.substring(cell.length()-2);put(v,tids[j],cell);v.setOnClickPendingIntent(cells[j],open(c,id,"prayer"));}
        }
        if(type.equals("calendar")){
            put(v,R.id.date,s.dayName());
            put(v,R.id.solar_label,s.l("هجري شمسي","هجری شمسی","ہجری شمسی","Solar Hijri"));
            put(v,R.id.lunar_label,s.l("هجري قمري","هجری قمری","ہجری قمری","Hijri"));
            put(v,R.id.gregory_label,s.l("میلادي","میلادی","عیسوی","Gregorian"));
            put(v,R.id.solar,NativeDates.date(s,"persian"));put(v,R.id.lunar,NativeDates.date(s,"islamic-civil"));put(v,R.id.gregory,NativeDates.date(s,"gregorian"));
        }
        if(type.equals("round")){if(Build.VERSION.SDK_INT>=31)v.setString(R.id.analog,"setTimeZone",widgetZone(c,s,id,type));v.setContentDescription(R.id.analog,Build.VERSION.SDK_INT>=31?s.displayCity():s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}
        if(type.equals("classic")){clock(c,v,s,id,type);if(Build.VERSION.SDK_INT>=31){v.setString(R.id.analog,"setTimeZone",widgetZone(c,s,id,type));put(v,R.id.analog_zone,widgetZone(c,s,id,type).equals(s.zone)?s.displayCity():s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}else put(v,R.id.analog_zone,s.l("عقربې: د موبایل وخت","عقربه: زمان دستگاه","سوئیاں: فون کا وقت","Hands: device time"));}
        if(type.equals("digital")){clock(c,v,s,id,type);String zone=widgetZone(c,s,id,type);if(zone.equals(s.zone)){put(v,R.id.date,s.dayName()+" · "+NativeDates.date(s,"gregorian"));put(v,R.id.city,s.displayCity());}else{put(v,R.id.date,java.time.LocalDate.now(java.time.ZoneId.of(zone)).toString());put(v,R.id.city,s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}}
        return v;
    }
}
