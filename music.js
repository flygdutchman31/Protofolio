const pick = (en, id) => (document.documentElement.lang === "id" ? id : en);
try {
  if (localStorage.getItem("language") === "id") languageButton.click();
} catch {}
(() => {
  const tracks = [
    ["River Flows in You", "river-flows-in-you.m4a", 61.458],
    ["Davy Jones", "davy-jones.m4a", 34.551],
    ["Interstellar", "interstellar.m4a", 65.224],
  ];
  const $ = (s) => document.querySelector(s),
    audio = $("#player audio"),
    list = $("#pianoList"),
    mini = $("#mini"),
    seek = $("#player input"),
    message = $("#melodies [role=status]");
  // 80 RMS levels per supplied recording, in track order (tools/peaks.cjs).
  const levels = [
    [
      11, 12, 13, 15, 14, 14, 15, 10, 8, 10, 11, 15, 10, 13, 15, 8, 10, 9, 11,
      12, 13, 14, 13, 13, 13, 9, 12, 10, 9, 14, 11, 13, 13, 10, 12, 11, 12, 14,
      14, 20, 20, 17, 15, 15, 15, 12, 13, 13, 21, 17, 16, 13, 15, 15, 15, 15,
      13, 21, 19, 26, 18, 21, 22, 20, 15, 14, 23, 21, 26, 19, 20, 22, 18, 15,
      10, 8, 6, 5, 4, 3,
    ],
    [
      5, 3, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 3, 4, 3, 2, 3, 3, 3, 2, 2, 2,
      2, 3, 4, 3, 2, 5, 4, 4, 3, 3, 4, 3, 2, 3, 3, 4, 2, 2, 2, 4, 4, 2, 2, 3, 5,
      4, 2, 5, 5, 5, 3, 3, 4, 4, 3, 5, 6, 5, 3, 5, 6, 5, 3, 3, 3, 2, 2, 2, 2, 2,
      3, 2, 2, 2, 2,
    ],
    [
      16, 14, 13, 13, 13, 12, 13, 13, 12, 12, 12, 15, 17, 16, 17, 13, 13, 15,
      14, 14, 13, 16, 15, 14, 14, 15, 17, 15, 19, 17, 16, 17, 13, 13, 16, 13,
      12, 13, 18, 16, 13, 15, 15, 16, 16, 17, 17, 17, 15, 14, 15, 14, 14, 13,
      14, 16, 16, 12, 15, 15, 16, 13, 16, 16, 17, 14, 14, 14, 14, 15, 15, 17,
      17, 12, 13, 15, 15, 14, 8, 2,
    ],
  ];
  const wave = $(".wave");
  wave.prepend(wave.querySelector("svg").cloneNode(true));
  let current = 0,
    visible = true,
    dismissed = false;
  const icons = {
    play: "M6 3L21 12 6 21Z",
    pause: "M5 4h5v16H5zM14 4h5v16h-5z",
    previous: "M4 4h2v16H4zM20 4 7 12l13 8z",
    next: "M18 4h2v16h-2zM4 4l13 8-13 8z",
    close:
      "M5 6.5 6.5 5 12 10.5 17.5 5 19 6.5 13.5 12 19 17.5 17.5 19 12 13.5 6.5 19 5 17.5 10.5 12z",
  };
  const icon = (key) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    icons[key] +
    '"/></svg>';
  function time(t) {
    return (
      Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0")
    );
  }
  function listen(i) {
    if (i === current && !audio.paused) return audio.pause();
    dismissed = false;
    message.textContent = "";
    if (current !== i || !audio.getAttribute("src")) {
      current = i;
      audio.src = tracks[i][1];
    }
    audio.play().catch((e) => {
      if (e.name !== "AbortError")
        message.textContent = pick(
          "Playback unavailable",
          "Audio tidak dapat diputar",
        );
    });
  }
  const rows = tracks.map(([title, url, duration], i) => {
    const row = document.createElement("div");
    row.className = "pianoRow";
    row.setAttribute("role", "listitem");
    row.innerHTML =
      "<small>0" +
      (i + 1) +
      "</small><strong>" +
      title +
      "</strong><small>" +
      time(duration) +
      '</small><button class="play"></button>';
    row.querySelector("button").onclick = () => listen(i);
    list.append(row);
    return row;
  });
  const controls = [...document.querySelectorAll(".transport")];
  controls.forEach((group) => {
    for (const [key, step] of [
      ["previous", -1],
      ["primary", 0],
      ["next", 1],
    ]) {
      const b = document.createElement("button");
      b.className = key;
      b.innerHTML = icon(key === "primary" ? "play" : key);
      b.onclick = () =>
        listen((current + tracks.length + step) % tracks.length);
      group.append(b);
    }
  });
  function updateMini() {
    mini.hidden = visible || dismissed || audio.paused || reader.open;
  }
  $("#dismiss").innerHTML = icon("close");
  $("#dismiss").onclick = () => {
    dismissed = true;
    updateMini();
  };
  function timeline() {
    const d = Number.isFinite(audio.duration)
      ? audio.duration
      : tracks[current][2];
    seek.disabled = !Number.isFinite(audio.duration);
    seek.max = d;
    seek.value = audio.currentTime;
    wave.style.setProperty("--played", (100 * audio.currentTime) / d + "%");
    const stamp = time(audio.currentTime),
      end = time(d);
    $("#elapsed").textContent = stamp;
    $("#length").textContent = end;
    seek.setAttribute("aria-valuetext", stamp + pick(" of ", " dari ") + end);
  }
  function playButton(b, active, title) {
    b.innerHTML = icon(active ? "pause" : "play");
    b.setAttribute(
      "aria-label",
      (active ? pick("Pause", "Jeda") : pick("Play", "Putar")) + " · " + title,
    );
  }
  function refresh() {
    const title = tracks[current][0];
    const path = levels[current]
      .map((v, j) => "M" + (j * 4 + 2) + " " + (15 - v / 2) + "v" + v)
      .join("");
    wave.querySelectorAll("path").forEach((p) => p.setAttribute("d", path));
    rows.forEach((row, i) => {
      const active = i === current && !audio.paused;
      row.classList.toggle("playing", active);
      playButton(row.querySelector("button"), active, tracks[i][0]);
    });
    controls.forEach((group) => {
      group.children[0].setAttribute(
        "aria-label",
        pick("Previous track", "Lagu sebelumnya"),
      );
      group.children[2].setAttribute(
        "aria-label",
        pick("Next track", "Lagu berikutnya"),
      );
      playButton(group.children[1], !audio.paused, title);
    });
    $("#mini strong").textContent = title;
    $("#dismiss").setAttribute(
      "aria-label",
      pick("Dismiss mini player", "Tutup pemutar mini"),
    );
    seek.setAttribute(
      "aria-label",
      pick("Playback position", "Posisi pemutaran"),
    );
    updateMini();
    timeline();
  }
  seek.oninput = () => {
    audio.currentTime = +seek.value;
    timeline();
  };
  for (const event of ["timeupdate", "durationchange", "loadedmetadata"])
    audio.addEventListener(event, timeline);
  for (const event of ["play", "pause", "ended", "error"])
    audio.addEventListener(event, refresh);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      updateMini();
    },
    { rootMargin: "-80px 0px 0px" },
  ).observe($("#player"));
  new MutationObserver(updateMini).observe(reader, {
    attributes: true,
    attributeFilter: ["open"],
  });
  languageButton.addEventListener("click", () => {
    try {
      localStorage.setItem("language", document.documentElement.lang);
    } catch {}
    refresh();
  });
  refresh();
})();
