# BhajanSangrah · भजन संग्रह

Created by **Prashanna Pranami** 🙏

A free library of bhajan, aarti, chalisa and mantra lyrics. The site itself has no advertising. A small section has quiet music and sung bhajans to rest with. Anyone can read without an account.

**Website:** https://gupataprashanna.github.io/BhajanSangrah/  
**Android app:** https://github.com/gupataprashanna/BhajanSangrah/releases/latest

## What you can do

- Use the menus in English, Hindi or Nepali
- Open the Pranami section or the section for all Hindu deities, and choose a deity, a time of day or a festival
- Choose what comes first, Pranami or all Hindu deities; the site remembers it
- See a bhajan of the day, the coming festivals, and a simple meaning of each text in Nepali
- Read lyrics in English letters, and report a mistake
- Start the prayers for the present time of day with one button and go from one to the next
- Play a recording of the bhajan you are reading, from the singers' or publishers' own YouTube channels
- Read hands-free: the words move by themselves at a speed you choose, and the screen stays on
- Open the Bhojpuri album of old Krishna songs
- Listen to quiet music and sung bhajans, also while reading, with a timer that stops the music
- Search in Hindi or English letters; common spellings such as "hanumaan" also work
- Filter by category, deity and language
- Read in large text, copy, print, or share a link to one bhajan
- Keep favourites, the jap count and your daily puja in your browser, or sign in to have them on every device
- Sign in to add your own bhajan, which is checked before it is published
- Change your password, or add an email so that a forgotten password can be reset
- Log in as admin to add, edit, delete, or keep a bhajan as a private draft

Built with Flask, SQLite and plain HTML, CSS and JavaScript.

## Run it on your computer

You need Python 3.8 or newer.

```bash
./run.sh
```

This installs Flask if it is missing and opens http://127.0.0.1:5000. On Windows:

```bash
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python app.py
```

## Use it on a phone

- **Published site:** open the link on any phone. To add it to the home screen, choose **Install app** or **Add to Home screen** in the browser menu. Bhajans can then be read without internet.
- **From your own computer:** run `./run.sh --phone` and open the address it prints on a phone using the same Wi-Fi. Use this only on a Wi-Fi network you trust, and do not log in as admin over it, because the connection is not encrypted.

## Admin login

The first start creates a random password and saves it in `instance/admin_login.txt`. Press **Admin login** at the bottom of the page to use it. To choose your own password:

```bash
.venv/bin/flask --app app set-password
```

The `instance/` folder holds the database and the password. Git ignores it. Back it up, and never publish it.

## Folders

The first page shows four folders, on the website and in the app; Library, Puja, Music and About are separate pages of the menu (`VIEWS` in `static/js/app.js`). The folders are (`FOLDERS` in `static/js/app.js`): Pranami (only bhajans), Sewa Puja (everything for the puja: step by step, by time of day and by kind), वाणी (Bani, with the Nitya Path), and all other deities with mantras and chalisas. Inside a folder are small groups (`PARTS`). A text goes into a Pranami group by its collection: Prabhati, Parikrama, Swaroop, Bhog, Gauri, Pranami aarti, Paudhavani, Badhai or Nitya Path.

## Visitor accounts

Sign-in with a name, email or Google is built in and starts when you connect a Firebase project; phone number and Apple ID can be added later. See [ACCOUNTS.md](ACCOUNTS.md) for the steps and costs.

## Publish it free on GitHub Pages

GitHub Pages serves a read-only copy of the published bhajans. You add and edit bhajans on your own computer, then rebuild the copy.

1. Create an empty public repository on GitHub, for example `BhajanSangrah`.
2. In this folder, run the following with your own username:

   ```bash
   .venv/bin/python build_static.py https://YOUR-USERNAME.github.io/BhajanSangrah/
   git init
   git add .
   git commit -m "BhajanSangrah website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/BhajanSangrah.git
   git push -u origin main
   ```

3. On GitHub, open **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/docs`.

After adding bhajans, run `build_static.py` again, then commit and push. Drafts are never included.

To host the admin area online as well, run `gunicorn app:app` on a Python host with permanent storage, behind HTTPS, and set `HTTPS=1`.

## Android app

The app contains the whole library, so it works without internet. When the phone is online, it also picks up new bhajans from the published site. Songs kept on the site play inside the app; YouTube songs open in the phone's YouTube app.

The app has its own look: a photo of Shri Raj Shyamaji (`android/res/drawable-nodpi/welcome.jpg`) for a few seconds, then Home, Bhajans, Music, Favourites and Profile. Home shows only the four folders. A folder lists its groups (`PARTS` in `static/js/app.js`), and a group lists its bhajans, each with a picture on the left; favourites can be put in folders. The screen **Puja, jap and festivals** (in the ⋮ menu) is open to everyone and shows six everyday prayers (`EVERYDAY` in `phone.js`), the bhajan of the day and the festivals; the rest asks people to sign in. The ⋮ button opens a side menu with favourites, search, letter size, sharing the app, the account, language, About, Privacy and Log out; the website has no such menu. `android/www/phone.css` and `android/www/phone.js` make it from the same pages; `android/build.sh` adds them to the app only. The sign-in screen is for order, not secrecy: the same texts are free on the website.

Under ⋮ → **Reminders** people can switch on a morning prayer, an evening prayer and festivals one day before. `Reminder.java` keeps the times on the phone, so they work without internet. From Android 14, people must allow "Alarms & reminders" in the phone settings to get them at the exact minute; otherwise they can come up to an hour late. The app says so and opens the right settings page.

To install it, download `BhajanSangrah.apk` from the repository's **Releases** page on an Android 7 or newer phone, open it, and allow installs from your browser when asked.

To build it, run `build_static.py`, then `android/build.sh VERSION_NUMBER https://YOUR-USERNAME.github.io/BhajanSangrah/`. The top of `android/build.sh` lists the tools it needs. Use a higher version number each time.

Installed apps look at `static/app.json` on the published site when they are opened. If its `version` is higher than their own, apps from 1.18 on fetch the new pages by themselves (on the first page, or when the app is left; never while a song plays), and pulling the first page down does it at once. Apps 1.16 and 1.17 do it after **Update** is pressed. Nothing has to be installed. For each new version:

1. In `static/app.json`, raise `version` and write what is new in English, Hindi and Nepali. Set `native` to this version only if Java code, the manifest, icons or song files changed; then people install the new APK.
2. Run `build_static.py`, then `android/pack_update.sh VERSION_NUMBER` (makes and signs `docs/app/pages-N.zip`) and `android/build.sh`.
3. Publish the site and add the APK to a new release, for new people.

The app accepts new pages only when they are signed with its own key, and goes back to the pages it was installed with if new ones do not start twice.

The signing key is created in `instance/`. Keep a backup: phones accept updates only if they are signed with the same key.

## Festival dates

The dates are in `static/js/festivals.js`. Add the next year's dates once a year, then publish again. Past dates disappear by themselves. The Pranami days follow the lunar days listed in the Sewa Pooja book of the Shri Krishna Pranami Dharma Sabha (2012); this method was checked against the printed 2021 Pranami calendar.

## Tests

```bash
.venv/bin/python -m unittest discover tests
```

## Content

The starting texts are traditional or by poets whose work is long out of copyright. Film songs and modern bhajans usually belong to someone, so publish them only with permission.

The verses of Mahamati Prannath follow the [Tartam Sagar](https://shritartamsagar.org/) published by Shri 5 Navtanpuri Dham, Jamnagar. The simple meanings in Nepali were written for this site; they are a reading aid, not an official translation.

## Sources of the longer texts

The Bani folder holds the Nitya Path and the seventeen books of the Tartam Sagar in their order, 528 prakaran as the books number them (their own running total says 527), most of them as printed by [Shri Prannath Gyanpeeth, Sarsawa](https://www.spjin.org/), without the notes of the publisher. The author line of a text says where it stands, for example "(Tartam Sagar, Kirantan 57)". The published site keeps the words of the Bani in `bani.json`, which the page fetches a moment after the first page is shown.

The folder "Dharmik Granth" (words in `granth.json`) holds three books, each with its place in the author line, for example "(Bhagavad Gita 5)":

- The Shrimad Bhagavad Gita, 18 chapters, 700 verses. The Sanskrit is from [gita/gita](https://github.com/gita/gita) (Unlicense), compared with the edition on Nepali Wikibooks. The Nepali meaning is from [Nepali Wikibooks](https://ne.wikibooks.org/wiki/श्रीमद्भगवद्गीता), licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), with spelling corrected and the commentary left out; the same licence applies to that text here. Where the page had no meaning of its own (1.7, 1.13, 2.26, 2.67, 13.5, 15.7) it was written for this site.
- The Ramayan of Bhanubhakta Acharya in Nepali, 1,319 verses, from Nepali Wikibooks (the poem is in the public domain).
- The Ramcharitmanas of Tulsidas, all seven kands. The text is from [DharmicData](https://github.com/bhavykhatri/DharmicData) (ODbL) and [WirelessAlien/Ramcharitmanas](https://github.com/WirelessAlien/Ramcharitmanas) (Unlicense); spelling and the last lines of three kands were corrected against further copies.

The first page has a live background drawn by `static/js/season.js`: it follows the six seasons (with snow from December to the middle of March) and the hour of the day, needs no download, and can be stopped with the button that names the season.

The folder "Shastri Sanjay Pranami bhajan" (collection "Shastri Sanjay") holds only mp3 songs that play inside the site and the app; it must never open YouTube, and a test checks this. Some of its songs have no words yet: `lyrics` is empty and the reader says so. Some Gujarati bhajans have only a YouTube video and no words yet.

The chalisas of Shiv, Durga and Ganesh and Sankatmochan Hanumanashtak are old texts, taken from [Bhakti Bharat](https://www.bhaktibharat.com/) with clear typing mistakes corrected. The Sanskrit stotras were compared on [Sanskrit Wikisource](https://sa.wikisource.org/) and Bhakti Bharat.

Bhanubhakta Acharya's Bhaktamala is from [Wikisource](https://wikisource.org/wiki/भक्तमाला), with seven clear typing mistakes corrected. Madhurashtakam was compared with Sanskrit Wikisource and Bhakti Bharat.

The 24 songs of Kabir, Raidas, Guru Nanak, Dadu, Surdas, Mirabai and Tulsidas added in version 1.20 follow the book [Paramarth Sopan](https://hi.wikisource.org/wiki/परमार्थ-सोपान) on Hindi Wikisource, corrected against the photos of its printed pages. "Nisidin Barsat Nain Hamare" is from [Bhramargeet Saar](https://hi.wikisource.org/wiki/भ्रमरगीत-सार), 1926, also there.

The pictures of the gods (`static/img/shiva.jpg`, `ram.jpg`, `hanuman.jpg`, `ganesh.jpg`, `durga.jpg`, `vishnu.jpg`) are cut from old prints by Raja Ravi Varma and his press, public domain, from Wikimedia Commons.

## Music and Bhojpuri sources

The songs are listed in the `songs` table of the database and in `data/songs.json`. The four quiet pieces were made for this site; their files are `static/audio/<slug>.mp3`. The songs of Shastri Sanjay Pranami were given by the owner of this site; their files are in `static/audio/online`. A song with the same slug as a bhajan plays on the page of that bhajan. Songs in `online` are not packed into the Android app: it plays them from the website, so a new song there needs no new APK. The sung bhajans play from the singers' and music companies' own YouTube channels through YouTube's player; no copy is kept here. Three Krishna songs by DadaBhagwan ([Janmashtami 2023](https://archive.org/details/jamendo-544689), released on Jamendo under CC BY-NC-ND 3.0) are kept here as unchanged files. To add a YouTube song, put its YouTube ID in the `video` column and one of the names in `ALBUMS` (`app.py`) in `album`.

The Bhojpuri songs are by Mahendar Misir (1865–1946), from [Wikisource](https://wikisource.org/wiki/Author:महेंदर_मिसिर) with clear typing mistakes corrected, and from G. A. Grierson, "Some Bhoj'puri Folk-Songs", *Journal of the Royal Asiatic Society*, 1886, pp. 236–239 (10 of 21 verses).

The Krishna Chalisa and the songs of Mirabai and Surdas are old texts, compared with [Bharat Discovery](https://bharatdiscovery.org/) and Ramchandra Shukla's history of Hindi literature on [Hindi Wikisource](https://hi.wikisource.org/).
