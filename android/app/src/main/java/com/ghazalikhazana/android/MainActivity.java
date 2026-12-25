package com.ghazalikhazana.android;
import android.Manifest;
import android.app.*;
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
    private static final String NATIVE_NOTIFICATIONS="/__native/notifications";
    private static final String NATIVE_GOOGLE="/__native/google";
    private NativeGoogleLogin googleLogin;
    private static final int REQ_NOTIFICATION=41,REQ_LOCATION=42,REQ_CAMERA=43,REQ_IMAGE=44;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private WebView web;
    private String route="home",syncScript="",nativeUiScript="",nativeRouteScript="";
    private boolean foreground=false,busy=false,loaded=false,settingsShowing=false,routeDispatching=false;
    private int routeAttempts=0;
    private String geoOrigin;private GeolocationPermissions.Callback geoCallback;
    private PermissionRequest cameraRequest;
    private ValueCallback<Uri[]> imageCallback;
    private Uri pendingCameraPhoto;
    private File pendingCameraFile;
    private final java.util.Set<File> captureFiles=new HashSet<>();
    private final Runnable ticker=new Runnable(){public void run(){if(!foreground)return;sync();handler.postDelayed(this,30000);}};
    @Override public void onCreate(Bundle b){
        super.onCreate(b);googleLogin=new NativeGoogleLogin(this);NativeNotifications.channels(this);route=googleLogin.isReturn(getIntent())?null:intentRoute(getIntent());
        syncScript=asset("sync.js");nativeUiScript=asset("native-ui.js");nativeRouteScript=asset("native-route.js");
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff052e29);
        root.setOnApplyWindowInsetsListener((v,insets)->{if(Build.VERSION.SDK_INT>=30){android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());android.graphics.Insets ime=insets.getInsets(WindowInsets.Type.ime());v.setPadding(a.left,a.top,a.right,Math.max(a.bottom,ime.bottom));}else v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return Build.VERSION.SDK_INT>=30?WindowInsets.CONSUMED:insets.consumeSystemWindowInsets();});
        web=new WebView(this);web.setBackgroundColor(0xffF8F6EF);web.setOverScrollMode(View.OVER_SCROLL_NEVER);root.addView(web,new LinearLayout.LayoutParams(-1,-1));setContentView(root);
        WebSettings ws=web.getSettings();ws.setJavaScriptEnabled(true);ws.setUseWideViewPort(true);ws.setLoadWithOverviewMode(false);ws.setBuiltInZoomControls(false);ws.setDisplayZoomControls(false);ws.setTextZoom(100);ws.setDomStorageEnabled(true);ws.setAllowFileAccess(false);ws.setAllowContentAccess(false);ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);ws.setGeolocationEnabled(true);ws.setSafeBrowsingEnabled(true);ws.setJavaScriptCanOpenWindowsAutomatically(false);ws.setSupportMultipleWindows(false);
        // No JavascriptInterface is exposed. Pull a narrow JSON snapshot only from the exact first-party HTTPS origin.
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){if(!r.isForMainFrame())return false;Uri u=r.getUrl();if(trusted(u)&&NATIVE_NOTIFICATIONS.equals(u.getEncodedPath())){
                if(u.getQuery()==null&&u.getFragment()==null&&foreground&&v.getUrl()!=null&&trusted(Uri.parse(v.getUrl())))settings();
                return true;
            }if(trusted(u)&&NATIVE_GOOGLE.equals(u.getEncodedPath())){
                if(u.getQuery()==null&&u.getFragment()==null&&foreground&&trustedPage())web.evaluateJavascript("typeof view==='string'&&view==='usr'&&!accountSignedIn&&googleReady",value->{if("true".equals(value)&&isTrustedForeground())googleLogin.start();});
                return true;
            }if(trusted(u))return false;if("https".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException ignored){}}return true;}
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){loaded=false;}
            @Override public void onPageFinished(WebView v,String url){if(trusted(Uri.parse(url))){loaded=true;dispatchRoute();installNativeUi();handler.postDelayed(()->{installNativeUi();sync();},1500);}}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){runOnUiThread(()->handleCameraRequest(request));}
            @Override public void onPermissionRequestCanceled(PermissionRequest request){if(cameraRequest==request)cameraRequest=null;}
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> callback,FileChooserParams params){return chooseImage(w,callback,params);}
            @Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback callback){
            if(!trusted(Uri.parse(origin))){callback.invoke(origin,false,false);return;}
            if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED){callback.invoke(origin,true,false);return;}
            geoOrigin=origin;geoCallback=callback;requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},REQ_LOCATION);
        }});
        web.loadUrl(APP);root.requestApplyInsets();
    }
    boolean isTrustedForeground(){return foreground&&trustedPage()&&!isFinishing();}
    void finishGoogleLogin(){if(web!=null&&!isFinishing()){route=null;routeAttempts=0;web.loadUrl(APP+"?account=google_ok");}}
    private boolean trustedPage(){return web!=null&&web.getUrl()!=null&&trusted(Uri.parse(web.getUrl()));}
    private void denyCamera(PermissionRequest r){try{r.deny();}catch(IllegalStateException ignored){}}
    private void grantCamera(PermissionRequest r){try{r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});}catch(IllegalStateException ignored){}}
    private void handleCameraRequest(PermissionRequest request){
        if(!foreground||!trustedPage()||!trusted(request.getOrigin())||!Arrays.equals(request.getResources(),new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE})){denyCamera(request);return;}
        web.evaluateJavascript("typeof view==='string'&&view==='id'&&!document.hidden",result->{
            if(!"true".equals(result)||!foreground||!trustedPage()){denyCamera(request);return;}
            if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED){grantCamera(request);return;}
            if(cameraRequest!=null){denyCamera(cameraRequest);cameraRequest=null;}
            cameraRequest=request;requestPermissions(new String[]{Manifest.permission.CAMERA},REQ_CAMERA);
        });
    }
    private void cancelImage(){if(imageCallback!=null){imageCallback.onReceiveValue(null);imageCallback=null;}pendingCameraPhoto=null;pendingCameraFile=null;}
    private boolean chooseImage(WebView w,ValueCallback<Uri[]> callback,WebChromeClient.FileChooserParams params){
        cancelImage();
        if(w!=web||!foreground||!trustedPage()||params.getMode()!=WebChromeClient.FileChooserParams.MODE_OPEN){callback.onReceiveValue(null);return true;}
        boolean isImage=false;for(String type:params.getAcceptTypes())if(type!=null&&type.startsWith("image/"))isImage=true;
        if(!isImage){callback.onReceiveValue(null);return true;}
        imageCallback=callback;
        Intent picker=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if(params.isCaptureEnabled()&&checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED){
            try{
                File dir=new File(getCacheDir(),"plant-capture");if(!dir.exists()&&!dir.mkdirs())throw new IOException();
                pendingCameraFile=File.createTempFile("photo-",".jpg",dir);captureFiles.add(pendingCameraFile);
                pendingCameraPhoto=Uri.parse("content://"+getPackageName()+".photo/"+pendingCameraFile.getName());
                Intent camera=new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
                camera.putExtra(android.provider.MediaStore.EXTRA_OUTPUT,pendingCameraPhoto);
                camera.setClipData(ClipData.newRawUri("Plant photo",pendingCameraPhoto));
                camera.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                startActivityForResult(camera,REQ_IMAGE);return true;
            }catch(Exception ignored){if(pendingCameraFile!=null)pendingCameraFile.delete();pendingCameraFile=null;pendingCameraPhoto=null;}
        }
        try{startActivityForResult(picker,REQ_IMAGE);}catch(ActivityNotFoundException e){cancelImage();}
        return true;
    }
    private boolean readableImage(Uri uri,boolean captured){
        if(uri==null||!"content".equals(uri.getScheme())||uri.getAuthority()==null)return false;
        if(!captured&&uri.getAuthority().startsWith(getPackageName()))return false;
        if(captured)return uri.equals(pendingCameraPhoto)&&pendingCameraFile!=null&&pendingCameraFile.length()>0&&pendingCameraFile.length()<=25L*1024*1024;
        try{
            String mime=getContentResolver().getType(uri);if(mime==null||!mime.startsWith("image/"))return false;
            try(android.content.res.AssetFileDescriptor fd=getContentResolver().openAssetFileDescriptor(uri,"r")){
                if(fd==null)return false;long size=fd.getLength();return size<0||size<=25L*1024*1024;
            }
        }catch(Exception e){return false;}
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);if(requestCode!=REQ_IMAGE||imageCallback==null)return;
        Uri uri=null;boolean captured=pendingCameraPhoto!=null;
        if(resultCode==RESULT_OK&&trustedPage()){Uri candidate=captured?pendingCameraPhoto:data==null?null:data.getData();if(readableImage(candidate,captured))uri=candidate;}
        if(captured){try{revokeUriPermission(pendingCameraPhoto,Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);}catch(Exception ignored){}}
        ValueCallback<Uri[]> callback=imageCallback;imageCallback=null;pendingCameraPhoto=null;pendingCameraFile=null;callback.onReceiveValue(uri==null?null:new Uri[]{uri});
    }
    private String asset(String name){try(InputStream in=getAssets().open(name);ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] a=new byte[4096];int n;while((n=in.read(a))!=-1)out.write(a,0,n);return out.toString("UTF-8");}catch(Exception e){return "";}}
    private void installNativeUi(){if(loaded&&web!=null&&!nativeUiScript.isEmpty()&&web.getUrl()!=null&&trusted(Uri.parse(web.getUrl())))web.evaluateJavascript(nativeUiScript,null);}
    static boolean trusted(Uri u){return u!=null&&"https".equals(u.getScheme())&&"app.ghazalikhazana.com".equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443)&&u.getUserInfo()==null;}
    private String intentRoute(Intent intent){String r=acceptedRoute(intent.getStringExtra("route"));if("refresh-location".equals(r)&&!NativeWidget.locationActionToken(this).equals(intent.getStringExtra("location_action_token")))return "home";return r;}
    static String acceptedRoute(String r){return Arrays.asList("home","weather","prayer","qibla","calendar","health","foods","settings","refresh-location").contains(r==null?"":r)?r:"home";}
    private void dispatchRoute(){
        if(!foreground||!loaded||routeDispatching||web==null||web.getUrl()==null||!trusted(Uri.parse(web.getUrl())))return;
        String r=route;if(r==null)return;if(r.equals("settings")){route=null;settings();return;}
        if(nativeRouteScript.isEmpty())return;
        routeDispatching=true;
        web.evaluateJavascript(nativeRouteScript.replace("NATIVE_ROUTE",JSONObject.quote(r)),result->{
            routeDispatching=false;
            if("true".equals(result)&&r.equals(route)){route=null;routeAttempts=0;}
            else if(r.equals(route)&&foreground&&loaded){if(++routeAttempts==8){web.loadUrl(APP);}else if(routeAttempts<16)handler.postDelayed(()->{if(r.equals(route))dispatchRoute();},500);else{route=null;routeAttempts=0;}}
            if(route!=null&&!r.equals(route))dispatchRoute();
        });
    }
    @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);if(googleLogin.isReturn(i)){if(googleLogin.matchesReturn(i))googleLogin.resume();return;}routeAttempts=0;route=intentRoute(i);dispatchRoute();}
    @Override protected void onResume(){super.onResume();foreground=true;if(web!=null)web.onResume();if(googleLogin!=null)googleLogin.resume();dispatchRoute();handler.removeCallbacks(ticker);handler.post(ticker);PrayerAlarm.schedule(this);NativeNotifications.status(this);}
    @Override protected void onPause(){foreground=false;handler.removeCallbacks(ticker);if(trustedPage()){web.evaluateJavascript("(function(){const v=document.getElementById('lv');if(v&&v.srcObject){v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null;}})()",null);web.onPause();}super.onPause();}
    @Override public void onDestroy(){handler.removeCallbacksAndMessages(null);if(googleLogin!=null)googleLogin.destroy();if(cameraRequest!=null){denyCamera(cameraRequest);cameraRequest=null;}cancelImage();for(File f:captureFiles)f.delete();if(web!=null)web.destroy();super.onDestroy();}
    private void sync(){
        dispatchRoute();installNativeUi();
        if(!foreground||busy||!loaded||syncScript.isEmpty()||web==null||!trusted(Uri.parse(web.getUrl())))return;busy=true;
        String prev=new Snapshot(this).data.optString("key","");String js=syncScript.replace("PREVIOUS_KEY",JSONObject.quote(prev));web.evaluateJavascript(js,value->{busy=false;if(!foreground||!trusted(Uri.parse(web.getUrl()))||value==null||value.equals("null"))return;try{Object v=new JSONTokener(value).nextValue();if(!(v instanceof String))return;JSONObject obj=new JSONObject((String)v);if(Snapshot.save(this,obj)){NativeWidget.refresh(this);PrayerAlarm.schedule(this);NativeNotifications.status(this);WeatherJob.consider(this);}}catch(Exception ignored){}});
    }
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setOnClickListener(v->action.run());return b;}
    private void settings(){
        if(settingsShowing||isFinishing())return;settingsShowing=true;
        Snapshot s=new Snapshot(this);SharedPreferences pref=Snapshot.prefs(this);LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(dp(14),dp(10),dp(14),dp(10));panel.setLayoutDirection(s.lang.equals("en")?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);ScrollView scroll=new ScrollView(this);scroll.addView(panel);
        TextView summary=new TextView(this);summary.setText(s.displayCity()+" · "+s.temp()+"\n"+(s.next(System.currentTimeMillis())==null?s.l("مهالوېش لا نسته","برنامه زمانی موجود نیست","اوقات دستیاب نہیں","Schedule unavailable"):s.l("د لمانځه مهالوېش خوندي دی","جدول نماز ذخیره است","نماز کا شیڈول محفوظ ہے","Prayer schedule saved")));summary.setPadding(0,0,0,dp(8));panel.addView(summary);
        addSwitch(panel,s.l("د خبرتیاوو په بار کي ورځني معلومات","اطلاعات روزانه در نوار اعلان","نوٹیفکیشن بار میں روزانہ معلومات","Daily info in notification bar"),"status",pref);
        addSwitch(panel,s.l("د لمانځه د پیل خبرتیا","اعلان آغاز نماز","نماز کے آغاز کی اطلاع","Prayer start alert"),"start",pref);
        addSwitch(panel,s.l("تر پای مخکي خبرتیا","اعلان پیش از پایان وقت","اختتام سے پہلے اطلاع","Before prayer end"),"before",pref);
        addLeadTime(panel,s,pref);
        addSwitch(panel,s.l("د لمانځه د وخت پای خبرتیا","اعلان پایان وقت نماز","نماز کے وقت کے اختتام کی اطلاع","Prayer end alert"),"end",pref);
        panel.addView(button(s.l("د اذان غږ انتخاب او اورېدل","انتخاب و شنیدن صدای اذان","اذان کی آواز منتخب کریں اور سنیں","Select and preview adhan"),()->adhanSettings(panel)));
        if(!NativeNotifications.allowed(this))panel.addView(button(s.l("د خبرتیا اجازه","اجازه اعلان","اطلاع کی اجازت","Allow notifications"),()->requestNotice()));
        if(Build.VERSION.SDK_INT>=31&&!PrayerAlarm.exact(this))panel.addView(button(s.l("د دقیق وخت اجازه","اجازه زمان دقیق","درست وقت کی اجازت","Allow exact alarms"),()->{try{startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName())));}catch(Exception e){Toast.makeText(this,"د اجازې تنظیمات خلاص کړئ",Toast.LENGTH_SHORT).show();}}));
        
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle(s.l("خبرتیاوې او اذان","اعلان‌ها و اذان","اطلاعات اور اذان","Notifications & adhan")).setView(scroll).setPositiveButton(s.l("سمه ده","تأیید","ٹھیک ہے","Done"),(d,w)->{}).create();dialog.setOnDismissListener(d->settingsShowing=false);dialog.show();
    }
    private void addLeadTime(LinearLayout panel,Snapshot s,SharedPreferences pref){
        TextView heading=new TextView(this);heading.setText(s.l("څو دقیقې مخکي؟","چند دقیقه پیش؟","کتنے منٹ پہلے؟","Minutes before end"));panel.addView(heading);
        int[] options={5,10,15,30};String[] labels={"5","10","15","30"};Spinner spinner=new Spinner(this);
        ArrayAdapter<String> adapter=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,labels);spinner.setAdapter(adapter);int picked=1;for(int i=0;i<options.length;i++)if(options[i]==pref.getInt("lead",10))picked=i;spinner.setSelection(picked);panel.addView(spinner);
        spinner.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onItemSelected(AdapterView<?> parent,View view,int position,long id){if(pref.getInt("lead",10)!=options[position]){pref.edit().putInt("lead",options[position]).apply();PrayerAlarm.schedule(MainActivity.this);}}public void onNothingSelected(AdapterView<?> parent){}});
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
    @Override public void onRequestPermissionsResult(int req,String[] ps,int[] results){super.onRequestPermissionsResult(req,ps,results);if(req==REQ_NOTIFICATION){NativeNotifications.status(this);PrayerAlarm.schedule(this);}else if(req==REQ_CAMERA&&cameraRequest!=null){PermissionRequest camera=cameraRequest;cameraRequest=null;
        if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED&&trustedPage())web.evaluateJavascript("typeof view==='string'&&view==='id'",v->{if("true".equals(v)&&trustedPage())grantCamera(camera);else denyCamera(camera);});else denyCamera(camera);
        }else if(req==REQ_LOCATION&&geoCallback!=null){boolean allow=checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED;geoCallback.invoke(geoOrigin,allow,false);geoCallback=null;geoOrigin=null;}}
    @Override public void onBackPressed(){
        if(web!=null&&web.getUrl()!=null&&trusted(Uri.parse(web.getUrl())))web.evaluateJavascript("typeof goBack==='function'&&goBack()",r->{if(!"true".equals(r)){if(web.canGoBack())web.goBack();else finish();}});
        else if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();
    }
}
