package com.ghazalikhazana.android;

import android.app.*;
import android.content.*;
import android.content.res.ColorStateList;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.media.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
import java.lang.ref.WeakReference;
import java.util.*;

final class PrayerSettings {
    static final int REQUEST_SOUND=45;
    private static WeakReference<PrayerSettings> active=new WeakReference<>(null);
    private static final int BG=0xfff8f6ef,CARD=0xfffffefa,INK=0xff153d31,GREEN=0xff064e3b,GOLD=0xffd4af37,EDGE=0xffdeded3,MUTED=0xff60726b;
    private final Activity a;private final Snapshot s;private final SharedPreferences p;private final Runnable permission,onDismiss;private final Dialog window;
    private LinearLayout root,body;private ScrollView scroll;
    private int picker=-1,previousScroll=0;private String draft;private Uri customDraft,acquiredUri;private MediaPlayer player;private Ringtone ringtone;

    static String mode(Context c,int i){
        SharedPreferences p=Snapshot.prefs(c);String value=p.getString("prayer_mode_"+i,null);
        if(Arrays.asList("sound","vibrate","off").contains(value))return value;
        return i==PrayerTimeline.SUNRISE?"off":p.getBoolean("start",false)?"sound":"off";
    }
    static String reminderMode(Context c,int i){
        return Snapshot.prefs(c).contains("prayer_mode_"+i)?mode(c,i):"sound";
    }
    static void choose(Activity a,Runnable permission,Runnable onDismiss){
        PrayerSettings ui=new PrayerSettings(a,permission,onDismiss);active=new WeakReference<>(ui);ui.show();
    }
    private PrayerSettings(Activity a,Runnable permission,Runnable onDismiss){
        this.a=a;this.permission=permission;this.onDismiss=onDismiss;s=new Snapshot(a);p=Snapshot.prefs(a);
        window=new Dialog(a,android.R.style.Theme_Material_Light_NoActionBar);
        window.setOnDismissListener(d->{stopPreview();discardDraft();active.clear();onDismiss.run();});
        window.setOnKeyListener((d,key,event)->{if(key==KeyEvent.KEYCODE_BACK&&event.getAction()==KeyEvent.ACTION_UP&&picker>=0){back();return true;}return false;});
    }
    private int dp(float v){return Math.round(v*a.getResources().getDisplayMetrics().density);}
    private String l(String ps,String fa,String ur,String en){return s.l(ps,fa,ur,en);}
    private TextView text(String value,float size,int color,boolean bold){
        TextView t=new TextView(a);t.setText(value);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(null,Typeface.BOLD);return t;
    }
    private GradientDrawable box(int color,int edge,float radius){
        GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));if(edge!=0)d.setStroke(dp(1),edge);return d;
    }
    private LinearLayout column(){LinearLayout v=new LinearLayout(a);v.setOrientation(LinearLayout.VERTICAL);return v;}
    private LinearLayout row(){LinearLayout v=new LinearLayout(a);v.setOrientation(LinearLayout.HORIZONTAL);v.setGravity(Gravity.CENTER_VERTICAL);return v;}
    private void margin(android.view.View v,LinearLayout parent,int top,int bottom){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,dp(top),0,dp(bottom));parent.addView(v,lp);
    }
    private LinearLayout card(){
        LinearLayout v=column();v.setBackground(box(CARD,EDGE,16));v.setPadding(dp(13),dp(10),dp(13),dp(11));margin(v,body,0,9);return v;
    }
    private void show(){
        page();window.show();Window w=window.getWindow();if(w!=null){w.setLayout(-1,-1);w.setStatusBarColor(GREEN);w.setNavigationBarColor(GREEN);w.getDecorView().setSystemUiVisibility(0);}
    }
    private void shell(String title,boolean soundPage){
        root=column();root.setBackgroundColor(BG);root.setLayoutDirection(s.lang.equals("en")?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        if(Build.VERSION.SDK_INT>=30)root.setOnApplyWindowInsetsListener((v,insets)->{android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return WindowInsets.CONSUMED;});
        LinearLayout toolbar=row();toolbar.setBackgroundColor(GREEN);toolbar.setPadding(dp(10),dp(5),dp(10),dp(5));
        Glyph exit=new Glyph("back",Color.WHITE);exit.setContentDescription(l("بېرته","بازگشت","واپس","Back"));exit.setClickable(true);exit.setOnClickListener(v->back());toolbar.addView(exit,new LinearLayout.LayoutParams(dp(46),dp(48)));
        TextView heading=text(title,19,Color.WHITE,true);heading.setGravity(Gravity.CENTER_VERTICAL);toolbar.addView(heading,new LinearLayout.LayoutParams(0,-2,1));
        TextView brand=text("غزالي",12,0xfff5dc82,true);toolbar.addView(brand,new LinearLayout.LayoutParams(-2,-2));
        root.addView(toolbar,new LinearLayout.LayoutParams(-1,-2));
        scroll=new ScrollView(a);scroll.setFillViewport(false);body=column();body.setPadding(dp(12),dp(12),dp(12),dp(14));scroll.addView(body);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        window.setContentView(root);root.requestApplyInsets();
    }
    private void page(){
        picker=-1;stopPreview();discardDraft();
        shell(l("د لمانځه خبرتیاوې","اعلان‌های نماز","نماز کی اطلاعات","Prayer alerts"),false);
        LinearLayout banner=card();
        TextView title=text(s.displayCity(),16,GREEN,true);banner.addView(title);
        banner.addView(text(l("د هر لمانځه غږ او رپېدنه جلا وټاکئ.","برای هر نماز صدا یا لرزش را جدا انتخاب کنید.","ہر نماز کی آواز یا وائبریشن الگ منتخب کریں۔","Choose sound or vibration separately for each prayer."),12,MUTED,false));
        for(int i:new int[]{0,2,3,4,5,6,1}) addPrayer(i);
        LinearLayout general=card();
        general.addView(text(l("نور تنظیمات","تنظیمات دیگر","مزید ترتیبات","Other settings"),17,GREEN,true));
        toggle(general,l("د خبرتیاوو په بار کي ورځني معلومات","اطلاعات روزانه در نوار اعلان","نوٹیفکیشن بار میں روزانہ معلومات","Daily info in notification bar"),"status");
        toggle(general,l("تر پای مخکي خبرتیا","اعلان پیش از پایان وقت","اختتام سے پہلے اطلاع","Before prayer end"),"before");
        TextView leadHeading=text(l("څو دقیقې مخکي؟","چند دقیقه پیش؟","کتنے منٹ پہلے؟","Minutes before end"),13,MUTED,false);general.addView(leadHeading);
        Spinner spinner=new Spinner(a);Integer[] options={5,10,15,30};ArrayAdapter<Integer> adapter=new ArrayAdapter<>(a,android.R.layout.simple_spinner_dropdown_item,options);spinner.setAdapter(adapter);
        int picked=Arrays.asList(options).indexOf(p.getInt("lead",10));spinner.setSelection(Math.max(0,picked));general.addView(spinner,new LinearLayout.LayoutParams(-1,dp(45)));
        spinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener(){public void onItemSelected(AdapterView<?> v,View x,int position,long id){int n=options[position];if(n!=p.getInt("lead",10)){p.edit().putInt("lead",n).apply();PrayerAlarm.schedule(a);}}public void onNothingSelected(AdapterView<?> v){}});
        toggle(general,l("د لمانځه د وخت پای خبرتیا","اعلان پایان وقت نماز","نماز کے وقت کے اختتام کی اطلاع","Prayer end alert"),"end");
        if(!NativeNotifications.allowed(a))margin(action(l("د خبرتیا اجازه","اجازه اعلان","اطلاع کی اجازت","Allow notifications"),true,permission),general,7,0);
        if(Build.VERSION.SDK_INT>=31&&!PrayerAlarm.exact(a))margin(action(l("د دقیق وخت اجازه","اجازه زمان دقیق","درست وقت کی اجازت","Allow exact alarms"),false,()->{try{a.startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+a.getPackageName())));}catch(Exception e){toast(l("اجازه په تنظیماتو کي وګورئ","اجازه را در تنظیمات ببینید","اجازت ترتیبات میں دیکھیں","Check permissions in Settings"));}}),general,7,0);
        margin(text(l("خبرتیاوې د موبایل د غږ او مزاحمت نه کولو تنظیماتو تابع دي.","اعلان‌ها تابع تنظیمات صدا و عدم مزاحمت تلفن هستند.","اطلاعات فون کی آواز اور ڈو ناٹ ڈسٹرب ترتیبات کے مطابق ہیں۔","Alerts respect phone sound and Do Not Disturb settings."),12,MUTED,false),general,10,0);
        scroll.post(()->scroll.scrollTo(0,previousScroll));
    }
    private void toggle(LinearLayout target,String label,String key){
        Switch sw=new Switch(a);sw.setText(label);sw.setTextColor(INK);sw.setTextSize(14);sw.setChecked(p.getBoolean(key,false));sw.setPadding(0,dp(8),0,dp(8));target.addView(sw);
        sw.setOnCheckedChangeListener((v,n)->{p.edit().putBoolean(key,n).apply();if(n)permission.run();PrayerAlarm.schedule(a);NativeNotifications.status(a);WeatherJob.consider(a);});
    }
    private void addPrayer(int i){
        LinearLayout c=card();c.addView(text(PrayerAlarm.label(s,i,false),17,INK,true));String initial=mode(a,i);
        LinearLayout modes=row();modes.setPadding(0,dp(8),0,0);c.addView(modes);
        String[] keys={"sound","vibrate","off"};
        String[] names={l("غږ","صدا","آواز","Sound"),l("رپېدنه","لرزش","وائبریشن","Vibrate"),l("خاموش","خاموش","خاموش","Off")};
        LinearLayout[] items=new LinearLayout[3];Glyph[] glyphs=new Glyph[3];TextView[] labels=new TextView[3];
        TextView track=text("",13,GREEN,true);track.setPadding(dp(9),dp(10),dp(9),dp(8));track.setBackground(box(0xffedf5ed,0,11));track.setGravity(Gravity.START|Gravity.CENTER_VERTICAL);track.setOnClickListener(v->{previousScroll=scroll.getScrollY();soundPicker(i);});track.setClickable(true);
        Runnable paint=()->{
            String m=mode(a,i);for(int j=0;j<3;j++){boolean selected=keys[j].equals(m);items[j].setBackground(box(selected?0xfff4e3ad:0xfff7f8f3,selected?GOLD:EDGE,12));items[j].setSelected(selected);glyphs[j].setColor(selected?GREEN:MUTED);labels[j].setTextColor(selected?GREEN:MUTED);}
            track.setVisibility("sound".equals(m)&&i!=PrayerTimeline.SUNRISE?View.VISIBLE:View.GONE);
            track.setText(AdhanService.name(s,AdhanService.selected(a,i))+"   ›");
        };
        for(int j=0;j<3;j++){final int index=j;LinearLayout cell=column();cell.setGravity(Gravity.CENTER);cell.setPadding(dp(2),dp(5),dp(2),dp(5));items[j]=cell;
            Glyph g=new Glyph(keys[j],MUTED);glyphs[j]=g;cell.addView(g,new LinearLayout.LayoutParams(dp(26),dp(26)));TextView t=text(names[j],11,MUTED,true);labels[j]=t;t.setGravity(Gravity.CENTER);cell.addView(t,new LinearLayout.LayoutParams(-1,-2));
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(58),1);if(j>0)lp.setMarginStart(dp(6));modes.addView(cell,lp);
            cell.setContentDescription(names[j]);cell.setClickable(true);cell.setFocusable(true);cell.setOnClickListener(v->{p.edit().putString("prayer_mode_"+i,keys[index]).apply();paint.run();if(!keys[index].equals("off"))permission.run();PrayerAlarm.schedule(a);});
        }
        margin(track,c,9,0);
        if(i==6)margin(text(l("د جمعې خبرتیا د ظهر پر حساب سوي وخت ده.","اعلان جمعه بر وقت محاسبه‌شده ظهر است.","جمعہ کی اطلاع ظہر کے مقررہ حساب پر ہے۔","Friday reminder uses calculated Dhuhr time."),11,MUTED,false),c,5,0);
        paint.run();
    }
    private TextView action(String label,boolean primary,Runnable work){
        TextView t=text(label,14,primary?Color.WHITE:GREEN,true);t.setGravity(Gravity.CENTER);t.setMinHeight(dp(44));t.setPadding(dp(8),dp(8),dp(8),dp(8));t.setBackground(box(primary?GREEN:0xfff4e3ad,primary?0:GOLD,12));t.setClickable(true);t.setFocusable(true);t.setOnClickListener(v->work.run());return t;
    }
    private void soundPicker(int i){
        picker=i;draft=AdhanService.selected(a,i);customDraft=AdhanService.customUri(a);renderPicker();
    }
    private void renderPicker(){
        shell(l("د اذان غږ","صدای اذان","اذان کی آواز","Adhan sound")+" · "+PrayerAlarm.label(s,picker,true),true);
        LinearLayout c=card();c.addView(text(l("غږ وټاکئ","صدا را انتخاب کنید","آواز منتخب کریں","Select a sound"),16,GREEN,true));
        ArrayList<String> keys=new ArrayList<>(Arrays.asList("notification"));for(String k:new String[]{"fajr","regular1","regular2"})if(AdhanService.resource(a,k)>0)keys.add(k);if(customDraft!=null)keys.add("custom");
        RadioGroup group=new RadioGroup(a);group.setOrientation(RadioGroup.VERTICAL);c.addView(group);
        for(String key:keys){RadioButton b=new RadioButton(a);b.setId(View.generateViewId());b.setText(AdhanService.name(s,key));b.setTextColor(INK);b.setTextSize(15);b.setButtonTintList(new ColorStateList(new int[][]{new int[]{android.R.attr.state_checked},new int[]{}},new int[]{GREEN,MUTED}));b.setPadding(dp(5),dp(9),dp(5),dp(9));b.setTag(key);group.addView(b,new RadioGroup.LayoutParams(-1,dp(56)));if(key.equals(draft))b.setChecked(true);}
        group.setOnCheckedChangeListener((g,id)->{RadioButton b=g.findViewById(id);if(b!=null){stopPreview();draft=(String)b.getTag();}});
        margin(action(l("+  خپل غږ ورزیات کړئ","+ افزودن صدای شخصی","+ اپنی آواز شامل کریں","+ Add own audio"),false,this::pickFile),c,9,0);
        LinearLayout actions=row();TextView listen=action(l("▶  غږ واورئ","▶ شنیدن","▶ سنیں","▶ Listen"),true,this::preview);TextView stop=action(l("■  غږ بند کړئ","■ قطع صدا","■ آواز بند کریں","■ Stop"),false,this::stopPreview);
        actions.addView(listen,new LinearLayout.LayoutParams(0,-2,1));LinearLayout.LayoutParams stopLp=new LinearLayout.LayoutParams(0,-2,1);stopLp.setMarginStart(dp(8));actions.addView(stop,stopLp);margin(actions,c,12,0);
        LinearLayout footer=column();footer.setPadding(dp(12),dp(7),dp(12),dp(12));footer.setBackgroundColor(BG);footer.addView(action(l("خوندي کړئ","ذخیره","محفوظ کریں","Save"),true,this::saveSound));root.addView(footer,new LinearLayout.LayoutParams(-1,-2));
    }
    private void preview(){
        stopPreview();try{
            if("notification".equals(draft)){ringtone=RingtoneManager.getRingtone(a,RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION));if(ringtone!=null)ringtone.play();return;}
            AudioAttributes attrs=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            int res=AdhanService.resource(a,draft);player="custom".equals(draft)&&customDraft!=null?MediaPlayer.create(a,customDraft,null,attrs,AudioManager.AUDIO_SESSION_ID_GENERATE):res>0?MediaPlayer.create(a,res,attrs,AudioManager.AUDIO_SESSION_ID_GENERATE):null;
            if(player==null)throw new IllegalStateException();player.setOnCompletionListener(mp->stopPreview());player.setOnErrorListener((mp,what,extra)->{stopPreview();return true;});player.start();
        }catch(Exception e){stopPreview();toast(l("غږ ونه غږېدی","صدا پخش نشد","آواز نہیں چلی","Could not play audio"));}
    }
    private void stopPreview(){if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}if(ringtone!=null){try{ringtone.stop();}catch(Exception ignored){}ringtone=null;}}
    private void pickFile(){
        stopPreview();try{a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("audio/*").addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION),REQUEST_SOUND);}catch(ActivityNotFoundException e){toast(l("د غږ فایل ونه موندل سو","فایل صوتی یافت نشد","آڈیو فائل نہیں ملی","No audio picker"));}
    }
    private void received(Intent data){
        if(picker<0||data==null||data.getData()==null)return;Uri uri=data.getData();if(!"content".equals(uri.getScheme()))return;
        try{
            String mime=a.getContentResolver().getType(uri);if(mime!=null&&!mime.startsWith("audio/"))throw new IllegalArgumentException();
            Uri original=AdhanService.customUri(a);boolean already=uri.equals(original);
            a.getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);
            try(android.os.ParcelFileDescriptor fd=a.getContentResolver().openFileDescriptor(uri,"r")){if(fd==null)throw new IllegalArgumentException();}
            if(acquiredUri!=null&&!acquiredUri.equals(uri))release(acquiredUri);
            acquiredUri=already?null:uri;customDraft=uri;draft="custom";renderPicker();
        }catch(Exception e){toast(l("غږ ونه لوستل سو","صدا خوانده نشد","آواز نہیں پڑھی گئی","Could not read audio"));}
    }
    private void saveSound(){
        stopPreview();if(picker<0||draft==null)return;
        SharedPreferences.Editor ed=p.edit().putString("prayer_sound_"+picker,draft);
        if("custom".equals(draft)&&customDraft!=null){Uri old=AdhanService.customUri(a);ed.putString("adhan_custom_uri",customDraft.toString());ed.apply();if(old!=null&&!old.equals(customDraft))release(old);acquiredUri=null;}else ed.apply();
        PrayerAlarm.schedule(a);page();
    }
    private void release(Uri u){try{a.getContentResolver().releasePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(Exception ignored){}}
    private void discardDraft(){if(acquiredUri!=null){release(acquiredUri);acquiredUri=null;}customDraft=null;draft=null;}
    private void back(){if(picker>=0)page();else window.dismiss();}
    private void toast(String message){Toast.makeText(a,message,Toast.LENGTH_SHORT).show();}
    static boolean result(Activity a,int request,int result,Intent data){
        if(request!=REQUEST_SOUND)return false;PrayerSettings ui=active.get();if(ui!=null&&ui.a==a&&result==Activity.RESULT_OK)ui.received(data);return true;
    }
    private final class Glyph extends View{
        private final String kind;private int color;private final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);
        Glyph(String kind,int color){super(a);this.kind=kind;this.color=color;}void setColor(int n){color=n;invalidate();}
        @Override protected void onDraw(Canvas canvas){
            super.onDraw(canvas);float z=Math.min(getWidth(),getHeight())/24f;canvas.save();canvas.translate((getWidth()-24*z)/2f,(getHeight()-24*z)/2f);canvas.scale(z,z);paint.setColor(color);paint.setStrokeWidth(1.7f);paint.setStrokeCap(Paint.Cap.ROUND);paint.setStrokeJoin(Paint.Join.ROUND);paint.setStyle(Paint.Style.STROKE);
            if("back".equals(kind)){boolean rtl=!s.lang.equals("en");canvas.drawLine(rtl?8:16,6,rtl?14:10,12,paint);canvas.drawLine(rtl?14:10,12,rtl?8:16,18,paint);}
            else if("vibrate".equals(kind)){canvas.drawRoundRect(8,3,16,21,1.4f,1.4f,paint);canvas.drawLine(4,7,4,17,paint);canvas.drawLine(2,10,2,14,paint);canvas.drawLine(20,7,20,17,paint);canvas.drawLine(22,10,22,14,paint);}
            else{Path path=new Path();path.moveTo(3,9);path.lineTo(7,9);path.lineTo(12,5);path.lineTo(12,19);path.lineTo(7,15);path.lineTo(3,15);path.close();canvas.drawPath(path,paint);if("off".equals(kind)){canvas.drawLine(16,9,22,15,paint);canvas.drawLine(22,9,16,15,paint);}else{canvas.drawArc(12,7,20,17,-60,120,false,paint);canvas.drawArc(10,3,25,21,-55,110,false,paint);}}
            canvas.restore();
        }
    }
}
