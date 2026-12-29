// The live picture behind the first page: it follows the six seasons (ritu) of Nepal and India, and the hour of the day.
// It is drawn here, so nothing is downloaded. It rests when the page is not seen, and stands still for people who ask for that.
// Uses el, t, load and store from app.js.
(() => {
  // From which day each season runs: month * 100 + day. The six ritu, and from December the cold months with snow, as people here know them.
  const SEASONS = [
    [114, "shishir", "❄️", "Winter, Shishir"], [314, "vasanta", "🌸", "Vasanta, the spring"], [514, "grishma", "☀️", "Grishma, the summer"],
    [716, "varsha", "🌧️", "Varsha, the rains"], [917, "sharad", "🌾", "Sharad, the clear autumn"], [1116, "hemanta", "🍂", "Hemanta, before the winter"],
    [1201, "winter", "❄️", "Winter, Hemanta"]]; // it goes on until 14 January
  // Sky above, sky below, far hills, near hills. All dark enough for light letters.
  const COLOURS = {
    shishir: ["#1b3147", "#58718a", "#5d7187", "#a9bacb"], winter: ["#1b3147", "#58718a", "#5d7187", "#a9bacb"], vasanta: ["#2a3158", "#7a4a63", "#4b4468", "#24331f"], grishma: ["#3a2a3f", "#8a5426", "#6b4326", "#3a2a12"],
    varsha: ["#17242c", "#35505a", "#2c444b", "#12291f"], sharad: ["#173a5c", "#4d6f86", "#55708a", "#33401d"], hemanta: ["#2c2740", "#7d5235", "#594a55", "#33240f"]};
  const NIGHT = ["#080b1a", "#1d2440", "#232b45", "#0d1118"];
  const MANY = {shishir: 80, winter: 80, vasanta: 26, grishma: 22, varsha: 70, sharad: 20, hemanta: 22};
  const date = new Date();
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const [, season, sign, words] = [...SEASONS].reverse().find(([from]) => day >= from) || SEASONS[SEASONS.length - 1];
  const cold = season === "winter" || season === "shishir";
  const night = date.getHours() < 6 || date.getHours() >= 18;
  document.body.dataset.season = season;

  const canvas = el("canvas", "season");
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const pen = canvas.getContext("2d");
  const still = document.createElement("canvas"); // sky and hills, drawn once
  let wide = 0, high = 0, bits = [], frame = 0, before = 0;
  const some = (from, to) => from + Math.random() * (to - from);

  // Pointed waves, one upon the other, make a chain of mountains; soft ones make the near hills.
  const point = x => 1 - 2 * Math.abs(x - Math.floor(x) - .5);
  const peaks = x => .5 * point(x * 1.9 + .2) + .3 * point(x * 4.3 + .1) + .13 * point(x * 11) + .07 * point(x * 27);
  const soft = x => .5 + .3 * Math.sin(x * 5 + 1) + .2 * Math.sin(x * 11);
  function hills(ink, base, height, colour, snow) {
    const shape = snow === undefined ? soft : peaks;
    const at = x => base - height * shape(x / Math.max(wide, 700));
    const fill = (shade, top) => {
      ink.fillStyle = shade;
      ink.beginPath();
      ink.moveTo(0, high);
      for (let x = 0; x <= wide + 3; x += 3) ink.lineTo(x, top(x));
      ink.lineTo(wide + 3, high);
      ink.fill();
    };
    if (snow) fill(snow, at);
    // The snow lies only on the high parts, with an uneven edge.
    fill(colour, x => snow ? Math.max(at(x), base - height * (.5 + .1 * point(x / 23) + .06 * point(x / 9))) : at(x));
  }
  function drawStill() {
    const colours = night ? NIGHT : COLOURS[season];
    still.width = canvas.width;
    still.height = canvas.height;
    const ink = still.getContext("2d");
    ink.setTransform(canvas.width / wide, 0, 0, canvas.height / high, 0, 0);
    const sky = ink.createLinearGradient(0, 0, 0, high * .85);
    sky.addColorStop(0, colours[0]);
    sky.addColorStop(1, colours[1]);
    ink.fillStyle = sky;
    ink.fillRect(0, 0, wide, high);
    if (night) for (let n = 0; n < (season === "varsha" ? 12 : 70); n++) {
      ink.fillStyle = `rgba(255, 246, 220, ${some(.2, .8)})`;
      ink.fillRect(some(0, wide), some(0, high * .6), 1.6, 1.6);
    }
    if (season !== "varsha") { // moon or sun
      const x = wide * .82, y = high * .2, size = night ? 24 : 34;
      const light = ink.createRadialGradient(x, y, size * .4, x, y, size * 5);
      light.addColorStop(0, night ? "rgba(240, 236, 215, .4)" : "rgba(255, 205, 120, .5)");
      light.addColorStop(1, "rgba(255, 205, 120, 0)");
      ink.fillStyle = light;
      ink.fillRect(0, 0, wide, high);
      ink.fillStyle = night ? "#e9e4cf" : "#f3c675";
      ink.beginPath();
      ink.arc(x, y, size, 0, 7);
      ink.fill();
    }
    hills(ink, high * .86, high * .42, colours[2], season === "varsha" ? "" : night ? "#66708c" : "#c3ccd6");
    const rise = high * (cold ? .32 : .16); // snowy ground stands higher, so that it is seen above the last lines of the page
    hills(ink, high * .97, rise, cold && night ? "#5b6a85" : colours[3]);
    if (cold) for (let n = 0; n < wide / 46; n++) { // pines with snow on them
      const x = some(0, wide), tall = some(26, 58), foot = high * .985 - rise * soft(x / Math.max(wide, 700)) + some(4, high * .05);
      for (let part = 0; part < 3; part++) {
        const top = foot - tall + part * tall * .24, half = tall * (.13 + part * .07), low = top + tall * .42;
        const branch = (shade, down) => {
          ink.fillStyle = shade;
          ink.beginPath();
          ink.moveTo(x, top);
          ink.lineTo(x - half * down, top + (low - top) * down);
          ink.lineTo(x + half * down, top + (low - top) * down);
          ink.fill();
        };
        branch(night ? "#131d2b" : "#1f3a35", 1);
        branch(night ? "#8c9ab3" : "#e6eef5", .5);
      }
    }
  }
  function bit(anywhere) {
    const one = {x: some(0, wide), y: anywhere ? some(0, high) : -12, size: some(.7, 1.3), turn: some(0, 6), sway: some(0, 6)};
    if (season === "grishma") one.y = anywhere ? some(high * .3, high) : high + 8;
    return one;
  }
  const SPEED = {shishir: 34, winter: 34, vasanta: 34, grishma: -16, varsha: 620, sharad: 16, hemanta: 42}; // pixels a second, down
  const LEAVES = ["#d9912f", "#b9632a", "#e0b04a"], PETALS = ["#f0a3bd", "#e36d8d", "#f7d3dc"];
  function drawBit(one, index) {
    pen.save();
    pen.translate(one.x, one.y);
    pen.scale(one.size, one.size);
    if (season === "varsha") {
      pen.strokeStyle = "rgba(190, 215, 230, .45)";
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(-3, 17);
      pen.stroke();
    } else if (season === "hemanta" || season === "vasanta") { // a leaf or a petal that turns in the wind
      pen.rotate(one.turn);
      pen.scale(1, .35 + .65 * Math.abs(Math.sin(one.sway)));
      pen.fillStyle = (season === "hemanta" ? LEAVES : PETALS)[index % 3];
      pen.beginPath();
      pen.moveTo(-8, 0);
      pen.quadraticCurveTo(0, -7, 8, 0);
      pen.quadraticCurveTo(0, 7, -8, 0);
      pen.fill();
    } else if (cold && index % 4 === 0) { // some flakes are near, so their six arms are seen
      pen.rotate(one.turn);
      pen.strokeStyle = "rgba(255, 255, 255, .85)";
      pen.lineWidth = 1.2;
      pen.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        const x = Math.cos(arm * Math.PI / 3), y = Math.sin(arm * Math.PI / 3);
        pen.moveTo(0, 0);
        pen.lineTo(x * 7, y * 7);
        pen.moveTo(x * 4 - y * 2.4, y * 4 + x * 2.4);
        pen.lineTo(x * 4, y * 4);
        pen.lineTo(x * 4 + y * 2.4, y * 4 - x * 2.4);
      }
      pen.stroke();
    } else { // snow, points of light, or the white fluff of the kans grass
      const shine = season === "grishma" ? .35 + .35 * Math.sin(one.sway * 2) : .7;
      pen.fillStyle = season === "grishma" ? `rgba(255, 214, 120, ${shine})` : `rgba(255, 255, 255, ${shine})`;
      pen.beginPath();
      pen.arc(0, 0, season === "sharad" ? 2 : 2.8, 0, 7);
      pen.fill();
      if (season === "sharad") {
        pen.strokeStyle = "rgba(255, 255, 255, .35)";
        pen.beginPath();
        for (let ray = 0; ray < 6; ray++) { pen.moveTo(0, 0); pen.lineTo(Math.cos(ray) * 7, Math.sin(ray) * 7); }
        pen.stroke();
      }
    }
    pen.restore();
  }
  function draw() {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.drawImage(still, 0, 0);
    pen.setTransform(canvas.width / wide, 0, 0, canvas.height / high, 0, 0);
    bits.forEach(drawBit);
  }
  const home = () => (document.body.dataset.screen || document.body.dataset.view) === "home";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let moving = load("bhajansangrah_season", !calm.matches && !navigator.connection?.saveData) === true;
  function step(now) {
    frame = requestAnimationFrame(step);
    if (now - before < 32) return; // thirty pictures a second are enough, and spare the battery
    const time = Math.min(100, now - before) / 1000;
    before = now;
    bits = bits.map(one => {
      one.y += SPEED[season] * one.size * time;
      one.sway += time;
      one.turn += time * .7;
      one.x += (season === "varsha" ? -110 : Math.sin(one.sway) * 22 + (season === "sharad" ? 22 : 6)) * time;
      if (one.x < -20) one.x = wide + 10; else if (one.x > wide + 20) one.x = -10;
      return one.y > high + 20 || one.y < -20 ? bit(false) : one;
    });
    draw();
  }
  function measure() {
    if (!home() || (innerWidth === wide && Math.abs(innerHeight - high) < 130)) return; // the address bar of a phone comes and goes
    wide = innerWidth;
    high = innerHeight;
    const sharp = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(wide * sharp);
    canvas.height = Math.round(high * sharp);
    drawStill();
    bits = Array.from({length: Math.round(MANY[season] * Math.min(1.6, Math.max(.7, wide / 900)))}, () => bit(true));
    draw();
  }
  function run() {
    cancelAnimationFrame(frame);
    frame = 0;
    measure();
    if (moving && home() && !document.hidden && !document.querySelector("dialog[open]")) frame = requestAnimationFrame(step);
  }

  // The name of the season; pressing it stops the movement or starts it again.
  const name = el("button", "season-name");
  name.type = "button";
  const label = () => {
    name.textContent = `${sign} ${t(words)} · ${t(moving ? "❚❚ Stop" : "▶ Move")}`;
    name.setAttribute("aria-label", `${t(words)}. ${t(moving ? "Stop the moving picture" : "Let the picture move")}`);
  };
  name.addEventListener("click", () => {
    moving = !moving;
    store("bhajansangrah_season", moving);
    label();
    run();
  });
  label();
  document.getElementById("folders").append(name);
  addEventListener("resize", run);
  document.addEventListener("visibilitychange", run);
  new MutationObserver(run).observe(document.body, {attributes: true, attributeFilter: ["data-view", "data-screen"]});
  const dialogs = new MutationObserver(run);
  document.querySelectorAll("dialog").forEach(box => dialogs.observe(box, {attributes: true, attributeFilter: ["open"]}));
  run();
})();
