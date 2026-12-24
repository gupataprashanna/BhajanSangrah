// The listening section: one player, a breathing circle, and a timer that fades the music out.
"use strict";
(() => {
  const player = document.getElementById("player");
  const message = document.getElementById("songMessage");
  const songs = [...document.querySelectorAll("[data-song]")];
  const times = [...document.querySelectorAll("[data-minutes]")];
  const readerMusic = document.getElementById("readerMusic");
  let chosen = null;
  let minutes = 0;
  let endAt = 0;
  let video = null; // the button whose YouTube video is open
  let videoTimer = 0;
  const inApp = Boolean(window.BhajanApp); // YouTube does not play inside the Android app, so its own app opens
  const watch = id => `https://www.youtube.com/watch?v=${id}`;

  function show() {
    const playing = !player.paused;
    songs.forEach(button => {
      const on = playing && button === chosen;
      button.textContent = t(on ? "❚❚ Pause" : "▶ Play");
      button.setAttribute("aria-pressed", on);
    });
    readerMusic.setAttribute("aria-pressed", playing);
    document.getElementById("breath").classList.toggle("on", playing);
  }
  function closeVideo() {
    if (!video) return;
    clearTimeout(videoTimer);
    video.parentNode.querySelector("iframe").remove();
    if (video === readerPlay) readerMusic.setAttribute("aria-pressed", false);
    video.textContent = t(video.dataset.label || "▶ Play");
    video.setAttribute("aria-pressed", false);
    video = null;
  }
  // YouTube is contacted only after the visitor presses Play.
  document.querySelectorAll("[data-video]").forEach(button => button.addEventListener("click", () => {
    const open = button === video;
    closeVideo();
    player.pause();
    message.textContent = "";
    if (open) return;
    if (!navigator.onLine) {
      const note = el("p", "form-message no-net", t("This one needs internet. The music without the word YouTube plays without it."));
      note.setAttribute("role", "status");
      button.parentNode.querySelector(".no-net")?.remove();
      button.after(note);
      setTimeout(() => note.remove(), 8000);
      return;
    }
    if (inApp) {
      location.href = watch(button.dataset.video);
      return;
    }
    const frame = document.createElement("iframe");
    frame.title = button.dataset.title;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube refuses to play without it
    frame.src = `https://www.youtube-nocookie.com/embed/${button.dataset.video}?autoplay=1&playsinline=1&rel=0`;
    button.before(frame);
    button.textContent = t("■ Stop");
    button.setAttribute("aria-pressed", true);
    video = button;
    if (video === readerPlay) readerMusic.setAttribute("aria-pressed", true);
    setEnd();
  }));
  function setEnd() {
    clearTimeout(videoTimer);
    if (video && minutes) videoTimer = setTimeout(closeVideo, minutes * 60000);
    endAt = minutes && !player.paused ? Date.now() + minutes * 60000 : 0;
    player.volume = 1;
  }
  songs.forEach(button => button.addEventListener("click", async () => {
    message.textContent = "";
    if (button === chosen && !player.paused) return player.pause();
    if (button !== chosen) {
      chosen = button;
      player.src = button.dataset.song;
    }
    try {
      await player.play();
    } catch (error) {
      // Choosing another song quickly stops the first one; that is not a fault.
      if (error.name !== "AbortError") message.textContent = t("The music could not be played. Please check the internet.");
    }
  }));
  // The open bhajan plays its own recording when it has one (its "video" field).
  const readerPlay = document.getElementById("readerPlay");
  const readerFind = document.getElementById("readerFind");
  window.bhajanMusic = {
    reading: () => video === readerPlay,
    show(item) {
      const id = item && item.video || "";
      if (readerPlay.dataset.video !== id && video === readerPlay) closeVideo();
      readerPlay.dataset.video = id;
      if (!item) return;
      readerPlay.dataset.title = item.title;
      readerPlay.textContent = t(video === readerPlay ? "■ Stop" : readerPlay.dataset.label);
      readerPlay.hidden = !id;
      // A way to listen when YouTube will not play inside this page.
      readerFind.hidden = inApp && Boolean(id);
      readerFind.textContent = t(id ? "Open in YouTube" : "Find it on YouTube");
      readerFind.href = id ? watch(id)
        : `https://www.youtube.com/results?search_query=${encodeURIComponent(item.title)}`;
    }
  };
  // Music from inside the reader: this bhajan, or else the last piece chosen, or the one that suits the hour.
  readerMusic.addEventListener("click", () => {
    if (!inApp && readerPlay.dataset.video && player.paused) return readerPlay.click();
    const hour = new Date().getHours();
    const suits = hour >= 3 && hour < 11 ? "bihan-bansuri" : hour >= 16 && hour < 20 ? "sanjh-mandir" : hour >= 11 && hour < 16 ? "santoor" : "rati-nadi";
    (chosen || songs.find(button => button.dataset.song.includes(suits)) || songs[0]).click();
  });
  times.forEach(button => button.addEventListener("click", () => {
    minutes = Number(button.dataset.minutes);
    times.forEach(other => other.setAttribute("aria-pressed", other === button));
    setEnd();
  }));
  player.addEventListener("play", () => { closeVideo(); setEnd(); show(); });
  player.addEventListener("waiting", () => { message.textContent = t("Please wait…"); });
  player.addEventListener("playing", () => { message.textContent = ""; });
  player.addEventListener("pause", () => { endAt = 0; message.textContent = ""; show(); }); // a finished timer must not stop the next song
  // "timeupdate" keeps coming while the phone's screen is off, when ordinary timers sleep.
  player.addEventListener("timeupdate", () => {
    if (!endAt) return;
    const left = endAt - Date.now();
    if (left <= 0) player.pause(); else if (left < 15000) player.volume = left / 15000;
  });
  show();
})();
