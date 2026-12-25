package com.ghazalikhazana.android;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.RingtoneManager;
import android.os.Build;
import android.provider.Settings;
import org.json.JSONObject;

final class NativeNotifications {
    static final String PRAYER="ghazali-prayer-v1",STATUS="ghazali-daily-status-v1";
    static final int STATUS_ID=1401;
    static void channels(Context c){
        if(Build.VERSION.SDK_INT<26)return;NotificationManager m=c.getSystemService(NotificationManager.class);
        if(m.getNotificationChannel(PRAYER)==null){NotificationChannel p=new NotificationChannel(PRAYER,"د لمانځه خبرتیاوې",NotificationManager.IMPORTANCE_HIGH);p.setDescription("Prayer start, before-end and end reminders");p.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),null);m.createNotificationChannel(p);}
        if(m.getNotificationChannel(STATUS)==null){NotificationChannel n=new NotificationChannel(STATUS,"ورځني معلومات",NotificationManager.IMPORTANCE_LOW);n.setDescription("Silent weather and next prayer in the notification shade");n.setSound(null,null);n.enableVibration(false);m.createNotificationChannel(n);}
    }
    static boolean allowed(Context c){return (Build.VERSION.SDK_INT<33||c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)&&c.getSystemService(NotificationManager.class).areNotificationsEnabled();}
    static void status(Context c){
        NotificationManager m=c.getSystemService(NotificationManager.class);
        if(!Snapshot.prefs(c).getBoolean("status",false)||!allowed(c)){m.cancel(STATUS_ID);return;}
        channels(c);Snapshot s=new Snapshot(c);JSONObject next=s.next(System.currentTimeMillis());
        String prayer=next==null?s.l("مهالوېش لا نسته","جدول هنوز آماده نیست","اوقات دستیاب نہیں","Schedule unavailable"):s.prayer(next.optInt("i"))+" "+s.time(next.optLong("start"));
        String title=s.displayCity()+" · "+s.temp()+" · "+s.weatherText();
        Notification.Builder b=new Notification.Builder(c,STATUS).setSmallIcon(R.drawable.ic_status).setContentTitle(title).setContentText(prayer).setStyle(new Notification.BigTextStyle().bigText(prayer+"\n"+s.dayName()+" · "+NativeDates.date(s,"persian"))).setContentIntent(NativeWidget.open(c,STATUS_ID,"weather")).setOnlyAlertOnce(true).setOngoing(true).setShowWhen(false).setCategory(Notification.CATEGORY_STATUS).setVisibility(Notification.VISIBILITY_PUBLIC);
        m.notify(STATUS_ID,b.build());
    }
    static void prayer(Context c,long when,String text){
        if(!allowed(c))return;channels(c);Snapshot s=new Snapshot(c);
        Notification n=new Notification.Builder(c,PRAYER).setSmallIcon(R.drawable.ic_status).setContentTitle(text).setContentText(s.displayCity()).setContentIntent(NativeWidget.open(c,1402,"prayer")).setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true).setShowWhen(true).setWhen(when).setVisibility(Notification.VISIBILITY_PUBLIC).build();
        c.getSystemService(NotificationManager.class).notify((int)(when/60000L),n);
    }
}
