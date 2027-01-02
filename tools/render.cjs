// Pre-render the original White Storm mask once, outside the page's critical path.
// Run from repository root with Playwright and Chromium installed.
const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const page = await browser.newPage();
    const images = await page.evaluate(
      async (url) => {
        const source = new Image();
        source.src = url;
        await source.decode();
        const figure = document.createElement("canvas");
        figure.width = 800;
        figure.height = 1280;
        const f = figure.getContext("2d");
        // Coordinates relative to the 800 x 1280 region at (1600,660) of the supplied 4K image.
        const outline =
          new Path2D(`M256 118 Q245 87 270 66 L266 65 Q291 43 315 41 L307 39 330 41 324 38 Q348 42 362 55 L359 50 Q402 78 390 122 L394 129 389 132 397 148 392 152 399 159 394 161 398 187 408 210 Q470 221 482 246 L489 289 496 294 514 357 519 378 518 405 525 449 518 483 522 489 516 495 518 512 510 515 515 536 507 539 509 561 502 574 495 611 486 619 490 640 476 664 Q478 729 552 823 Q618 892 722 961 L665 944 Q603 922 557 902 L659 985 Q663 1002 641 1016 L569 956 546 960 522 945 584 1005 540 979 554 1010 575 1022 566 1035 536 1033 528 1010 502 1012 510 1043 504 1049 513 1082 507 1090 515 1115 508 1150 520 1155 514 1159 500 1216 506 1237 449 1236 454 1110 439 1040 357 1033 327 1038 336 1113 331 1120 340 1161 336 1166 337 1241 180 1241 Q174 1235 182 1228 L238 1216 245 1190 263 1176 252 1104 241 1035 230 964 229 890 237 879 222 831 222 769 220 699 189 685 166 691 160 676 152 692 138 674 143 648 39 596 Q37 576 49 569 155 624 174 610 177 620 188 607 182 593 190 567 201 555 205 537 205 515 221 495 220 474 225 460 221 436 234 419 228 398 247 367 Q220 323 231 301 L232 273 Q241 231 279 218 L283 195 278 198 281 195 264 192 268 167 261 160 257 150 Z
M458 443 L466 461 462 489 471 517 463 519 473 662 463 610 Z
M259 589 L216 657 225 662 250 634 Z
M473 813 L558 888 475 830 Z M401 740 L408 779 402 773 Z M372 684 L378 689 372 702 Z`);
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
            const value = luma * 0.66 + data[i + j] * 0.34;
            data[i + j] = Math.max(6, (value * 1.18 - 17) * shade);
          }
        }
        f.putImageData(pixels, 0, 0);

        return [480, 800].map((w) => {
          const out = document.createElement("canvas");
          out.width = w;
          out.height = w * 1.6;
          const ctx = out.getContext("2d");
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(figure, 0, 0, w, out.height);
          return [w, out.toDataURL("image/webp", 0.97).split(",")[1]];
        });
      },
      "data:image/webp;base64," +
        fs.readFileSync("vergil-ultra.webp", "base64"),
    );
    for (const [width, data] of images)
      fs.writeFileSync(
        "figure-" + width + ".webp",
        Buffer.from(data, "base64"),
      );
  } finally {
    await browser.close();
  }
})();
