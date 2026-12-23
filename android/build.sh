#!/bin/sh
# APK üretir: android/build/minik-okul.apk
# Gerekenler: JDK 17, ANDROID_HOME (platforms;android-35, build-tools;35.0.0) ve imza anahtarı.
# Anahtar depoya konmaz:  MINIK_KEYSTORE=/yol/minik-okul.keystore MINIK_KEYPASS=... android/build.sh
set -eu
cd "$(dirname "$0")"
: "${ANDROID_HOME:?ANDROID_HOME gerekli}" "${MINIK_KEYSTORE:?MINIK_KEYSTORE gerekli}" "${MINIK_KEYPASS:?MINIK_KEYPASS gerekli}"
export MINIK_KEYPASS
VERSION_CODE=1 VERSION_NAME=1.0
BT=$ANDROID_HOME/build-tools/35.0.0 JAR=$ANDROID_HOME/platforms/android-35/android.jar
rm -rf build && mkdir -p build/assets/web build/gen build/classes build/dex
(cd .. && cp -r index.html manifest.webmanifest css js icons fonts android/build/assets/web/ && git rev-parse HEAD > android/build/assets/surum.txt)
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml --java build/gen -A build/assets \
  --min-sdk-version 24 --target-sdk-version 35 --version-code $VERSION_CODE --version-name $VERSION_NAME build/res.zip
javac -nowarn -encoding UTF-8 --release 8 -classpath "$JAR" -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && jar uf ../base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
"$BT/apksigner" sign --ks "$MINIK_KEYSTORE" --ks-pass env:MINIK_KEYPASS --out build/minik-okul.apk build/aligned.apk
"$BT/apksigner" verify --print-certs build/minik-okul.apk | head -2
ls -l build/minik-okul.apk
