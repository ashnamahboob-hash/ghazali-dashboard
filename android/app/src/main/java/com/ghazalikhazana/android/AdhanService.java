package com.ghazalikhazana.android;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.media.*;
import android.os.*;
import java.util.Arrays;

public final class AdhanService extends Service {
    static final String PLAY="com.ghazalikhazana.android.ADHAN_PLAY",STOP="com.ghazalikhazana.android.ADHAN_STOP";
    static final String CHANNEL="ghazali-adhan-playback-v1";
    static final int ID=1403;
    static final String[] TRACKS={"notification","fajr","regular1","regular2"};
    private MediaPlayer player;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private boolean hasFocus,preview;
    private long prayerTime;
    private String prayerText;
    static int resource(Context c,String key){
        if(!Arrays.asList("fajr","regular1","regular2").contains(key))return 0;
        int id=c.getResources().getIdentifier("adhan_"+key,"raw",c.getPackageName());return id!=0?id:c.getResources().getIdentifier("adhan_"+key,"raw",AdhanService.class.getPackage().getName());
    }
    static String selected(Context c,int prayer){
        String k=Snapshot.prefs(c).getString(prayer==0?"adhan_fajr":"adhan_regular","notification");
        if(prayer==0&&!k.equals("fajr"))return "notification";
        if(prayer!=0&&!k.equals("regular1")&&!k.equals("regular2"))return "notification";
        return resource(c,k)>0?k:"notification";
    }
    static String name(Snapshot s,String key){
        switch(key){
            case "fajr":return s.l("مشاري العفاسي","مشاری العفاسی","مشاری العفاسی","Mishari Alafasy");
            case "regular1":return s.l("احمد العمادي","احمد العمادی","احمد العمادی","Ahmed El Amadi");
            case "regular2":return s.l("ادهم الشرقاوي","ادهم الشرقاوی","ادہم الشرقاوی","Adham Al Sharqawi");
            default:return s.l("عادي خبرتیا","اعلان معمولی","عام اطلاع","Standard notification");
        }
    }
    static boolean start(Context c,String key,long when,String title,boolean preview){
        if(resource(c,key)==0||!NativeNotifications.allowed(c))return false;
        if(!preview&&!PrayerAlarm.exact(c))return false;
        try{c.startForegroundService(new Intent(c,AdhanService.class).setAction(PLAY)
            .putExtra("track",key).putExtra("when",when).putExtra("text",title).putExtra("preview",preview));return true;}
        catch(RuntimeException ex){return false;}
    }
    static void stop(Context c){c.stopService(new Intent(c,AdhanService.class));}
    private Notification notice(String key,String title,boolean sample){
        Snapshot s=new Snapshot(this);
        NotificationManager m=getSystemService(NotificationManager.class);
        if(m.getNotificationChannel(CHANNEL)==null){
            NotificationChannel ch=new NotificationChannel(CHANNEL,s.l("اذان","اذان","اذان","Adhan"),NotificationManager.IMPORTANCE_LOW);
            ch.setSound(null,null);ch.enableVibration(false);m.createNotificationChannel(ch);
        }
        PendingIntent stop=PendingIntent.getService(this,1404,new Intent(this,AdhanService.class).setAction(STOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.ic_status)
            .setContentTitle(title).setContentText(name(s,key)).setCategory(sample?Notification.CATEGORY_SERVICE:Notification.CATEGORY_ALARM)
            .setContentIntent(NativeWidget.open(this,1403,"settings")).addAction(new Notification.Action.Builder(null,s.l("بندول","توقف","بند کریں","Stop"),stop).build())
            .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC).build();
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent==null||STOP.equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        if(!PLAY.equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        release();
        String key=intent.getStringExtra("track");preview=intent.getBooleanExtra("preview",false);prayerTime=intent.getLongExtra("when",0);prayerText=intent.getStringExtra("text");
        if(prayerText==null)prayerText="اذان";
        try{
            Notification n=notice(key,prayerText,preview);
            if(Build.VERSION.SDK_INT>=29)startForeground(ID,n,ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);else startForeground(ID,n);
            int res=resource(this,key);
            if(res==0||!NativeNotifications.allowed(this)||(!preview&&(!PrayerAlarm.exact(this)||System.currentTimeMillis()-prayerTime>120000L))){fallback();return START_NOT_STICKY;}
            // Respect system audio and Do Not Disturb; never set device volume.
            NotificationManager nm=getSystemService(NotificationManager.class);
            if(!preview&&nm.getCurrentInterruptionFilter()==NotificationManager.INTERRUPTION_FILTER_NONE){fallback();return START_NOT_STICKY;}
            AudioAttributes attrs=new AudioAttributes.Builder().setUsage(preview?AudioAttributes.USAGE_MEDIA:AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            audio=getSystemService(AudioManager.class);
            focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attrs).setWillPauseWhenDucked(true)
                .setOnAudioFocusChangeListener(change->{if(change<0)stopSelf();}).build();
            hasFocus=audio.requestAudioFocus(focus)==AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
            if(!hasFocus){fallback();return START_NOT_STICKY;}
            player=MediaPlayer.create(this,res,attrs,AudioManager.AUDIO_SESSION_ID_GENERATE);
            if(player==null){fallback();return START_NOT_STICKY;}
            player.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            player.setOnCompletionListener(p->stopSelf());
            player.setOnErrorListener((p,w,e)->{fallback();return true;});
            player.start();
        }catch(RuntimeException e){fallback();}
        return START_NOT_STICKY;
    }
    private void fallback(){if(!preview&&prayerTime>0&&prayerText!=null)NativeNotifications.prayer(this,prayerTime,prayerText);stopSelf();}
    private void release(){if(player!=null){try{player.release();}catch(RuntimeException ignored){}player=null;}if(hasFocus&&audio!=null&&focus!=null)audio.abandonAudioFocusRequest(focus);hasFocus=false;focus=null;}
    @Override public void onDestroy(){release();stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
    @Override public IBinder onBind(Intent intent){return null;}
}
