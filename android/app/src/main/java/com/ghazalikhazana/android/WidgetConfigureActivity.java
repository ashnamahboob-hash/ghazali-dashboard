package com.ghazalikhazana.android;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.Bundle;
import android.view.*;
import android.widget.*;

public final class WidgetConfigureActivity extends Activity {
    @Override public void onCreate(Bundle state){
        super.onCreate(state);setResult(RESULT_CANCELED);
        int id=getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetManager manager=AppWidgetManager.getInstance(this);
        AppWidgetProviderInfo info=manager.getAppWidgetInfo(id);
        if(id==AppWidgetManager.INVALID_APPWIDGET_ID||info==null||!info.provider.getPackageName().equals(getPackageName())){finish();return;}
        String type=null;for(int i=0;i<NativeWidget.PROVIDERS.length;i++)if(info.provider.getClassName().equals(NativeWidget.PROVIDERS[i].getName()))type=NativeWidget.TYPES[i];
        if(type==null){finish();return;}
        final String widgetType=type;
        Snapshot s=new Snapshot(this);SharedPreferences p=Snapshot.prefs(this);
        LinearLayout panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(32,32,32,32);panel.setLayoutDirection(s.lang.equals("en")?View.LAYOUT_DIRECTION_LTR:View.LAYOUT_DIRECTION_RTL);
        TextView title=new TextView(this);title.setText(info.loadLabel(getPackageManager()));title.setTextSize(23);title.setTextColor(0xff064e3b);panel.addView(title);
        boolean clockOnly=type.equals("round")||type.equals("classic")||type.equals("digital");
        boolean showFormat=!type.equals("round")&&!type.equals("calendar");
        RadioGroup rg=new RadioGroup(this);
        int[] modes={0,12,24};
        String[] labels={s.l("د اپ مطابق","مطابق برنامه","ایپ کے مطابق","Follow app"),s.l("۱۲ ساعته","۱۲ ساعته","۱۲ گھنٹے","12-hour"),s.l("۲۴ ساعته","۲۴ ساعته","۲۴ گھنٹے","24-hour")};
        if(showFormat){TextView h=new TextView(this);h.setText(s.l("د ساعت بڼه","قالب ساعت","وقت کی شکل","Time format"));h.setTextSize(17);panel.addView(h);panel.addView(rg);for(int i=0;i<3;i++){RadioButton b=new RadioButton(this);b.setId(View.generateViewId());b.setTag(modes[i]);b.setText(labels[i]);rg.addView(b);if(p.getInt("widget_format_"+id,0)==modes[i])b.setChecked(true);}}
        Switch zone=new Switch(this);zone.setText(s.l("د موبایل خپل وخت","زمان دستگاه","موبائل کا وقت","Use device time zone"));zone.setChecked(p.getBoolean("widget_device_zone_"+id,false));if(clockOnly){if(type.equals("round")&&android.os.Build.VERSION.SDK_INT<31){zone.setChecked(true);zone.setEnabled(false);}panel.addView(zone);}
        if(type.equals("calendar")||type.equals("prayer")||type.equals("weather")||type.equals("home")){TextView location=new TextView(this);location.setText(s.l("ټاکلی ځای: ","موقعیت: ","مقام: ","Location: ")+s.displayCity());location.setPadding(0,20,0,20);panel.addView(location);}
        Button ok=new Button(this);ok.setText(s.l("خوندي کول","ذخیره","محفوظ کریں","Save"));panel.addView(ok);
        ok.setOnClickListener(v->{SharedPreferences.Editor e=p.edit();if(showFormat){RadioButton checked=rg.findViewById(rg.getCheckedRadioButtonId());if(checked!=null)e.putInt("widget_format_"+id,(Integer)checked.getTag());}if(clockOnly)e.putBoolean("widget_device_zone_"+id,zone.isChecked());e.apply();
            NativeWidget.draw(this,manager,id,widgetType);PrayerAlarm.schedule(this);WeatherJob.consider(this);
            setResult(RESULT_OK,new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id));finish();});
        setContentView(panel);
    }
}
