package com.ghazalikhazana.android;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import android.text.BidiFormatter;
import android.provider.Settings;
import org.json.JSONObject;

final class NativeNotifications {
    static final String PRAYER="ghazali-prayer-v1",STATUS="ghazali-daily-status-v2",VIBRATE="ghazali-prayer-vibrate-v2";
    static final int STATUS_ID=1401;
    static void channels(Context c){
        if(Build.VERSION.SDK_INT<26)return;NotificationManager m=c.getSystemService(NotificationManager.class);
        if(m.getNotificationChannel(PRAYER)==null){NotificationChannel p=new NotificationChannel(PRAYER,"د لمانځه خبرتیاوې",NotificationManager.IMPORTANCE_HIGH);p.setDescription("Prayer start, before-end and end reminders");p.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),null);m.createNotificationChannel(p);}
        if(m.getNotificationChannel(STATUS)==null){NotificationChannel n=new NotificationChannel(STATUS,"ورځني معلومات",NotificationManager.IMPORTANCE_LOW);n.setDescription("Silent weather and next prayer in the notification shade");n.setSound(null,null);n.enableVibration(false);n.setShowBadge(false);m.createNotificationChannel(n);}
        if(m.getNotificationChannel(VIBRATE)==null){NotificationChannel n=new NotificationChannel(VIBRATE,"د لمانځه رپېدنه",NotificationManager.IMPORTANCE_HIGH);n.setSound(null,null);n.enableVibration(true);n.setVibrationPattern(new long[]{0,250,180,250});m.createNotificationChannel(n);}
        if(!Snapshot.prefs(c).getBoolean("notification_badge_migrated_v8",false)){
            // Remove only old Ghazali time-keyed prayer reminders, never other categories or apps.
            for(android.service.notification.StatusBarNotification old:m.getActiveNotifications()){
                int id=old.getId();String ch=old.getNotification().getChannelId();
                if(PRAYER.equals(ch)&&id!=1402)m.cancel(old.getTag(),id);
            }
            Snapshot.prefs(c).edit().putBoolean("notification_badge_migrated_v8",true).apply();
        }
    }
    static boolean allowed(Context c){return (Build.VERSION.SDK_INT<33||c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)&&c.getSystemService(NotificationManager.class).areNotificationsEnabled();}
    static void status(Context c){
        NotificationManager m=c.getSystemService(NotificationManager.class);
        if(!Snapshot.prefs(c).getBoolean("status",false)||!allowed(c)){m.cancel(STATUS_ID);return;}
        channels(c);Snapshot s=new Snapshot(c);long now=System.currentTimeMillis();PrayerTimeline.Point shown=PrayerTimeline.select(PrayerAlarm.points(s),now);
        boolean countdown=shown!=null&&shown.ms>now;long time=shown==null?0:shown.ms;
        String title=s.displayCity()+" | "+s.dayName()+" · "+NativeDates.date(s,"islamic-civil");
        BidiFormatter bidi=BidiFormatter.getInstance(!s.lang.equals("en"));
        String prayer=shown==null?s.l("مهالوېش لا نسته","جدول هنوز آماده نیست","اوقات دستیاب نہیں","Schedule unavailable"):PrayerAlarm.label(s,shown.i,true)+" · "+bidi.unicodeWrap(s.time(time));
        RemoteViews row=new RemoteViews(c.getPackageName(),R.layout.notification_daily);
        row.setTextViewText(R.id.status_place,s.displayCity());row.setTextViewText(R.id.status_date,s.dayName()+" · "+NativeDates.date(s,"islamic-civil"));row.setTextViewText(R.id.status_prayer,shown==null?prayer:PrayerAlarm.label(s,shown.i,true));row.setTextViewText(R.id.status_time,shown==null?"":s.time(time));
        row.setViewVisibility(R.id.status_time,shown==null?View.GONE:View.VISIBLE);row.setViewVisibility(R.id.status_counter,shown==null?View.GONE:View.VISIBLE);
        if(shown!=null){row.setChronometer(R.id.status_counter,SystemClock.elapsedRealtime()+(time-now),countdown?"− %s":"+ %s",true);row.setChronometerCountDown(R.id.status_counter,countdown);if(PrayerTimeline.red(shown,now))row.setTextColor(R.id.status_counter,0xffef7979);}
        Notification.Builder b=new Notification.Builder(c,STATUS).setSmallIcon(R.drawable.ic_status).setContentTitle(title).setContentText(prayer).setCustomContentView(row).setCustomBigContentView(row).setStyle(new Notification.DecoratedCustomViewStyle()).setContentIntent(NativeWidget.open(c,STATUS_ID,"prayer")).setOnlyAlertOnce(true).setOngoing(true).setShowWhen(false).setCategory(Notification.CATEGORY_STATUS).setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(new Notification.Action.Builder(null,s.l("اپ خلاص کړئ","باز کردن برنامه","ایپ کھولیں","Open app"),NativeWidget.open(c,1403,"home")).build())
            .addAction(new Notification.Action.Builder(null,s.l("موقعیت تازه کړئ","تازه‌سازی مکان","مقام تازہ کریں","Refresh location"),NativeWidget.open(c,1404,"refresh-location")).build());
        m.notify(STATUS_ID,b.build());
    }
    static void prayer(Context c,long when,String text){prayer(c,when,text,"sound");}
    static void prayer(Context c,long when,String text,String mode){
        if(!allowed(c)||mode.equals("off"))return;channels(c);Snapshot s=new Snapshot(c);
        Notification n=new Notification.Builder(c,mode.equals("vibrate")?VIBRATE:PRAYER).setSmallIcon(R.drawable.ic_status).setContentTitle(text).setContentText(s.displayCity()).setContentIntent(NativeWidget.open(c,1402,"prayer")).setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true).setTimeoutAfter(3600000L).setShowWhen(true).setWhen(when).setVisibility(Notification.VISIBILITY_PUBLIC).build();
        c.getSystemService(NotificationManager.class).notify(1402,n);
    }
}
