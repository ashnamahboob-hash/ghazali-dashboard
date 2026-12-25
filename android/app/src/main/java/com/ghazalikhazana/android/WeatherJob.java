package com.ghazalikhazana.android;
import android.app.job.*;
import android.content.*;
import android.net.*;
import java.net.*;
import java.io.*;
import java.time.Instant;
import org.json.*;

public final class WeatherJob extends JobService {
    static final int JOB=5027;
    static void consider(Context c){JobScheduler j=c.getSystemService(JobScheduler.class);boolean needed=NativeWidget.any(c)||Snapshot.prefs(c).getBoolean("status",false);if(!needed||new Snapshot(c).data.optString("weatherUrl").isEmpty()){j.cancel(JOB);return;}if(j.getPendingJob(JOB)==null){j.schedule(new JobInfo.Builder(JOB,new ComponentName(c,WeatherJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(60*60000L,15*60000L).setPersisted(true).build());}}
    @Override public boolean onStartJob(JobParameters params){new Thread(()->{try{refresh();}catch(Exception ignored){}finally{NativeWidget.refresh(this);NativeNotifications.status(this);PrayerAlarm.schedule(this);jobFinished(params,false);}},"ghazali-weather").start();return true;}
    @Override public boolean onStopJob(JobParameters params){return true;}
    void refresh() throws Exception{
        Snapshot s=new Snapshot(this);String raw=s.data.optString("weatherUrl");if(!raw.matches("^https://app\\.ghazalikhazana\\.com/v1/weather\\?(city=[a-z0-9_%.-]{1,90}|lat=-?[0-9]{1,2}(\\.[0-9]{1,2})?&lon=-?[0-9]{1,3}(\\.[0-9]{1,2})?)$"))return;
        URL url=new URL(raw);HttpsURLConnectionShim conn=new HttpsURLConnectionShim(url);JSONObject data=conn.get();if(data==null)return;JSONArray points=data.optJSONArray("points");if(points==null)return;long now=System.currentTimeMillis(),best=Long.MAX_VALUE,at=0;JSONObject selected=null;
        for(int i=0;i<points.length();i++){JSONObject a=points.optJSONObject(i);if(a==null)continue;try{long v=Instant.parse(a.optString("t")).toEpochMilli(),d=Math.abs(v-now);if(d<best&&d<=90*60000L){best=d;selected=a;at=v;}}catch(Exception ignored){}}
        if(selected==null||!Double.isFinite(selected.optDouble("v")))return;
        String symbol=selected.optString("s");String kind=symbol.contains("thunder")?"thunder":symbol.contains("snow")||symbol.contains("sleet")?"snow":symbol.contains("rain")?"rain":symbol.contains("partlycloudy")?(symbol.contains("night")?"partly-night":"partly"):symbol.contains("cloud")||symbol.contains("fog")?"cloud":symbol.contains("night")?"night":"sun";
        Snapshot latest=new Snapshot(this);if(!raw.equals(latest.data.optString("weatherUrl")))return;
        JSONObject updated=latest.data;updated.put("temp",Math.round(selected.optDouble("v"))+"°C");updated.put("kind",kind);updated.put("weatherTime",at);updated.put("weatherSaved",now);
        Snapshot.prefs(this).edit().putString("snapshot",updated.toString()).apply();
    }
    static final class HttpsURLConnectionShim{
        final URL u;HttpsURLConnectionShim(URL u){this.u=u;}
        JSONObject get()throws Exception{javax.net.ssl.HttpsURLConnection c=(javax.net.ssl.HttpsURLConnection)u.openConnection();c.setConnectTimeout(6000);c.setReadTimeout(6000);c.setInstanceFollowRedirects(false);c.setRequestProperty("Accept","application/json");try{if(c.getResponseCode()!=200)return null;try(InputStream in=c.getInputStream();ByteArrayOutputStream b=new ByteArrayOutputStream()){byte[] buf=new byte[4096];int n;while((n=in.read(buf))!=-1){b.write(buf,0,n);if(b.size()>1024*1024)return null;}return new JSONObject(b.toString("UTF-8"));}}finally{c.disconnect();}}
    }
}
