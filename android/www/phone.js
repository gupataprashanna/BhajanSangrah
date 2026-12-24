// Turns the page into an app with five screens and buttons at the bottom.
// Without signing in, Home shows a few everyday things; everything else opens after signing in.
// build.sh adds this file to the Android app only; the website does not use it.
"use strict";
(() => {
  const WORDS = {
    "Home": ["होम", "गृहपृष्ठ"], "Bhajans": ["भजन", "भजन"], "Music": ["संगीत", "सङ्गीत"], "Favourites": ["पसंदीदा", "मनपर्ने"], "Profile": ["प्रोफ़ाइल", "प्रोफाइल"],
    "Pranam ji": ["प्रणाम जी", "प्रणाम जी"], "Sign in to open all bhajans, puja and music. It is free.": ["सभी भजन, पूजा और संगीत खोलने के लिए लॉग इन करें। यह निःशुल्क है।", "सबै भजन, पूजा र सङ्गीत खोल्न लग इन गर्नुहोस्। यो निःशुल्क छ।"],
    "Everyday prayers": ["रोज़ की प्रार्थनाएँ", "दैनिक प्रार्थना"], "Later": ["बाद में", "पछि"],
    "Sign in": ["लॉग इन", "लग इन"], "All bhajans, puja, music and favourites open after signing in. It is free.": ["सभी भजन, पूजा, संगीत और पसंदीदा लॉग इन के बाद खुलेंगे। यह निःशुल्क है।", "सबै भजन, पूजा, सङ्गीत र मनपर्ने लग इन गरेपछि खुल्छन्। यो निःशुल्क छ।"],
    "Connecting…": ["जुड़ रहा है…", "जोडिँदैछ…"], "Internet is needed to sign in the first time.": ["पहली बार लॉग इन के लिए इंटरनेट चाहिए।", "पहिलो पटक लग इन गर्न इन्टरनेट चाहिन्छ।"],
    "Try again": ["फिर कोशिश करें", "फेरि प्रयास गर्नुहोस्"], "Search": ["खोजें", "खोज्नुहोस्"], "Back": ["वापस", "फर्कनुहोस्"], "Share": ["भेजें", "पठाउनुहोस्"],
    "Pranami": ["प्रणामी", "प्रणामी"], "Aarti": ["आरती", "आरती"], "Chalisa": ["चालीसा", "चालीसा"], "Mantra": ["मंत्र", "मन्त्र"], "Hindi Krishna": ["हिन्दी कृष्ण", "हिन्दी कृष्ण"], "Bhojpuri": ["भोजपुरी", "भोजपुरी"],
    "Nepali": ["नेपाली", "नेपाली"], "Add bhajan": ["भजन जोड़ें", "भजन थप्नुहोस्"], "Language": ["भाषा", "भाषा"], "Shown first": ["पहले दिखे", "पहिले देखाउने"], "All Hindu deities": ["सभी देवी-देवता", "सबै देवीदेवता"],
    "Privacy": ["गोपनीयता", "गोपनीयता"], "Log out": ["लॉग आउट", "लग आउट"], "About this app": ["इस ऐप के बारे में", "यो एपबारे"], "Play or pause": ["चलाएँ या रोकें", "बजाउनुहोस् वा रोक्नुहोस्"],
    "Connect to the internet to change your account.": ["खाता बदलने के लिए इंटरनेट चालू करें।", "खाता बदल्न इन्टरनेट खोल्नुहोस्।"]
  };
  const column = ["hi", "ne"].indexOf(document.documentElement.lang);
  const say = text => (column >= 0 && WORDS[text] ? WORDS[text][column] : text);
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (tag === "button") node.type = "button";
    return node;
  };
  const icon = path => {
    const box = make("span");
    box.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`; // only the fixed drawings below
    return box;
  };
  const DRAW = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    library: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zm0 0v14"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    favourites: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    share: '<circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="5" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M8 11l8-5M8 13l8 5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4l13 8-13 8z"/>'
  };
  const MEMBER = "bhajansangrah_member"; // the name of the person signed in, so the app also opens without internet
  const memory = {
    get() { try { return localStorage.getItem(MEMBER); } catch { return null; } },
    set(name) { try { name === null ? localStorage.removeItem(MEMBER) : localStorage.setItem(MEMBER, name); } catch { /* storage blocked */ } }
  };
  const main = document.querySelector("main");
  let known = false; // true once the account service has answered

  // ---------- Bars ----------
  const bar = make("header", "app-bar");
  const logo = make("img");
  Object.assign(logo, {src: "static/img/logo-small.jpg", alt: "", width: 38, height: 38});
  const title = make("h1");
  const find = make("button", "icon-btn");
  find.append(icon(DRAW.search));
  find.setAttribute("aria-label", say("Search"));
  find.addEventListener("click", () => { open("library"); $("searchInput").focus(); });
  const signIn = make("button", "gold-btn guest-only", say("Sign in"));
  signIn.addEventListener("click", () => ask());
  bar.append(logo, title, find, signIn);
  document.body.prepend(bar);

  const tabs = make("nav", "tabs");
  tabs.setAttribute("aria-label", "Main");
  const SCREENS = {home: "Home", library: "Bhajans", music: "Music", favourites: "Favourites", profile: "Profile"};
  for (const [name, text] of Object.entries(SCREENS)) {
    const button = make("button");
    button.dataset.tab = name;
    button.append(icon(DRAW[name]), say(text));
    button.addEventListener("click", () => open(name));
    tabs.append(button);
  }
  document.body.append(tabs);

  // ---------- Home: quick choices ----------
  const tiles = make("section", "section on-home");
  const grid = make("div", "tiles");
  for (const [sign, text, choice] of [["🙏", "Pranami", {section: "pranami"}], ["🪔", "Aarti", {category: "Aarti"}],
    ["📿", "Chalisa", {category: "Chalisa"}], ["ॐ", "Mantra", {category: "Mantra"}], ["🦚", "Hindi Krishna", {collection: "Hindi Krishna bhajans"}],
    ["🏔️", "Nepali", {language: "Nepali"}], ["🎶", "Bhojpuri", {collection: "Bhojpuri"}], ["+", "Add bhajan", null]]) {
    const button = make("button");
    button.append(make("b", "", sign), say(text));
    button.addEventListener("click", () => choice ? open("library", choice) : known && !guest() ? $("submitOpen").click() : open("profile"));
    grid.append(button);
  }
  tiles.append(grid);
  $("today").classList.add("on-home");
  $("today").before(tiles);

  // What everybody can read without signing in, besides the bhajan of the day.
  const EVERYDAY = ["mangal-aarti-sukh-ko-nidhan", "hare-krishna-mahamantra", "gayatri-mantra", "vakratunda-mahakaya", "om-jai-jagdish-hare", "hanuman-chalisa"];
  const everyday = make("section", "section on-home guest-only everyday");
  const prayers = make("div");
  const invite = make("div", "invite");
  const inviteButton = make("button", "gold-btn", say("Sign in"));
  inviteButton.addEventListener("click", () => ask());
  invite.append(make("p", "", `🔒 ${say("All bhajans, puja, music and favourites open after signing in. It is free.")}`), inviteButton);
  everyday.append(make("h2", "", say("Everyday prayers")), prayers, invite);
  tiles.before(everyday);
  window.bhajansReady.then(() => {
    prayers.replaceChildren(...EVERYDAY.map(slug => bhajans.find(item => item.slug === slug)).filter(Boolean).map(item => {
      const row = make("a", "", item.title);
      row.href = `#bhajan/${item.slug}`;
      return row;
    }));
  });

  // ---------- Sign-in screen and profile, made from the account window of the website ----------
  $("signedOut").hidden = true; // until the account service answers
  const gate = make("section");
  gate.id = "gate";
  const photo = make("img");
  Object.assign(photo, {src: "static/img/logo.jpg", alt: "Shri Raj Shyamaji", width: 84, height: 84});
  const wait = make("div", "wait");
  const waitText = make("p", "", say("Connecting…"));
  const again = make("button", "gold-btn", say("Try again"));
  again.hidden = true;
  again.addEventListener("click", () => location.reload());
  wait.append(waitText, again);
  const gateLanguage = make("select");
  const later = make("button", "small-btn later", `← ${say("Later")}`);
  later.addEventListener("click", () => open("home"));
  gate.append(later, photo, make("h1", "", `🙏 ${say("Pranam ji")}`), make("p", "", say("Sign in to open all bhajans, puja and music. It is free.")), wait, $("signedOut"), gateLanguage);

  const profile = make("section", "section");
  profile.id = "profile";
  const who = make("div", "who");
  const letter = make("b");
  const whoName = make("strong");
  who.append(letter, whoName);
  const offline = make("p", "muted", say("Connect to the internet to change your account."));
  const rows = make("div", "rows");
  const languageRow = make("label", "", say("Language"));
  const language = $("languageSelect");
  gateLanguage.setAttribute("aria-label", say("Language"));
  gateLanguage.append(...[...language.options].map(option => option.cloneNode(true)));
  gateLanguage.value = language.value;
  gateLanguage.style.marginTop = "18px";
  gateLanguage.addEventListener("change", () => {
    language.value = gateLanguage.value;
    language.dispatchEvent(new Event("change"));
  });
  languageRow.append(language);
  const firstRow = make("button");
  const showFirst = () => {
    const others = document.querySelector("#firstSwitch").dataset.shown === "others";
    firstRow.replaceChildren(say("Shown first"), make("strong", "gold", say(others ? "All Hindu deities" : "Pranami")));
  };
  firstRow.addEventListener("click", () => { $("firstSwitch").click(); showFirst(); });
  const privacy = make("a", "", say("Privacy"));
  privacy.href = "privacy.html";
  privacy.append(make("span", "muted", "›"));
  rows.append(languageRow, firstRow, privacy);
  const about = make("details", "more");
  about.append(make("summary", "", say("About this app")));
  const aboutText = make("div", "about-text");
  aboutText.append(...document.querySelectorAll("#about > p"), document.querySelector("footer .creator"), make("p", "", "© BhajanSangrah · Prashanna Gupta"));
  about.append(aboutText);
  const exit = make("button", "outline-btn exit", say("Log out"));
  exit.addEventListener("click", () => $("signOut").click());
  profile.append(who, offline, $("signedIn"), rows, about, exit, $("deleteAccount")); // deleting stays far from the other buttons
  main.append(gate, profile);
  const message = $("accountMessage");
  // The website opens a window for the account; here it is a screen.
  const account = $("accountDialog");
  account.showModal = () => {};
  account.close = () => {};

  // ---------- Small player ----------
  const player = $("player");
  const mini = make("div", "mini");
  mini.hidden = true;
  const cover = make("img");
  Object.assign(cover, {src: "static/img/krishna.jpg", alt: "", width: 44, height: 44});
  const song = make("strong");
  const toggle = make("button", "icon-btn");
  toggle.setAttribute("aria-label", say("Play or pause"));
  toggle.addEventListener("click", () => player.paused ? player.play().catch(() => {}) : player.pause());
  mini.append(cover, song, toggle);
  document.body.append(mini);
  const showMini = () => {
    const card = [...document.querySelectorAll("[data-song]")].find(button => player.src.endsWith(button.dataset.song));
    mini.hidden = !card;
    document.body.classList.toggle("playing", Boolean(card));
    if (card) song.textContent = card.closest(".song").querySelector("h2").textContent;
    toggle.replaceChildren(icon(player.paused ? DRAW.play : DRAW.pause));
  };
  player.addEventListener("play", showMini);
  player.addEventListener("pause", showMini);

  // ---------- Reading screen ----------
  const back = document.querySelector("#reader .back");
  back.replaceChildren(icon(DRAW.back));
  back.setAttribute("aria-label", say("Back"));
  $("shareLink").replaceChildren(icon(DRAW.share));
  $("shareLink").setAttribute("aria-label", say("Share"));

  // ---------- Moving between screens ----------
  let screen = "";
  let wanted = []; // what a guest tried to open; it opens after signing in
  const guest = () => memory.get() === null;
  function ask(...what) {
    wanted = what;
    show("gate");
  }
  function open(name, choice) {
    if (guest() && name !== "home") return ask(name, choice);
    show(name);
    if (name === "library" || name === "favourites") window.bhajanLibrary({favorites: name === "favourites", ...choice});
    if (name === "profile") {
      showFirst();
      if (!$("signedIn").hidden) $("accountOpen").click(); // loads the person's own bhajans
    }
  }
  function show(name) {
    screen = name;
    document.body.dataset.screen = name;
    document.body.classList.toggle("guest", guest());
    title.textContent = name === "home" ? `${say("Pranam ji")} ${memory.get() || ""}` : say(SCREENS[name] || "");
    logo.hidden = name !== "home";
    find.hidden = name === "library" || name === "profile";
    tabs.querySelectorAll("button").forEach(button =>
      button.dataset.tab === name ? button.setAttribute("aria-current", "page") : button.removeAttribute("aria-current"));
    (name === "gate" ? gate : profile).append(message);
    scrollTo(0, 0);
  }
  const closeWindow = window.bhajanBack;
  window.bhajanBack = () => {
    if (closeWindow()) return true;
    if (screen === "home") return false;
    open("home");
    return true;
  };
  function enter(name) {
    memory.set(name);
    whoName.textContent = name;
    letter.textContent = [...name][0]?.toUpperCase() || "🙏";
    if (document.body.classList.contains("guest")) {
      if (wanted.length) open(...wanted); else show("home");
      wanted = [];
      window.bhajanWelcome(); // greets, and asks once what to show first
    } else if (screen === "home" || !screen) show("home");
  }
  let signUpShown = false;
  document.addEventListener("accountchanged", event => {
    known = true;
    const name = event.detail.name;
    offline.hidden = true;
    wait.hidden = true;
    if (name !== null) return enter(name);
    const wasMember = !guest();
    if (!wasMember && signUpShown) return;
    signUpShown = true;
    memory.set(null);
    if (!wasMember) return $("signUpTop").click(); // people new to the app see "Create your account" first
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    player.pause();
    player.removeAttribute("src");
    showMini();
    $("accountOpen").click();
    show("gate");
  });
  document.addEventListener("accountfailed", () => {
    if (known) return;
    waitText.textContent = say("Internet is needed to sign in the first time.");
    again.hidden = false;
  });

  if (memory.get() !== null) enter(memory.get()); else show("home");
})();
