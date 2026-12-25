package com.ghazalikhazana.android;
import android.content.*;
public final class SystemEvents extends BroadcastReceiver {
 public void onReceive(Context c,Intent i){NativeWidget.refresh(c);NativeNotifications.status(c);PrayerAlarm.schedule(c);WeatherJob.consider(c);}
}
