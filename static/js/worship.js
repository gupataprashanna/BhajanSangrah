// The jap counter and the visitor's own daily puja. Both are kept on this device, and account.js keeps
// them in the account of a person who is signed in.
// Uses bhajans, queue, load, store, el, t and $ from app.js.
"use strict";
(() => {
  // ---------- Jap counter: one tap for each name, 108 make one mala ----------
  const BEADS = 108;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function japCount() {
    const saved = load("bhajansangrah_jap", null);
    return saved?.date === today() && Number.isInteger(saved.count) && saved.count > 0 ? saved.count : 0;
  }
  function showJap() {
    const count = japCount();
    const malas = Math.floor(count / BEADS);
    $("japNumber").textContent = count % BEADS || (count ? BEADS : 0);
    $("japMalas").textContent = t("Malas today: {n}", {n: malas});
    $("japToday").textContent = t("Malas today: {n}", {n: malas});
    $("japTap").style.setProperty("--done", `${(count % BEADS || (count ? BEADS : 0)) / BEADS * 360}deg`);
  }
  const changed = part => document.dispatchEvent(new CustomEvent("worshipchanged", {detail: part}));
  function setJap(count) {
    store("bhajansangrah_jap", {date: today(), count});
    showJap();
    changed("jap");
  }
  $("japOpen").addEventListener("click", () => {
    $("japMessage").textContent = "";
    showJap();
    $("japDialog").showModal();
    $("japTap").focus();
  });
  $("japTap").addEventListener("click", () => {
    const count = japCount() + 1;
    setJap(count);
    const full = count % BEADS === 0;
    if (full || count % BEADS === 1) $("japMessage").textContent = full ? t("One mala is complete 🙏") : "";
    navigator.vibrate?.(full ? [200, 100, 200] : 15);
  });
  $("japBack").addEventListener("click", () => { if (japCount()) setJap(japCount() - 1); });
  $("japReset").addEventListener("click", () => {
    if (!japCount() || confirm(t("Start again from 0? Today's malas are removed too."))) setJap(0);
  });
  showJap();

  // ---------- My daily puja: the visitor's own bhajans, read one after another ----------
  const saved = load("bhajansangrah_puja", []);
  let mine = Array.isArray(saved) ? saved.filter(slug => typeof slug === "string") : [];
  const items = () => mine.map(slug => bhajans.find(item => item.slug === slug)).filter(Boolean);
  function setMine(list) {
    mine = list;
    store("bhajansangrah_puja", mine);
    showMine();
    changed("puja");
  }
  function small(text, label, action) {
    const node = el("button", "small-btn", text);
    node.type = "button";
    node.setAttribute("aria-label", label);
    node.addEventListener("click", action);
    return node;
  }
  function showMine() {
    const list = items();
    $("myPujaEmpty").hidden = list.length > 0;
    $("myPujaStart").hidden = !list.length;
    $("myPujaList").replaceChildren(...list.map((item, index) => {
      const row = el("li");
      const up = small("↑", `${t("Move up")}: ${item.title}`, () => {
        const order = mine.filter(slug => slug !== item.slug);
        order.splice(order.indexOf(list[index - 1].slug), 0, item.slug);
        setMine(order);
      });
      up.disabled = index === 0;
      row.append(el("span", "", item.title), up,
        small("×", `${t("Remove")}: ${item.title}`, () => setMine(mine.filter(slug => slug !== item.slug))));
      return row;
    }));
    showButton();
  }
  function showButton() {
    const slug = window.bhajanReader.current()?.slug;
    const inside = mine.includes(slug);
    $("readerPuja").textContent = t(inside ? "✓ In my puja" : "+ My puja");
    $("readerPuja").setAttribute("aria-pressed", inside);
  }
  $("readerPuja").addEventListener("click", () => {
    const slug = window.bhajanReader.current().slug;
    setMine(mine.includes(slug) ? mine.filter(name => name !== slug) : [...mine, slug]);
  });
  $("myPujaStart").addEventListener("click", () => {
    queue = items();
    location.hash = `bhajan/${encodeURIComponent(queue[0].slug)}`;
  });
  window.addEventListener("hashchange", showButton); // after app.js has opened the bhajan
  window.bhajansReady.then(showMine);

  // Used by account.js.
  window.bhajanWorship = {
    get: () => ({jap: {date: today(), count: japCount()}, puja: [...mine]}),
    set({jap, puja}) {
      store("bhajansangrah_jap", jap);
      mine = puja;
      store("bhajansangrah_puja", mine);
      showJap();
      showMine();
    }
  };
})();
