package com.ghazalikhazana.android;

import android.content.*;
import android.net.Uri;
import android.util.Base64;
import android.webkit.CookieManager;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import javax.net.ssl.HttpsURLConnection;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.concurrent.*;

/** First-party session handoff. Google is visited only in the system browser. */
final class NativeGoogleLogin {
    private static final String ORIGIN="https://app.ghazalikhazana.com";
    private static final String ROOT=ORIGIN+"/v1/account/google/";
    private static final String PENDING="ghazali_native_google_pending";
    private final MainActivity app;
    private final SharedPreferences pending;
    private final ExecutorService queue=Executors.newSingleThreadExecutor();
    private boolean busy=false,destroyed=false;
    NativeGoogleLogin(MainActivity a){app=a;pending=a.getSharedPreferences(PENDING,Context.MODE_PRIVATE);}
    static String base64(byte[] b){return Base64.encodeToString(b,Base64.URL_SAFE|Base64.NO_WRAP|Base64.NO_PADDING);}
    static String verifier(){byte[] b=new byte[32];new SecureRandom().nextBytes(b);return base64(b);}
    static String challenge(String verifier) throws GeneralSecurityException{return base64(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));}
    static boolean value(String v){return v!=null&&v.matches("[A-Za-z0-9_-]{43}");}
    private boolean hasPending(){return value(pending.getString("ticket",""))&&value(pending.getString("verifier",""))&&pending.getLong("expiry",0)>System.currentTimeMillis();}
    private void clear(){pending.edit().clear().apply();}
    private void say(String ps,String fa,String ur,String en){Toast.makeText(app,new Snapshot(app).l(ps,fa,ur,en),Toast.LENGTH_LONG).show();}
    private void fail(){say("له ګوګل سره ننوتل ونه سول. بیا هڅه وکړئ.","ورود با گوگل انجام نشد. دوباره تلاش کنید.","گوگل سے لاگ اِن نہیں ہو سکا، دوبارہ کوشش کریں۔","Google sign-in did not finish. Please try again.");}
    private void outcome(String code){
        if("google_existing".equals(code))say("په دې برېښنالیک مخکي لا حساب سته. د خپل حساب له برېښنالیک او پاسورډه کار واخلئ.","با این ایمیل حسابی وجود دارد؛ با ایمیل و رمز عبور وارد شوید.","اس ای میل کا اکاؤنٹ پہلے موجود ہے؛ ای میل اور پاس ورڈ استعمال کریں۔","This email already has an account. Sign in with email and password.");
        else if("google_cancelled".equals(code))say("له ګوګل سره ننوتل لغوه سول.","ورود با گوگل لغو شد.","گوگل سے لاگ اِن منسوخ ہوا۔","Google sign-in was cancelled.");
        else fail();
    }
    private static final class Result {int status;JSONObject data;String sessionCookie;}
    private Result post(String endpoint,JSONObject body)throws Exception{
        if(!"android/begin".equals(endpoint)&&!"android/exchange".equals(endpoint))throw new SecurityException();
        HttpsURLConnection c=(HttpsURLConnection)new URL(ROOT+endpoint).openConnection();
        c.setRequestMethod("POST");c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(12000);
        c.setRequestProperty("Content-Type","application/json");c.setRequestProperty("Accept","application/json");c.setRequestProperty("Origin",ORIGIN);c.setDoOutput(true);c.setUseCaches(false);
        byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);c.setFixedLengthStreamingMode(bytes.length);
        try{
            try(OutputStream os=c.getOutputStream()){os.write(bytes);}
            Result r=new Result();r.status=c.getResponseCode();
            if(r.status>=300&&r.status<400)throw new IOException("unexpected_redirect");
            String raw=c.getHeaderField("Set-Cookie");
            if(raw!=null&&raw.matches("__Host-gk_session=[a-f0-9]{64}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=[0-9]{1,9}"))r.sessionCookie=raw;
            InputStream in=r.status>=400?c.getErrorStream():c.getInputStream();
            if(in==null)throw new IOException("empty response");
            try(InputStream is=in;ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[4096];int n;while((n=is.read(b))!=-1){if(out.size()+n>32768)throw new IOException("response too large");out.write(b,0,n);}r.data=new JSONObject(out.toString("UTF-8"));}
            return r;
        }finally{c.disconnect();}
    }
    void start(){
        if(busy||destroyed||!app.isTrustedForeground())return;
        busy=true;clear();
        final String v=verifier(),lang=new Snapshot(app).lang;
        queue.execute(()->{
            try{
                JSONObject b=new JSONObject().put("challenge",challenge(v)).put("package",app.getPackageName()).put("lang",lang);
                Result r=post("android/begin",b);
                String ticket=r.data.optString("ticket");long expiry=r.data.optLong("expiresAt")*1000L;
                if(r.status!=200||!value(ticket)||expiry<=System.currentTimeMillis()||expiry>System.currentTimeMillis()+660000L)throw new IOException("start failed");
                app.runOnUiThread(()->{
                    busy=false;if(destroyed||!app.isTrustedForeground())return;
                    pending.edit().putString("ticket",ticket).putString("verifier",v).putLong("expiry",expiry).apply();
                    Uri u=Uri.parse(ROOT+"start").buildUpon().appendQueryParameter("android",ticket).build();
                    try{app.startActivity(new Intent(Intent.ACTION_VIEW,u).addCategory(Intent.CATEGORY_BROWSABLE));}catch(ActivityNotFoundException ex){clear();fail();}
                });
            }catch(Exception e){app.runOnUiThread(()->{busy=false;if(!destroyed)fail();});}
        });
    }
    boolean isReturn(Intent intent){
        if(intent==null||!Intent.ACTION_VIEW.equals(intent.getAction()))return false;
        Uri u=intent.getData();
        return u!=null&&"ghazali".equals(u.getScheme())&&"signin".equals(u.getHost())&&u.getPort()==-1&&u.getUserInfo()==null&&u.getQuery()==null&&u.getFragment()==null&&u.getPathSegments().size()==1;
    }
    boolean matchesReturn(Intent intent){return isReturn(intent)&&hasPending()&&pending.getString("ticket","").equals(intent.getData().getLastPathSegment());}
    void resume(){
        if(destroyed||busy)return;
        if(!hasPending()){clear();return;}
        busy=true;String ticket=pending.getString("ticket",""),v=pending.getString("verifier","");
        queue.execute(()->{
            try{
                Result r=post("android/exchange",new JSONObject().put("ticket",ticket).put("verifier",v));
                app.runOnUiThread(()->{
                    busy=false;if(destroyed||!ticket.equals(pending.getString("ticket","")))return;
                    if(r.status==202){return;} // user can return after completing the browser flow
                    if(r.status!=200||r.sessionCookie==null||r.data.optJSONObject("user")==null){
                        clear();outcome(r.data.optString("error","google_failed"));return;
                    }
                    clear();
                    CookieManager cm=CookieManager.getInstance();cm.setAcceptCookie(true);
                    cm.setCookie(ORIGIN,r.sessionCookie,accepted->{if(destroyed)return;if(Boolean.TRUE.equals(accepted)){cm.flush();app.finishGoogleLogin();}else fail();});
                });
            }catch(Exception e){app.runOnUiThread(()->{busy=false;if(!destroyed)say("د ننوتلو معلومات لا نه دي را رسېدلي. انټرنېټ وګورئ او ایپ بیا خلاص کړئ.","اطلاعات ورود هنوز نرسیده است. اینترنت را بررسی و برنامه را دوباره باز کنید.","لاگ اِن مکمل نہیں ہوا؛ انٹرنیٹ دیکھ کر ایپ دوبارہ کھولیں۔","Sign-in has not synced. Check your connection and reopen the app.");});}
        });
    }
    void destroy(){destroyed=true;queue.shutdownNow();}
}
