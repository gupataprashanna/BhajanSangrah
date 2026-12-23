#!/usr/bin/env bash
# Starts BhajanSangrah and opens it in the browser.
set -e
cd "$(dirname "$0")"
# ./run.sh --phone also lets phones on the same Wi-Fi open the site.
if [ "$1" = "--phone" ]; then
  export HOST=0.0.0.0
  PORT="${PORT:-5050}"
fi
PORT="${PORT:-5000}"
export PORT

if [ -x .venv/bin/python ] && .venv/bin/python -c "import flask" 2>/dev/null; then
  PY=.venv/bin/python
elif python3 -c "import flask" 2>/dev/null; then
  PY=python3
else
  echo "Installing Flask into .venv ..."
  if ! python3 -m venv --clear .venv; then
    echo "Please run: sudo apt install python3-venv    then start this script again."
    exit 1
  fi
  .venv/bin/python -m pip install -r requirements.txt
  PY=.venv/bin/python
fi

URL="http://127.0.0.1:$PORT/"
is_up() { "$PY" -c "import sys, urllib.request as u; sys.exit(b'BhajanSangrah' not in u.urlopen('$URL', timeout=2).read())" 2>/dev/null; }
open_browser() { xdg-open "$URL" >/dev/null 2>&1 || open "$URL" >/dev/null 2>&1 || echo "Open $URL in your browser"; }

if is_up; then
  echo "BhajanSangrah is already running at $URL"
  open_browser
  exit 0
fi

# Open the browser only once the site answers.
(for _ in $(seq 30); do if is_up; then open_browser; break; fi; sleep 0.5; done) &
if [ "$HOST" = "0.0.0.0" ]; then
  echo "On a phone using the same Wi-Fi, open: http://$(hostname -I | awk '{print $1}'):$PORT"
fi
echo "Keep this window open while you use the site. Press Ctrl+C to stop it."
exec "$PY" app.py
