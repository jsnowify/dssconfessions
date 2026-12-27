// Run after npm run build. Checks the seasonal note, music across navigation and expiry.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const origin = "http://localhost:4173";
const shots = process.env.NOTE_SCREENSHOTS;
const browser = await chromium.launch({ args: ["--autoplay-policy=user-gesture-required"] });

async function open(width, now) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  page.setDefaultTimeout(8000);
  const songRequests = [];
  await page.clock.install({ time: new Date(now) });
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith("/api/")) return route.fulfill({ json: [] });
    if (url.pathname.endsWith(".mp3")) {
      songRequests.push(url.pathname);
      const body = await readFile(path.join(dist, url.pathname));
      return route.fulfill({ body, contentType: "audio/mpeg" });
    }
    const file = path.extname(url.pathname) ? url.pathname : path.join(url.pathname, "index.html");
    return route.fulfill({ path: path.join(dist, file) });
  });
  return { page, songRequests };
}

async function check(width) {
  const { page, songRequests } = await open(width, "2026-12-31T20:00:00+08:00");
  const time = () => page.evaluate(() => {
    const audio = document.getElementById("new-year-audio");
    return audio.paused ? -1 : audio.currentTime;
  });
  const advances = async label => {
    const before = await time();
    assert.ok(before > 0, label + ": song should be playing");
    await page.waitForFunction(t => document.getElementById("new-year-audio").currentTime > t, before, { polling: 100 });
  };
  await page.goto(origin + "/");
  const sticker = page.locator(".new-year-sticker");
  await sticker.waitFor();
  assert.deepEqual(songRequests, [], "The song must not download before Play");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (shots) await page.screenshot({ path: path.join(shots, `ny-${width}-sticker.png`) });
  await sticker.click({ force: true });
  const card = page.locator(".new-year-card");
  await card.getByText("DSSConfessions is now Say It Loud").waitFor();
  await page.keyboard.press("Escape");
  await card.waitFor({ state: "detached" });
  assert.ok(await sticker.evaluate(node => node === document.activeElement), "Escape returns focus");
  await sticker.click({ force: true });
  await card.getByRole("button", { name: "Play Auld Lang Syne" }).click();
  await card.getByRole("button", { name: "Pause Auld Lang Syne" }).waitFor();
  await page.waitForFunction(() => document.getElementById("new-year-audio").currentTime > 0, null, { polling: 100 });
  if (shots) await page.screenshot({ path: path.join(shots, `ny-${width}-card.png`) });
  await card.getByRole("button", { name: "Close New Year note" }).click();
  await advances("closed card");

  // PageLink navigation, a plain guide link, a plain FAQ anchor, then browser Back.
  await page.locator('footer a[href="/about"]').click();
  await page.waitForURL("**/about");
  await advances("footer link");
  await page.locator('.editorial a[href="/faq#how-to-report-confession"]').click();
  await page.waitForURL("**/faq#how-to-report-confession");
  await page.locator("#faq-panel-how-to-report-confession").waitFor();
  await advances("plain link");
  await page.goBack();
  await page.waitForURL("**/about");
  await page.goBack();
  await page.waitForURL(origin + "/");
  await advances("browser Back");
  if (shots) await page.screenshot({ path: path.join(shots, `ny-${width}-playing.png`) });
  await sticker.click({ force: true });
  await card.getByRole("button", { name: "Pause Auld Lang Syne" }).click();
  assert.equal(await time(), -1);

  // An open tab loses the note when January 8 starts in the Philippines.
  await page.clock.fastForward(8 * 24 * 60 * 60 * 1000);
  await page.locator(".new-year").waitFor({ state: "detached" });
  await page.close();
}

async function checkExpired() {
  const { page } = await open(360, "2027-01-08T00:00:01+08:00");
  const chunks = [];
  page.on("request", request => { if (request.url().includes("NewYearNote")) chunks.push(request.url()); });
  await page.goto(origin + "/");
  await page.locator('aside[aria-label*="scrubber"]').waitFor({ state: "attached" });
  assert.equal(await page.locator(".new-year").count(), 0);
  assert.deepEqual(chunks, [], "Expired note should not load any code");
  await page.close();
}

try {
  await Promise.all([check(360), check(1440), checkExpired()]);
  console.log("New Year note passed at 360px and 1440px: focus, playback across links and Back, pause, expiry.");
} finally {
  await browser.close();
}
