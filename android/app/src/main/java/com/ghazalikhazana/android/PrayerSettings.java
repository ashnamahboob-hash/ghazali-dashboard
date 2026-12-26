package com.ghazalikhazana.android;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.media.RingtoneManager;
import android.view.*;
import android.widget.*;
import java.util.*;

final class PrayerSettings {
    static final int REQUEST_SOUND=45;
    static String mode(Context c,int i){
        SharedPreferences p=Snapshot.prefs(c);String value=p.getString("prayer_mode_"+i,null);
        if(Arrays.asList("sound","vibrate","off").contains(value))return value;
        return i==PrayerTimeline.SUNRISE?"off":p.getBoolean("start",false)?"sound":"off";
    }
    static String reminderMode(Context c,int i){
        // Keep legacy global before/end settings until an explicit per-prayer choice exists.
        return Snapshot.prefs(c).contains("prayer_mode_"+i)?mode(c,i):"sound";
    }
    static void choose(Activity a,Runnable permission){
        Snapshot s=new Snapshot(a);SharedPreferences p=Snapshot.prefs(a);
        LinearLayout body=new LinearLayout(a);body.setOrientation(LinearLayout.VERTICAL);body.setPadding(20,12,20,12);body.setLayoutDirection(s.lang.equals("en")?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        ScrollView scroll=new ScrollView(a);scroll.addView(body);
        for(int i:new int[]{0,2,3,4,5,6,1}){
            final int id=i;
            TextView title=new TextView(a);title.setText(PrayerAlarm.label(s,i,false));title.setTextSize(18);title.setPadding(0,14,0,4);title.setTextColor(0xff064e3b);body.addView(title);
            if(i==6){TextView info=new TextView(a);info.setText(s.l("د جمعې خبرتیا د ظهر پر حساب سوي وخت ده.","اعلان جمعه بر وقت محاسبه‌شده ظهر است.","جمعہ کی اطلاع ظہر کے مقررہ حساب پر ہے۔","Friday reminder uses calculated Dhuhr time."));body.addView(info);}
            RadioGroup choices=new RadioGroup(a);choices.setOrientation(RadioGroup.HORIZONTAL);body.addView(choices);
            String[] modes={"sound","vibrate","off"};String[] labels={s.l("غږ","صدا","آواز","Sound"),s.l("رپېدنه","لرزش","وائبریشن","Vibrate"),s.l("خاموش","خاموش","خاموش","Off")};
            String curr=mode(a,i);
            for(int j=0;j<modes.length;j++){RadioButton b=new RadioButton(a);b.setId(View.generateViewId());b.setText(labels[j]);b.setTag(modes[j]);choices.addView(b,new RadioGroup.LayoutParams(0,-2,1));if(modes[j].equals(curr))b.setChecked(true);}
            Button sound=new Button(a);sound.setAllCaps(false);sound.setText(AdhanService.name(s,AdhanService.selected(a,i)));sound.setVisibility(curr.equals("sound")&&i!=1?View.VISIBLE:View.GONE);body.addView(sound);
            sound.setOnClickListener(v->chooseTrack(a,id,sound,permission));
            choices.setOnCheckedChangeListener((g,checked)->{RadioButton b=g.findViewById(checked);if(b==null)return;String m=(String)b.getTag();p.edit().putString("prayer_mode_"+id,m).apply();sound.setVisibility(m.equals("sound")&&id!=1?View.VISIBLE:View.GONE);if(!m.equals("off"))permission.run();PrayerAlarm.schedule(a);});
        }
        new AlertDialog.Builder(a).setTitle(s.l("د هر لمانځه خبرتیا","اعلان هر نماز","ہر نماز کی اطلاع","Per-prayer alerts")).setView(scroll).setPositiveButton(s.l("سمه ده","تأیید","ٹھیک ہے","Done"),null).show();
    }
    private static void chooseTrack(Activity a,int i,Button source,Runnable permission){
        Snapshot s=new Snapshot(a);SharedPreferences p=Snapshot.prefs(a);List<String> keys=new ArrayList<>(Arrays.asList("notification"));for(String k:new String[]{"fajr","regular1","regular2"})if(AdhanService.resource(a,k)>0)keys.add(k);
        if(AdhanService.customUri(a)!=null)keys.add("custom");
        List<String> names=new ArrayList<>();for(String k:keys)names.add(AdhanService.name(s,k));names.add(s.l("خپل غږ ورزیات کړئ","افزودن صدای شخصی","اپنی آواز شامل کریں","Add own audio"));
        String current=AdhanService.selected(a,i);
        AlertDialog d=new AlertDialog.Builder(a).setTitle(s.l("د اذان غږ","صدای اذان","اذان کی آواز","Adhan sound"))
            .setSingleChoiceItems(names.toArray(new String[0]),keys.indexOf(current),(dialog,n)->{
                if(n==keys.size()){dialog.dismiss();p.edit().putInt("custom_pick_prayer",i).apply();try{a.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("audio/*").addCategory(Intent.CATEGORY_OPENABLE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION),REQUEST_SOUND);}catch(ActivityNotFoundException e){Toast.makeText(a,s.l("د غږ فایل ونه موندل سو","فایل صوتی یافت نشد","آڈیو فائل نہیں ملی","No audio picker"),Toast.LENGTH_SHORT).show();}}
                else{p.edit().putString("prayer_sound_"+i,keys.get(n)).apply();source.setText(names.get(n));PrayerAlarm.schedule(a);}
            })
            .setNeutralButton(s.l("غږ واورئ","شنیدن","سنیں","Listen"),(dialog,w)->{String k=AdhanService.selected(a,i);if(k.equals("notification")){android.media.Ringtone r=RingtoneManager.getRingtone(a,RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION));if(r!=null)r.play();}else if(!AdhanService.start(a,k,0,s.l("د اذان نمونه","نمونه اذان","اذان کا نمونہ","Adhan preview"),true))permission.run();})
            .setNegativeButton(s.l("غږ بند کړئ","قطع صدا","آواز بند کریں","Stop audio"),(dialog,w)->AdhanService.stop(a)).setPositiveButton(s.l("سمه ده","تأیید","ٹھیک ہے","Done"),null).create();d.setOnDismissListener(dialog->source.setText(AdhanService.name(s,AdhanService.selected(a,i))));d.show();
    }
    static boolean result(Activity a,int request,int result,Intent data){
        if(request!=REQUEST_SOUND)return false;if(result!=Activity.RESULT_OK||data==null||data.getData()==null)return true;
        Uri uri=data.getData();if(!"content".equals(uri.getScheme()))return true;
        try{
            String mime=a.getContentResolver().getType(uri);if(mime!=null&&!mime.startsWith("audio/"))return true;
            a.getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);
            try(android.os.ParcelFileDescriptor fd=a.getContentResolver().openFileDescriptor(uri,"r")){if(fd==null)return true;}
            SharedPreferences p=Snapshot.prefs(a);Uri old=AdhanService.customUri(a);
            int i=p.getInt("custom_pick_prayer",0);p.edit().putString("adhan_custom_uri",uri.toString()).putString("prayer_sound_"+i,"custom").apply();
            if(old!=null&&!old.equals(uri))try{a.getContentResolver().releasePersistableUriPermission(old,Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(Exception ignored){}
            PrayerAlarm.schedule(a);
            Snapshot s=new Snapshot(a);Toast.makeText(a,s.l("غږ خوندي سو","صدا ذخیره شد","آواز محفوظ ہوئی","Audio saved"),Toast.LENGTH_SHORT).show();
        }catch(Exception e){Snapshot s=new Snapshot(a);Toast.makeText(a,s.l("غږ ونه لوستل سو","صدا خوانده نشد","آواز نہیں پڑھی گئی","Could not read audio"),Toast.LENGTH_SHORT).show();}
        return true;
    }
}
