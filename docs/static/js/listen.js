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
  function setEnd() {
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
  // The same music from inside the reader: the last one chosen, or the one that suits the hour.
  readerMusic.addEventListener("click", () => {
    const hour = new Date().getHours();
    (chosen || songs[hour >= 3 && hour < 11 ? 0 : hour >= 16 && hour < 20 ? 1 : hour >= 11 && hour < 16 ? 3 : 2] || songs[0]).click();
  });
  times.forEach(button => button.addEventListener("click", () => {
    minutes = Number(button.dataset.minutes);
    times.forEach(other => other.setAttribute("aria-pressed", other === button));
    setEnd();
  }));
  player.addEventListener("play", () => { setEnd(); show(); });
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
