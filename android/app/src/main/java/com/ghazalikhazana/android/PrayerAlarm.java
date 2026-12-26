package com.ghazalikhazana.android;
import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
import java.util.*;
import java.time.*;

public final class PrayerAlarm extends BroadcastReceiver {
    static final String ACTION="com.ghazalikhazana.android.PRAYER_BOUNDARY";
    static final class Event {final long ms;final int i;final String type;Event(long t,int id,String k){ms=t;i=id;type=k;}}
    static boolean exact(Context c){return Build.VERSION.SDK_INT<31||c.getSystemService(AlarmManager.class).canScheduleExactAlarms();}
    static PendingIntent pending(Context c,long t){return PendingIntent.getBroadcast(c,718,new Intent(c,PrayerAlarm.class).setAction(ACTION).putExtra("ms",t),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static int prayerId(Snapshot s,int i,long start){return i==2&&Instant.ofEpochMilli(start).atZone(ZoneId.of(s.zone)).getDayOfWeek()==DayOfWeek.FRIDAY?PrayerTimeline.JUMUA:i;}
    static String label(Snapshot s,int i,boolean shortLabel){
        if(i==PrayerTimeline.SUNRISE)return s.l("لمر ختل","طلوع آفتاب","طلوع آفتاب","Sunrise");
        if(i==PrayerTimeline.JUMUA)return s.l("جمعه","جمعه","جمعہ","Jumu'ah");
        return shortLabel?s.shortPrayer(i):s.prayer(i);
    }
    static List<PrayerTimeline.Point> points(Snapshot s){
        ArrayList<PrayerTimeline.Point> out=new ArrayList<>();Set<Long> solar=new HashSet<>();
        JSONArray sun=s.data.optJSONArray("solar");if(sun!=null)for(int j=0;j<sun.length();j++){JSONObject r=sun.optJSONObject(j);if(r!=null&&r.optLong("rise")>0)solar.add(r.optLong("rise"));}
        for(int k=0;k<s.windows.length();k++){JSONObject w=s.windows.optJSONObject(k);if(w==null)continue;long a=w.optLong("start"),b=w.optLong("end");int i=w.optInt("i");if(a>0)out.add(new PrayerTimeline.Point(a,prayerId(s,i,a)));if(i==0&&b>a){
            // Older cached snapshots contained no separate solar rows; avoid a duplicate by local day.
            LocalDate d=Instant.ofEpochMilli(a).atZone(ZoneId.of(s.zone)).toLocalDate();boolean have=false;for(long r:solar)if(d.equals(Instant.ofEpochMilli(r).atZone(ZoneId.of(s.zone)).toLocalDate())){have=true;break;}if(!have)solar.add(b);
        }}
        for(long rise:solar)out.add(new PrayerTimeline.Point(rise,PrayerTimeline.SUNRISE));
        out.sort(Comparator.comparingLong(p->p.ms));return out;
    }
    static List<Event> events(Context c,Snapshot s){
        SharedPreferences p=Snapshot.prefs(c);boolean before=p.getBoolean("before",false),end=p.getBoolean("end",false);int lead=Math.max(1,Math.min(60,p.getInt("lead",10)));
        boolean status=p.getBoolean("status",false),refresh=NativeWidget.any(c)||status;
        ArrayList<Event> es=new ArrayList<>();for(PrayerTimeline.Point point:points(s)){
            if(!PrayerSettings.mode(c,point.i).equals("off"))es.add(new Event(point.ms,point.i,"start"));else if(refresh)es.add(new Event(point.ms,point.i,"refresh"));
            if(status){es.add(new Event(point.ms-PrayerTimeline.TEN,point.i,"refresh"));es.add(new Event(point.ms+PrayerTimeline.TEN,point.i,"refresh"));}
        }
        for(int k=0;k<s.windows.length();k++){JSONObject w=s.windows.optJSONObject(k);if(w==null)continue;long a=w.optLong("start"),b=w.optLong("end");int i=prayerId(s,w.optInt("i"),a);if(b>a){if(before&&!PrayerSettings.reminderMode(c,i).equals("off")&&b-lead*60000L>=a)es.add(new Event(b-lead*60000L,i,"before"));if(end&&!PrayerSettings.reminderMode(c,i).equals("off"))es.add(new Event(b,i,"end"));else if(refresh)es.add(new Event(b,i,"refresh"));}}
        if(refresh){boolean visual=NativeWidget.any(c);JSONArray sun=s.data.optJSONArray("solar");if(sun!=null)for(int j=0;j<sun.length();j++){JSONObject r=sun.optJSONObject(j);if(r==null)continue;long rise=r.optLong("rise"),set=r.optLong("set");if(set>0)es.add(new Event(set,-1,"refresh"));if(visual&&rise>0&&set>rise){for(long threshold:new long[]{rise-30*60000L,rise+30*60000L,set-30*60000L,set+30*60000L})es.add(new Event(threshold,-1,"refresh"));}}}
        if(refresh){long midnight=LocalDate.now(ZoneId.of(s.zone)).plusDays(1).atStartOfDay(ZoneId.of(s.zone)).toInstant().toEpochMilli();es.add(new Event(midnight,-1,"refresh"));}
        es.sort(Comparator.comparingLong(e->e.ms));return es;
    }
    static void schedule(Context c){
        AlarmManager am=c.getSystemService(AlarmManager.class);Snapshot s=new Snapshot(c);PendingIntent pi=pending(c,0);am.cancel(pi);
        long now=System.currentTimeMillis(),t=Long.MAX_VALUE;for(Event e:events(c,s))if(e.ms>now+500){t=e.ms;break;}if(t==Long.MAX_VALUE)return;
        try{if(exact(c))am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,pending(c,t));else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,pending(c,t));}
        catch(SecurityException ex){am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,pending(c,t));}
    }
    @Override public void onReceive(Context c,Intent intent){
        if(!ACTION.equals(intent.getAction()))return;long t=intent.getLongExtra("ms",0),now=System.currentTimeMillis();Snapshot s=new Snapshot(c);
        if(t>0&&now>=t-1500&&now-t<=20*60000L){
            int startPrayer=-1;String reminderMode="off";ArrayList<String> labels=new ArrayList<>();
            for(Event e:events(c,s)){if(e.ms!=t||e.type.equals("refresh"))continue;if(e.type.equals("start"))startPrayer=e.i;else {String mode=PrayerSettings.reminderMode(c,e.i);if(mode.equals("sound")||reminderMode.equals("off"))reminderMode=mode;}
                String label=e.type.equals("start")?s.l("وخت داخل سو","وقت رسید","وقت ہو گیا","Time"):e.type.equals("before")?s.l("تر پای لږ وخت","نزدیک پایان وقت","وقت ختم ہونے والا ہے","Prayer ending soon"):s.l("وخت پای ته ورسېد","وقت پایان یافت","وقت ختم ہو گیا","Prayer time ended");
                labels.add(label(s,e.i,false)+" · "+label);}
            String key=s.data.optString("key")+":"+t;
            if(!labels.isEmpty()&&!key.equals(Snapshot.prefs(c).getString("last_notification",""))&&NativeNotifications.allowed(c)){
                Snapshot.prefs(c).edit().putString("last_notification",key).apply();String title=String.join(" · ",labels);String mode=startPrayer>=0?PrayerSettings.mode(c,startPrayer):reminderMode;
                boolean playing=startPrayer>=0&&mode.equals("sound")&&startPrayer!=PrayerTimeline.SUNRISE&&now-t<=120000L&&AdhanService.start(c,AdhanService.selected(c,startPrayer),t,title,false);
                if(!playing)NativeNotifications.prayer(c,t,title,mode);
            }
        }
        NativeWidget.refresh(c);NativeNotifications.status(c);schedule(c);
    }
}
