package com.ghazalikhazana.android;
import android.icu.util.Calendar;
import android.icu.util.TimeZone;
import android.icu.util.ULocale;

final class NativeDates {
    static String date(Snapshot s,String cal){
        String base=s.lang.equals("en")?"en-US":s.lang.equals("fa")?"fa-AF":s.lang.equals("ur")?"ur-PK":"ps-AF";
        Calendar c=Calendar.getInstance(TimeZone.getTimeZone(s.zone),new ULocale(base+"@calendar="+cal));
        c.setTimeInMillis(System.currentTimeMillis());
        int m=c.get(Calendar.MONTH),d=c.get(Calendar.DAY_OF_MONTH),y=c.get(Calendar.YEAR);
        String[][] solar={{"وری","غویی","غبرګولی","چنګاښ","زمری","وږی","تله","لړم","لیندۍ","مرغومی","سلواغه","کب"},{"حمل","ثور","جوزا","سرطان","اسد","سنبله","میزان","عقرب","قوس","جدی","دلو","حوت"},{"حمل","ثور","جوزا","سرطان","اسد","سنبلہ","میزان","عقرب","قوس","جدی","دلو","حوت"},{"Hamal","Saur","Jauza","Saratan","Asad","Sunbula","Mizan","Aqrab","Qaws","Jadi","Dalw","Hut"}};
        String[] lunar={"محرم","صفر","ربیع الاول","ربیع الثاني","جمادی الاول","جمادی الثاني","رجب","شعبان","رمضان","شوال","ذوالقعده","ذوالحجه"};
        String[] lunarEn={"Muharram","Safar","Rabi I","Rabi II","Jumada I","Jumada II","Rajab","Shaban","Ramadan","Shawwal","Dhu al-Qadah","Dhu al-Hijjah"};
        String[][] greg={{"جنوري","فبروري","مارچ","اپرېل","مې","جون","جولای","اګست","سپتمبر","اکتوبر","نومبر","ډسمبر"},{"جنوری","فبروری","مارچ","اپریل","می","جون","جولای","اگست","سپتمبر","اکتوبر","نوامبر","دسمبر"},{"جنوری","فروری","مارچ","اپریل","مئی","جون","جولائی","اگست","ستمبر","اکتوبر","نومبر","دسمبر"},{"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"}};
        int l=s.lang.equals("fa")?1:s.lang.equals("ur")?2:s.lang.equals("en")?3:0;
        String[] names=cal.equals("persian")?solar[l]:cal.equals("islamic-civil")?(l==3?lunarEn:lunar):greg[l];
        return d+" "+names[Math.max(0,Math.min(11,m))]+" "+y;
    }
}
