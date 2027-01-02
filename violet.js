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
  const header = $("header"),
    menu = $("#menu"),
    toggle = $("#toggle");
  const links = [...menu.children];
  const sections = links.map((a) => $(a.hash));
  let queued = false;
  function position() {
    queued = false;
    const threshold = header.offsetHeight + innerHeight * 0.2;
    const active = sections.reduce(
      (found, el, i) =>
        el.getBoundingClientRect().top <= threshold ? i : found,
      0,
    );
    header.classList.toggle("scrolled", scrollY > 6);
    links.forEach((a, i) =>
      i === active
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(position);
    }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  position();
  function openMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    if (open) links[0].focus({ preventScroll: true });
  }
  toggle.onclick = () => openMenu(!menu.classList.contains("open"));
  document.addEventListener("click", (e) => {
    if (toggle.contains(e.target)) return;
    const link = e.target.closest("#menu a");
    if (link && menu.classList.contains("open")) {
      const target = $(link.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    openMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      openMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("focusin", (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) openMenu(false);
  });
  matchMedia("(max-width:960px)").addEventListener("change", () =>
    openMenu(false),
  );
  const hero = $(".hero"),
    word = $(".evolve"),
    ring = document.createElement("i");
  ring.className = "tap";
  hero.append(ring);
  // Avoid continuously repainting clipped text during the quiet interval.
  function highlight(idle = false) {
    if (reducedMotion.matches || word.classList.contains("lit")) return;
    if (!idle) word.classList.add("lit");
    word.animate(
      [
        { backgroundPosition: "100% 0,0 0,0 0" },
        { backgroundPosition: "0% 0,0 0,0 0" },
      ],
      { duration: idle ? 1550 : 810, easing: "ease-in-out" },
    );
    setTimeout(() => word.classList.remove("lit"), 820);
  }
  let sweepTimer;
  function scheduleSweep() {
    clearInterval(sweepTimer);
    if (
      !document.hidden &&
      !hero.classList.contains("offscreen") &&
      !reducedMotion.matches
    )
      sweepTimer = setInterval(() => highlight(true), 9000);
  }
  new MutationObserver(scheduleSweep).observe(hero, {
    attributes: true,
    attributeFilter: ["class"],
  });
  reducedMotion.addEventListener("change", scheduleSweep);
  document.addEventListener("visibilitychange", scheduleSweep);
  scheduleSweep();
  word.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") highlight();
  });
  let down;
  function cancel() {
    down = null;
  }
  hero.addEventListener(
    "pointerdown",
    (e) => {
      down =
        e.isPrimary &&
        e.button === 0 &&
        !e.target.closest("button,a,input,p,li,.eyebrow")
          ? e
          : null;
    },
    { passive: true },
  );
  function moved(e) {
    return Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 7;
  }
  hero.addEventListener(
    "pointermove",
    (e) => {
      if (down && moved(e)) cancel();
    },
    { passive: true },
  );
  hero.addEventListener("pointercancel", cancel, { passive: true });
  addEventListener("scroll", cancel, { passive: true });
  hero.addEventListener(
    "pointerup",
    (e) => {
      if (
        !down ||
        e.pointerId !== down.pointerId ||
        moved(e) ||
        e.timeStamp - down.timeStamp > 320 ||
        reducedMotion.matches ||
        !getSelection().isCollapsed
      )
        return cancel();
      cancel();
      if (e.target === word) return highlight();
      if (e.target.closest("h1,.skills,.actions")) return;
      const box = hero.getBoundingClientRect();
      ring.style.left = e.clientX - box.left - 20 + "px";
      ring.style.top = e.clientY - box.top - 20 + "px";
      ring.getAnimations().forEach((a) => a.cancel());
      ring.animate(
        [
          { opacity: 1, transform: "scale(.32)" },
          { opacity: 0, transform: "scale(1)" },
        ],
        { duration: 320, easing: "ease-out" },
      );
    },
    { passive: true },
  );
})();
