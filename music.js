// Apple iTunes Search API metadata. Only owner-supplied local files enter the player.
const collection = [
  [
    "All Girls Are the Same",
    "Juice WRLD",
    "Hip-Hop",
    "#703657",
    "https://music.apple.com/us/album/all-girls-are-the-same/1618089374?i=1618089379",
    "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/f8/6c/2a/f86c2ae0-b4eb-578c-1f02-3acb8409b815/21UMGIM53733.rgb.jpg/300x300bb.jpg",
  ],
  [
    "Summertime Sadness",
    "Lana Del Rey",
    "Alternative",
    "#345665",
    "https://music.apple.com/us/album/summertime-sadness/1440811595?i=1440812085",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/5f/d9/63/5fd96387-45fa-6b94-afd8-7b2c4a24a93b/11UMGIM38959.rgb.jpg/300x300bb.jpg",
  ],
  [
    "lovely (with Khalid)",
    "Billie Eilish",
    "Alternative",
    "#2b4961",
    "https://music.apple.com/us/album/lovely/1369379667?i=1369380479",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/27/94/d4/2794d4fc-c3e2-2373-3e6c-dd82fd5aefe6/18UMGIM18200.rgb.jpg/300x300bb.jpg",
  ],
  [
    "Sex Sounds",
    "Lil Tjay",
    "R&B",
    "#845646",
    "https://music.apple.com/us/album/sex-sounds/1482317460?i=1482317746",
    "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/f7/1f/79/f71f79e3-9ac1-f6b0-a981-375cd3f65d5c/886447993224.jpg/300x300bb.jpg",
  ],
  [
    "Lucid Dreams",
    "Juice WRLD",
    "Hip-Hop",
    "#703657",
    "https://music.apple.com/us/album/lucid-dreams/1687712597?i=1687712926",
    "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/bb/7d/d3/bb7dd31e-d32a-6e8c-c4f5-5d80e5d72426/23UMGIM49821.rgb.jpg/300x300bb.jpg",
  ],
  [
    "Young and Beautiful",
    "Lana Del Rey",
    "Alternative",
    "#345665",
    "https://music.apple.com/us/album/young-and-beautiful/1440856860?i=1440857081",
    "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/e3/e3/13/e3e31393-abf5-e9b1-edc4-20ede35d0c75/13UMGIM43701.rgb.jpg/300x300bb.jpg",
  ],
  [
    "ocean eyes",
    "Billie Eilish",
    "Alternative",
    "#2b4961",
    "https://music.apple.com/us/album/ocean-eyes/1440898929?i=1440899467",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/02/1d/30/021d3036-5503-3ed3-df00-882f2833a6ae/17UM1IM17026.rgb.jpg/300x300bb.jpg",
  ],
  [
    "Robbery",
    "Juice WRLD",
    "Hip-Hop",
    "#703657",
    "https://music.apple.com/us/album/robbery/1609138628?i=1609138720",
    "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/62/10/cf/6210cf4a-be77-3d97-218d-834f68bb33b3/19UMGIM16006.rgb.jpg/300x300bb.jpg",
  ],
  [
    "Dark Paradise",
    "Lana Del Rey",
    "Alternative",
    "#345665",
    "https://music.apple.com/us/album/dark-paradise/1440811595?i=1440811827",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/5f/d9/63/5fd96387-45fa-6b94-afd8-7b2c4a24a93b/11UMGIM38959.rgb.jpg/300x300bb.jpg",
  ],
  [
    "everything i wanted",
    "Billie Eilish",
    "Alternative",
    "#2b4961",
    "https://music.apple.com/us/album/everything-i-wanted/1487502456?i=1487502476",
    "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/c5/6c/b1/c56cb16a-52c3-33b5-5189-6c65028001fb/19UM1IM00404.rgb.jpg/300x300bb.jpg",
  ],
  [
    "West Coast",
    "Lana Del Rey",
    "Alternative",
    "#345665",
    "https://music.apple.com/us/album/west-coast/1440818509?i=1440818520",
    "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/18/3f/ad/183fadf3-0d36-6db2-b733-d8f032654b07/14UMGIM20562.rgb.jpg/300x300bb.jpg",
  ],
  [
    "WILDFLOWER",
    "Billie Eilish",
    "Alternative",
    "#2b4961",
    "https://music.apple.com/us/album/wildflower/1739659134?i=1739659144",
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/300x300bb.jpg",
  ],
  [
    "River Flows in You",
    "Yiruma",
    "Piano",
    "#452a74",
    "river-flows-in-you.m4a",
  ],
  ["Davy Jones", "Hans Zimmer", "Piano", "#452a74", "davy-jones.m4a"],
  ["Interstellar", "Hans Zimmer", "Piano", "#452a74", "interstellar.m4a"],
];
const pick = (en, id) => (document.documentElement.lang === "id" ? id : en);
function pref(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
}
if (pref("language") === "id") languageButton.click();
const albums = document.querySelector("#albums"),
  pianoList = document.querySelector("#pianoList"),
  genres = document.querySelector("#genres"),
  player = document.querySelector("#player"),
  audio = player.querySelector("audio");
const filters = ["All", "Hip-Hop", "R&B", "Alternative", "Piano"];
let genre = filters.find((g) => g === pref("genre")) || "All",
  current = -1;
const covers = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        const img = e.target;
        covers.unobserve(img);
        img.onload = () => {
          img.classList.add("ready");
          img
            .closest(".record")
            .style.setProperty("--art", 'url("' + img.src + '")');
        };
        img.onerror = () => img.remove();
        img.src = img.dataset.src;
      }
  },
  { root: albums, rootMargin: "100px" },
);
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
  const [title, , , , url] = collection[i];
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
function renderMusic() {
  genres.replaceChildren();
  for (const g of filters) {
    const b = document.createElement("button");
    b.textContent = g === "All" ? pick("All", "Semua") : g;
    b.setAttribute("aria-pressed", g === genre);
    b.onclick = () => {
      genre = g;
      pref("genre", g);
      albums.scrollLeft = 0;
      renderMusic();
      genres
        .querySelector("[aria-pressed=true]")
        .focus({ preventScroll: true });
    };
    genres.append(b);
  }
  albums.hidden = genre === "Piano";
  document.querySelector("#pianoPanel").hidden = !["All", "Piano"].includes(
    genre,
  );
  document.querySelector("#pianoTitle").innerHTML = pick(
    "My Favorite <em>Melody Piano</em>",
    "Melodi Piano <em>Favorit Saya</em>",
  );
  pianoList.replaceChildren();
  if (!albums.hidden)
    for (const delta of [-1, 1]) {
      const b = document.createElement("button");
      b.textContent = delta === 1 ? "→" : "←";
      b.setAttribute(
        "aria-label",
        delta === 1
          ? pick("Scroll right", "Geser kanan")
          : pick("Scroll left", "Geser kiri"),
      );
      b.onclick = () =>
        albums.scrollBy({
          left: delta * (albums.firstChild.offsetWidth + 16),
          behavior: reducedMotion.matches ? "instant" : "smooth",
        });
      genres.append(b);
    }
  covers.disconnect();
  albums.replaceChildren();
  collection.forEach(([title, artist, g, color, url, art], i) => {
    if (genre !== "All" && genre !== g) return;
    const card = document.createElement("div");
    card.className = art ? "record" : "pianoRow";
    if (art) {
      card.style.setProperty("--tint", color);
      card.innerHTML =
        '<div class="cover"><img width="150" height="150"></div><strong></strong><span></span>';
      card.querySelector("span").textContent = artist;
      card.querySelector("img").alt =
        pick("Album cover", "Sampul album") + " · " + artist + " — " + title;
    } else {
      card.setAttribute("role", "listitem");
      card.innerHTML = "<strong></strong>";
    }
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
    const action = document.createElement(art ? "a" : "button");
    action.setAttribute(
      "aria-label",
      (art
        ? pick("Open in Apple Music", "Buka di Apple Music")
        : pick("Play", "Putar")) +
        " · " +
        title,
    );
    if (art) {
      const img = card.querySelector("img");
      img.dataset.src = art;
      covers.observe(img);
      action.href = url;
      action.target = "_blank";
      action.rel = "noopener noreferrer";
      action.textContent = pick(
        "Open in Apple Music ↗",
        "Buka di Apple Music ↗",
      );
    } else {
      action.className = "play";
      action.innerHTML =
        '<svg viewBox="0 0 20 20" width="19" height="19" fill="currentColor" aria-hidden="true"><path class="start-note" d="M5 2.5v15L17 10Z"/><path class="hold-note" d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>';
      action.dataset.i = i;
      action.onclick = () => listen(i);
    }
    card.append(action);
    (art ? albums : pianoList).append(card);
  });
  syncMusic();
}
const nearMusic = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      nearMusic.disconnect();
      renderMusic();
    }
  },
  { rootMargin: "600px" },
);
nearMusic.observe(albums);
languageButton.addEventListener("click", () => {
  pref("language", document.documentElement.lang);
  if (genres.childElementCount) renderMusic();
});
languageButton.addEventListener("click", () =>
  document.documentElement.classList.add("switched"),
);
const piano = collection
  .map((song, i) => (song[5] ? -1 : i))
  .filter((i) => i >= 0);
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
