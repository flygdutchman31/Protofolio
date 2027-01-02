(() => {
  const canvas = document.querySelector("#aura"),
    c = canvas.getContext("2d");
  const stage = canvas.parentNode,
    hero = stage.parentNode;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI } = Math;
  const rand = Math.random;
  // Deterministic noise keeps the lunar surface fixed across orientation changes.
  function noise(n) {
    const x = sin(n * 37.17 + 1.4) * 18932.714;
    return x - Math.floor(x);
  }
  // Coordinates relative to the 800 x 1280 region at (1600,660) of the supplied 4K image.
  const outline =
    new Path2D(`M256 118 Q235 64 309 43 L326 39 321 43 351 46 344 49 367 49 361 54 Q410 83 390 122 L394 129 389 132 397 148 392 152 399 159 394 161 398 187 408 210 Q470 221 482 246 L489 289 496 294 514 357 519 378 518 405 525 449 518 483 522 489 516 495 518 512 510 515 515 536 507 539 509 561 502 574 495 611 486 619 490 640 476 664 Q478 729 552 823 Q618 892 722 961 L665 944 Q603 922 557 902 L659 985 Q663 1002 641 1016 L569 956 546 960 522 945 584 1005 540 979 554 1010 575 1022 566 1035 536 1033 528 1010 502 1012 510 1043 504 1049 513 1082 507 1090 515 1115 508 1150 520 1155 514 1159 500 1216 506 1237 449 1236 454 1110 439 1040 357 1033 327 1038 336 1113 331 1120 340 1161 336 1166 337 1241 177 1241 180 1229 238 1216 245 1190 263 1176 252 1104 241 1035 230 964 229 890 237 879 222 831 222 769 220 699 189 685 166 691 160 676 152 692 138 674 143 648 39 596 44 569 155 624 174 610 177 620 188 607 182 593 190 567 201 555 205 537 205 515 221 495 220 474 225 460 221 436 234 419 228 398 247 367 Q208 314 235 293 L232 273 Q241 231 279 218 L283 195 264 193 267 164 257 151 Z
M458 438 L465 456 485 477 470 495 479 539 464 547 470 665 457 531 Z
M259 589 L216 657 225 662 250 634 Z
M473 813 L558 888 475 830 Z M401 740 L408 779 402 773 Z M372 684 L378 689 372 702 Z`);
  const tail = new Path2D(
    "M474 664 Q478 729 552 823 Q618 892 722 961 L665 944 Q603 922 557 902 L473 813 Z",
  );
  const source = new Image(),
    figure = document.createElement("canvas");
  figure.width = 800;
  figure.height = 1280;
  const f = figure.getContext("2d");
  let visible = false,
    ready = false,
    frame = 0,
    clock = 0,
    last = 0,
    slow = 0,
    detail = 1;
  function resize() {
    const d = Math.min(devicePixelRatio, 1440 / canvas.clientHeight);
    canvas.width = Math.round(canvas.clientHeight * d * 1.1);
    canvas.height = Math.round(canvas.clientHeight * d);
    c.setTransform(
      canvas.width / 1584,
      0,
      0,
      canvas.height / 1440,
      (canvas.width * 432) / 1584,
      (canvas.height * 52) / 1440,
    );
    schedule();
  }
  source.onload = () => {
    f.clip(outline, "evenodd");

    f.drawImage(source, 1600, 660, 800, 1280, 0, 0, 800, 1280);
    // Normalize the original blue backlight once. Safari lacks canvas filters.
    const pixels = f.getImageData(0, 0, 800, 1280),
      data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const y = Math.floor(i / 3200);
      const luma = 0.29 * data[i] + 0.6 * data[i + 1] + 0.11 * data[i + 2];
      const shade = 1 - 0.48 * Math.max(0, (y - 620) / 660);
      for (let j = 0; j < 3; j++) {
        const value = luma * 0.74 + data[i + j] * 0.26;
        data[i + j] = Math.max(6, (value * 1.18 - 17) * shade);
      }
    }
    f.putImageData(pixels, 0, 0);
    ready = true;
    resize();
  };
  source.src = "vergil-ultra.webp";
  function line(path, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  function glow(x, y, w, h, color) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function character(t, wind) {
    const lift = 3.5 * (1 - cos(t * 1.6));
    // Shoulder and head travel together, with extra displacement near the tips.
    c.save();
    c.translate(0, -lift);
    for (let y = 28; y < 124; y += 3) {
      const tip = (124 - y) / 90;
      c.drawImage(
        figure,
        220,
        y,
        200,
        4,
        220 + tip * tip * wind * 14,
        y,
        200,
        4,
      );
    }
    for (let i = 0; i < 42; i++) {
      const x = 263 + noise(i) * 108,
        y = 49 + Math.pow((x - 320) / 58, 2) * 30 + noise(i + 1) * 18;
      const strand = new Path2D();
      strand.moveTo(x, y + 18);
      strand.quadraticCurveTo(
        x + 8,
        y - 11,
        x + 24 + wind * 11,
        y - 12 + sin(t * 3 + i) * 3,
      );
      line(strand, "#d3deefad", 1.5);
    }
    c.drawImage(figure, 0, 124, 800, 102, 0, 123.5, 800, 102.5);
    c.drawImage(figure, 0, 225, 800, 304, 0, 224.6, 800, 304.4 + lift);
    c.restore();
    c.save();
    const fixed = new Path2D();
    fixed.rect(0, 526, 800, 725);
    fixed.addPath(tail);
    c.clip(fixed, "evenodd");
    c.drawImage(figure, 0, 0);
    c.restore();
    // Free coat panel above the sheath. Delay increases toward the edge.
    for (let x = 474; x < 728; x += 6) {
      const k = (x - 474) / 250;
      c.save();
      c.translate(0, k * k * (15 * sin(t * 2.5 - 4 * k) - 15 * wind));
      c.clip(tail);
      c.drawImage(figure, x, 650, 7, 340, x, 650, 7, 340);
      c.restore();
    }
  }
  function water(t, power) {
    glow(350, 1241, 277, 21, "#1d183ee3");
    for (let i = 0; i < 146; i += 3) {
      c.globalAlpha = 0.62 * (1 - i / 160);
      const dx = (sin(i * 2.3 + t * 3) + sin(i * 0.4 - t * 4)) * (2 + i * 0.11);
      c.drawImage(
        figure,
        140,
        1237 - i * 3,
        540,
        6,
        140 + dx,
        1241 + i,
        540,
        3.3,
      );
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
    c.globalAlpha = 0.045 + 0.095 * power;
    glow(588, 1266, 184, 42, "#dc143c");
    for (let j = 0; j < 28; j++) {
      c.fillStyle = "#dc143c";
      c.fillRect(
        518 + 100 * noise(j) + sin(j + t * 4) * 18,
        1246 + noise(j + 10) * 85,
        10 + noise(j + 2) * 62,
        2,
      );
    }
    c.globalAlpha = 1;
  }
  // Fine forks behind the silhouette, on a slower cycle than Yamato.
  function sky(t) {
    c.save();
    c.globalAlpha = 0.29 + 0.16 * sin(t * 1.48);
    for (const [x, y, dx, dy] of [
      [-298, 60, 490, 374],
      [1070, 95, -445, 244],
      [-75, 287, 172, 125],
      [924, 139, -132, 4],
    ]) {
      const bolt = new Path2D();
      for (let i = 0; i <= 92; i++) {
        const q = i / 92;
        const v =
          18 * sin(q * 9) +
          8 * sin(q * 27) +
          5 * sin(q * 65) +
          (noise(i) * 2 - 1) * 6;
        bolt.lineTo(
          x + q * dx + v * 0.54,
          y + q * dy - v * Math.sign(dx) * 0.64,
        );
      }
      line(bolt, "#7928ff", 1.55);
    }
    c.restore();
  }
  function shards(t, wind) {
    for (let i = 0; i < 22 * detail; i++) {
      const size = i === 0 ? 73 : i === 1 ? 42 : 5 + noise(i + 4) ** 3 * 23;
      const x =
        i === 0
          ? 1040
          : i === 1
            ? -208
            : 350 + (i % 2 ? 1 : -1) * (238 + noise(i) * 492);
      const y = i === 0 ? 53 : i === 1 ? 918 : 50 + noise(i + 7) * 977;
      c.save();
      c.translate(
        x + wind * 23 + sin(t * 0.61 + i) * 17,
        y + sin(t * (0.48 + noise(i)) + i) * 26,
      );
      c.rotate((i < 2 ? 0.95 : i * 2) + sin(t * 0.5 + i) * 0.35);
      c.scale(size * (0.82 + 0.18 * cos(t + i)), size);
      const glass = new Path2D("M0 0 L.24 .8 .1 1.6 -.14 .83 Z");
      const grad = c.createLinearGradient(-0.14, 0, 0.24, 0);
      grad.addColorStop(0, "#fafaff");
      grad.addColorStop(0.4, "#625d80");
      grad.addColorStop(0.46, "#ffffff");
      grad.addColorStop(1, "#333055");
      c.fillStyle = grad;
      c.fill(glass);
      line(glass, "#fff", 0.04);
      c.restore();
    }
  }
  let next = 3 + rand() * 4,
    start = -1,
    duration = 0.2;
  // Project each discharge in the local tangent/normal frame of Yamato.
  function sheath(k, offset = 0) {
    const slope = (237 + 142 * k) / 407;
    const dy = offset / Math.hypot(1, slope);
    return [229 + 407 * k - slope * dy, 687 + k * (237 + 71 * k) + dy];
  }

  // Start, end, outward reach, angular sweep and initial angle. The back
  // of each loop disappears behind the sheath instead of crossing its face.
  const arcs = [
    [0.035, 0.32, 48, 1.43, -0.68],
    [0.285, 0.675, 62, 1.48, -0.81],
    [0.615, 0.982, 49, 1.46, -0.69],
  ];
  function lightning(t, power) {
    c.save();
    c.lineJoin = c.lineCap = "round";
    const pulse = (t - start) / duration;
    arcs.forEach(([from, to, radius, sweep, angle], index) => {
      const phase = t * (4.3 + noise(index) * 2) + index * 73;
      const seed = Math.floor(phase);
      const mix = (1 - cos(PI * (phase - seed))) / 2;
      function drift(i) {
        return (
          noise(i + seed * 137) * (1 - mix) +
          noise(i + (seed + 1) * 137) * mix -
          0.5
        );
      }
      const flash = power * Math.exp(-32 * ((from + to) / 2 - pulse) ** 2);
      const strength = Math.min(
        1,
        0.76 + 0.19 * sin(t * 4.6 + index * 8) + flash,
      );
      const bolt = new Path2D(),
        forks = new Path2D();
      let behind = false;
      for (let i = 0; i <= 30; i++) {
        const u = i / 30,
          envelope = sin(PI * u);
        const theta =
          PI * (angle + u * sweep) +
          0.48 * envelope * sin(t * 3 + index) +
          0.14 * sin(u * 15 + index);
        const k =
          from +
          (to - from) * u +
          envelope * (0.019 * drift(i) + 0.014 * sin(theta * 2 + index));
        const reach =
          21 +
          Math.sqrt(envelope) *
            (radius -
              21 +
              flash * 13 +
              10 * sin(t * 3.8 + index * 9) +
              14 * drift(Math.floor(i / 4) + 70));
        const offset =
          reach * sin(theta) +
          envelope * (20 * drift(31 + i) + 5 * sin(i * 2.6 + phase));
        const [x, y] = sheath(k, offset);
        const hidden = cos(theta) < 0 && Math.abs(offset) < 17;
        if (!i || behind || hidden) bolt.moveTo(x, y);
        else bolt.lineTo(x, y);
        behind = hidden;
        if (!hidden && (i === 7 || i === 22)) {
          forks.moveTo(x, y);
          const side = Math.sign(offset);
          for (let j = 1; j <= 7; j++) {
            const point = sheath(
              k + j * 0.006 + drift(90 + i + j) * 0.014,
              offset + side * (j * 3.8 + drift(103 + i + j) * 9),
            );
            forks.lineTo(...point);
          }
        }
        if (i === 0 || i === 30) {
          c.globalAlpha = (0.19 + 0.13 * flash) * strength;
          glow(x, y, 22, 22, "#dc143c");
          glow(x, y, 6, 6, "#ff8359");
        }
      }
      // Keep the branches cool and dim. Only a short hot section travels
      // along each discharge, leaving the surrounding crimson visible.
      const hot = 0.5 + 0.31 * sin(t * 3.1 + index * 4);
      const core = c.createLinearGradient(...sheath(from), ...sheath(to));
      core.addColorStop(0, "#ffe3c9cc");
      core.addColorStop(hot - 0.16, "#ff452650");
      core.addColorStop(hot, "#fff9ed");
      core.addColorStop(hot + 0.16, "#ff522c70");
      core.addColorStop(1, "#ffcfb0cb");
      c.globalAlpha = strength;
      line(bolt, "#ad001412", 15 + flash * 5);
      line(bolt, "#d6061936", 7 + flash * 2);
      line(forks, "#bc071c", 1.55);
      line(bolt, "#da0b1c", 3.65 + flash * 1.5);
      line(bolt, core, 1.17 + 0.8 * flash);
      if (flash > 0) {
        c.globalAlpha = flash * 0.73;
        line(bolt, "#fff6ef", 1.25);
      }
    });
    for (let j = 0; j < 18 * detail; j++) {
      const a = (t * 1.45 + noise(j + 19)) % 1;
      const [x, y] = sheath(
        0.09 + 0.81 * noise(j) + a * 0.04,
        (j % 2 ? -1 : 1) * (13 + a * 52),
      );
      c.globalAlpha = 0.81 * (1 - a);
      c.fillStyle = a < 0.12 ? "#ffb38b" : "#dc143c";
      c.fillRect(x, y, 2, 3);
    }
    c.restore();
  }
  function paint(ms) {
    frame = 0;
    if (!visible || !ready || document.hidden) return;
    const delta = last ? ms - last : 0;
    last = ms;
    if (!reduce.matches) clock += delta / 1000;
    slow = Math.max(0, slow + (delta > 23 ? 2 : -1));
    if (slow > 42) {
      detail = 0.48;
      slow = 0;
    }
    const t = clock,
      wind = 0.58 + 0.34 * sin(t * 2.5) + 0.15 * sin(t * 4.2);
    if (t >= next) {
      start = t;
      duration = 0.15 + rand() * 0.2;
      next = t + 3 + rand() * 4;
    }
    const power = t - start < duration ? sin((PI * (t - start)) / duration) : 0;
    c.clearRect(-432, -52, 1584, 1440);
    sky(t);
    character(t, wind);
    water(t, power);
    shards(t, wind);
    lightning(t, power);
    if (!reduce.matches) schedule();
  }
  function schedule() {
    if (!frame && ready && visible && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    schedule();
  }).observe(stage);
  reduce.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", () => {
    last = 0;
    schedule();
  });

  // Ignore controls, text selection, drags, and browser-cancelled touches.
  let tap;
  hero.addEventListener("pointerdown", (e) => {
    tap =
      e.isPrimary && e.button === 0 && !e.target.closest("a,button,h1,p,li")
        ? e
        : null;
  });
  hero.addEventListener("pointercancel", () => (tap = null));
  hero.addEventListener("pointerup", (e) => {
    const down = tap;
    tap = null;
    if (
      reduce.matches ||
      !down ||
      down.pointerId !== e.pointerId ||
      e.timeStamp - down.timeStamp > 360 ||
      Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 9
    )
      return;
    const box = hero.getBoundingClientRect();
    const cut = document.createElement("div");
    cut.className = "cut";
    cut.style.left = e.clientX - box.left + "px";
    cut.style.top = e.clientY - box.top + "px";
    hero.append(cut);
    for (let i = 0; i < 17; i++) {
      const spark = document.createElement("i");
      cut.append(spark);
      spark.animate(
        [
          { transform: "none" },
          {
            transform:
              "translate(" +
              (rand() - 0.5) * 248 +
              "px," +
              (rand() - 0.5) * 132 +
              "px)",
            opacity: 0,
          },
        ],
        { duration: 300 + rand() * 120, fill: "forwards" },
      );
    }
    setTimeout(() => cut.remove(), 450);
  });
})();
