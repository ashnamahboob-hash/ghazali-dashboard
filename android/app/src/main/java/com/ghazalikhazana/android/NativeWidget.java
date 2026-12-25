package com.ghazalikhazana.android;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.Build;
import android.widget.RemoteViews;
import org.json.JSONObject;

abstract class NativeWidget extends AppWidgetProvider {
    abstract String type();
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

    static void draw(Context c,AppWidgetManager m,int id,String type){
        Snapshot s=new Snapshot(c);JSONObject n=s.next(System.currentTimeMillis());String prayer=n==null?"—":s.prayer(n.optInt("i")),pt=n==null?"—":widgetTime(c,s,id,n.optLong("start"));
        int layout;switch(type){case "weather":layout=R.layout.widget_weather;break;case "prayer":layout=R.layout.widget_prayer;break;case "calendar":layout=R.layout.widget_calendar;break;case "round":layout=R.layout.widget_round;break;case "classic":layout=R.layout.widget_classic;break;case "digital":layout=R.layout.widget_digital;break;default:layout=R.layout.widget_home;}
        RemoteViews v=new RemoteViews(c.getPackageName(),layout);v.setOnClickPendingIntent(R.id.widget_root,open(c,id,type.equals("prayer")?"prayer":type.equals("calendar")?"calendar":type.equals("weather")?"weather":"home"));
        if(type.equals("home")||type.equals("weather")){
            put(v,R.id.city,s.displayCity());put(v,R.id.temperature,s.temp());put(v,R.id.weather_icon,s.weatherIcon());put(v,R.id.condition,s.weatherText());clock(c,v,s,id,type);
        }
        if(type.equals("home")){
            put(v,R.id.date,s.dayName());put(v,R.id.next_title,s.l("راتلونکی لمونځ","نماز بعدی","اگلی نماز","Next prayer"));put(v,R.id.prayer_name,prayer);put(v,R.id.prayer_time,pt);
            int[] views={R.id.shortcut_calendar,R.id.shortcut_qibla,R.id.shortcut_health,R.id.shortcut_foods};String[] routes={"calendar","qibla","health","foods"};String[] labels={s.l("جنتري","تقویم","تقویم","Calendar"),s.l("قبله","قبله","قبلہ","Qibla"),s.l("پاملرنه","مراقبت","صحت","Care"),s.l("بوټي او خواړه","گیاه و غذا","پودے اور غذا","Plants")};for(int j=0;j<views.length;j++){put(v,views[j],labels[j]);v.setOnClickPendingIntent(views[j],open(c,id,routes[j]));}
            v.setOnClickPendingIntent(R.id.temperature,open(c,id,"weather"));v.setOnClickPendingIntent(R.id.prayer_time,open(c,id,"prayer"));
        }
        if(type.equals("prayer")){put(v,R.id.next_title,s.l("راتلونکی لمونځ","نماز بعدی","اگلی نماز","Next prayer"));put(v,R.id.prayer_name,prayer);put(v,R.id.prayer_time,pt);put(v,R.id.city,s.displayCity());int[] lids={R.id.p_label_0,R.id.p_label_1,R.id.p_label_2,R.id.p_label_3,R.id.p_label_4},tids={R.id.p_time_0,R.id.p_time_1,R.id.p_time_2,R.id.p_time_3,R.id.p_time_4},prays={0,2,3,4,5};for(int j=0;j<5;j++){JSONObject x=s.today(prays[j]);put(v,lids[j],s.shortPrayer(prays[j]));put(v,tids[j],x==null?"—":widgetTime(c,s,id,x.optLong("start")));}}
        if(type.equals("calendar")){put(v,R.id.date,s.dayName());put(v,R.id.solar,NativeDates.date(s,"persian"));put(v,R.id.lunar,NativeDates.date(s,"islamic-civil"));put(v,R.id.gregory,NativeDates.date(s,"gregorian"));}
        if(type.equals("round")){if(Build.VERSION.SDK_INT>=31)v.setString(R.id.analog,"setTimeZone",widgetZone(c,s,id,type));v.setContentDescription(R.id.analog,Build.VERSION.SDK_INT>=31?s.displayCity():s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}
        if(type.equals("classic")){clock(c,v,s,id,type);if(Build.VERSION.SDK_INT>=31){v.setString(R.id.analog,"setTimeZone",widgetZone(c,s,id,type));put(v,R.id.analog_zone,widgetZone(c,s,id,type).equals(s.zone)?s.displayCity():s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}else put(v,R.id.analog_zone,s.l("عقربې: د موبایل وخت","عقربه: زمان دستگاه","سوئیاں: فون کا وقت","Hands: device time"));}
        if(type.equals("digital")){clock(c,v,s,id,type);String zone=widgetZone(c,s,id,type);if(zone.equals(s.zone)){put(v,R.id.date,s.dayName()+" · "+NativeDates.date(s,"gregorian"));put(v,R.id.city,s.displayCity());}else{put(v,R.id.date,java.time.LocalDate.now(java.time.ZoneId.of(zone)).toString());put(v,R.id.city,s.l("د موبایل وخت","زمان دستگاه","فون کا وقت","Device time"));}}
        m.updateAppWidget(id,v);
    }
}
