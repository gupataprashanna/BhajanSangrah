"use strict";
const $ = id => document.getElementById(id);
$("fonts").media = "all"; // lettering loads after the page is readable
const grid = $("bhajanGrid");
const searchInput = $("searchInput");
const filters = {category: $("categoryFilter"), deity: $("deityFilter"), language: $("languageFilter")};
const reader = $("reader");
const adminDialog = $("adminDialog"); // missing on the static (GitHub Pages) site

let bhajans = [];
let community = []; // approved bhajans added by visitors (from account.js)
let isAdmin = false;
let showFavorites = false;
// Always offered, even while empty, so people can see where to add aartis for each time of day.
const DAILY = ["Morning aarti", "Afternoon aarti", "Evening aarti", "Night aarti"];
const TIMES = {"Morning aarti": "🌅 Morning", "Afternoon aarti": "☀️ Afternoon", "Evening aarti": "🪔 Evening", "Night aarti": "🌙 Night"};
// The order of worship for each time of day; bhajans not named here follow after these.
const PUJA = ["jagiye-shri-prannath-prabhati", "puran-brahm-brahm-se-nyare", "mangal-aarti-sukh-ko-nidhan",
  "dopahar-ko-rajbhog", "pan-bida",
  "sandhya-sumiran", "aarti-jugal-kishor-ki-kije", "aarti-yahi-hai-puran-purush-par", "aarti-yah-satguru-par-kije",
  "kanchan-thal-chahun-mukh-divla", "shri-vijiya-abhinand-ki-aarti",
  "shayan-aarti-mara-valajine-keri", "sada-anand-mangal-mein-rahiye",
  "karagre-vasate-lakshmi", "gayatri-mantra", "shantakaram-bhujagashayanam", "tvameva-mata", "asato-ma-sadgamaya",
  "shubham-karoti-kalyanam-lighting-the-lamp", "om-jai-jagdish-hare", "aarti-kije-hanuman-lala-ki", "karpura-gauram"];
const PRANAMI_DEITIES = ["Shri Raj Shyamaji", "Mahamati Prannath", "Shri Devchandraji"];
const PRANAMI_GROUPS = ["Pranami", "Bani", "Prabhati", "Parikrama", "Swaroop", "Bhog", "Gauri", "Pranami aarti", "Paudhavani", "Badhai", "Prarthana", "Nitya Path", "Shastri Sanjay"];
const isPranami = item => PRANAMI_GROUPS.includes(item.collection) || PRANAMI_DEITIES.includes(item.deity);
// Pranami deities come first in every list.
const rank = name => PRANAMI_DEITIES.includes(name) ? PRANAMI_DEITIES.indexOf(name) : 99;
const KINDS = ["Aarti", "Chalisa", "Mantra", "Stotra", "Bhajan", "Kirtan", "Granth"];
const kind = item => KINDS.indexOf(item.category);
// Where a text stands in the Bani: book by book, in the order of the book. The author line says it: "(Tartam Sagar, Kirantan 57)".
// The seventeen books, in the order of the Shri Tartam Sagar.
const BOOKS = [["Raas", "श्री रास"], ["Prakash Gujarati", "श्री प्रकाश (गुजराती)"], ["Khatruti", "श्री षटऋतु"], ["Kalash Gujarati", "श्री कलश (गुजराती)"],
  ["Prakash Hindi", "श्री प्रकाश (हिन्दी)"], ["Kalash Hindi", "श्री कलश (हिन्दी)"], ["Sanandh", "श्री सनंध"], ["Kirantan", "श्री किरन्तन"], ["Khulasa", "श्री खुलासा"],
  ["Khilwat", "श्री खिलवत"], ["Parikrama", "श्री परिक्रमा"], ["Sagar", "श्री सागर"], ["Singar", "श्री सिनगार"], ["Sindhi", "श्री सिन्धी"], ["Marfat Sagar", "श्री मारफत सागर"],
  ["Chhota Kayamatnama", "श्री कयामतनामा (छोटा)"], ["Bada Kayamatnama", "श्री कयामतनामा (बड़ा)"]];
// The other holy books; they follow the seventeen, and their author line says "(Bhagavad Gita 5)".
const GRANTHS = [["Bhagavad Gita", "श्रीमद्भगवद्गीता"], ["Bhanubhakta Ramayan", "भानुभक्त रामायण"], ["Ramcharitmanas", "श्रीरामचरितमानस"]];
const SHELF = [...BOOKS, ...GRANTHS];
const NOT_BANI = 99999;
const places = new WeakMap(); // asked for often, so each is worked out once
function baniPlace(item) {
  if (!places.has(item)) {
    const [, book, number] = /\((?:Tartam Sagar, )?([A-Za-z ]+) (\d+)\)/.exec(item.author) || [];
    const index = SHELF.findIndex(([name]) => name === book);
    places.set(item, index < 0 ? NOT_BANI : index * 1000 + Number(number));
  }
  return places.get(item);
}
const isGranth = item => item.collection === "Dharmik Granth";
const bookName = item => baniPlace(item) < NOT_BANI && !isGranth(item) ? `${BOOKS[Math.floor(baniPlace(item) / 1000)][1]} · ${t("Chapter {n}", {n: baniPlace(item) % 1000})}` : "";
const inBook = index => item => Math.floor(baniPlace(item) / 1000) === index;
const digits = number => String(number).replace(/\d/g, digit => "०१२३४५६७८९"[digit]);
const bySanjay = item => item.collection === "Shastri Sanjay" || singers.get(item.slug) === "शास्त्री संजय प्रणामी";
// What is sung or read during the sewa puja; the folder Pranami has only the bhajans.
const SEWA_GROUPS = ["Prabhati", "Parikrama", "Swaroop", "Bhog", "Gauri", "Pranami aarti", "Paudhavani", "Badhai", "Prarthana", "Nitya Path"];
const isSewa = item => SEWA_GROUPS.includes(item.collection) || (DAILY.includes(item.collection) && isPranami(item));
const isBani = item => ["Bani", "Nitya Path"].includes(item.collection) || (baniPlace(item) < NOT_BANI && !isGranth(item));
// The folders on the first page. The Nitya Path is both in the Bani and in the Sewa Puja, because it is read after the puja;
// the prayers that Shastri Sanjay sings are both in his list and in the Sewa Puja.
const FOLDERS = {
  pranami: item => isPranami(item) && (bySanjay(item) || !(isSewa(item) || isBani(item))),
  sewa: isSewa,
  bani: isBani,
  granth: isGranth,
  others: item => !isPranami(item) && !isGranth(item)
};
const FOLDER_NAMES = {pranami: "Pranami", sewa: "Sewa Puja", bani: "Bani", granth: "Dharmik Granth", others: "Gods, mantra and chalisa"};
const COVERS = {pranami: "shyama-1", sewa: "shyama-3", bani: "shyama-2", granth: "ram", others: "krishna-small"};
// The small groups inside a folder: sign, name, and which bhajans belong there.
// A list in the order of the sewa books: names of bhajans, or a collection for all of its bhajans. "-name" keeps one out.
function inOrder(...names) {
  const place = item => names.includes(item.slug) ? names.indexOf(item.slug) : names.includes(`-${item.slug}`) ? -1 : names.indexOf(item.collection);
  return Object.assign(item => place(item) >= 0, {place});
}
const GODS = ["Krishna", "Shiva", "Ram", "Hanuman", "Ganesh", "Durga", "Vishnu"]; // these have a list and a picture of their own
const of = name => item => item.deity === name;
const byPoet = names => item => new RegExp(`^(Guru )?(${names})`).test(item.author);
// A sign is an emoji or the name of a picture in static/img.
const PARTS = {
  pranami: [
    ["🌼", "Gujarati bhajan", item => item.language === "Gujarati"],
    ["🎤", "Shastri Sanjay Pranami bhajan", bySanjay],
    ["🎶", "Bhajan", item => item.collection === "Pranami"],
    ["📝", "My own bhajans", item => item.mine],
    ["➕", "Added by visitors", item => item.community && !item.waiting]
  ],
  sewa: [
    ["🌅", "Morning sewa", inOrder("mangalacharan-nijanandam-namaskritya", "sijda-pratham-lagun-dou-charan-ko", "jagiye-shri-prannath-prabhati", "Prabhati",
      "-sayan-char-baje-ka-uthapan", "avoji-vala-mare-gher-ahvan", "rainiki-unidi-shyama-uthapan", "puran-brahm-brahm-se-nyare", "mangal-aarti-sukh-ko-nidhan",
      "pratah-kal-ka-swaroop", "chhoti-arji-nish-din-grahiye-premson", "anand-mangal-ki-jay", "chalo-jamuna-jal-jhiliye-jhilna", "chandan-chadhavani",
      "pratah-kal-ka-bhog", "achavan-kije-kripa-nidhan", "arogya-ras-rup-jugal-dhani-pan-prashansa", "dahini-taraf-ka-mandir", "sukla-aarti-sambhar-saiyar-mari-baat")],
    ["☀️", "Midday sewa", inOrder("dopahar-ko-rajbhog", "pan-bida", "paudhavani-dophar-ki")],
    ["🌇", "Evening sewa", inOrder("sayan-char-baje-ka-uthapan", "vandaun-satguru-charan-ko-sayankalin", "shri-jamunaji-ke-ghat-men-jhilna", "Gauri",
      "sandhya-sumiran", "sandhya-sumiran-ke-dohe-full", "Pranami aarti", "-sukla-aarti-sambhar-saiyar-mari-baat", "Evening aarti")],
    ["🌙", "Night sewa", inOrder("huo-sanjhako-avsar-krishna-paksha", "huo-sanjhako-avsar-shukla-paksha", "nirat-nirat-hot-chauthi-bhom-mein-krishna-paksha",
      "nirat-vala-tame-nirat-karo-shukla-paksha", "shayan-aarti-mara-valajine-keri", "madhyaratri-ka-swaroop-krishna-paksha", "madhyaratri-ka-swaroop-shukla-paksha",
      "Paudhavani", "-paudhavani-dophar-ki", "sada-anand-mangal-mein-rahiye")],
    ["🛕", "Parikrama", inOrder("Parikrama")],
    ["🍚", "Bhog", inOrder("pratah-kal-ka-bhog", "dopahar-ko-rajbhog", "Bhog", "achavan-kije-kripa-nidhan", "arogya-ras-rup-jugal-dhani-pan-prashansa", "pan-bida")],
    ["🪔", "Aarti", item => item.category === "Aarti" || item.collection === "Pranami aarti" || item.slug === "sandhya-sumiran"],
    ["👑", "Swaroop", inOrder("Swaroop")],
    ["🙏", "Prayers and pranam", inOrder("Prarthana", "samuhik-jap-shri-krishna-sachchidananda")],
    ["📖", "Nitya Path", inOrder("Nitya Path")],
    ["🎉", "Badhai, jhula and faag", inOrder("Badhai")],
    ["📝", "My own bhajans", item => item.mine],
    ["➕", "Added by visitors", item => item.community && !item.waiting]
  ],
  bani: [
    ["📖", "Nitya Path", inOrder("prakat-vani", "mangalacharan-brahmasrishti-lijiyo", "dham-varnan", "mul-milava", "meher-sagar", "virah-ke-prakaran", "shri-krishna-nam-mahima", "Nitya Path")],
    ...BOOKS.map(([name, title], index) => [digits(index + 1), title, inBook(index), name]) // the names stay as they are printed on the books
  ],
  granth: [
    ["krishna-small", "Shrimad Bhagavad Gita with meaning", inBook(17)],
    ["ram", "Bhanubhakta Ramayan in Nepali", inBook(18)],
    ["hanuman", "Shri Ramcharitmanas of Tulsidas", inBook(19)]
  ],
  others: [
    ["krishna-small", "Krishna", of("Krishna")],
    ["shiva", "Shiva", of("Shiva")],
    ["ram", "Ram", of("Ram")],
    ["hanuman", "Hanuman", of("Hanuman")],
    ["ganesh", "Ganesh", of("Ganesh")],
    ["durga", "Durga", of("Durga")],
    ["vishnu", "Vishnu", of("Vishnu")],
    ["🌺", "Other gods", item => !GODS.includes(item.deity) && !byPoet("Kabir|Raidas|Nanak|Dadu|Surdas|Tulsidas")(item)],
    ["🎵", "Mirabai", byPoet("Mirabai")],
    ["🪔", "Surdas", byPoet("Surdas")],
    ["📖", "Tulsidas", byPoet("Tulsidas")],
    ["🕊️", "Kabir and other saints", byPoet("Kabir|Raidas|Nanak|Dadu")],
    ["🪔", "Aarti", item => item.category === "Aarti"],
    ["📿", "Mantra", item => item.category === "Mantra"],
    ["ॐ", "Chalisa", item => item.category === "Chalisa"],
    ["🙏", "Stotra", item => item.category === "Stotra"],
    ["🏔️", "Nepali", item => item.language === "Nepali"],
    ["🎶", "Bhojpuri", item => item.language === "Bhojpuri" || item.collection === "Bhojpuri"],
    ["📝", "My own bhajans", item => item.mine],
    ["➕", "Added by visitors", item => item.community && !item.waiting]
  ]
};
const ALL = "all"; // instead of a name in PARTS: the whole folder as one list
let part = ""; // a name in PARTS of the open folder, ALL, or "" while only its groups are listed
const inPart = (item, name) => PARTS[section].find(entry => entry[1] === name)[2](item);
let section = ""; // a name in FOLDERS, or "" for everything
const inSection = item => (!section || FOLDERS[section](item)) && (!part || part === ALL || inPart(item, part));
// What this visitor wants to see first: "pranami" (the usual) or "others" (all Hindu deities).
let first = load("bhajansangrah_first", "") === "others" ? "others" : "pranami";
let collection = ""; // chosen time of day or festival
let roman = load("bhajansangrah_roman", false) === true; // lyrics in English letters
let current = null; // bhajan open in the reader
let editingId = null;

// localStorage throws when the visitor blocks site data; the site still has to work.
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not saved */ }
}
const savedFavorites = load("bhajansangrah_favorites", []);
const favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites : []);
// A favourite is kept as its slug. A bhajan in a folder has one more line, "Folder/slug", and an empty folder is "Folder/";
// so the folders travel to the account together with the favourites.
let folder = ""; // the favourites folder that is open
const inFolder = (name, slug) => favorites.has(`${name}/${slug}`);
const folderNames = () => [...new Set([...favorites].filter(line => line.includes("/")).map(line => line.slice(0, line.lastIndexOf("/"))))].sort();
let textSize = Number(load("bhajansangrah_text_size", 20)) || 20;

$("year").textContent = new Date().getFullYear();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
// A bhajan can be heard when it has a YouTube video, or an mp3 with its name in the music section.
const singers = new Map([...document.querySelectorAll("[data-song]")].map(button =>
  [button.dataset.song.replace(/^.*\/|\.mp3$/g, ""), button.closest(".song").querySelector("p").textContent]));
const canPlay = item => Boolean(item.video) || singers.has(item.slug);
const metaText = item => [item.deity, item.category, item.language].map(word => t(word)).join(" · ");
const favText = item => t(favorites.has(item.slug) ? "♥ Favourite" : "♡ Favourite");

// ---------- Library ----------
// Lets common English spellings match each other: hanumaan/hanuman, shiva/siva, geeta/gita.
function simplify(text) {
  return text.toLowerCase().replace(/aa+/g, "a").replace(/ee+/g, "i").replace(/oo+/g, "u")
    .replace(/w/g, "v").replace(/([a-z])h/g, "$1");
}
const FILLER = new Set(["ji", "jee", "shri", "shree", "sri", "lyrics", "जी", "श्री"]);

async function loadBhajans() {
  try {
    const response = await fetch(document.body.dataset.source);
    if (!response.ok) throw new Error(response.status);
    bhajans = (await response.json()).concat(community);
  } catch {
    grid.replaceChildren(el("p", "empty", t("The library could not be loaded. Please refresh the page.")));
    return;
  }
  bhajans.sort((a, b) => kind(a) - kind(b) || baniPlace(a) - baniPlace(b)); // keeps the order within each kind
  fillFilters();
  render();
  showPuja();
  showDaily();
  showFolders();
  if (bhajans.some(item => item.later)) setTimeout(() => loadTexts("bani.json").then(() => loadTexts("granth.json")), 2500);
}
// The website keeps the long words of the holy books in files of their own, so that the first page opens quickly. "later" is the name of the file.
const texts = {};
function loadTexts(file) {
  return texts[file] = texts[file] || fetch(file).then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then(words => {
    for (const item of bhajans.filter(entry => entry.later && words[entry.slug])) {
      item.lyrics = words[item.slug];
      delete item.later;
      searchTexts.delete(item);
    }
    if (current) showLyrics();
    if (searchInput.value) render();
  }).catch(() => {
    delete texts[file]; // the next bhajan that needs it tries again
    if (current?.later === file) $("readerLyrics").textContent = t("The words could not be loaded. Connect to the internet and open it again.");
  });
}
// ---------- Puja for this time of day ----------
let queue = []; // the bhajans of the puja that is open in the reader, in order
const hour = new Date().getHours();
let pujaTime = hour >= 3 && hour < 11 ? 0 : hour >= 11 && hour < 16 ? 1 : hour >= 16 && hour < 20 ? 2 : 3;
function pujaItems() {
  const place = item => (PUJA.indexOf(item.slug) + 1) || 99;
  return bhajans.filter(item => item.collection === DAILY[pujaTime] && !item.community && isPranami(item) === (first === "pranami"))
    .sort((a, b) => place(a) - place(b));
}
function showPuja() {
  const items = pujaItems();
  $("pujaCard").hidden = !bhajans.length;
  $("pujaTimes").replaceChildren(...DAILY.map((name, index) => {
    const node = el("button", "chip", t(TIMES[name]));
    node.type = "button";
    node.setAttribute("aria-pressed", index === pujaTime);
    node.addEventListener("click", () => {
      pujaTime = index;
      showPuja();
      $("pujaTimes").children[index].focus();
    });
    return node;
  }));
  $("pujaList").replaceChildren(...items.map(item => el("li", "", item.title)));
  $("pujaStart").disabled = !items.length;
}
$("pujaStart").addEventListener("click", () => {
  begin(pujaItems());
});
$("pujaNext").addEventListener("click", () => {
  const next = queue[queue.indexOf(current) + 1];
  // Once the visitor is listening, each next bhajan of the puja plays too.
  if (next && window.bhajanMusic?.reading()) openAndPlay(next);
  else if (next) location.hash = `bhajan/${encodeURIComponent(next.slug)}`; else reader.close();
});

// ---------- Sewa puja: what is needed, and the steps ----------
function begin(items) {
  queue = items;
  location.hash = `bhajan/${encodeURIComponent(items[0].slug)}`;
}
function beginButton(items) {
  const node = el("button", "gold-btn begin", t("🪔 Begin: one after another"));
  node.type = "button";
  node.addEventListener("click", () => begin(items));
  return node;
}
const DAYS = ["ravivar", "somvar", "mangalwar", "budhvar", "brihaspatiwar", "shukravar", "shanivar"];
// The steps follow the page "Puja Vidhi" of the sewa puja book; each has the text that is sung with it.
const sewaSteps = () => {
  const now = new Date().getHours();
  return [
    ["Bathe, wear clean clothes and clean the place of puja."],
    ["Put Shri Tartam Sagar on the seat. Light the diya and the incense."],
    ["Join your hands and pray.", "prarthana-shri-raj-adharam"],
    ["Wash the feet of Shri Rajji.", "achchhe-charan-dharo-shri-raj-badhai"],
    ["Offer chandan.", "chandan-chadhavani"],
    ["Offer flowers and sing His praise.", "puran-brahm-brahm-se-nyare"],
    ["Do the aarti.", "kanchan-thal-chahun-mukh-divla"],
    ["Sing the parikrama of today.", `${DAYS[new Date().getDay()]}-ki-parikrama`],
    ["Sing the mangalacharan.", "mangalacharan-brahmasrishti-lijiyo"],
    ["Offer the bhog.", now < 11 ? "pratah-kal-ka-bhog" : now < 16 ? "dopahar-ko-rajbhog" : "arogo-parmananda-pyare-bhog"],
    ["Read a little from Shri Tartam Sagar or the Nitya Path.", "shri-krishna-nam-mahima"],
    ["Do the jap of the Nijnam quietly."],
    ["Bow down, then share the charanamrit and the prasad.", "swaroopon-ko-pranam"]
  ].map(([text, slug]) => [text, bhajans.find(item => slug && item.slug === slug)]);
};
function openGuide() {
  $("sewaSteps").replaceChildren(...sewaSteps().map(([text, item]) => {
    const line = el("li", "", t(text));
    if (item) {
      const open = el("button", "small-btn", `📖 ${item.title}`);
      open.type = "button";
      open.addEventListener("click", () => {
        $("sewaDialog").close();
        location.hash = `bhajan/${encodeURIComponent(item.slug)}`;
      });
      line.append(open);
    }
    return line;
  }));
  $("sewaDialog").showModal();
  $("sewaDialog").scrollTop = 0;
}
$("sewaBegin").addEventListener("click", () => {
  $("sewaDialog").close();
  begin(sewaSteps().map(([, item]) => item).filter(Boolean));
});

// ---------- Bhajan of the day and coming festivals ----------
const dayNumber = date => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
// The start of a text; some are whole books.
const firstLines = item => item.lyrics.slice(0, 400).replace(/\n+/g, "\n");
function showDaily() {
  const choices = bhajans.filter(item => isPranami(item) === (first === "pranami") && !item.community && item.collection !== "Bani" && !isGranth(item) && item.lyrics && item.lyrics.length < 4000);
  $("dailyCard").hidden = !choices.length;
  if (!choices.length) return;
  const item = choices[dayNumber(new Date()) % choices.length]; // the same one for everybody, all day
  $("dailyTitle").textContent = item.title;
  $("dailyPreview").textContent = firstLines(item);
  $("dailyOpen").href = `#bhajan/${encodeURIComponent(item.slug)}`;
}
const NEPALI_MONTHS = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
function showFestivals(all) {
  const today = dayNumber(new Date());
  const coming = window.FESTIVALS
    .map(item => ({...item, day: new Date(`${item.date}T12:00:00`)}))
    .filter(item => dayNumber(item.day) >= today);
  $("festivalCard").hidden = !coming.length;
  // Pranami first: the next four, and always the next Pranami one. Otherwise the next four that everybody keeps.
  const nextPranami = coming.find(item => item.pranami);
  const near = first === "pranami" ? coming : coming.filter(item => !item.pranami);
  const shown = all ? coming : near.filter((item, index) => index < 4 || item === nextPranami);
  $("festivalMore").hidden = shown.length === coming.length;
  $("festivalList").replaceChildren(...shown.map(item => {
    const row = el("li", item.pranami ? "pranami" : "");
    const left = dayNumber(item.day) - today;
    const language = document.documentElement.lang;
    const when = language === "ne" // many browsers have no Nepali month names
      ? `${item.day.getDate()} ${NEPALI_MONTHS[item.day.getMonth()]} ${item.day.getFullYear()}`
      : item.day.toLocaleDateString(language, {day: "numeric", month: "long", year: "numeric"});
    row.append(el("strong", "", t(item.name)), el("span", "muted",
      `${when} · ${left ? t(left === 1 ? "tomorrow" : "in {n} days", {n: left}) : t("today")}`));
    return row;
  }));
}
$("festivalMore").addEventListener("click", () => showFestivals(true));
showFestivals(false);
function setFirst(value) {
  first = value;
  store("bhajansangrah_first", value);
  showFirst();
  showFestivals(false);
  if (bhajans.length) {
    showPuja();
    showDaily();
    render();
  }
}
function showFirst() {
  $("firstSwitch").dataset.shown = first;
  $("firstSwitch").textContent = t(first === "pranami" ? "Show all Hindu deities first" : "Show Pranami first");
}
$("firstSwitch").addEventListener("click", () => setFirst(first === "pranami" ? "others" : "pranami"));
document.querySelectorAll("[data-first]").forEach(button =>
  button.addEventListener("click", () => {
    setFirst(button.dataset.first);
    $("welcome").close();
  }));
showFirst();

function fillFilters() {
  for (const [field, select] of Object.entries(filters)) {
    const chosen = select.value;
    const values = [...new Set(bhajans.filter(inSection).map(item => item[field]))].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1));
    select.length = 1;
    values.forEach(value => select.add(new Option(t(value), value)));
    select.value = values.includes(chosen) ? chosen : "";
  }
  const festivals = new Set(bhajans.filter(inSection).map(item => item.collection)
    .filter(name => name && !PRANAMI_GROUPS.includes(name) && !DAILY.includes(name) && name !== "Dharmik Granth"));
  const names = [...(["pranami", "bani", "granth"].includes(section) ? [] : DAILY), ...[...festivals].sort()]; // the times of the puja are in Sewa Puja
  if (!names.includes(collection)) collection = "";
  document.querySelectorAll("[data-section]").forEach(tab =>
    tab.setAttribute("aria-pressed", tab.dataset.section === section));
  // Pressing a chosen chip again switches it off.
  const chip = (name, pressed, choose, field) => {
    const amount = bhajans.filter(item => inSection(item) && item[field] === name).length;
    const node = el("button", amount ? "chip" : "chip none", `${t(TIMES[name] || name)} (${amount})`);
    node.type = "button";
    node.setAttribute("aria-pressed", pressed);
    node.addEventListener("click", () => {
      choose(pressed ? "" : name);
      fillFilters();
      render();
    });
    return node;
  };
  const deities = section ? [...filters.deity.options].map(option => option.value).filter(Boolean) : [];
  $("deityChips").replaceChildren(...deities.map(name =>
    chip(name, filters.deity.value === name, value => { filters.deity.value = value; }, "deity")));
  $("collections").replaceChildren(...names.map(name =>
    chip(name, name === collection, value => { collection = value; }, "collection")));
}
// One line of a list: picture or sign, name, a second line, and an arrow.
function row(sign, name, second, action) {
  const node = el("button", "list-row");
  node.type = "button";
  let mark;
  if (/^[a-z]/.test(sign)) {
    mark = el("img", "card-picture");
    Object.assign(mark, {src: `static/img/${sign}.jpg`, alt: "", width: 56, height: 56, loading: "lazy"});
  } else {
    mark = el("b", "card-picture", sign);
    mark.setAttribute("aria-hidden", "true");
  }
  node.append(mark, el("strong", "", name), el("small", "", second));
  node.addEventListener("click", action);
  return node;
}
// In Hindi and Nepali the English name stands below, for people who read those letters more easily.
const below = (name, amount, unit = "{n} bhajans") => [t(name) === name ? "" : name, t(unit, {n: amount})].filter(Boolean).join(" · ");
function partRows(name) {
  const all = bhajans.filter(FOLDERS[name]);
  const rows = PARTS[name].map(([sign, title, belongs, english]) => [sign, title, all.filter(belongs).length, english]).filter(([, , amount]) => amount)
    .map(([sign, title, amount, english]) => row(sign, t(title), name === "bani" ? [english, t("{n} chapters", {n: amount})].filter(Boolean).join(" · ") : below(title, amount, name === "granth" ? "{n} chapters" : undefined), () => goTo(name, title)));
  if (name === "bani") { // the books stand side by side, with their numbers
    const shelf = el("div", "books");
    shelf.append(...rows);
    return [shelf];
  }
  if (name === "granth") return rows;
  if (name === "sewa") rows.unshift(row("🪔", t("Do the puja step by step"), t("What to keep ready, and what to sing at each step"), openGuide));
  // Everybody may add a bhajan; account.js asks for the name first when nobody is signed in.
  if (section) rows.push(row("✍️", t("Add your own bhajan"), t("You can read it at once"), () => {
    if ($("submitOpen").hidden) alert(t("Connect to the internet to add your bhajan.")); else $("submitOpen").click();
  }));
  return [...rows, row(COVERS[name], t("All together"), below("All together", all.length), () => goTo(name, ALL))];
}
function showPlace() {
  const all = part === ALL;
  $("placeBar").hidden = !section && !showFavorites;
  $("placeName").textContent = folder || (part && !all ? t(part) : section ? t(FOLDER_NAMES[section]) : t("Favourites"));
  $("folderRemove").hidden = !folder;
  $("library").dataset.inside = part || folder ? "list" : section ? "folder" : "";
  document.dispatchEvent(new Event("placechanged")); // the Android app writes the name in its own bar
}
function choose(name, group, favourite) {
  section = FOLDERS[name] ? name : "";
  part = section && (group === ALL || PARTS[section].some(entry => entry[1] === group)) ? group : "";
  folder = favourite || "";
  collection = "";
  searchInput.value = "";
  Object.values(filters).forEach(select => { select.value = ""; });
  fillFilters();
  render();
}
// On the website every list has its own address, so the back button of the browser works.
const placeHash = () => ["library", section, section && part].filter(Boolean).map(encodeURIComponent).join("/");
function goTo(name, group = "") {
  if (showFavorites) setShowFavorites(false);
  choose(name, group);
  if (!phoneApp && location.hash !== `#${placeHash()}`) location.hash = placeHash();
  scrollTo({top: 0, behavior: "instant"});
  if (!phoneApp) $("library").focus({preventScroll: true});
}
// One step up; false when nothing is above.
function goUp() {
  if (folder) choose("", "");
  else if (part) goTo(section);
  else if (section) goTo("");
  else if (showFavorites) setShowFavorites(false);
  else return false;
  scrollTo({top: 0, behavior: "instant"});
  return true;
}
$("placeBack").addEventListener("click", goUp);
window.bhajanPlace = {up: goUp, name: () => section || folder ? $("placeName").textContent : "", inside: () => Boolean(folder || part)};
function setSection(name) { goTo(name); }
document.querySelectorAll("[data-section]").forEach(tab =>
  tab.addEventListener("click", () => setSection(tab.dataset.section)));
document.querySelectorAll("[data-folder]").forEach(button =>
  button.addEventListener("click", () => {
    const name = button.dataset.folder;
    if (window.bhajanFolder) return window.bhajanFolder(name); // the Android app has its own screens
    goTo(name);
  }));
function showFolders() {
  document.querySelectorAll("[data-folder]").forEach(button => {
    button.querySelector("small").textContent = t(["bani", "granth"].includes(button.dataset.folder) ? "{n} chapters" : "{n} bhajans", {n: bhajans.filter(FOLDERS[button.dataset.folder]).length});
  });
}

// ---------- Favourite folders ----------
const countIn = name => bhajans.filter(item => favorites.has(item.slug) && inFolder(name, item.slug)).length;
const cleanName = text => text.replace(/\//g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
function folderRows() {
  return [...folderNames().map(name => row("📁", name, t("{n} bhajans", {n: countIn(name)}), () => { choose("", "", name); scrollTo({top: 0, behavior: "instant"}); })),
    row("➕", t("New folder"), t("For example: Morning, Temple"), () => openFolders(null))];
}
function openFolders(item) {
  $("folderTitle").textContent = item ? item.title : t("New folder");
  $("folderNew").value = "";
  $("folderDialog").bhajan = item;
  showChecks();
  $("folderDialog").showModal();
}
function showChecks() {
  const item = $("folderDialog").bhajan;
  $("folderChecks").replaceChildren(...(item ? folderNames() : []).map(name => {
    const label = el("label", "check");
    const box = el("input");
    box.type = "checkbox";
    box.checked = inFolder(name, item.slug);
    box.addEventListener("change", () => {
      putInFolder(name, item, box.checked);
      saveFavorites();
      if (current) $("readerFav").textContent = favText(current);
    });
    label.append(box, name);
    return label;
  }));
}
$("folderForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = cleanName($("folderNew").value);
  if (!name) return $("folderNew").focus();
  const item = $("folderDialog").bhajan;
  if (item) putInFolder(name, item, true); else favorites.add(`${name}/`);
  saveFavorites();
  if (current) $("readerFav").textContent = favText(current);
  $("folderNew").value = "";
  if (item) showChecks(); else $("folderDialog").close();
});
$("folderDialog").addEventListener("close", () => { if (showFavorites) render(); });
$("folderRemove").addEventListener("click", () => {
  if (!confirm(t("Remove this folder? The bhajans stay in your favourites."))) return;
  [...favorites].filter(line => line.startsWith(`${folder}/`)).forEach(line => favorites.delete(line));
  saveFavorites();
  choose("", "");
});

// Preparing the long texts takes time on a small phone, so it is done once for each bhajan, at the first search.
const searchTexts = new WeakMap();
function searchText(item) {
  if (!searchTexts.has(item)) searchTexts.set(item, simplify([item.title, item.title_en, item.deity, item.deity === "Shri Raj Shyamaji" ? "rajshyamaji राज श्यामाजी राजश्यामाजी" : t(item.deity), item.category,
    TIMES[item.collection] || item.collection, item.author, isGranth(item) ? "" : item.lyrics].join(" ")));
  return searchTexts.get(item);
}
// The Gita and the Ramayan have nearly every word, so inside them only two or more words side by side are looked for.
const granthTexts = new WeakMap();
function inGranth(item, words) {
  if (words.length < 2 || !isGranth(item) || item.later) return false;
  if (!granthTexts.has(item)) granthTexts.set(item, simplify(item.lyrics).replace(/[\s।॥,]+/g, " "));
  return granthTexts.get(item).includes(words.join(" "));
}
function render() {
  const typed = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
  const useful = typed.filter(word => !FILLER.has(word));
  const words = (useful.length ? useful : typed).map(simplify);
  if (words.length && document.body.dataset.texts) ["bani.json", ...(words.length > 1 ? ["granth.json"] : [])].forEach(loadTexts); // the search also looks inside the Bani
  const items = bhajans.filter(item => {
    if (showFavorites && !(favorites.has(item.slug) && (!folder || inFolder(folder, item.slug)))) return false;
    if (!inSection(item) || (collection && item.collection !== collection)) return false;
    for (const [field, select] of Object.entries(filters)) {
      if (select.value && item[field] !== select.value) return false;
    }
    return !words.length || words.every(word => searchText(item).includes(word)) || inGranth(item, words);
  });
  const chosen = collection || words.length > 0 || Object.values(filters).some(select => select.value);
  showPlace();
  $("clearFilters").hidden = !chosen;
  // Without a search only the groups are listed, never hundreds of bhajans at once.
  const order = first === "pranami" ? ["pranami", "sewa", "bani", "granth", "others"] : ["others", "granth", "pranami", "sewa", "bani"];
  const heading = text => el("h3", "group-title", t(text));
  if (!showFavorites && !chosen && !part) {
    $("count").textContent = t(["bani", "granth"].includes(section) ? "{n} chapters" : "{n} bhajans", {n: items.length});
    grid.replaceChildren(...(section ? partRows(section) : order.flatMap(name => [heading(FOLDER_NAMES[name]), ...partRows(name)])));
    return;
  }
  $("count").textContent = t("Showing {n} of {m}", {n: items.length, m: bhajans.length});
  const folders = showFavorites && !folder && !chosen ? folderRows() : [];
  if (!items.length) {
    const emptyCollection = collection && !bhajans.some(item => inSection(item) && item.collection === collection);
    if (emptyCollection) {
      grid.replaceChildren(el("p", "empty", t("No bhajan here yet. If you know one, press + Add your bhajan.")));
      return;
    }
    grid.replaceChildren(...folders, el("p", "empty", t(showFavorites
      ? "No favourites here yet. Press ♡ Favourite on a bhajan to keep it."
      : "No bhajan matches. Try another spelling or clear the filters.")));
    return;
  }
  // One group for each folder; the headings appear only when more than one is listed.
  const groups = order
    .map(name => [name, items.filter(FOLDERS[name])])
    .map(([name, list], index, all) => [name, section ? (name === section ? list : []) : list.filter(item => !all.slice(0, index).some(([, before]) => before.includes(item)))])
    .filter(([, list]) => list.length);
  const several = groups.length > 1;
  const place = section && part && part !== ALL ? PARTS[section].find(entry => entry[1] === part)[2].place : null;
  if (place) groups[0][1].sort((a, b) => place(a) - place(b));
  else if (["bani", "granth"].includes(section)) groups[0][1].sort((a, b) => baniPlace(a) - baniPlace(b));
  if (place && section === "sewa" && !chosen && items.length > 1) folders.push(beginButton(groups[0][1]));
  grid.replaceChildren(...folders, ...groups.flatMap(([name, list]) => several ? [heading(FOLDER_NAMES[name]), ...list.map(card)] : list.map(card)));
}

// One of the four photos of Rajshyamaji for Pranami bhajans, always the same one for a bhajan; otherwise the picture of the god, if there is one.
function cardPicture(item) {
  const god = GODS.includes(item.deity) && PARTS.others.find(([, name]) => name === item.deity)[0];
  if (!isPranami(item) && !god) return el("b", "card-picture", "🙏");
  const photo = isPranami(item) ? `shyama-${[...item.slug].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 4 + 1}` : god;
  const picture = el("img", "card-picture");
  Object.assign(picture, {src: `static/img/${photo}.jpg`, alt: "", width: 56, height: 56, loading: "lazy"});
  return picture;
}

function card(item) {
  const box = el("article", "bhajan-card");
  box.append(cardPicture(item));
  const heading = el("h3");
  const link = el("a", "", item.title);
  link.href = `#bhajan/${encodeURIComponent(item.slug)}`;
  heading.append(link);
  box.append(heading, el("p", "muted", [bookName(item), item.title_en, t(item.category)].filter(Boolean).join(" · ")));
  if (item.waiting) box.append(el("span", "draft", t("Only you can see this")));
  const actions = el("div", "card-actions");
  const button = (text, action) => {
    const node = el("button", "small-btn", text);
    node.type = "button";
    node.addEventListener("click", action);
    actions.append(node);
    return node;
  };
  if (canPlay(item)) {
    const play = button(t("▶ Play"), () => openAndPlay(item));
    play.classList.add("sign");
    play.setAttribute("aria-label", `${t("▶ Play")}: ${item.title}`);
  }
  const fav = button(favText(item), () => {
    toggleFavorite(item);
    if (showFavorites) render(); else fav.textContent = favText(item);
  });
  fav.classList.add("sign");
  if (isAdmin && item.id) {
    if (!item.published) box.prepend(el("span", "draft", "Draft"));
    button("Edit", () => openEditor(item));
    button("Delete", () => removeBhajan(item));
  }
  box.append(actions);
  return box;
}

function openAndPlay(item) {
  if (!canPlay(item)) $("player").pause(); // a puja text without a song: the one before must not go on
  window.addEventListener("hashchange", () => { if (current === item && canPlay(item)) $("readerPlay").click(); }, {once: true});
  location.hash = `bhajan/${encodeURIComponent(item.slug)}`;
}

function toggleFavorite(item) {
  if (!favorites.delete(item.slug)) favorites.add(item.slug);
  else folderNames().forEach(name => putInFolder(name, item, false));
  saveFavorites();
}
// The folder itself stays when its last bhajan goes.
function putInFolder(name, item, put) {
  favorites.add(`${name}/`);
  if (put) favorites.add(item.slug).add(`${name}/${item.slug}`); else favorites.delete(`${name}/${item.slug}`);
}
function saveFavorites() {
  store("bhajansangrah_favorites", [...favorites]);
  document.dispatchEvent(new Event("favoriteschanged"));
}
window.bhajanCommunity = {
  show(items) {
    bhajans = bhajans.filter(item => !community.includes(item)).concat(items);
    items.forEach(item => { if (item.language === "Bhojpuri" && !item.collection) item.collection = "Bhojpuri"; });
    community = items;
    fillFilters();
    showFolders();
    render();
    syncReader();
  }
};
// Used by account.js to keep favourites in step with the signed-in account.
window.bhajanFavorites = {
  list: () => [...favorites],
  replace(slugs) {
    favorites.clear();
    slugs.forEach(slug => favorites.add(slug));
    store("bhajansangrah_favorites", slugs);
    if (current) $("readerFav").textContent = favText(current);
    if (bhajans.length) render();
  }
};

let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 150);
});
Object.values(filters).forEach(select => select.addEventListener("change", () => {
  fillFilters();
  render();
}));
function setShowFavorites(value) {
  showFavorites = value;
  $("favoritesToggle").setAttribute("aria-pressed", value);
  folder = "";
  if (value) section = part = "";
  fillFilters();
  render();
}
$("favoritesToggle").addEventListener("click", () => setShowFavorites(!showFavorites));
// Shows the whole library, or only what is asked for. The Android app opens its screens with this.
window.bhajanLibrary = (choice = {}) => {
  searchInput.value = "";
  collection = choice.collection || "";
  section = choice.section || "";
  part = choice.part || "";
  folder = "";
  Object.values(filters).forEach(select => { select.value = ""; });
  fillFilters();
  for (const [field, select] of Object.entries(filters)) select.value = choice[field] || "";
  setShowFavorites(Boolean(choice.favorites));
};
$("clearFilters").addEventListener("click", () => {
  const favourites = showFavorites;
  window.bhajanLibrary({section, part, favorites: favourites});
  if (!phoneApp) searchInput.focus(); // on phones this would open the keyboard
});

// ---------- Reader: the address (#bhajan/name) decides what is open ----------
function syncReader() {
  const match = location.hash.match(/^#bhajan\/(.+)$/);
  let slug = null;
  try { slug = match && decodeURIComponent(match[1]); } catch { /* malformed link */ }
  current = bhajans.find(item => item.slug === slug) || null;
  if (!current) {
    window.bhajanMusic?.show(null);
    if (reader.open) reader.close();
    return;
  }
  stopScroll();
  let place = queue.indexOf(current);
  if (place < 0) { // another bhajan was opened: the puja is over; a chapter of the Bani leads on to the next one
    queue = baniPlace(current) < NOT_BANI ? bhajans.filter(inBook(Math.floor(baniPlace(current) / 1000))).sort((a, b) => baniPlace(a) - baniPlace(b)) : [];
    place = queue.indexOf(current);
  }
  $("pujaNext").hidden = place < 0;
  $("pujaNext").textContent = place < queue.length - 1 ? `${t("Next")} → ${place + 1}/${queue.length}` : t("Finish 🙏");
  $("readerTitle").textContent = current.title;
  $("readerMeta").textContent = [current.title_en, metaText(current), current.author, singers.has(current.slug) && `🎤 ${singers.get(current.slug)}`].filter(Boolean).join(" · ");
  window.bhajanMusic?.show(current);
  showLyrics();
  $("readerMeaning").hidden = !current.meaning;
  $("readerMeaning").open = false;
  $("meaningText").textContent = current.meaning || "";
  $("readerFav").textContent = favText(current);
  setTextSize(0);
  if (!reader.open) reader.showModal();
  keepAwake();
  reader.scrollTop = 0;
}
function showLyrics() {
  if (current.later) loadTexts(current.later);
  const words = current.lyrics || t(current.later ? "The words are coming…" : "The words are not written here yet. Press the button above to listen."); // a song that is only on YouTube
  // In the Gita each verse is followed by its meaning in Nepali, in smaller letters.
  const show = (text, language) => roman && current.lyrics ? toRoman(text, language) : text;
  const blocks = words.split("\n\n");
  $("readerLyrics").replaceChildren(...(blocks.some(block => block.startsWith("अर्थ")) ? blocks : [words]).flatMap((block, index) =>
    [index ? "\n\n" : "", block.startsWith("अर्थ") ? el("span", "artha", show(block, "Nepali")) : show(block, current.language)]));
  $("romanToggle").textContent = t(roman ? "Original letters" : "In English letters");
}
$("romanToggle").addEventListener("click", () => {
  roman = !roman;
  store("bhajansangrah_roman", roman);
  showLyrics();
});
// ---------- Reading without touching: the words move by themselves and the screen stays on ----------
const SPEEDS = [8, 14, 22, 34, 50, 75]; // pixels a second
let speed = Math.min(5, Math.max(0, Number(load("bhajansangrah_speed", 2)) || 0));
let scrollFrame = 0;
function showScroll() {
  $("autoScroll").textContent = t(scrollFrame ? "❚❚ Stop moving" : "▼ Move by itself");
  $("autoScroll").setAttribute("aria-pressed", Boolean(scrollFrame));
}
function stopScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  showScroll();
}
function startScroll() {
  let position = reader.scrollTop;
  let before = performance.now();
  const step = now => {
    position += SPEEDS[speed] * Math.min(100, now - before) / 1000;
    before = now;
    reader.scrollTop = position;
    if (position >= reader.scrollHeight - reader.clientHeight) return stopScroll();
    scrollFrame = requestAnimationFrame(step);
  };
  scrollFrame = requestAnimationFrame(step);
  showScroll();
}
$("autoScroll").addEventListener("click", () => scrollFrame ? stopScroll() : startScroll());
function setSpeed(change) {
  speed = Math.min(SPEEDS.length - 1, Math.max(0, speed + change));
  store("bhajansangrah_speed", speed);
  $("scrollSlower").disabled = speed === 0;
  $("scrollFaster").disabled = speed === SPEEDS.length - 1;
}
$("scrollSlower").addEventListener("click", () => setSpeed(-1));
$("scrollFaster").addEventListener("click", () => setSpeed(1));
setSpeed(0);
// Moving the page by hand takes over at once.
for (const name of ["wheel", "touchmove"]) reader.addEventListener(name, () => scrollFrame && stopScroll(), {passive: true});
let awake = null;
async function keepAwake() {
  if (awake || !reader.open || !navigator.wakeLock || document.hidden) return;
  try {
    awake = await navigator.wakeLock.request("screen");
    awake.addEventListener("release", () => { awake = null; });
    if (!reader.open) awake.release(); // closed while we were asking
  } catch { /* battery saver: the screen follows the phone's own setting */ }
}
document.addEventListener("visibilitychange", keepAwake); // the phone lets go when the page is hidden
window.bhajanReader = {current: () => current};
function setTextSize(change) {
  textSize = Math.min(40, Math.max(14, textSize + change));
  $("readerLyrics").style.fontSize = `${textSize}px`;
  store("bhajansangrah_text_size", textSize);
}
function flash(button, text) {
  const original = button.dataset.label || (button.dataset.label = button.textContent);
  button.textContent = t(text);
  setTimeout(() => { button.textContent = original; }, 1800);
}
const phoneApp = window.BhajanApp; // only inside the Android app
// The phone's back button in the Android app: close whatever is open, or report false to leave.
window.bhajanBack = () => {
  const open = [...document.querySelectorAll("dialog[open]")].pop();
  if (open) open.close();
  return Boolean(open);
};
async function copy(button, text) {
  try {
    if (phoneApp) phoneApp.copy(text); else await navigator.clipboard.writeText(text);
    flash(button, "Copied");
  } catch {
    flash(button, "Could not copy");
  }
}
// The website shows one page at a time; the first one has only the four folders. The Android app has its own screens.
const VIEWS = ["library", "today", "listen", "about"];
let view = "home";
function showView() {
  if (phoneApp) return;
  const name = location.hash.slice(1);
  if (name.startsWith("bhajan/")) { // the reader opens over the page that is shown
    if (!document.body.dataset.view) view = "library";
  } else {
    const [page, folderName, group] = name.split("/").map(word => { try { return decodeURIComponent(word); } catch { return ""; } });
    const next = VIEWS.includes(page) ? page : "home";
    // Only a changed address opens another list; coming back from a bhajan keeps the search.
    if (next === "library" && ((folderName || "") !== section || (group || "") !== part)) {
      if (showFavorites && folderName) setShowFavorites(false);
      if (!showFavorites) choose(folderName, group);
    }
    if (next !== view) scrollTo({top: 0, behavior: "instant"});
    view = next;
  }
  document.body.dataset.view = view;
  document.querySelectorAll("nav a").forEach(link =>
    link.hash === `#${view}` ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current"));
}
showView();
window.addEventListener("hashchange", showView);
window.addEventListener("hashchange", syncReader);
reader.addEventListener("close", () => {
  window.bhajanMusic?.show(null);
  if (location.hash.startsWith("#bhajan/")) history.replaceState(null, "", `#${phoneApp || view !== "library" ? phoneApp ? "library" : view : placeHash()}`);
  current = null;
  queue = [];
  stopScroll();
  if (awake) awake.release();
  render();
});
$("textSmaller").addEventListener("click", () => setTextSize(-2));
$("textLarger").addEventListener("click", () => setTextSize(2));
$("readerFav").addEventListener("click", event => {
  toggleFavorite(current);
  event.currentTarget.textContent = favText(current);
});
$("readerFolder").addEventListener("click", () => openFolders(current));
$("copyLyrics").addEventListener("click", event => copy(event.currentTarget, `${current.title}\n\n${$("readerLyrics").textContent}`));
$("shareLink").addEventListener("click", async event => {
  const button = event.currentTarget;
  // An address inside the app is no use to other people, so share the words themselves.
  if (phoneApp) return phoneApp.share(`${current.title}\n\n${$("readerLyrics").textContent}\n\nBhajanSangrah`);
  // Library bhajans have their own page, which shows a proper title when shared.
  const url = current.community ? location.href : new URL(`bhajan/${current.slug}.html`, document.baseURI).href;
  if (!navigator.share) return copy(button, url);
  try { await navigator.share({title: current.title, url}); } catch { /* cancelled */ }
});
$("printLyrics").addEventListener("click", () => {
  if (phoneApp) phoneApp.print(current.title); else window.print();
});

document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
});
// Clicking outside closes the reader only: the admin form may hold unsaved text.
reader.addEventListener("click", event => {
  const box = reader.getBoundingClientRect();
  if (event.target === reader && (event.clientX < box.left || event.clientX > box.right
      || event.clientY < box.top || event.clientY > box.bottom)) reader.close();
});

// ---------- Admin ----------
async function api(method, path, body) {
  try {
    const response = await fetch(`api/admin/${path}`, {
      method,
      headers: body ? {"Content-Type": "application/json"} : {},
      body: body && JSON.stringify(body)
    });
    const data = await response.json();
    return {ok: response.ok, data, error: data.error || "Something went wrong."};
  } catch {
    return {ok: false, data: {}, error: "The server could not be reached."};
  }
}
async function checkAdmin() {
  const result = await api("GET", "status");
  isAdmin = result.data.logged_in === true;
  $("adminOpen").textContent = isAdmin ? "Add a bhajan" : "Admin login";
  $("loginPanel").hidden = isAdmin;
  $("adminPanel").hidden = !isAdmin;
}
function openEditor(item) {
  const form = $("bhajanForm");
  form.reset();
  editingId = item ? item.id : null;
  $("formHeading").textContent = item ? "Edit bhajan" : "Add a bhajan";
  $("saveMessage").textContent = "";
  if (item) {
    for (const name of ["title", "title_en", "deity", "author", "category", "language", "collection", "lyrics", "meaning"]) {
      form.elements[name].value = item[name] || "";
    }
    form.elements.published.checked = Boolean(item.published);
  }
  if (!adminDialog.open) adminDialog.showModal();
}
async function removeBhajan(item) {
  if (!confirm(`Delete "${item.title}" permanently?`)) return;
  const result = await api("DELETE", `bhajans/${item.id}`);
  if (!result.ok) alert(result.error);
  await loadBhajans();
}
if (adminDialog) {
  // Reopening keeps a half-written new bhajan, in case the form was closed by accident.
  $("adminOpen").addEventListener("click", () => {
    if (editingId) openEditor(null); else adminDialog.showModal();
  });
  $("newBhajan").addEventListener("click", () => openEditor(null));
  $("loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await api("POST", "login", Object.fromEntries(new FormData(form)));
    $("loginMessage").textContent = result.ok ? "" : result.error;
    if (!result.ok) return;
    form.reset();
    await checkAdmin();
    await loadBhajans();
  });
  $("bhajanForm").addEventListener("submit", async event => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    body.published = event.currentTarget.elements.published.checked;
    const result = editingId
      ? await api("PUT", `bhajans/${editingId}`, body)
      : await api("POST", "bhajans", body);
    if (result.ok) {
      openEditor(null);
      await loadBhajans();
    }
    $("saveMessage").textContent = result.ok ? "Saved." : result.error;
  });
  $("logoutButton").addEventListener("click", async () => {
    await api("POST", "logout");
    await checkAdmin();
    await loadBhajans();
  });
}

// Offline reading, on the published site only.
if (!adminDialog && !phoneApp && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

// A greeting and blessing, once each time somebody opens the site.
function welcome() {
  try {
    if (sessionStorage.getItem("bhajansangrah_welcomed")) return;
    sessionStorage.setItem("bhajansangrah_welcomed", "1");
  } catch { /* storage blocked: greet anyway */ }
  const asked = load("bhajansangrah_first", "") !== ""; // the question is asked until it is answered
  $("welcomeAsk").hidden = asked;
  $("welcomeClose").hidden = !asked;
  $("welcome").showModal();
}
$("welcome").addEventListener("click", event => { if (event.target === $("welcome")) $("welcome").close(); });

window.bhajanWelcome = welcome; // the Android app greets after signing in

window.bhajansReady = (async () => {
  const sharedLink = location.hash.startsWith("#bhajan/");
  if (!sharedLink && !phoneApp) welcome();
  if (adminDialog) await checkAdmin();
  await loadBhajans();
  syncReader();
  if (sharedLink) welcome(); // above the bhajan, which stays open behind it
})();
