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
"$bt/aapt2" link -I "$android" --manifest build/AndroidManifest.xml --java build/gen --custom-package com.ghazalikhazana.android --rename-manifest-package com.ghazalikhazana.android.preview --min-sdk-version 26 --target-sdk-version 36 --version-code 10 --version-name 0.10-preview -A app/src/main/assets -o build/unsigned.apk build/resources.zip
"$JAVA_HOME/bin/javac" --release 8 -encoding UTF-8 -cp "$android" -d build/classes $(find app/src/main/java build/gen -name '*.java')
"$JAVA_HOME/bin/jar" cf build/classes.jar -C build/classes .
"$bt/d8" --lib "$android" --min-api 26 --output build/dex build/classes.jar
(cd build/dex && zip -q -u ../unsigned.apk classes.dex)
"$bt/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
# Require the approved preview key and password file. Do not silently rotate.
: "${GHAZALI_PREVIEW_KEYSTORE:?Path to the approved preview keystore}"
: "${GHAZALI_PREVIEW_PASSWORD_FILE:?Path to the private password file}"
[[ -f "$GHAZALI_PREVIEW_KEYSTORE" && -f "$GHAZALI_PREVIEW_PASSWORD_FILE" ]] || { echo "Approved preview signing files required" >&2; exit 1; }
out=build/Ghazali-Android-0.9-Preview.apk
candidate=build/candidate-signed.apk
"$bt/apksigner" sign --ks "$GHAZALI_PREVIEW_KEYSTORE" --ks-pass "file:$GHAZALI_PREVIEW_PASSWORD_FILE" --ks-key-alias androiddebugkey --out "$candidate" build/aligned.apk
cert=$("$bt/apksigner" verify --print-certs "$candidate")
expected=7557b7e8632eb92dd49ff7fbc005f9544c756c3ca949465832f7164e97f509b4
grep -Fq "certificate SHA-256 digest: $expected" <<<"$cert" || { echo "Wrong preview signing identity; do not install." >&2; exit 1; }
mv "$candidate" "$out"
printf 'Verified approved preview signer: %s\n' "$expected"
