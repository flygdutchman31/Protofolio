// Run with Playwright installed, e.g. BASE_URL=http://localhost:3000 node tools/qa.cjs
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const sizes = [
  [320, 568],
  [375, 667],
  [375, 812],
  [390, 844],
  [393, 852],
  [402, 874],
  [414, 896],
  [428, 926],
  [430, 932],
  [440, 956],
  [768, 1024],
  [820, 1180],
  [1024, 1366],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
];
async function run(engine, executablePath) {
  const browser = await engine.launch({ executablePath });
  try {
    const page = await browser.newPage({
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(process.env.BASE_URL || "http://localhost:3000/");
    await page.evaluate(() => document.fonts.ready);
    for (const pair of sizes) {
      for (const [width, height] of [pair, [...pair].reverse()]) {
        await page.setViewportSize({ width, height });
        for (const lang of ["en", "id"]) {
          const problems = await page.evaluate(async (lang) => {
            if (document.documentElement.lang !== lang)
              document.querySelector("#language").click();
            await new Promise(requestAnimationFrame);
            const box = (s) =>
              document.querySelector(s).getBoundingClientRect();
            const issues = [];
            if (document.body.scrollWidth > innerWidth) issues.push("overflow");
            if (
              box(".scene").top + box(".scene").height * 0.062 <
              box("header").bottom
            )
              issues.push("head");
            for (const node of document.querySelectorAll(
              "button,a,.eyebrow,.skills,.pianoRow,.ticker div,h2,h1 span",
            )) {
              const rect = node.getBoundingClientRect();
              if (rect.width && (rect.left < -1 || rect.right > innerWidth + 1))
                issues.push(node.outerHTML.slice(0, 60));
            }
            return issues;
          }, lang);
          assert.deepEqual(
            problems,
            [],
            [width, height, lang, problems].join(" "),
          );
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    assert.equal(await page.locator("html").getAttribute("lang"), "id");
    assert.equal(
      await page.locator("blockquote").innerText(),
      "“Without strength, you cannot protect anything.”",
    );
    await page.tap("#toggle");
    await page.tap("#menu a[href='#books']");
    await page.locator(".volume").first().tap();
    await page.tap("#next");
    await page.waitForFunction(() =>
      document.querySelector("output").textContent.startsWith("3"),
    );
    await page.tap("#prev");
    await page.tap(".close-book");
    for (const play of await page.locator(".play").all()) {
      await play.tap();
      await page.waitForFunction(
        () => document.querySelector("audio").currentTime > 0,
      );
      await page.locator("#player input").evaluate((el) => {
        el.value = 8;
        el.dispatchEvent(new Event("input"));
      });
      await page.waitForFunction(
        () => document.querySelector("audio").currentTime >= 8,
      );
      await play.tap();
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), "OK");
  } finally {
    await browser.close();
  }
}
(async () => {
  await run(chromium, process.env.CHROME_PATH);
  await run(webkit, process.env.WEBKIT_PATH);
})();
