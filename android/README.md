# Ghazali Khazana Android widget prototype
This is the first native Android module, separate from the existing live PWA deployment **in the same repository**. It is not a Play Store release. The test package is `com.ghazalikhazana.android.preview`; the intended release package is `com.ghazalikhazana.android`. No existing Cloudflare Worker or dashboard data is changed.

## Included
- Seven real Android launcher widgets: combined green home card, weather, prayer schedule, three calendars, round analog clock, classic analog clock, digital clock.
- Android-hosted clocks, a selected-city time zone, a cached 90-day prayer schedule extracted from the existing PWA calculation, and cached weather. Analog clock time-zone selection is available on API 31+, with explicit device-time fallback on older devices.
- Optional separate, silent ongoing daily-information notification and optional prayer start / pre-end / end notifications. Normal system notification sound, not a bundled adhan. The owner will provide authorized adhan files separately.
- Exact alarms only after the user grants special access; inexact fallback is explicitly identified in settings. Reboot/time changes reschedule cached events. Weather refresh is periodic only when a widget or ongoing row needs it.
- WebView shell loads the actual public PWA. No JavaScript interface is exposed; a strictly origin-checked, bounded local JSON snapshot is pulled. Google sign-in and other external HTTPS links open externally; full production account integration must still be tested. No private records or credentials leave the device through the widget module.
- Native settings permit users to pin widgets only via Android's user-confirmed pin flow. The large native widget uses a static approved landscape and current values, not a perpetual battery-consuming web animation.

## Build and handoff
Install Android SDK platform 36, current compatible Android Gradle Plugin/Gradle and JDK 17+; use Android Studio or `gradle :app:assembleDebug`. Release signing, Play Console review, full account migration, handset GPS/Qibla tests, real notification and launcher tests remain to be done. Do not publish this preview to Play Store. Debug signature is for testing only and is not compatible with production signing.

On an Android test phone, install the debug APK, open the app once and choose the location/method in the actual weather page. Open the native **ویجټونه** menu, enable desired alerts and grant notifications/Alarms & reminders only if desired. Press + for a widget or use launcher long-press → Widgets → Ghazali. This is a separate installed preview; the PWA remains installed.

Data is cached locally, not published to the database. Weather fetches reuse the current public weather endpoint when a widget/ongoing row is active. The 90-day schedule is refreshed when the application is opened and city, method, high-latitude setting, locale or week changes. After the stored horizon, reopen the app to refresh. Exact alerts depend on Android permission/system policies; do not certify exact delivery before testing on a physical handset.
