"""Export the published bhajans as a static website in docs/ (free hosting on GitHub Pages).

Usage: python build_static.py https://YOUR-USERNAME.github.io/REPOSITORY/
"""
import json
import re
import shutil
import sys

from flask import render_template

from app import ALBUMS, BASE_DIR, CATEGORIES, COLLECTIONS, LANGUAGES, all_songs, app, published_bhajans

if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit(__doc__)
LATER = {"Bani": "bani.json", "Dharmik Granth": "granth.json"}  # collections with many words, and the file for them
site_url = sys.argv[1].rstrip("/") + "/"

docs = BASE_DIR / "docs"
docs.mkdir(exist_ok=True)
if (docs / "static").exists():
    shutil.rmtree(str(docs / "static"))
shutil.copytree(str(BASE_DIR / "static"), str(docs / "static"))

# Only published songs go to the website.
songs = [song for song in all_songs() if song["published"]]
for path in (docs / "static" / "audio").glob("*.mp3"):
    if path.stem not in [song["slug"] for song in songs]:
        path.unlink()

items = published_bhajans()
with app.app_context():
    page = render_template("index.html", source="bhajans.json", texts="bani.json", admin=False, site_url=site_url,
                           categories=[name for name in CATEGORIES if name != "Granth"], languages=LANGUAGES, collections=[name for name in COLLECTIONS if name not in LATER],  # visitors do not add to the holy books
                           bhajans=items, songs=songs, albums=ALBUMS)
    pages = {b["slug"]: render_template("bhajan.html", b=b, site_url=site_url) for b in items}
    github = re.match(r"https://([\w-]+)\.github\.io/([\w.-]+)/$", site_url)
    contact_url = "https://github.com/%s/%s/issues" % github.groups() if github else ""
    privacy = render_template("privacy.html", site_url=site_url, contact_url=contact_url)
(docs / "index.html").write_text(page, encoding="utf-8")
(docs / "privacy.html").write_text(privacy, encoding="utf-8")
shutil.copy(str(BASE_DIR / "templates" / "app-login.html"), str(docs / "app-login.html"))  # Google sign-in for the Android app
if (docs / "bhajan").exists():
    shutil.rmtree(str(docs / "bhajan"))
(docs / "bhajan").mkdir()
for slug, html in pages.items():
    (docs / "bhajan" / (slug + ".html")).write_text(html, encoding="utf-8")
(docs / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: %ssitemap.xml\n" % site_url)
(docs / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + "".join("<url><loc>%s%s</loc></url>" % (site_url, page) for page in
              ["", "privacy.html"] + ["bhajan/%s.html" % slug for slug in pages])
    + "</urlset>\n")
# The words of the holy books are many, so the page fetches them a moment later from files of their own.
short = [dict(b, lyrics="", later=LATER[b["collection"]]) if b["collection"] in LATER else b for b in items]
(docs / "bhajans.json").write_text(json.dumps(short, ensure_ascii=False, indent=1), encoding="utf-8")
for collection, name in LATER.items():
    words = {b["slug"]: b["lyrics"] for b in items if b["collection"] == collection}
    (docs / name).write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
shutil.copy(str(BASE_DIR / "sw.js"), str(docs / "sw.js"))
(docs / ".nojekyll").touch()
print("Built %d bhajans into docs/ for %s" % (len(items), site_url))
