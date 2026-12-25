package com.ghazalikhazana.android;
import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
import java.util.*;

public final class PrayerAlarm extends BroadcastReceiver {
    static final String ACTION="com.ghazalikhazana.android.PRAYER_BOUNDARY";
    static final class Event {final long ms;final int i;final String type;Event(long t,int id,String k){ms=t;i=id;type=k;}}
    static boolean exact(Context c){return Build.VERSION.SDK_INT<31||c.getSystemService(AlarmManager.class).canScheduleExactAlarms();}
    static PendingIntent pending(Context c,long t){return PendingIntent.getBroadcast(c,718,new Intent(c,PrayerAlarm.class).setAction(ACTION).putExtra("ms",t),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static List<Event> events(Context c,Snapshot s){
        SharedPreferences p=Snapshot.prefs(c);boolean start=p.getBoolean("start",false),before=p.getBoolean("before",false),end=p.getBoolean("end",false);int lead=Math.max(1,Math.min(60,p.getInt("lead",10)));
        boolean refresh=NativeWidget.any(c)||p.getBoolean("status",false);
        ArrayList<Event> es=new ArrayList<>();for(int k=0;k<s.windows.length();k++){JSONObject w=s.windows.optJSONObject(k);if(w==null)continue;long a=w.optLong("start"),b=w.optLong("end");int i=w.optInt("i");if(a>0){if(start)es.add(new Event(a,i,"start"));else if(refresh)es.add(new Event(a,i,"refresh"));}if(b>a){if(before&&b-lead*60000L>=a)es.add(new Event(b-lead*60000L,i,"before"));if(end)es.add(new Event(b,i,"end"));else if(refresh)es.add(new Event(b,i,"refresh"));}}
        if(refresh){long midnight=java.time.LocalDate.now(java.time.ZoneId.of(s.zone)).plusDays(1).atStartOfDay(java.time.ZoneId.of(s.zone)).toInstant().toEpochMilli();es.add(new Event(midnight,-1,"refresh"));}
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
        // Never announce a stale event that no longer belongs to the chosen location/schedule.
        if(t>0&&now>=t-1500&&now-t<=20*60000L){
            int startPrayer=-1;ArrayList<String> labels=new ArrayList<>();for(Event e:events(c,s)){if(e.ms!=t||e.type.equals("refresh"))continue;if(e.type.equals("start"))startPrayer=e.i;String label=e.type.equals("start")?s.l("وخت داخل سو","وقت نماز رسید","نماز کا وقت","Prayer time"):e.type.equals("before")?s.l("تر پای لږ وخت","نزدیک پایان وقت","وقت ختم ہونے والا ہے","Prayer ending soon"):s.l("وخت پای ته ورسېد","وقت پایان یافت","وقت ختم ہو گیا","Prayer time ended");labels.add(s.prayer(e.i)+" · "+label);}
            String key=s.data.optString("key")+":"+t;if(!labels.isEmpty()&&!key.equals(Snapshot.prefs(c).getString("last_notification",""))&&NativeNotifications.allowed(c)){Snapshot.prefs(c).edit().putString("last_notification",key).apply();String title=String.join(" · ",labels);boolean playing=startPrayer>=0&&now-t<=120000L&&AdhanService.start(c,AdhanService.selected(c,startPrayer),t,title,false);if(!playing)NativeNotifications.prayer(c,t,title);}
        }
        NativeWidget.refresh(c);NativeNotifications.status(c);schedule(c);
    }
}
