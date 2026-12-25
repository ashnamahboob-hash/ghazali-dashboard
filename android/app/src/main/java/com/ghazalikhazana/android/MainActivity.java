package com.ghazalikhazana.android;
import android.Manifest;
import android.app.*;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String APP="https://app.ghazalikhazana.com/app";
    private static final int REQ_NOTIFICATION=41,REQ_LOCATION=42;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private WebView web;
    private String route="home",syncScript="";
    private boolean foreground=false,busy=false,loaded=false;
    private String geoOrigin;private GeolocationPermissions.Callback geoCallback;
    private final Runnable ticker=new Runnable(){public void run(){if(!foreground)return;sync();handler.postDelayed(this,30000);}};
    @Override public void onCreate(Bundle b){
        super.onCreate(b);NativeNotifications.channels(this);route=acceptedRoute(getIntent().getStringExtra("route"));
        try(InputStream in=getAssets().open("sync.js");ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] a=new byte[4096];int n;while((n=in.read(a))!=-1)out.write(a,0,n);syncScript=out.toString("UTF-8");}catch(Exception e){syncScript="";}
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff052e29);
        root.setOnApplyWindowInsetsListener((v,insets)->{if(Build.VERSION.SDK_INT>=30){android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars());v.setPadding(a.left,a.top,a.right,a.bottom);}else v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});
        LinearLayout toolbar=new LinearLayout(this);toolbar.setGravity(Gravity.CENTER_VERTICAL);toolbar.setPadding(dp(8),dp(3),dp(8),dp(3));toolbar.setOrientation(LinearLayout.HORIZONTAL);
        ImageView logo=new ImageView(this);logo.setImageResource(R.drawable.ghazali_logo);toolbar.addView(logo,new LinearLayout.LayoutParams(dp(32),dp(36)));
        TextView title=new TextView(this);title.setText("غزالي خزانه");title.setTextColor(0xfff8f6ef);title.setTextSize(17);title.setGravity(Gravity.CENTER_VERTICAL);toolbar.addView(title,new LinearLayout.LayoutParams(0,dp(44),1));
        Button refresh=new Button(this);refresh.setText("↻");refresh.setContentDescription("اپ تازه کړئ");refresh.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xff0d5140));refresh.setTextColor(0xfff8f6ef);toolbar.addView(refresh,new LinearLayout.LayoutParams(dp(48),dp(44)));refresh.setOnClickListener(v->web.reload());
        Button tools=new Button(this);tools.setText("خبرتیاوې");tools.setTextColor(0xff052e29);tools.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xffd4af37));toolbar.addView(tools,new LinearLayout.LayoutParams(dp(100),dp(44)));tools.setOnClickListener(v->settings());
        root.addView(toolbar);web=new WebView(this);root.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
        WebSettings ws=web.getSettings();ws.setJavaScriptEnabled(true);ws.setDomStorageEnabled(true);ws.setAllowFileAccess(false);ws.setAllowContentAccess(false);ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);ws.setGeolocationEnabled(true);ws.setSafeBrowsingEnabled(true);ws.setJavaScriptCanOpenWindowsAutomatically(false);ws.setSupportMultipleWindows(false);
        // No JavascriptInterface is exposed. Pull a narrow JSON snapshot only from the exact first-party HTTPS origin.
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){if(!r.isForMainFrame())return false;Uri u=r.getUrl();if(trusted(u))return false;if("https".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException ignored){}}return true;}
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){loaded=false;}
            @Override public void onPageFinished(WebView v,String url){if(trusted(Uri.parse(url))){loaded=true;dispatchRoute();handler.postDelayed(()->sync(),1500);}}
        });
        web.setWebChromeClient(new WebChromeClient(){@Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback callback){
            if(!trusted(Uri.parse(origin))){callback.invoke(origin,false,false);return;}
            if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED){callback.invoke(origin,true,false);return;}
            geoOrigin=origin;geoCallback=callback;requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},REQ_LOCATION);
        }});
        web.loadUrl(APP);root.requestApplyInsets();
    }
    static boolean trusted(Uri u){return u!=null&&"https".equals(u.getScheme())&&"app.ghazalikhazana.com".equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443)&&u.getUserInfo()==null;}
    static String acceptedRoute(String r){return Arrays.asList("home","weather","prayer","qibla","calendar","health","foods","settings").contains(r==null?"":r)?r:"home";}
    private void dispatchRoute(){if(!loaded||!trusted(Uri.parse(web.getUrl())))return;String r=route;route=null;if(r==null)return;if(r.equals("settings")){settings();return;}String js=Arrays.asList("weather","prayer","qibla","calendar").contains(r)?"typeof gkHomeOpenUtility==='function'&&gkHomeOpenUtility("+JSONObject.quote(r)+")":"typeof go==='function'&&go("+JSONObject.quote(r.equals("foods")?"modern":r.equals("home")?"home":"health")+")";web.evaluateJavascript(js,null);}
    @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);route=acceptedRoute(i.getStringExtra("route"));dispatchRoute();}
    @Override protected void onResume(){super.onResume();foreground=true;handler.removeCallbacks(ticker);handler.post(ticker);PrayerAlarm.schedule(this);NativeNotifications.status(this);}
    @Override protected void onPause(){foreground=false;handler.removeCallbacks(ticker);super.onPause();}
    @Override public void onDestroy(){handler.removeCallbacksAndMessages(null);if(web!=null)web.destroy();super.onDestroy();}
    private void sync(){
        if(!foreground||busy||!loaded||syncScript.isEmpty()||web==null||!trusted(Uri.parse(web.getUrl())))return;busy=true;
        String prev=new Snapshot(this).data.optString("key","");String js=syncScript.replace("PREVIOUS_KEY",JSONObject.quote(prev));web.evaluateJavascript(js,value->{busy=false;if(!foreground||!trusted(Uri.parse(web.getUrl()))||value==null||value.equals("null"))return;try{Object v=new JSONTokener(value).nextValue();if(!(v instanceof String))return;JSONObject obj=new JSONObject((String)v);if(Snapshot.save(this,obj)){NativeWidget.refresh(this);PrayerAlarm.schedule(this);NativeNotifications.status(this);WeatherJob.consider(this);}}catch(Exception ignored){}});
    }
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setOnClickListener(v->action.run());return b;}
    private void settings(){
        Snapshot s=new Snapshot(this);SharedPreferences pref=Snapshot.prefs(this);LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(dp(14),dp(10),dp(14),dp(10));panel.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);ScrollView scroll=new ScrollView(this);scroll.addView(panel);
        TextView summary=new TextView(this);summary.setText(s.displayCity()+" · "+s.temp()+"\n"+(s.next(System.currentTimeMillis())==null?"مهالوېش لا نسته":"د لمانځه مهالوېش خوندي دی")+"\n"+(PrayerAlarm.exact(this)?"دقیق وخت اجازه لري":"د دقیق وخت اجازه نسته؛ Android ښايي خبرتیا وځنډوي."));summary.setPadding(0,0,0,dp(8));panel.addView(summary);
        addSwitch(panel,"د خبرتیاوو په بار کي ورځني معلومات","status",pref);
        addSwitch(panel,"د لمانځه د پیل خبرتیا","start",pref);
        addSwitch(panel,"تر پای مخکي ۱۰ دقیقې خبرتیا","before",pref);
        addSwitch(panel,"د لمانځه د وخت پای خبرتیا","end",pref);
        panel.addView(button(s.l("د اذان غږ انتخاب او اورېدل","انتخاب و شنیدن صدای اذان","اذان کی آواز منتخب کریں اور سنیں","Select and preview adhan"),()->adhanSettings(panel)));
        panel.addView(button("د خبرتیا اجازه",()->requestNotice()));
        if(Build.VERSION.SDK_INT>=31&&!PrayerAlarm.exact(this))panel.addView(button("د دقیق وخت اجازه",()->{try{startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName())));}catch(Exception e){Toast.makeText(this,"د اجازې تنظیمات خلاص کړئ",Toast.LENGTH_SHORT).show();}}));
        panel.addView(button("معلومات همدا اوس تازه کړئ",()->{sync();Toast.makeText(this,"د اپ معلومات تازه کېږي",Toast.LENGTH_SHORT).show();}));
        new AlertDialog.Builder(this).setTitle("خبرتیاوې او اذان").setView(scroll).setPositiveButton("سمه ده",(d,w)->{}).show();
    }
    private void adhanSettings(LinearLayout settingsPanel){
        Snapshot s=new Snapshot(this);SharedPreferences pref=Snapshot.prefs(this);
        LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(dp(16),dp(8),dp(16),dp(8));panel.setLayoutDirection(s.lang.equals("en")?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        String[][] values={{"notification","fajr"},{"notification","regular1","regular2"}};
        String[] keys={"adhan_fajr","adhan_regular"};
        String[] headings={s.l("د سهار اذان","اذان صبح","فجر کی اذان","Fajr adhan"),s.l("د نورو لمونځونو اذان","اذان سایر نمازها","باقی نمازوں کی اذان","Other prayers")};
        for(int section=0;section<2;section++){
            final String key=keys[section];TextView h=new TextView(this);h.setText(headings[section]);h.setTextSize(18);h.setTextColor(0xff064e3b);panel.addView(h);
            RadioGroup group=new RadioGroup(this);group.setOrientation(RadioGroup.VERTICAL);panel.addView(group);String picked=pref.getString(key,"notification");
            for(String t:values[section]){
                if(!t.equals("notification")&&AdhanService.resource(this,t)==0)continue;
                RadioButton choice=new RadioButton(this);choice.setId(View.generateViewId());choice.setTag(t);choice.setText(AdhanService.name(s,t));group.addView(choice);
                if(t.equals(picked))choice.setChecked(true);
            }
            group.setOnCheckedChangeListener((g,checked)->{RadioButton b=g.findViewById(checked);if(b==null)return;String t=(String)b.getTag();pref.edit().putString(key,t).apply();if(!t.equals("notification")){pref.edit().putBoolean("start",true).apply();View startSwitch=settingsPanel.findViewWithTag("start");if(startSwitch instanceof Switch)((Switch)startSwitch).setChecked(true);requestNotice();}PrayerAlarm.schedule(this);});
            panel.addView(button(s.l("غږ واورئ","پخش نمونه","آواز سنیں","Listen"),()->{
                String t=pref.getString(key,"notification");if(t.equals("notification")){android.media.Ringtone ringtone=android.media.RingtoneManager.getRingtone(this,android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_NOTIFICATION));if(ringtone!=null)ringtone.play();}
                else if(!AdhanService.start(this,t,0,s.l("د اذان نمونه","نمونه اذان","اذان کا نمونہ","Adhan preview"),true)){requestNotice();}
            }));
        }
        panel.addView(button(s.l("غږ بند کړئ","قطع صدا","آواز بند کریں","Stop audio"),()->AdhanService.stop(this)));
        new AlertDialog.Builder(this).setTitle(s.l("د اذان تنظیمات","تنظیمات اذان","اذان کی ترتیبات","Adhan settings")).setView(panel).setPositiveButton(s.l("سمه ده","تأیید","ٹھیک ہے","Done"),null).show();
    }
    private void addSwitch(LinearLayout panel,String label,String key,SharedPreferences prefs){Switch s=new Switch(this);s.setTag(key);s.setText(label);s.setChecked(prefs.getBoolean(key,false));s.setPadding(0,dp(7),0,dp(7));panel.addView(s);s.setOnCheckedChangeListener((v,checked)->{prefs.edit().putBoolean(key,checked).apply();if(checked)requestNotice();NativeNotifications.status(this);PrayerAlarm.schedule(this);WeatherJob.consider(this);});}
    private void requestNotice(){if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},REQ_NOTIFICATION);else NativeNotifications.status(this);}
    private void pin(Class<?> clazz){AppWidgetManager m=AppWidgetManager.getInstance(this);if(m.isRequestPinAppWidgetSupported()){boolean ok=m.requestPinAppWidget(new ComponentName(this,clazz),null,null);if(!ok)Toast.makeText(this,"د کورني سکرین له ویجټ فهرست څخه یې زیات کړئ",Toast.LENGTH_LONG).show();}else Toast.makeText(this,"د کورني سکرین له ویجټ فهرست څخه یې زیات کړئ",Toast.LENGTH_LONG).show();}
    @Override public void onRequestPermissionsResult(int req,String[] ps,int[] results){super.onRequestPermissionsResult(req,ps,results);if(req==REQ_NOTIFICATION){NativeNotifications.status(this);PrayerAlarm.schedule(this);}else if(req==REQ_LOCATION&&geoCallback!=null){boolean allow=checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED;geoCallback.invoke(geoOrigin,allow,false);geoCallback=null;geoOrigin=null;}}
    @Override public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();}
}
