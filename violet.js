(() => {
  const $ = (s) => document.querySelector(s);
  let clock;
  function tick() {
    clock ??= new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
    $("#jakarta").textContent =
      "Jakarta · " + clock.format(new Date()) + " WIB";
  }
  let timer;
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.isIntersecting) {
      tick();
      timer = setInterval(tick, 30000);
    }
  }).observe($("#jakarta"));
  const copy = $("#copyEmail");
  let timeout;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText($(".email").href.slice(7));
      copy.firstChild.data = pick("Copied ✓", "Tersalin ✓");
    } catch {
      copy.firstChild.data = pick("Select email above", "Pilih email di atas");
    }
    clearTimeout(timeout);
    timeout = setTimeout(
      () => (copy.firstChild.data = pick("Copy email", "Salin email")),
      1600,
    );
  };
  const dock = $("#dock"),
    links = [...dock.children],
    sections = links.slice(0, -1).map((a) => $(a.hash));
  let queued = false;
  function progress() {
    queued = false;
    const value =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const index =
      $("#contact").getBoundingClientRect().top < innerHeight * 0.55
        ? -1
        : sections.findLastIndex(
            (s) => s.getBoundingClientRect().top < innerHeight * 0.4,
          );
    dock.hidden =
      scrollY < document.querySelector(".ticker").offsetTop - 50 ||
      value > 0.985;
    links.forEach((a, i) =>
      i === index
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
    $("#progress").style.transform = "scaleX(" + value + ")";
    dock.style.setProperty("--angle", value * 360 + "deg");
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(progress);
    }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  if (scrollY) schedule();

  const menu = $("#menu"),
    toggle = $("#toggle");
  function openMenu(open) {
    toggle.setAttribute("aria-expanded", open);
    menu.classList.toggle("open", open);
  }
  toggle.onclick = () => openMenu(!menu.classList.contains("open"));
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target)) openMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      openMenu(false);
      toggle.focus();
    }
  });
  const strip = $(".ticker div");
  for (let i = 0; i < 3; i++) strip.parentNode.append(strip.cloneNode(true));
})();
