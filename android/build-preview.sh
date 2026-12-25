#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK}"
: "${JAVA_HOME:?Set JAVA_HOME to a JDK}"
bt="${ANDROID_HOME}/build-tools/36.0.0"
[[ -x "$bt/aapt2" ]] || { echo "Install SDK build-tools 36.0.0" >&2; exit 1; }
android="$ANDROID_HOME/platforms/android-36/android.jar"
export PATH="$JAVA_HOME/bin:$PATH"
mkdir -p build/{gen,classes,dex}
# aapt2's standalone linker needs package on this temporary manifest; AGP sets namespace itself.
sed 's/<manifest /<manifest package="com.ghazalikhazana.android" /' app/src/main/AndroidManifest.xml | sed 's/${applicationId}/com.ghazalikhazana.android.preview/g' > build/AndroidManifest.xml
"$bt/aapt2" compile --dir app/src/main/res -o build/resources.zip
"$bt/aapt2" link -I "$android" --manifest build/AndroidManifest.xml --java build/gen --custom-package com.ghazalikhazana.android --rename-manifest-package com.ghazalikhazana.android.preview --min-sdk-version 26 --target-sdk-version 36 --version-code 5 --version-name 0.5-preview -A app/src/main/assets -o build/unsigned.apk build/resources.zip
"$JAVA_HOME/bin/javac" --release 8 -encoding UTF-8 -cp "$android" -d build/classes $(find app/src/main/java build/gen -name '*.java')
"$JAVA_HOME/bin/jar" cf build/classes.jar -C build/classes .
"$bt/d8" --lib "$android" --min-api 26 --output build/dex build/classes.jar
(cd build/dex && zip -q -u ../unsigned.apk classes.dex)
"$bt/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
if [[ ! -f build/preview-debug.keystore ]]; then
"$JAVA_HOME/bin/keytool" -genkeypair -keystore build/preview-debug.keystore -storepass android -keypass android -alias androiddebugkey -dname "CN=Ghazali Android Preview,O=Development,C=AF" -keyalg RSA -keysize 2048 -validity 3650
fi
"$bt/apksigner" sign --ks build/preview-debug.keystore --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out build/Ghazali-Android-Widget-Preview.apk build/aligned.apk
"$bt/apksigner" verify build/Ghazali-Android-Widget-Preview.apk
