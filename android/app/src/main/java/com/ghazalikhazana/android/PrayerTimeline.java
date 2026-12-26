package com.ghazalikhazana.android;

import java.util.*;

final class PrayerTimeline {
    static final long TEN=600000L;
    static final int SUNRISE=1,JUMUA=6;
    static final class Point {
        final long ms; final int i;
        Point(long ms,int i){this.ms=ms;this.i=i;}
    }
    static Point select(List<Point> points,long now){
        Point previous=null,next=null;
        for(Point p:points){
            if(p.ms<=now&&(previous==null||p.ms>previous.ms))previous=p;
            if(p.ms>now&&(next==null||p.ms<next.ms))next=p;
        }
        // Give the elapsed event its full red interval unless a second event overlaps it.
        if(previous!=null&&now-previous.ms<TEN)return previous;
        if(next!=null&&(previous==null||next.ms-now<=TEN))return next;
        return previous;
    }
    static boolean red(Point p,long now){return p!=null&&now>=p.ms-TEN&&now<p.ms+TEN;}
}
