const collection = [
  ["River Flows in You", "river-flows-in-you.m4a"],
  ["Davy Jones", "davy-jones.m4a"],
  ["Interstellar", "interstellar.m4a"],
];
const pick = (en, id) => (document.documentElement.lang === "id" ? id : en);
function pref(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
}
if (pref("language") === "id") languageButton.click();
const pianoList = document.querySelector("#pianoList"),
  player = document.querySelector("#player"),
  audio = player.querySelector("audio");
let current = -1;
function syncMusic() {
  pianoList.querySelectorAll(".play").forEach((btn) => {
    const active = +btn.dataset.i === current && !audio.paused;
    const label = active ? pick("Pause", "Jeda") : pick("Play", "Putar");
    btn.setAttribute(
      "aria-label",
      label + " · " + collection[btn.dataset.i][0],
    );
    btn.parentElement.classList.toggle("playing", active);
  });
}
function listen(i) {
  if (current === i && !audio.paused) return audio.pause();
  const [title, url] = collection[i];
  if (current !== i) {
    current = i;
    audio.src = url;
    player.hidden = false;
    player.querySelector("strong").textContent = title;
  }
  const msg = document.querySelector("#melodies [role=status]");
  msg.textContent = "";
  audio.play().catch((e) => {
    if (e.name !== "AbortError")
      msg.textContent = pick(
        "Playback unavailable",
        "Audio tidak dapat diputar",
      );
  });
}
for (const e of ["pause", "play", "ended"])
  audio.addEventListener(e, syncMusic);

collection.forEach(([title], i) => {
  const card = document.createElement("div");
  card.className = "pianoRow";
  card.setAttribute("role", "listitem");
  card.innerHTML = "<strong></strong>";
  card.querySelector("strong").textContent = title;
  card.insertAdjacentHTML("beforeend", '<button class="heart">♥</button>');
  const heart = card.querySelector("button");
  heart.setAttribute("aria-label", pick("Favorite ", "Favorit ") + title);
  heart.setAttribute("aria-pressed", pref(title) === "true");
  heart.onclick = () => {
    const on = heart.getAttribute("aria-pressed") !== "true";
    heart.setAttribute("aria-pressed", on);
    pref(title, on);
  };
  const action = document.createElement("button");
  action.className = "play";
  action.innerHTML =
    '<svg viewBox="0 0 20 20" width="19" height="19" fill="currentColor" aria-hidden="true"><path class="start-note" d="M5 2.5v15L17 10Z"/><path class="hold-note" d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>';
  action.dataset.i = i;
  action.onclick = () => listen(i);

  card.append(action);
  pianoList.append(card);
});
function refresh() {
  pianoList
    .querySelectorAll(".heart")
    .forEach((btn, i) =>
      btn.setAttribute(
        "aria-label",
        pick("Favorite ", "Favorit ") + collection[i][0],
      ),
    );
  syncMusic();
}
refresh();
languageButton.addEventListener("click", () => {
  pref("language", document.documentElement.lang);
  refresh();
});
const piano = collection.map((_, i) => i);
for (const [id, step] of [
  ["priorTrack", -1],
  ["nextTrack", 1],
]) {
  const btn = document.getElementById(id);
  function nameTrack() {
    btn.setAttribute(
      "aria-label",
      step === 1
        ? pick("Next track", "Lagu berikutnya")
        : pick("Previous track", "Lagu sebelumnya"),
    );
  }
  nameTrack();
  languageButton.addEventListener("click", nameTrack);
  btn.onclick = () =>
    listen(
      piano[(piano.indexOf(current) + step + piano.length) % piano.length],
    );
}
