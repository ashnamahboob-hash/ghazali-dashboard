package com.ghazalikhazana.android;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.SystemClock;
import android.webkit.WebView;
import org.json.JSONObject;

/** Magnetic readings are local, sent only to the trusted Qibla view. */
final class NativeQibla implements SensorEventListener {
    private final MainActivity owner;
    private final WebView web;
    private final SensorManager sensors;
    private final Sensor accel, magnet, rotation;
    private final float[] gravity=new float[3], field=new float[3], matrix=new float[9], orientation=new float[3];
    private boolean running=false, gotGravity=false, gotField=false, vectorMode=false, pending=false;
    private int generation=0;
    private int accuracy=SensorManager.SENSOR_STATUS_UNRELIABLE;
    private long last=0;
    NativeQibla(MainActivity owner,WebView web){
        this.owner=owner;this.web=web;
        sensors=(SensorManager)owner.getSystemService(Context.SENSOR_SERVICE);
        accel=sensors==null?null:sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        magnet=sensors==null?null:sensors.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        rotation=sensors==null?null:sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
    }
    void start(){
        if(running||!owner.isTrustedForeground())return;
        if(magnet==null||(rotation==null&&accel==null)){send(false,false,0,0,0,Double.NaN,-1);return;}
        gotGravity=gotField=false;accuracy=-1;last=0;pending=false;++generation;
        boolean magnetic=sensors.registerListener(this,magnet,SensorManager.SENSOR_DELAY_UI);
        vectorMode=magnetic&&rotation!=null&&sensors.registerListener(this,rotation,SensorManager.SENSOR_DELAY_GAME);
        running=magnetic&&(vectorMode||(accel!=null&&sensors.registerListener(this,accel,SensorManager.SENSOR_DELAY_GAME)));
        if(!running){sensors.unregisterListener(this);send(false,false,0,0,0,Double.NaN,-1);}
    }
    void stop(){
        if(sensors!=null)sensors.unregisterListener(this);
        running=false;gotGravity=gotField=false;pending=false;++generation;
    }
    @Override public void onAccuracyChanged(Sensor sensor,int value){
        if(sensor!=null&&sensor.getType()==Sensor.TYPE_MAGNETIC_FIELD)accuracy=value;
    }
    private void copy(float[] dest,float[] src,boolean had){
        for(int i=0;i<3;i++)dest[i]=had?dest[i]*.75f+src[i]*.25f:src[i];
    }
    @Override public void onSensorChanged(SensorEvent event){
        if(!running)return;
        if(!owner.isTrustedForeground()){stop();return;}
        if(event.values.length<3)return;
        final int type=event.sensor.getType();
        if(type==Sensor.TYPE_ACCELEROMETER&&!vectorMode){copy(gravity,event.values,gotGravity);gotGravity=true;return;}
        if(type==Sensor.TYPE_MAGNETIC_FIELD){copy(field,event.values,gotField);gotField=true;accuracy=event.accuracy;if(vectorMode)return;}
        if(vectorMode&&type!=Sensor.TYPE_ROTATION_VECTOR)return;
        long now=SystemClock.elapsedRealtime();
        if(!gotField||(!vectorMode&&!gotGravity)||pending||now-last<66)return;
        last=now;
        double strength=Math.sqrt((double)field[0]*field[0]+(double)field[1]*field[1]+(double)field[2]*field[2]);
        boolean valid;
        if(vectorMode){SensorManager.getRotationMatrixFromVector(matrix,event.values);valid=true;}
        else valid=SensorManager.getRotationMatrix(matrix,null,gravity,field);
        if(valid)SensorManager.getOrientation(matrix,orientation);
        send(true,valid,valid?Math.toDegrees(orientation[0]):0,valid?Math.toDegrees(orientation[1]):0,valid?Math.toDegrees(orientation[2]):0,strength,accuracy);
    }
    private void send(boolean supported,boolean valid,double heading,double pitch,double roll,double strength,int level){
        if(!owner.isTrustedForeground())return;
        try{
            JSONObject data=new JSONObject();data.put("supported",supported);data.put("valid",valid);
            if(valid){data.put("magnetic",(heading%360+360)%360);data.put("pitch",pitch);data.put("roll",roll);}
            if(Double.isFinite(strength))data.put("field",strength);
            data.put("accuracy",level);data.put("fused",vectorMode);
            final int seq=generation;pending=true;
            web.evaluateJavascript("if(location.origin==='https://app.ghazalikhazana.com'&&typeof window.gkNativeQiblaReading==='function')window.gkNativeQiblaReading("+data.toString()+")",value->{if(seq==generation)pending=false;});
        }catch(Exception ignored){pending=false;}
    }
}
