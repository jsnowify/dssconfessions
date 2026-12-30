// Run after npm run build. A long confession saves as one set of story pictures with
// nothing cut; a short one keeps its single picture and both sizes.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { chromium, webkit } from "playwright";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const origin = "http://localhost:4173";
const id = "00000000-0000-4000-8000-000000000001";
const short = "A song for you.";
const long = "I still think about the day we met. Umuulan noon, at wala kang dalang payong. ".repeat(38).trim();
const [chrome, safari] = await Promise.all([chromium.launch(), webkit.launch()]);

async function dialog({ width, content, theme, browser = chrome, sheet = true }) {
  const touch = width < 641;
  const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: touch, hasTouch: touch });
  page.setDefaultTimeout(30000);
  await page.addInitScript((sheet) => {
    if (sheet) {
      navigator.canShare = () => true;
      navigator.share = async ({ files }) => { window.shared = files.map(({ name, size }) => ({ name, size })); };
    }
    window.drawn = "";
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) {
      window.drawn += text + " ";
      return fillText.call(this, text, ...rest);
    };
  }, touch && sheet);
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (!url.protocol.startsWith("http")) return route.continue();
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith("/settings")) return route.fulfill({ json: { allowReplies: true } });
    if (/\/(replies|top-searches)$/.test(url.pathname)) return route.fulfill({ json: [] });
    if (url.pathname.startsWith("/api/")) return route.fulfill({ json: [{
      id, theme, content, recipient_to: "Reader", created_at: "2026-02-20T00:00:00Z", song_name: "Track", artist_name: "Artist",
    }] });
    const file = path.join(dist, url.pathname.startsWith("/confession/") ? "private.html" : url.pathname);
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });
  await page.goto(`${origin}/confession/${id}`);
  await page.locator("button:visible", { hasText: "Save for IG" }).click();
  await page.waitForFunction(() => {
    const pictures = document.querySelectorAll(".save-preview img").length;
    return pictures && pictures === (document.querySelectorAll(".save-strip li").length || 1);
  });
  assert.equal(await page.evaluate(() => {
    const node = document.querySelector("dialog");
    return node.scrollWidth - node.clientWidth;
  }), 0, "The dialog scrolls sideways");
  return page;
}

async function longOne(options) {
  const page = await dialog({ content: long, ...options });
  const count = await page.locator(".save-strip img").count();
  assert.ok(count > 1 && count <= 10, `${count} parts`);
  assert.equal(await page.locator(".save-sizes input").count(), 0, "A long confession has one size");
  const drawn = await page.evaluate(() => window.drawn);
  assert.ok(!/…|Read the/.test(drawn), "A part is cut");
  const said = drawn.match(/payong\./g).length;
  assert.equal(said, long.match(/payong\./g).length, "Words are missing or repeated");
  for (let i = 1; i <= count; i++) assert.ok(drawn.includes(`Part ${i}/${count} `));
  const names = Array.from({ length: count }, (_, i) => `say-it-loud-${i + 1}-of-${count}.png`);
  for (let i = 2; i <= count; i++) {
    await page.getByRole("button", { name: "Next part" }).click();
    await page.getByText(`Part ${i} of ${count}`, { exact: true }).waitFor();
  }
  const apple = options.browser === safari, touch = options.width < 641;
  if (touch && options.sheet === false) {
    // No share sheet: never offer downloads that would save only one part.
    assert.equal(await page.getByRole("button", { name: /^(Save|Share)/ }).count(), 0);
    await page.getByText("Press and hold each part").waitFor();
  } else if (touch) {
    if (apple) assert.equal(await page.getByRole("button", { name: /^Save all/ }).count(), 0);
    await page.getByRole("button", { name: apple ? `Save or share all ${count}` : `Share all ${count}` }).click();
    assert.deepEqual((await page.evaluate(() => window.shared)).map(({ name }) => name), names);
  } else if (apple) {
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: `Save all ${count}` }).click()]);
    assert.equal(file.suggestedFilename(), `say-it-loud-${count}-parts.zip`);
    if (process.env.KEEP_ZIP) await file.saveAs(process.env.KEEP_ZIP);
  } else {
    const files = [];
    page.on("download", (file) => files.push(file.suggestedFilename()));
    await page.getByRole("button", { name: `Save all ${count}` }).click();
    await page.getByText(`All ${count} parts saved`).waitFor();
    await page.waitForTimeout(300);
    assert.deepEqual(files, names);
  }
  await page.close();
  console.log("Long confession passed:", options.browser === safari ? "Safari" : "Chrome", options.theme ?? "original card", options.width, `${count} parts`);
}

async function shortOne(options) {
  const page = await dialog({ content: short, ...options });
  assert.equal(await page.locator(".save-sizes input").count(), 2);
  await page.locator(".save-size", { hasText: "Post" }).click();
  await page.locator('.save-image[style*="1350"]:not([role])').waitFor();
  assert.ok(!/Part \d/.test(await page.evaluate(() => window.drawn)));
  await page.close();
  console.log("Short confession passed:", options.theme ?? "original card", options.width);
}

try {
  await Promise.all([
    longOne({ width: 360, theme: "love" }),
    longOne({ width: 390, theme: null }),
    longOne({ width: 1280, theme: "notebook" }),
    longOne({ width: 390, theme: "love", browser: safari }),
    longOne({ width: 390, theme: null, browser: safari, sheet: false }),
    longOne({ width: 1280, theme: "love", browser: safari }),
    shortOne({ width: 360, theme: "love" }),
    shortOne({ width: 1280, theme: null }),
  ]);
} finally {
  await Promise.all([chrome.close(), safari.close()]);
}
