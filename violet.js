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
    dock.hidden = scrollY < innerHeight * 0.68 || value > 0.985;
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
  const canvas = $("#energy"),
    ctx = canvas.getContext("2d");
  let points = [],
    frame = 0,
    last = 0,
    hover = null,
    origin,
    ratio;
  const limit = (navigator.hardwareConcurrency || 4) <= 4 ? 14 : 30;
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    points = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  function size() {
    clear();
    ratio = Math.min(devicePixelRatio, 1.35);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.scale(ratio, ratio);
  }
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", clear);
  reducedMotion.addEventListener("change", clear);
  function paint(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    points = points.filter((p) => {
      const age = Math.max(0, (t - p.t) / p.life);
      if (age >= 1) return false;
      const x = p.x + p.dx * age * (2 - age),
        y = p.y + p.dy * age + age * age * 5;
      ctx.globalAlpha = (1 - age) ** 2;
      if (p.kind === "glow") {
        const g = ctx.createRadialGradient(x, y, 0, x, y, 82);
        g.addColorStop(0, "#ded1ff20");
        g.addColorStop(0.35, "#924bff10");
        g.addColorStop(1, "#40117d00");
        ctx.fillStyle = g;
        ctx.fillRect(x - 82, y - 82, 164, 164);
      } else if (p.kind === "ring") {
        ctx.beginPath();
        ctx.arc(x, y, 6 + age * 34, 0, Math.PI * 2);
        ctx.strokeStyle = "#ded1ff99";
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, 2, 2);
      }
      return true;
    });
    frame = points.length ? requestAnimationFrame(paint) : 0;
  }
  function emit(e, tap) {
    if (reducedMotion.matches || !e.isPrimary) return;
    if (!ratio) size();
    const t = performance.now(),
      mouse = e.pointerType === "mouse";
    if (!tap && t - last < (mouse ? 30 : 48)) return;
    last = t;
    const x = e.clientX,
      y = e.clientY;
    if (mouse && !tap) {
      const el = e.target.closest(".glass,.record,#projects li,.go,.join");
      if (hover !== el) {
        hover?.style.removeProperty("translate");
        hover = el;
      }
      if (el) {
        const box = el.getBoundingClientRect(),
          u = x - box.left,
          v = y - box.top;
        el.style.setProperty("--x", u + "px");
        el.style.setProperty("--y", v + "px");
        if (el.matches(".go,.join"))
          el.style.translate =
            (u / box.width - 0.5) * 7 +
            "px " +
            (v / box.height - 0.5) * 6 +
            "px";
      }
      points = points.filter((p) => p.kind !== "glow");
    }
    function add(kind, dx = 0, dy = 0) {
      points.push({
        x,
        y,
        t,
        dx,
        dy,
        kind,
        life: kind === "glow" ? 310 : 490,
        color: Math.random() < 0.5 ? "#fff" : "#b47cff",
      });
    }
    if (tap) add("ring");
    else if (mouse) add("glow");
    for (let i = 0; i < (tap ? 7 : 1); i++)
      add(
        "dust",
        (Math.random() - 0.5) * (tap ? 76 : 9),
        (Math.random() - 0.65) * (tap ? 78 : 14),
      );
    if (points.length > limit) points.splice(0, points.length - limit);
    if (!frame) frame = requestAnimationFrame(paint);
  }
  addEventListener("pointermove", (e) => emit(e, false), { passive: true });
  addEventListener("pointerdown", (e) => (origin = e.isPrimary ? e : null), {
    passive: true,
  });
  addEventListener("pointercancel", () => (origin = null));
  addEventListener(
    "pointerup",
    (e) => {
      if (
        origin?.pointerId === e.pointerId &&
        Math.hypot(origin.clientX - e.clientX, origin.clientY - e.clientY) <
          9 &&
        e.timeStamp - origin.timeStamp < 500
      ) {
        emit(e, true);
        if (
          !reducedMotion.matches &&
          e.pointerType === "touch" &&
          e.target.closest(".heart")
        )
          navigator.vibrate?.(8);
      }
      origin = null;
    },
    { passive: true },
  );
})();
