#!/usr/bin/env bash
# Puts the app's pages into a folder: the website from docs/ with the app's own look.
# Used by build.sh (pages inside the app) and pack_update.sh (pages for apps already installed).
# Usage: android/make_pages.sh EMPTY_FOLDER
set -euo pipefail
OUT="$(realpath "${1:?Give a folder}")"
cd "$(dirname "$0")"
[ -f ../docs/index.html ] || { echo "Run build_static.py first."; exit 1; }
for item in ../docs/*; do
  case "$(basename "$item")" in app|app-login.html|sw.js|*.apk) ;; *) cp -r "$item" "$OUT/" ;; esac
done
rm -rf "$OUT/static/audio/online" # the app plays these from the website
# The app has its own look: screens with buttons at the bottom, after signing in.
cp www/phone.css "$OUT/static/css/"; cp www/phone.js "$OUT/static/js/"
python3 - "$OUT/index.html" <<'PY'
import sys
page = open(sys.argv[1], encoding="utf-8").read()
for after, extra in (('<link rel="stylesheet" href="static/css/style.css">', '<link rel="stylesheet" href="static/css/phone.css">'),
                     ('<script src="static/js/listen.js"></script>', '<script src="static/js/phone.js"></script>')):
    assert page.count(after) == 1, after
    page = page.replace(after, after + extra)
open(sys.argv[1], "w", encoding="utf-8").write(page)
PY
