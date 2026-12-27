// Turns the page into an app with five screens and buttons at the bottom.
// Without signing in, Home shows a few everyday things; everything else opens after signing in.
// build.sh adds this file to the Android app only; the website does not use it.
"use strict";
(() => {
  const WORDS = {
    "Home": ["होम", "गृहपृष्ठ"], "Bhajans": ["भजन", "भजन"], "Music": ["संगीत", "सङ्गीत"], "Favourites": ["पसंदीदा", "मनपर्ने"], "Profile": ["प्रोफ़ाइल", "प्रोफाइल"],
    "Pranam ji": ["प्रणाम जी", "प्रणाम जी"], "Sign in to open all bhajans, puja and music. It is free.": ["सभी भजन, पूजा और संगीत खोलने के लिए लॉग इन करें। यह निःशुल्क है।", "सबै भजन, पूजा र सङ्गीत खोल्न लग इन गर्नुहोस्। यो निःशुल्क छ।"],
    "Everyday prayers": ["रोज़ की प्रार्थनाएँ", "दैनिक प्रार्थना"], "Later": ["बाद में", "पछि"],
    "Menu": ["मेनू", "मेनु"], "Close": ["बंद करें", "बन्द गर्नुहोस्"], "Create account": ["खाता बनाएँ", "खाता खोल्नुहोस्"], "Sign in": ["लॉग इन", "लग इन"], "My account": ["मेरा खाता", "मेरो खाता"],
    "Account": ["खाता", "खाता"], "Settings": ["सेटिंग", "सेटिङ"], "Information": ["जानकारी", "जानकारी"], "Sources": ["स्रोत", "स्रोत"],
    "Everyday prayers, the bhajan of the day and the festivals are open to everyone. All bhajans, puja, music and favourites open after signing in. It is free, and you can add your own bhajans.":
      ["रोज़ की प्रार्थनाएँ, आज का भजन और पर्व सबके लिए खुले हैं। सभी भजन, पूजा, संगीत और पसंदीदा लॉग इन के बाद खुलते हैं। यह निःशुल्क है, और आप अपने भजन भी जोड़ सकते हैं।",
        "दैनिक प्रार्थना, आजको भजन र पर्व सबैका लागि खुला छन्। सबै भजन, पूजा, सङ्गीत र मनपर्ने लग इन गरेपछि खुल्छन्। यो निःशुल्क छ, र तपाईं आफ्नो भजन पनि थप्न सक्नुहुन्छ।"],
    "Connecting…": ["जुड़ रहा है…", "जोडिँदैछ…"], "Internet is needed to sign in the first time.": ["पहली बार लॉग इन के लिए इंटरनेट चाहिए।", "पहिलो पटक लग इन गर्न इन्टरनेट चाहिन्छ।"],
    "Try again": ["फिर कोशिश करें", "फेरि प्रयास गर्नुहोस्"], "Search": ["खोजें", "खोज्नुहोस्"], "Back": ["वापस", "फर्कनुहोस्"], "Share": ["भेजें", "पठाउनुहोस्"],
    "Pranami": ["प्रणामी", "प्रणामी"], "Aarti": ["आरती", "आरती"], "Chalisa": ["चालीसा", "चालीसा"], "Mantra": ["मंत्र", "मन्त्र"], "Hindi Krishna": ["हिन्दी कृष्ण", "हिन्दी कृष्ण"], "Bhojpuri": ["भोजपुरी", "भोजपुरी"],
    "Nepali": ["नेपाली", "नेपाली"], "Add bhajan": ["भजन जोड़ें", "भजन थप्नुहोस्"], "Language": ["भाषा", "भाषा"], "Shown first": ["पहले दिखे", "पहिले देखाउने"], "All Hindu deities": ["सभी देवी-देवता", "सबै देवीदेवता"],
    "Privacy": ["गोपनीयता", "गोपनीयता"], "Log out": ["लॉग आउट", "लग आउट"], "About this app": ["इस ऐप के बारे में", "यो एपबारे"], "Play or pause": ["चलाएँ या रोकें", "बजाउनुहोस् वा रोक्नुहोस्"],
    "Reminders": ["याद दिलाना", "सम्झाउने घण्टी"], "Morning prayer": ["सुबह की प्रार्थना", "बिहानको प्रार्थना"], "Evening prayer": ["शाम की प्रार्थना", "साँझको प्रार्थना"],
    "Festivals, one day before": ["पर्व, एक दिन पहले", "पर्व, एक दिन अघि"], "Time": ["समय", "समय"],
    "The phone reminds you every day. It works without internet.": ["फ़ोन रोज़ याद दिलाएगा। इंटरनेट की ज़रूरत नहीं है।", "फोनले हरेक दिन सम्झाउँछ। इन्टरनेट चाहिँदैन।"],
    "Now a reminder can come up to 1 hour late. To get it at the right minute, allow it in the phone settings.":
      ["अभी याद 1 घंटे तक देर से आ सकती है। ठीक समय पर पाने के लिए फ़ोन की सेटिंग में अनुमति दें।", "अहिले सूचना 1 घण्टासम्म ढिलो आउन सक्छ। ठीक समयमा पाउन फोनको सेटिङमा अनुमति दिनुहोस्।"],
    "Notifications are off for this app, so reminders cannot come.": ["इस ऐप की सूचनाएँ बंद हैं, इसलिए याद नहीं दिला सकते।", "यो एपको सूचना बन्द छ, त्यसैले सम्झाउन सकिँदैन।"],
    "Open phone settings": ["फ़ोन की सेटिंग खोलें", "फोनको सेटिङ खोल्नुहोस्"], "Done": ["ठीक है", "भयो"],
    "It is time for prayer": ["प्रार्थना का समय हो गया", "प्रार्थनाको समय भयो"], "Tomorrow": ["कल", "भोलि"],
    "Update app": ["ऐप अपडेट करें", "एप अपडेट गर्नुहोस्"], "App version": ["ऐप का वर्शन", "एपको संस्करण"], "Newest": ["सबसे नया", "सबैभन्दा नयाँ"], "Update": ["अपडेट करें", "अपडेट गर्नुहोस्"],
    "A new version of the app is ready": ["ऐप का नया वर्शन आ गया है", "एपको नयाँ संस्करण आयो"], "Download": ["डाउनलोड करें", "डाउनलोड गर्नुहोस्"],
    "Updating the app…": ["ऐप अपडेट हो रहा है…", "एप अपडेट हुँदैछ…"], "It takes a few seconds. Please keep the internet on.": ["कुछ सेकंड लगेंगे। इंटरनेट चालू रखें।", "केही सेकेन्ड लाग्छ। इन्टरनेट खुला राख्नुहोस्।"],
    "The update did not work. Check the internet and try again.": ["अपडेट नहीं हुआ। इंटरनेट देखें और फिर कोशिश करें।", "अपडेट भएन। इन्टरनेट हेरेर फेरि प्रयास गर्नुहोस्।"],
    "My bhajans": ["मेरे भजन", "मेरा भजन"], "Favourites and folders": ["पसंदीदा और फ़ोल्डर", "मनपर्ने र फोल्डर"], "Search a bhajan": ["भजन खोजें", "भजन खोज्नुहोस्"],
    "Letter size": ["अक्षर का आकार", "अक्षरको आकार"], "Smaller letters": ["छोटे अक्षर", "साना अक्षर"], "Larger letters": ["बड़े अक्षर", "ठूला अक्षर"],
    "Our website": ["हमारी वेबसाइट", "हाम्रो वेबसाइट"],
    "Share this app": ["यह ऐप भेजें", "यो एप पठाउनुहोस्"],
    "BhajanSangrah: free bhajans, aarti and chalisa. It opens without internet.":
      ["भजन संग्रह: निःशुल्क भजन, आरती और चालीसा। बिना इंटरनेट भी खुलता है।", "भजन संग्रह: निःशुल्क भजन, आरती र चालीसा। इन्टरनेट बिना पनि खुल्छ।"],
    "Puja, jap and festivals": ["पूजा, जप और पर्व", "पूजा, जप र पर्व"],
    "You have the newest app ✓": ["आपका ऐप सबसे नया है ✓", "तपाईंको एप सबैभन्दा नयाँ छ ✓"],
    "No internet. Everything still opens.": ["इंटरनेट नहीं है। फिर भी सब खुलता है।", "इन्टरनेट छैन। तर सबै खुल्छ।"],
    "The app is updated ✓": ["ऐप अपडेट हो गया ✓", "एप अपडेट भयो ✓"],
    "Press Download. Your browser opens.": ["“डाउनलोड करें” दबाएँ। ब्राउज़र खुलेगा।", "“डाउनलोड गर्नुहोस्” थिच्नुहोस्। ब्राउजर खुल्छ।"],
    "When it is finished, open the file BhajanSangrah.apk.": ["पूरा होने पर BhajanSangrah.apk फ़ाइल खोलें।", "सकिएपछि BhajanSangrah.apk फाइल खोल्नुहोस्।"],
    "Press Update or Install.": ["Update या Install दबाएँ।", "Update वा Install थिच्नुहोस्।"],
    "Do not remove the old app. Your account and favourites stay.": ["पुराना ऐप न हटाएँ। आपका खाता और पसंदीदा भजन बने रहेंगे।", "पुरानो एप नहटाउनुहोस्। तपाईंको खाता र मनपर्ने भजन रहिरहन्छन्।"],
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
    puja: '<path d="M12 3c2 2.500 2 4 0 6-2-2-2-3.500 0-6zM3 12h18c-1 5-4 7-9 7s-8-2-9-7z"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    library: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zm0 0v14"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    favourites: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    letters: '<path d="M3 19l5-13 5 13M5 15h6M15 19l3-8 3 8M16 16.500h4"/>',
    share: '<circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="5" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M8 11l8-5M8 13l8 5"/>',
    menu: '<circle cx="12" cy="5" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="12" cy="19" r="1.300"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    add: '<path d="M12 5v14M5 12h14"/>', enter: '<path d="M11 4h8v16h-8M4 12h10M10 8l4 4-4 4"/>', leave: '<path d="M13 4H5v16h8M10 12h10M16 8l4 4-4 4"/>',
    language: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', first: '<path d="M7 4v16M3 8l4-4 4 4M14 7h7M14 12h5M14 17h3"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.500"/>', privacy: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    bell: '<path d="M12 3a6 6 0 0 0-6 6v5l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 20h4"/>', update: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4l13 8-13 8z"/>'
  };
  const SITE = "https://gupataprashanna.github.io/BhajanSangrah/";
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
  const dots = make("button", "icon-btn");
  dots.append(icon(DRAW.menu));
  dots.setAttribute("aria-label", say("Menu"));
  const up = make("button", "icon-btn");
  up.append(icon(DRAW.back));
  up.setAttribute("aria-label", say("Back"));
  up.hidden = true;
  up.addEventListener("click", () => window.bhajanBack());
  bar.append(logo, up, title, find, dots);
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

  // ---------- Home: the four folders, then puja, jap and festivals. The screen "today" has these and also "My daily puja" and the bhajan of the day ----------
  $("today").classList.add("on-today", "on-home");
  $("folders").classList.add("on-home");
  $("today").before($("folders"));
  window.bhajanFolder = name => open("library", {section: name});

  // What everybody can read without signing in, besides the bhajan of the day.
  const EVERYDAY = ["mangal-aarti-sukh-ko-nidhan", "hare-krishna-mahamantra", "gayatri-mantra", "vakratunda-mahakaya", "om-jai-jagdish-hare", "hanuman-chalisa"];
  const everyday = make("section", "section on-today on-home guest-only everyday");
  const prayers = make("div");
  everyday.append(make("h2", "", say("Everyday prayers")), prayers);
  $("today").before(everyday);
  window.bhajansReady.then(() => {
    prayers.replaceChildren(...EVERYDAY.map(slug => bhajans.find(item => item.slug === slug)).filter(Boolean).map(item => {
      const row = make("a");
      row.append(cardPicture(item), item.title);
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
  profile.append(who, offline, $("signedIn"), $("deleteAccount")); // deleting stays far from the other buttons

  // ---------- About ----------
  const about = make("section", "section");
  about.id = "aboutApp";
  const [created, purpose, , mistakes, ...sources] = document.querySelectorAll("#about > p"); // the third is about the website
  const card = (heading, ...parts) => {
    const box = make("article", "today-card");
    box.append(make("h2", "", say(heading)), ...parts);
    about.append(box);
  };
  card("About this app", purpose, mistakes);
  card("Account", make("p", "", say("Everyday prayers, the bhajan of the day and the festivals are open to everyone. All bhajans, puja, music and favourites open after signing in. It is free, and you can add your own bhajans.")));
  card("Sources", ...sources);
  created.classList.add("made-by");
  about.append(created, make("p", "made-by", "© BhajanSangrah · Prashanna Gupta"));

  // ---------- Side menu behind the three dots ----------
  const menu = make("dialog", "drawer");
  menu.setAttribute("aria-label", say("Menu"));
  const menuTop = make("div", "drawer-top");
  const menuPhoto = make("img");
  Object.assign(menuPhoto, {src: "static/img/logo-small.jpg", alt: "", width: 54, height: 54});
  const menuName = make("strong");
  const shut = make("button", "icon-btn");
  shut.append(icon(DRAW.close));
  shut.setAttribute("aria-label", say("Close"));
  shut.addEventListener("click", () => menu.close());
  menuTop.append(menuPhoto, menuName, shut);
  menu.append(menuTop);
  const group = heading => menu.append(make("h3", "", say(heading)));
  const row = (drawing, text, action, className = "") => {
    const button = make("button", `row ${className}`);
    button.append(icon(DRAW[drawing]), make("span", "words", say(text)));
    button.addEventListener("click", () => { menu.close(); action(); });
    menu.append(button);
    return button;
  };
  row("puja", "Puja, jap and festivals", () => open("today"));
  group("My bhajans");
  row("favourites", "Favourites and folders", () => open("favourites"));
  row("search", "Search a bhajan", () => find.click());
  group("Account");
  row("add", "Create account", () => { $("signUpTop").click(); ask(); }, "guest-only main-row");
  row("enter", "Sign in", () => { $("accountOpen").click(); ask(); }, "guest-only");
  row("profile", "My account", () => open("profile"), "member-only someone-only");
  row("add", "Add bhajan", () => {
    if (!known) return nobody() ? ask() : open("profile"); // both say that the internet is needed
    $("submitOpen").click();
    if (nobody()) ask(); // the form opens by itself after signing in
  });
  group("Settings");
  const language = $("languageSelect");
  gateLanguage.setAttribute("aria-label", say("Language"));
  gateLanguage.append(...[...language.options].map(option => option.cloneNode(true)));
  gateLanguage.value = language.value;
  gateLanguage.style.marginTop = "18px";
  gateLanguage.addEventListener("change", () => {
    language.value = gateLanguage.value;
    language.dispatchEvent(new Event("change"));
  });
  const languageRow = make("label", "row");
  languageRow.append(icon(DRAW.language), make("span", "words", say("Language")), language);
  menu.append(languageRow);
  const sizeRow = make("div", "row");
  const sizeButton = (sign, change, name) => {
    const button = make("button", "small-btn", sign);
    button.setAttribute("aria-label", say(name));
    button.addEventListener("click", () => { setTextSize(change); sizeValue.textContent = textSize; });
    return button;
  };
  const sizeValue = make("strong", "gold", textSize);
  sizeRow.append(icon(DRAW.letters), make("span", "words", say("Letter size")), sizeButton("A−", -2, "Smaller letters"), sizeValue, sizeButton("A+", 2, "Larger letters"));
  menu.append(sizeRow);
  const firstValue = make("strong", "gold");
  const showFirst = () => { firstValue.textContent = say($("firstSwitch").dataset.shown === "others" ? "All Hindu deities" : "Pranami"); };
  const firstRow = make("button", "row");
  firstRow.append(icon(DRAW.first), make("span", "words", say("Shown first")), firstValue);
  firstRow.addEventListener("click", () => { $("firstSwitch").click(); showFirst(); }); // the menu stays, so the change is seen
  menu.append(firstRow);
  if (window.BhajanApp?.remind) row("bell", "Reminders", () => openReminders());
  group("Information");
  row("share", "Share this app", () => window.BhajanApp.share(`🙏 ${say("BhajanSangrah: free bhajans, aarti and chalisa. It opens without internet.")}\n${SITE}`));
  row("language", "Our website", () => { location.href = SITE; }); // MainActivity hands it to the browser
  row("about", "About this app", () => open("about"));
  row("privacy", "Privacy", () => { location.href = "privacy.html"; });
  const versionRow = make("button", "row"); // a press looks for a new version
  const versionState = make("strong", "gold");
  versionRow.append(icon(DRAW.update), make("span", "words", say("App version")), versionState);
  versionRow.addEventListener("click", () => { menu.close(); refresh(); });
  menu.append(versionRow);
  row("leave", "Log out", () => $("signOut").click(), "member-only someone-only");
  menu.addEventListener("click", event => { if (event.target === menu) menu.close(); }); // a tap beside the menu
  document.body.append(menu);
  dots.addEventListener("click", () => {
    showFirst();
    sizeValue.textContent = textSize;
    menuName.textContent = memory.get() || say("Pranam ji");
    menu.showModal();
  });
  main.append(gate, profile, about);

  // ---------- Reminders for prayer and festivals; Reminder.java keeps the times ----------
  const REMIND = "bhajansangrah_reminders";
  const chosen = {morning: {on: false, time: "05:30"}, evening: {on: false, time: "18:30"}, festival: {on: false}, ...load(REMIND, {})};
  const reminders = make("dialog", "steps reminders");
  const blocked = make("div", "blocked");
  const allow = make("button", "outline-btn", say("Open phone settings"));
  allow.addEventListener("click", () => window.BhajanApp.notifySettings());
  blocked.append(make("p", "", say("Notifications are off for this app, so reminders cannot come.")), allow);
  const late = make("div", "blocked late");
  const exact = make("button", "outline-btn", say("Open phone settings"));
  exact.addEventListener("click", () => window.BhajanApp.onTimeSettings());
  late.append(make("p", "", say("Now a reminder can come up to 1 hour late. To get it at the right minute, allow it in the phone settings.")), exact);
  window.bhajanNotify = () => {
    const none = !Object.values(chosen).some(item => item.on);
    blocked.hidden = none || window.BhajanApp.mayNotify();
    late.hidden = none || !blocked.hidden || window.BhajanApp.onTime(); // one thing at a time
  };
  function remind(ask) {
    const others = $("firstSwitch").dataset.shown === "others";
    const prayer = (id, item, slug) => {
      const [hours, minutes] = item.time.split(":").map(Number);
      const name = bhajans.find(bhajan => bhajan.slug === slug)?.title || "";
      return {id, minute: hours * 60 + minutes, title: `🙏 ${say("It is time for prayer")}`, text: name, open: slug};
    };
    const list = [];
    if (chosen.morning.on) list.push(prayer(1, chosen.morning, others ? "gayatri-mantra" : "mangal-aarti-sukh-ko-nidhan"));
    if (chosen.evening.on) list.push(prayer(2, chosen.evening, others ? "om-jai-jagdish-hare" : guest() ? "hare-krishna-mahamantra" : "sandhya-sumiran"));
    if (chosen.festival.on) {
      const dates = {};
      for (const day of window.FESTIVALS) {
        if (others && day.pranami) continue;
        dates[day.date] = dates[day.date] ? `${dates[day.date]}, ${t(day.name)}` : t(day.name);
      }
      list.push({id: 3, minute: 18 * 60, text: say("Tomorrow"), dates});
    }
    window.BhajanApp.remind(JSON.stringify(list), ask);
    window.bhajanNotify();
  }
  function reminderRow(name, text) {
    const line = make("div", "reminder");
    const label = make("label");
    const box = make("input");
    box.type = "checkbox";
    box.checked = chosen[name].on;
    label.append(box, make("span", "", say(text)));
    line.append(label);
    const save = ask => { store(REMIND, chosen); remind(ask); };
    box.addEventListener("change", () => { chosen[name].on = box.checked; save(box.checked); });
    if (chosen[name].time) {
      const time = make("input");
      time.type = "time";
      time.required = true; // no "clear" button
      time.value = chosen[name].time;
      time.setAttribute("aria-label", `${say(text)}: ${say("Time")}`);
      time.addEventListener("change", () => {
        if (!time.value) { time.value = chosen[name].time; return; }
        chosen[name].time = time.value;
        save(false);
      });
      line.append(time);
    }
    return line;
  }
  const doneButton = make("button", "gold-btn", say("Done"));
  doneButton.addEventListener("click", () => reminders.close());
  reminders.append(make("h2", "", say("Reminders")), reminderRow("morning", "Morning prayer"), reminderRow("evening", "Evening prayer"),
    reminderRow("festival", "Festivals, one day before"),
    make("p", "muted", say("The phone reminds you every day. It works without internet.")), blocked, late, doneButton);
  document.body.append(reminders);
  function openReminders() {
    window.bhajanNotify();
    reminders.showModal();
  }
  if (window.BhajanApp?.remind) {
    // Each opening renews the words, the language and the festival dates.
    window.bhajansReady.then(() => { if (Object.values(chosen).some(item => item.on)) remind(false); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) window.bhajanNotify(); });
  }

  // ---------- Telling people about a new version ----------
  // static/app.json on the website holds the number of the newest version and what is new in it.
  const DOWNLOAD = "https://github.com/gupataprashanna/BhajanSangrah/releases/latest/download/BhajanSangrah.apk";
  const version = window.BhajanApp?.version?.() || 0;
  versionState.textContent = `1.${version}`;
  const news = make("p");
  const steps = make("dialog", "steps");
  const stepList = make("ol");
  stepList.append(...["Press Download. Your browser opens.", "When it is finished, open the file BhajanSangrah.apk.", "Press Update or Install."]
    .map(text => make("li", "", say(text))));
  const stepButtons = make("div", "card-actions");
  const download = make("button", "gold-btn", say("Download"));
  download.addEventListener("click", () => { steps.close(); location.href = DOWNLOAD; }); // MainActivity hands it to the browser
  const notNow = make("button", "outline-btn", say("Later"));
  notNow.addEventListener("click", () => steps.close());
  stepButtons.append(download, notNow);
  steps.append(make("h2", "", say("A new version of the app is ready")), news, stepList, make("p", "", say("Do not remove the old app. Your account and favourites stay.")), stepButtons);
  document.body.append(steps);
  // Most updates are only new pages: the app fetches them itself and nothing has to be installed.
  const UPDATED = "bhajansangrah_updated";
  let newest = null;
  const working = make("dialog", "steps working");
  const workingTitle = make("h2");
  const workingText = make("p");
  const workingClose = make("button", "gold-btn", say("Close"));
  workingClose.addEventListener("click", () => working.close());
  working.addEventListener("cancel", event => { if (workingClose.hidden) event.preventDefault(); });
  working.append(workingTitle, workingText, workingClose);
  document.body.append(working);
  const bySelf = () => Boolean(window.BhajanApp.update) && (newest.native || 0) <= window.BhajanApp.build();
  let busy = false; // new pages are on their way
  function fetchPages() {
    if (busy) return;
    busy = true;
    store(UPDATED, {version: newest.version});
    window.BhajanApp.update(newest.version); // opens the new pages, or calls bhajanUpdateFailed
  }
  let quiet = 0; // when the app last began to update by itself
  // New pages are fetched while nobody is waiting: on the first page, or when the app is left. A song is never cut off.
  function updateQuietly() {
    if (!found || !bySelf() || !navigator.onLine || Date.now() - quiet < 10 * 60 * 1000 || !player.paused || screen === "gate") return;
    if ([...document.querySelectorAll("dialog[open]")].some(dialog => !["reader", "welcome"].includes(dialog.id))) return;
    quiet = Date.now();
    fetchPages();
  }
  const PLACE = "bhajansangrah_place"; // where the person was when the new pages came
  window.addEventListener("pagehide", () => { if (load(UPDATED, null)) store(PLACE, {screen, hash: location.hash, time: Date.now()}); });
  function update() {
    if (!bySelf()) return steps.showModal(); // needs a new APK
    workingTitle.textContent = say("Updating the app…");
    workingText.textContent = say("It takes a few seconds. Please keep the internet on.");
    workingClose.hidden = true;
    if (!working.open) working.showModal();
    quiet = 0;
    fetchPages();
  }
  window.bhajanUpdateFailed = () => {
    busy = false;
    if (quiet) return; // tried by itself: it tries again later
    workingTitle.textContent = say("Update app");
    workingText.textContent = say("The update did not work. Check the internet and try again.");
    workingClose.hidden = false;
  };
  const updated = load(UPDATED, null);
  store(UPDATED, null);
  function toast(text) {
    document.querySelector(".toast")?.remove();
    const note = make("p", "toast", say(text));
    note.setAttribute("role", "status");
    document.body.append(note);
    setTimeout(() => note.remove(), 5000);
  }
  function showUpdated() { // a short message, and back to where the person was
    if (!version || updated?.version !== version) return;
    toast("The app is updated ✓");
    const place = load(PLACE, null);
    if (!place || Date.now() - place.time > 2 * 60 * 1000) return;
    if (place.screen !== "gate" && place.screen !== "home") open(place.screen);
    if (/^#bhajan\//.test(place.hash)) location.hash = place.hash;
  }

  const TOLD = "bhajansangrah_told";
  let checked = 0;
  let found = false;
  async function lookForUpdate(byHand) {
    if (!version || found || Date.now() - checked < 5 * 60 * 1000) return;
    try {
      const response = await fetch("latest.json", {cache: "no-store"});
      if (!response.ok) return; // no internet: look again the next time the app is opened
      const latest = await response.json();
      if (found) return; // another look was faster
      checked = Date.now();
      if (!Number.isInteger(latest.version)) return;
      newest = latest;
      found = latest.version > version;
      if (!found) {
        versionState.textContent = `1.${version} · ${say("Newest")}`;
        return;
      }
      news.textContent = latest.news?.[document.documentElement.lang] || latest.news?.en || "";
      row("update", "Update app", update, "main-row");
      menuTop.after(menu.lastElementChild);
      dots.classList.add("has-update");
      if (byHand) return;
      if (bySelf()) {
        if (screen === "home") updateQuietly();
      } else if (screen === "home" && !document.querySelector("dialog[open]") && Date.now() - load(TOLD, 0) > 12 * 60 * 60 * 1000) {
        store(TOLD, Date.now()); // twice a day at most
        steps.showModal();
      }
    } catch { /* no internet */ }
  }
  lookForUpdate();
  document.addEventListener("visibilitychange", () => { if (document.hidden || found && screen === "home") updateQuietly(); else lookForUpdate(); });

  // Pulling the first page down looks for a new version at once and opens it.
  async function refresh() {
    checked = 0;
    await lookForUpdate(true);
    if (found) update();
    else toast(checked ? "You have the newest app ✓" : "No internet. Everything still opens.");
  }
  const PULL = 90; // how far the finger has to go
  const puller = make("div", "puller", "↻");
  puller.setAttribute("aria-hidden", "true");
  puller.hidden = true;
  document.body.append(puller);
  let from = null;
  let pulled = 0;
  function pullTo(length) {
    pulled = length;
    puller.hidden = length < 10;
    puller.style.transform = `translate(-50%, ${Math.min(length, PULL + 20) / 2}px) rotate(${length * 2}deg)`;
    puller.classList.toggle("ready", length >= PULL);
  }
  document.addEventListener("touchstart", event => {
    const free = version && screen === "home" && scrollY <= 0 && event.touches.length === 1 && !document.querySelector("dialog[open]");
    from = free ? event.touches[0] : null;
  }, {passive: true});
  document.addEventListener("touchmove", event => {
    if (!from) return;
    const down = event.touches[0].clientY - from.clientY;
    const aside = Math.abs(event.touches[0].clientX - from.clientX);
    if (event.touches.length > 1 || scrollY > 0 || aside > Math.max(30, down)) from = null;
    pullTo(from ? Math.max(0, down) : 0);
  }, {passive: true});
  document.addEventListener("touchend", async () => {
    const enough = from && pulled >= PULL;
    from = null;
    if (!enough) return pullTo(0);
    puller.classList.add("turning");
    await refresh();
    puller.classList.remove("turning");
    pullTo(0);
  });
  document.addEventListener("touchcancel", () => { from = null; pullTo(0); });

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
  // Without internet nobody can sign in, so everything that is in the phone opens for everybody.
  let noService = false; // the account service could not be reached
  const nobody = () => memory.get() === null;
  const noNet = () => noService || !navigator.onLine;
  const guest = () => nobody() && !noNet();
  function ask(...what) {
    wanted = what;
    show("gate");
  }
  function open(name, choice) {
    if (nobody() && name === "profile" || guest() && !["home", "about", "today"].includes(name)) return ask(name, choice);
    show(name);
    if (name === "library" || name === "favourites") window.bhajanLibrary({favorites: name === "favourites", ...choice});
    if (name === "profile" && !$("signedIn").hidden) $("accountOpen").click(); // loads the person's own bhajans
  }
  function show(name) {
    screen = name;
    document.body.dataset.screen = name;
    document.body.classList.toggle("guest", guest());
    document.body.classList.toggle("nobody", nobody());
    up.hidden = true;
    title.textContent = name === "home" ? `${say("Pranam ji")} ${memory.get() || ""}` : say({about: "About this app", today: "Puja, jap and festivals"}[name] || SCREENS[name] || "");
    logo.hidden = name !== "home";
    find.hidden = name === "today" || name === "library" || name === "profile" || name === "about";
    tabs.querySelectorAll("button").forEach(button =>
      button.dataset.tab === name ? button.setAttribute("aria-current", "page") : button.removeAttribute("aria-current"));
    (name === "gate" ? gate : profile).append(message);
    scrollTo(0, 0);
  }
  // A list inside a folder: its name and an arrow stand in the bar.
  function showPlace() {
    if (screen !== "library" && screen !== "favourites") return;
    const name = window.bhajanPlace.name();
    up.hidden = !name;
    title.textContent = name || say(SCREENS[screen]);
  }
  document.addEventListener("placechanged", showPlace);
  const closeWindow = window.bhajanBack;
  window.bhajanBack = () => {
    if (closeWindow()) return true;
    if (screen === "home") return false;
    if ((screen === "library" || screen === "favourites") && window.bhajanPlace.inside()) return window.bhajanPlace.up(); // from a list to its folder
    open("home");
    return true;
  };
  function enter(name) {
    const first = nobody();
    memory.set(name);
    whoName.textContent = name;
    letter.textContent = [...name][0]?.toUpperCase() || "🙏";
    if (first) {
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
    const wasMember = !nobody();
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
    noService = true;
    if (nobody()) netChanged();
    waitText.textContent = say("Internet is needed to sign in the first time.");
    again.hidden = false;
  });

  // The internet went or came back: only the locks change; what is being read stays open.
  function netChanged() {
    document.body.classList.toggle("guest", guest());
    if (nobody() && noNet() && screen === "gate" && wanted[0] && wanted[0] !== "profile") {
      open(...wanted);
      wanted = [];
    }
  }
  window.addEventListener("offline", netChanged);
  window.addEventListener("online", () => {
    if (noService && nobody() && screen === "home" && !document.querySelector("dialog[open]")) return location.reload(); // so people can sign in now
    netChanged();
  });

  if (memory.get() !== null) enter(memory.get()); else show("home");
  netChanged();
  window.bhajansReady.then(showUpdated);
  window.bhajansReady.then(() => window.BhajanApp?.started?.()); // everything above works: keep these pages
})();
