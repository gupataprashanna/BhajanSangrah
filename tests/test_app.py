import os
import sys
import tempfile
import unittest
from pathlib import Path

os.environ["BHAJAN_INSTANCE"] = tempfile.mkdtemp()
os.environ["ADMIN_PASSWORD"] = "test-password"
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import app as site  # noqa: E402

ITEM = {"title": "नमूना", "title_en": "Sample", "category": "Bhajan", "language": "Hindi",
        "lyrics": "पहली पंक्ति", "published": True}


class SiteTest(unittest.TestCase):
    def setUp(self):
        site.failed_logins.clear()
        self.client = site.app.test_client()

    def login(self, password="test-password"):
        return self.client.post("/api/admin/login", json={"username": "admin", "password": password})

    def test_public_pages(self):
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertEqual(self.client.get("/privacy.html").status_code, 200)
        items = self.client.get("/api/bhajans").get_json()
        self.assertGreaterEqual(len(items), 13)
        self.assertNotIn("id", items[0])

    def test_every_song_has_its_file(self):
        page = self.client.get("/").get_data(as_text=True)
        for song in site.all_songs():
            self.assertIn(song["album"], site.ALBUMS, song["slug"])
            if song["video"]:
                self.assertRegex(song["video"], r"^[\w-]{11}$")
                self.assertTrue(song["source_url"].endswith(song["video"]), song["slug"])
                continue
            self.assertTrue((site.BASE_DIR / song["file"]).exists(), song["slug"])
            self.assertIn(song["file"], page)

    def test_shastri_sanjay_folder_never_opens_youtube(self):
        here = {song["slug"] for song in site.all_songs() if song["album"] == "Shastri Sanjay Pranami bhajan" and not song["video"]}
        folder = [item for item in self.client.get("/api/bhajans").get_json()
                  if item["collection"] == "Shastri Sanjay" or item["slug"] in here]
        self.assertGreaterEqual(len(folder), 21)
        for item in folder:
            self.assertIn(item["slug"], here)
            self.assertFalse(item["video"], item["slug"])

    def test_admin_routes_need_login(self):
        self.assertEqual(self.client.post("/api/admin/bhajans", json=ITEM).status_code, 401)
        self.assertEqual(self.client.put("/api/admin/bhajans/1", json=ITEM).status_code, 401)
        self.assertEqual(self.client.delete("/api/admin/bhajans/1").status_code, 401)

    def test_login_is_limited(self):
        for _ in range(site.LOGIN_LIMIT):
            self.assertEqual(self.login("wrong").status_code, 401)
        self.assertEqual(self.login().status_code, 429)

    def test_add_edit_draft_delete(self):
        self.login()
        response = self.client.post("/api/admin/bhajans", json=ITEM)
        self.assertEqual(response.status_code, 201)
        url = "/api/admin/bhajans/%d" % response.get_json()["id"]
        visitor = site.app.test_client()
        self.assertIn("sample", [b["slug"] for b in visitor.get("/api/bhajans").get_json()])
        self.assertEqual(self.client.put(url, json=dict(ITEM, meaning="अर्थ")).status_code, 200)
        saved = {b["slug"]: b for b in visitor.get("/api/bhajans").get_json()}
        self.assertEqual(saved["sample"]["meaning"], "अर्थ")
        self.assertEqual(self.client.put(url, json=dict(ITEM, published=False)).status_code, 200)
        self.assertNotIn("sample", [b["slug"] for b in visitor.get("/api/bhajans").get_json()])
        self.assertEqual(self.client.delete(url).status_code, 200)
        self.assertEqual(self.client.delete(url).status_code, 404)

    def test_bad_input(self):
        self.login()
        for bad in ({"title": ""}, {"lyrics": " "}, {"category": "Audio"}, {"title": 5}):
            self.assertEqual(self.client.post("/api/admin/bhajans", json=dict(ITEM, **bad)).status_code, 400)
        self.assertEqual(self.client.post("/api/admin/bhajans", data=ITEM).status_code, 400)


if __name__ == "__main__":
    unittest.main()
