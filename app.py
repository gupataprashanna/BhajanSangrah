"""BhajanSangrah: a free, text-only library of bhajans, aartis, chalisas and mantras."""
import json
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager
from functools import wraps
from pathlib import Path

import click
from flask import Flask, abort, jsonify, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = Path(os.environ.get("BHAJAN_INSTANCE", BASE_DIR / "instance"))
DB_PATH = INSTANCE_DIR / "bhajansangrah.db"
SEED_PATH = BASE_DIR / "data" / "bhajans.json"
SONGS_PATH = BASE_DIR / "data" / "songs.json"
ALBUMS = ["Krishna songs without YouTube", "Shastri Sanjay Pranami bhajan", "Quiet music", "Pranami and Nepali bhajans", "Hindi Krishna bhajans",
          "Bhojpuri Krishna bhajans", "Sung bhajans"]

CATEGORIES = ["Bhajan", "Aarti", "Chalisa", "Mantra", "Stotra", "Kirtan", "Granth"]
LANGUAGES = ["Nepali", "Hindi", "Sanskrit", "Gujarati", "Awadhi", "Braj", "Bhojpuri", "Sindhi", "Other"]
COLLECTIONS = ["Pranami", "Bani", "Dharmik Granth", "Prabhati", "Parikrama", "Swaroop", "Bhog", "Gauri", "Pranami aarti", "Paudhavani",
               "Badhai", "Prarthana", "Nitya Path", "Shastri Sanjay", "Hindi Krishna bhajans", "Bhojpuri", "Morning aarti", "Afternoon aarti", "Evening aarti", "Night aarti", "Morning prayer",
               "Janmashtami", "Shivaratri", "Navaratri",
               "Dashain", "Tihar", "Teej", "Ganesh Chaturthi"]
# Field name -> maximum length
TEXT_FIELDS = {"title": 200, "title_en": 200, "deity": 100, "author": 200, "lyrics": 50000, "meaning": 5000}
PUBLIC_FIELDS = ["slug", "title", "title_en", "deity", "category", "language", "collection", "author", "lyrics", "meaning", "video"]

LOGIN_LIMIT = 5
LOGIN_WINDOW = 15 * 60
failed_logins = {}


def write_private(path, text):
    """Create a file that only the current user can read."""
    fd = os.open(str(path), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as handle:
        handle.write(text)


def load_secret_key():
    if os.environ.get("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    path = INSTANCE_DIR / "secret_key"
    if not path.exists():
        write_private(path, secrets.token_hex(32))
    return path.read_text().strip()


INSTANCE_DIR.mkdir(parents=True, exist_ok=True)
app = Flask(__name__)
app.secret_key = load_secret_key()
app.json.ensure_ascii = False
app.config.update(
    MAX_CONTENT_LENGTH=1024 * 1024,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("HTTPS", "") == "1",
)


@contextmanager
def db():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    try:
        with conn:
            yield conn
    finally:
        conn.close()


def make_slug(conn, text):
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:80] or "bhajan"
    slug, number = base, 2
    while conn.execute("SELECT 1 FROM bhajans WHERE slug = ?", (slug,)).fetchone():
        slug, number = "%s-%d" % (base, number), number + 1
    return slug


def insert_bhajan(conn, item):
    slug = make_slug(conn, item["title_en"] or item["title"])
    cur = conn.execute(
        "INSERT INTO bhajans (slug, title, title_en, deity, category, language, collection, author, lyrics, meaning, video, published)"
        " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (slug, item["title"], item["title_en"], item["deity"], item["category"],
         item["language"], item.get("collection", ""), item["author"], item["lyrics"],
         item.get("meaning", ""), item.get("video", ""), int(item["published"])),
    )
    return cur.lastrowid


def init_db():
    with db() as conn:
        is_new = not conn.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'bhajans'").fetchone()
        conn.execute("""
            CREATE TABLE IF NOT EXISTS bhajans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                title_en TEXT NOT NULL DEFAULT '',
                deity TEXT NOT NULL DEFAULT 'Other',
                category TEXT NOT NULL,
                language TEXT NOT NULL,
                collection TEXT NOT NULL DEFAULT '',
                author TEXT NOT NULL DEFAULT '',
                lyrics TEXT NOT NULL,
                meaning TEXT NOT NULL DEFAULT '',
                video TEXT NOT NULL DEFAULT '',
                published INTEGER NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )""")
        columns = [row["name"] for row in conn.execute("PRAGMA table_info(bhajans)")]
        for name in ("collection", "meaning", "video"):  # added after the first version
            if name not in columns:
                conn.execute("ALTER TABLE bhajans ADD COLUMN %s TEXT NOT NULL DEFAULT ''" % name)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL
            )""")
        if is_new:
            for item in json.loads(SEED_PATH.read_text(encoding="utf-8")):
                insert_bhajan(conn, dict(item, published=True))
        conn.execute("""
            CREATE TABLE IF NOT EXISTS songs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                title_en TEXT NOT NULL DEFAULT '',
                about TEXT NOT NULL DEFAULT '',
                author TEXT NOT NULL DEFAULT '',
                license TEXT NOT NULL DEFAULT '',
                source_url TEXT NOT NULL DEFAULT '',
                album TEXT NOT NULL DEFAULT '',
                video TEXT NOT NULL DEFAULT '',
                published INTEGER NOT NULL DEFAULT 0
            )""")
        song_columns = [row["name"] for row in conn.execute("PRAGMA table_info(songs)")]
        for name in ("album", "video"):  # added after the first version
            if name not in song_columns:
                conn.execute("ALTER TABLE songs ADD COLUMN %s TEXT NOT NULL DEFAULT ''" % name)
        if not conn.execute("SELECT 1 FROM songs").fetchone():
            conn.executemany(
                "INSERT INTO songs (slug, title, title_en, about, author, license, source_url, album, video, published) VALUES"
                " (:slug, :title, :title_en, :about, :author, :license, :source_url, :album, :video, :published)",
                json.loads(SONGS_PATH.read_text(encoding="utf-8")))
        if not conn.execute("SELECT 1 FROM admins").fetchone():
            username = os.environ.get("ADMIN_USERNAME", "admin")
            password = os.environ.get("ADMIN_PASSWORD")
            if not password:
                password = secrets.token_urlsafe(12)
                write_private(INSTANCE_DIR / "admin_login.txt",
                              "username: %s\npassword: %s\n" % (username, password))
            conn.execute("INSERT INTO admins (username, password_hash) VALUES (?, ?)",
                         (username, generate_password_hash(password, method="pbkdf2:sha256")))


def all_songs():
    with db() as conn:
        songs = [dict(row) for row in conn.execute("SELECT * FROM songs ORDER BY id")]
    for song in songs:
        # Songs in audio/online are not packed into the Android app; it plays them from the website.
        # A bhajan with the same slug as a song plays that song in the reader.
        online = "static/audio/online/%s.mp3" % song["slug"]
        song["file"] = online if (BASE_DIR / online).exists() else "static/audio/%s.mp3" % song["slug"]
    return songs


def published_bhajans():
    with db() as conn:
        rows = conn.execute("SELECT * FROM bhajans WHERE published = 1 ORDER BY id").fetchall()
    return [{key: row[key] for key in PUBLIC_FIELDS} for row in rows]


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not session.get("admin_id"):
            return jsonify(error="Admin login required"), 401
        return fn(*args, **kwargs)
    return wrapper


def json_body():
    """Return the JSON object sent by the browser, or None.

    Requiring application/json also blocks cross-site form posts (CSRF).
    """
    data = request.get_json(silent=True) if request.is_json else None
    return data if isinstance(data, dict) else None


def clean_bhajan(data):
    """Validate submitted fields. Returns (item, error)."""
    if data is None:
        return None, "Expected JSON data"
    item = {}
    for field, limit in TEXT_FIELDS.items():
        value = data.get(field, "")
        if not isinstance(value, str):
            return None, "%s must be text" % field
        item[field] = value.replace("\r\n", "\n").strip()
        if len(item[field]) > limit:
            return None, "%s is too long (maximum %d characters)" % (field, limit)
    if not item["title"]:
        return None, "Title is required"
    if not item["lyrics"]:
        return None, "Lyrics are required"
    if data.get("category") not in CATEGORIES:
        return None, "Unknown category"
    if data.get("language") not in LANGUAGES:
        return None, "Unknown language"
    if data.get("collection", "") not in [""] + COLLECTIONS:
        return None, "Unknown collection"
    item["deity"] = item["deity"] or "Other"
    item.update(category=data["category"], language=data["language"],
                collection=data.get("collection", ""),
                published=data.get("published") is True)
    return item, None


@app.after_request
def security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        # Firebase sign-in (static/js/account.js)
        "script-src 'self' https://www.gstatic.com https://apis.google.com https://www.google.com; "
        "connect-src 'self' https://*.googleapis.com https://www.google.com; "
        "frame-src https://*.firebaseapp.com https://www.google.com https://www.youtube-nocookie.com; "
        "style-src 'self' https://fonts.googleapis.com; "
        "font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'")
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
def home():
    return render_template("index.html", source="api/bhajans", admin=True,
                           site_url=request.url_root, categories=CATEGORIES, languages=LANGUAGES,
                           collections=COLLECTIONS, bhajans=published_bhajans(),
                           songs=all_songs(), albums=ALBUMS)  # drafts too, marked "Draft"; build_static.py leaves them out


@app.get("/bhajan/<slug>.html")
def bhajan_page(slug):
    for item in published_bhajans():
        if item["slug"] == slug:
            return render_template("bhajan.html", b=item, site_url=request.url_root)
    abort(404)


@app.get("/privacy.html")
def privacy():
    return render_template("privacy.html", site_url=request.url_root)


@app.get("/api/bhajans")
def list_bhajans():
    if not session.get("admin_id"):
        return jsonify(published_bhajans())
    with db() as conn:
        rows = conn.execute("SELECT * FROM bhajans ORDER BY id").fetchall()
    return jsonify([dict(row) for row in rows])


@app.get("/api/admin/status")
def admin_status():
    return jsonify(logged_in=bool(session.get("admin_id")))


@app.post("/api/admin/login")
def admin_login():
    data = json_body() or {}
    now = time.time()
    address = request.remote_addr
    recent = [t for t in failed_logins.get(address, []) if now - t < LOGIN_WINDOW]
    if len(recent) >= LOGIN_LIMIT:
        return jsonify(error="Too many attempts. Please wait 15 minutes."), 429
    with db() as conn:
        admin = conn.execute("SELECT * FROM admins WHERE username = ?",
                             (str(data.get("username", "")).strip(),)).fetchone()
    if not admin or not check_password_hash(admin["password_hash"], str(data.get("password", ""))):
        failed_logins[address] = recent + [now]
        return jsonify(error="Invalid username or password"), 401
    failed_logins.pop(address, None)
    session.clear()
    session["admin_id"] = admin["id"]
    return jsonify(message="Logged in")


@app.post("/api/admin/logout")
def admin_logout():
    session.clear()
    return jsonify(message="Logged out")


@app.post("/api/admin/bhajans")
@admin_required
def create_bhajan():
    item, error = clean_bhajan(json_body())
    if error:
        return jsonify(error=error), 400
    with db() as conn:
        new_id = insert_bhajan(conn, item)
    return jsonify(message="Bhajan saved", id=new_id), 201


@app.put("/api/admin/bhajans/<int:bhajan_id>")
@admin_required
def update_bhajan(bhajan_id):
    item, error = clean_bhajan(json_body())
    if error:
        return jsonify(error=error), 400
    with db() as conn:
        # The slug stays the same so links people have already shared keep working.
        cur = conn.execute(
            "UPDATE bhajans SET title = ?, title_en = ?, deity = ?, category = ?, language = ?,"
            " collection = ?, author = ?, lyrics = ?, meaning = ?, published = ? WHERE id = ?",
            (item["title"], item["title_en"], item["deity"], item["category"], item["language"],
             item["collection"], item["author"], item["lyrics"], item["meaning"],
             int(item["published"]), bhajan_id))
    if not cur.rowcount:
        return jsonify(error="Bhajan not found"), 404
    return jsonify(message="Bhajan saved")


@app.delete("/api/admin/bhajans/<int:bhajan_id>")
@admin_required
def delete_bhajan(bhajan_id):
    with db() as conn:
        cur = conn.execute("DELETE FROM bhajans WHERE id = ?", (bhajan_id,))
    if not cur.rowcount:
        return jsonify(error="Bhajan not found"), 404
    return jsonify(message="Bhajan deleted")


@app.errorhandler(413)
def too_large(_error):
    return jsonify(error="That text is too large."), 413


@app.cli.command("set-password")
@click.argument("username", default="admin")
@click.password_option()
def set_password(username, password):
    """Change the admin password."""
    with db() as conn:
        cur = conn.execute("UPDATE admins SET password_hash = ? WHERE username = ?",
                           (generate_password_hash(password, method="pbkdf2:sha256"), username))
    if not cur.rowcount:
        raise click.ClickException("No admin named %s" % username)
    note = INSTANCE_DIR / "admin_login.txt"
    if note.exists():
        note.unlink()
    click.echo("Password changed.")


init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print("BhajanSangrah: http://127.0.0.1:%d" % port)
    if (INSTANCE_DIR / "admin_login.txt").exists():
        print("Admin login is in %s" % (INSTANCE_DIR / "admin_login.txt"))
    app.run(host=os.environ.get("HOST", "127.0.0.1"), port=port)
