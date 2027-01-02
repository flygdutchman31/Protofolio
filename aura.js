(() => {
  const canvas = document.querySelector("#aura"),
    c = canvas.getContext("2d");
  const stage = canvas.parentNode,
    hero = stage.closest(".hero");
  const matchMobile = matchMedia(
    "(max-width:1024px) and (orientation:portrait)",
  );
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI } = Math;
  const source = document.getElementById("figure");
  // Recover if a selected resolution is unavailable or fails to decode.
  function retryStatic() {
    if (!source.hasAttribute("srcset")) return;
    const other = source.currentSrc.endsWith("480.webp")
      ? "figure-800.webp"
      : "figure-480.webp";
    source.removeAttribute("srcset");
    source.src = other;
  }
  source.addEventListener("error", retryStatic, { once: true });
  if (source.complete && !source.naturalWidth) retryStatic();
  if (
    !c ||
    !window.Path2D ||
    !window.ResizeObserver ||
    !window.IntersectionObserver
  )
    return;
  // Repeatable noise keeps the sheath paths stable across resizes.
  function noise(n) {
    const x = sin(n * 37.17 + 1.4) * 18932.714;
    return x - Math.floor(x);
  }
  const tail = new Path2D(
    "M474 664 Q478 729 552 823 Q618 892 739 967 L675 950 Q604 924 557 902 L473 813 Z",
  );

  // Normalize the entire selected source. naturalWidth is density-corrected
  // for srcset and cannot be used as the bitmap's source rectangle.
  const figure = document.createElement("canvas");
  figure.width = 800;
  figure.height = 1280;
  const cache = figure.getContext("2d");
  if (!cache) return;
  let strokeWidth = 1.5,
    visible = false,
    ready = false,
    frame = 0,
    clock = 0,
    last = 0,
    slow = 0,
    reducedDetail = false;
  const body = new Path2D();
  body.rect(0, 526, 800, 725);
  body.addPath(tail);
  const contact = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  contact.addColorStop(0, "#201b39b0");
  contact.addColorStop(1, "#201b3900");
  function resize() {
    if (!ready) return;
    const d = Math.min(
      devicePixelRatio,
      reducedDetail ? 1.05 : innerWidth < 760 ? 1.45 : 1.8,
      1440 / canvas.parentElement.clientHeight,
    );
    strokeWidth = Math.min(
      2.65,
      Math.max(1.1, 1060 / (canvas.parentElement.clientHeight || 720)),
    );
    const h = Math.round(canvas.parentElement.clientHeight * d);
    if (!h) return;
    // Restore the matching static layer while a resized buffer is blank.
    source.style.visibility = "visible";
    canvas.hidden = true;
    last = 0;
    canvas.width = Math.round((h * 800) / 1440);
    canvas.height = h;
    c.setTransform(canvas.width / 800, 0, 0, h / 1440, 0, (h * 52) / 1440);
    schedule();
  }
  function loaded() {
    ready = source.naturalWidth > 0;
    if (ready) {
      cache.clearRect(0, 0, 800, 1280);
      cache.drawImage(source, 0, 0, 800, 1280);
    }
    resize();
  }
  // The HTML figure is visible immediately. Let the title finish before
  // starting canvas rendering so initial layout and font decoding take priority.
  function start() {
    source.addEventListener("load", loaded);
    if (source.complete) loaded();
  }
  setTimeout(
    () => {
      if (window.requestIdleCallback)
        requestIdleCallback(start, { timeout: 300 });
      else start();
    },
    reduce.matches ? 0 : 900,
  );
  // Preserve the source coordinates even when Safari selects the smaller WebP.
  function region(x, y, w, h, dx = x, dy = y, dw = w, dh = h) {
    c.drawImage(figure, x, y, w, h, dx, dy, dw, dh);
  }
  function character(t) {
    const lift = 1.25 * (1 - cos(t * 1.65));
    const breeze = (u) => 0.65 * sin(2.12 * u) + 0.33 * sin(3.5 * u);
    c.save();
    c.translate(0, -lift);
    // One shear anchored at the hair roots, with no displacement below them.
    c.save();
    const shear = 0.071 * breeze(t);
    c.transform(1, 0, -shear, 1, 115 * shear, 0);
    region(224, 30, 200, 85);
    c.restore();
    region(0, 115, 800, 108, 0, 114.65, 800, 108.35);
    region(0, 223, 800, 304, 0, 222.6, 800, 304.4 + lift);
    c.restore();
    c.save();
    c.clip(body, "evenodd");
    region(0, 526, 800, 720);
    c.restore();
    c.save();
    const wave = -0.055 * breeze(t - 0.28);
    c.transform(1, wave, 0, 1, 0, -474 * wave);
    c.clip(tail);
    region(470, 650, 270, 350);
    c.restore();
  }
  function water(t) {
    c.save();
    c.translate(350, 1241);
    c.scale(277, 21);
    c.fillStyle = contact;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    for (let i = 0; i < 146; i += 5) {
      c.globalAlpha = 0.62 * (1 - i / 160);
      const dx = (sin(i * 2.3 + t * 3) + sin(i * 0.4 - t * 4)) * (2 + i * 0.11);
      region(140, 1237 - i * 3, 540, 6, 140 + dx, 1241 + i, 540, 5.2);
    }
    c.globalAlpha = 1;
    c.save();
    c.beginPath();
    c.rect(-432, 1239, 1584, 150);
    c.clip();
    for (let i = 0; i < 5; i++) {
      const q = (t * 0.24 + i / 5) % 1;
      c.beginPath();
      c.ellipse(377, 1244, 152 + q * 550, 6 + q * 95, 0, 0, 2 * PI);
      c.strokeStyle = "rgba(53,40,99," + (1 - q) * 0.37 + ")";
      c.lineWidth = 2;
      c.stroke();
      c.strokeStyle = "rgba(255,255,255," + (1 - q) * 0.78 + ")";
      c.lineWidth = 4;
      c.translate(0, 3);
      c.stroke();
      c.translate(0, -3);
    }
    c.restore();
  }
  function sheath(k, offset = 0) {
    const slope = (237 + 142 * k) / 407;
    const dy = offset / Math.hypot(1, slope);
    return [229 + 407 * k - slope * dy, 687 + k * (237 + 71 * k) + dy];
  }

  // Precompute irregular segments on the original sheath centreline.
  function filament(i) {
    const path = new Path2D(),
      branch = new Path2D();
    const start = 0.022 + i * 0.157,
      seed = 91 * i;
    for (let j = 0; j <= 18; j++) {
      const k = start + j * 0.008;
      const offset = 2.6 * sin(k * 31) + 5 * (noise(seed + j) - 0.5);
      const p = sheath(k, offset);
      if (!j) path.moveTo(...p);
      else path.lineTo(...p);
      if (j === 5 || j === 14) {
        const side = noise(seed + j + 3) > 0.5 ? 1 : -1;
        branch.moveTo(...p);
        branch.lineTo(...sheath(k + 0.012, offset + side * 5));
        branch.lineTo(...sheath(k + 0.018, offset + side * 4));
        branch.lineTo(...sheath(k + 0.034, offset + side * 11));
      }
    }
    return { path, branch };
  }
  const bolts = Array.from({ length: 6 }, (_, i) => filament(i));
  let next = 1.25,
    pulse = -1,
    duration = 0.14,
    focus = 2;
  function lightning(t) {
    if (t > next) {
      pulse = t;
      duration = 0.09 + Math.random() * 0.09;
      next = t + 1.8 + Math.random() * 3;
      focus = Math.floor(Math.random() * 6);
      bolts[focus] = filament(focus);
    }
    const age = (t - pulse) / duration;
    const flash = age < 1 ? sin(PI * age) : 0;
    const width = strokeWidth;
    c.save();
    c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < 6; i++) {
      const { path, branch } = bolts[i];
      const impulse = flash * Math.max(0, 1 - Math.abs(focus - i) * 0.7);
      c.globalAlpha = Math.min(
        1,
        0.49 +
          0.29 * sin(t * 1.87 - i * 1.4) +
          0.15 * cos(t * 3.13 + i) +
          0.5 * impulse,
      );
      for (const [w, color] of reflection) {
        c.lineWidth = w * width;
        c.strokeStyle = color;
        c.stroke(path);
      }
      c.strokeStyle = "#f52242";
      c.lineWidth = width;
      c.stroke(path);
      c.lineWidth = 0.42 * width;
      c.strokeStyle = "#fffafa";
      c.stroke(path);
      if (impulse > 0.1) {
        c.globalAlpha = impulse * 0.9;
        c.strokeStyle = "#d71936";
        c.lineWidth = 0.7 * width;
        c.stroke(branch);
      }
    }
    c.restore();
  }
  const reflection = [
    [10, "#d7193609"],
    [5, "#d7193618"],
    [2.6, "#d7193640"],
  ];
  function draw(ms) {
    frame = 0;
    if (!visible || !ready || document.hidden) return;
    const delta = last ? ms - last : 0;
    if (last && delta < (reducedDetail ? 31 : 15) && !reduce.matches) {
      schedule();
      return;
    }
    last = ms;
    if (!reduce.matches) clock += Math.min(delta, 64) / 1000;
    slow = Math.max(0, slow + (delta > 26 ? 2 : -1));
    if (!reducedDetail && slow > 28) {
      reducedDetail = true;
      hero.classList.add("economy");
      resize();
    }
    c.clearRect(0, -52, 800, 1440);
    character(clock);
    if (!matchMobile.matches) water(clock);
    lightning(clock);
    if (canvas.hidden) {
      canvas.hidden = false;
      source.style.visibility = "hidden";
    }
    if (!reduce.matches) schedule();
  }
  // Leave the compositor free for native scrolling on slower devices.
  let scrollTimer;
  addEventListener(
    "scroll",
    () => {
      if (!visible || !reducedDetail || reduce.matches) return;
      clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      frame = last = 0;
      scrollTimer = setTimeout(() => {
        scrollTimer = 0;
        schedule();
      }, 130);
    },
    { passive: true },
  );
  function schedule() {
    if (!scrollTimer && !frame && ready && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    hero.classList.toggle("offscreen", !visible || document.hidden);
    schedule();
  }
  new ResizeObserver(resize).observe(canvas.parentElement);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  }).observe(hero);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
})();
