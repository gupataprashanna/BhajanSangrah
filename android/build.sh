#!/usr/bin/env bash
# Builds BhajanSangrah.apk from docs/ without Android Studio.
# Run build_static.py first. Needs:
#   ANDROID_TOOLS     folder of Android build-tools (aapt2, zipalign, lib/d8.jar, lib/apksigner.jar)
#   ANDROID_PLATFORM  path of android.jar
#   ECJ               path of the Eclipse Java compiler (ecj.jar)
#   java, keytool     Java 17 or newer on PATH
# Usage: android/build.sh VERSION_NUMBER [WEBSITE_ADDRESS]
set -euo pipefail
cd "$(dirname "$0")"
CODE="${1:?Give a version number, higher than the last one (1, 2, 3 ...)}"
SITE="${2:-}"
[ -f ../docs/index.html ] || { echo "Run build_static.py first."; exit 1; }

WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/res/values" "$WORK/assets/www" "$WORK/classes"
cp -r ../docs/. "$WORK/assets/www/"
rm -f "$WORK/assets/www/sw.js" "$WORK/assets/www/.nojekyll" "$WORK/assets/www/"*.apk
# The app has its own look: screens with buttons at the bottom, after signing in.
cp www/phone.css "$WORK/assets/www/static/css/"; cp www/phone.js "$WORK/assets/www/static/js/"
python3 - "$WORK/assets/www/index.html" <<'PY'
import sys
page = open(sys.argv[1], encoding="utf-8").read()
for after, extra in (('<link rel="stylesheet" href="static/css/style.css">', '<link rel="stylesheet" href="static/css/phone.css">'),
                     ('<script src="static/js/listen.js"></script>', '<script src="static/js/phone.js"></script>')):
    assert page.count(after) == 1, after
    page = page.replace(after, after + extra)
open(sys.argv[1], "w", encoding="utf-8").write(page)
PY
cp -r res/. "$WORK/res/"
cat > "$WORK/res/values/build.xml" <<XML
<resources><string name="site_url">$SITE</string><string name="build">$CODE</string></resources>
XML

"$ANDROID_TOOLS/aapt2" compile --dir "$WORK/res" -o "$WORK/res.zip"
"$ANDROID_TOOLS/aapt2" link -o "$WORK/app.apk" -I "$ANDROID_PLATFORM" --manifest AndroidManifest.xml \
  --java "$WORK/gen" -A "$WORK/assets" --min-sdk-version 24 --target-sdk-version 36 \
  --version-code "$CODE" --version-name "1.$CODE" "$WORK/res.zip"
java -jar "$ECJ" -8 -nowarn -bootclasspath "$ANDROID_PLATFORM" -d "$WORK/classes" src "$WORK/gen"
java -cp "$ANDROID_TOOLS/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 24 \
  --lib "$ANDROID_PLATFORM" --output "$WORK" $(find "$WORK/classes" -name '*.class')
python3 -c "import sys, zipfile; zipfile.ZipFile(sys.argv[1], 'a', zipfile.ZIP_DEFLATED).write(sys.argv[2], 'classes.dex')" \
  "$WORK/app.apk" "$WORK/classes.dex"
"$ANDROID_TOOLS/zipalign" -f -p 4 "$WORK/app.apk" "$WORK/aligned.apk"

# The signing key proves updates come from you. Phones refuse updates signed with another key.
KEY=../instance/android-key.p12; PASS=../instance/android-key-password.txt
if [ ! -f "$KEY" ]; then
  (umask 077; python3 -c "import secrets; print(secrets.token_urlsafe(24))" > "$PASS"
   keytool -genkeypair -storetype PKCS12 -keystore "$KEY" -storepass:file "$PASS" -alias bhajan \
     -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=BhajanSangrah")
  echo "Created a signing key in instance/. Back up that folder: without it you cannot update the app."
fi
java -jar "$ANDROID_TOOLS/lib/apksigner.jar" sign --ks "$KEY" --ks-pass "file:$PASS" \
  --out ../BhajanSangrah.apk "$WORK/aligned.apk"
java -jar "$ANDROID_TOOLS/lib/apksigner.jar" verify --print-certs ../BhajanSangrah.apk
rm -f ../BhajanSangrah.apk.idsig
ls -l ../BhajanSangrah.apk
