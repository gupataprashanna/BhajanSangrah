#!/usr/bin/env bash
# Makes the update that installed apps fetch by themselves when somebody presses Update: docs/app/pages-N.zip and
# its signature. The app accepts it only if it is signed with the app's own key (instance/).
# Run after build_static.py. Songs are left out; a new song file needs a new APK.
# Usage: android/pack_update.sh VERSION_NUMBER
set -euo pipefail
cd "$(dirname "$0")"
N="${1:?Give the version number, the same as in static/app.json}"
[ "$(python3 -c 'import json; print(json.load(open("../static/app.json"))["version"])')" = "$N" ] || { echo "static/app.json has another version."; exit 1; }
KEY=../instance/android-key.p12; PASS=../instance/android-key-password.txt
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
mkdir "$WORK/pages"
./make_pages.sh "$WORK/pages"
find "$WORK/pages" -name '*.mp3' -delete
echo "$N" > "$WORK/pages/number.txt" # signed with the rest, so an old update cannot be passed off as a new one
mkdir -p ../docs/app
rm -f ../docs/app/pages-*.zip ../docs/app/pages-*.sig
python3 - "$WORK/pages" "../docs/app/pages-$N.zip" <<'PY'
import pathlib, sys, zipfile
root = pathlib.Path(sys.argv[1])
with zipfile.ZipFile(sys.argv[2], "w", zipfile.ZIP_DEFLATED, compresslevel=9) as out:
    for file in sorted(p for p in root.rglob("*") if p.is_file()):
        out.write(str(file), str(file.relative_to(root)))
PY
# The key goes straight from one program to the other and is never written down.
openssl dgst -sha256 -sign <(openssl pkcs12 -in "$KEY" -passin "file:$PASS" -nocerts -nodes 2>/dev/null) \
  -out "../docs/app/pages-$N.sig" "../docs/app/pages-$N.zip"
openssl dgst -sha256 -verify <(openssl pkcs12 -in "$KEY" -passin "file:$PASS" -nokeys -clcerts 2>/dev/null | openssl x509 -pubkey -noout) \
  -signature "../docs/app/pages-$N.sig" "../docs/app/pages-$N.zip"
ls -l ../docs/app
