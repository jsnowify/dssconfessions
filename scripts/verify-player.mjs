// Run after npm run build. The floating player shows only with a song, and nothing
// fixed covers the end of a page or, on phones, the text and buttons at its top.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { INDEXABLE_ROUTES } from "../client/src/seo/routes.js";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const origin = "http://localhost:4173";
const spotify = "https://open.spotify.com";
const id = "00000000-0000-4000-8000-000000000001";
const track = "0000000000000000000001";
const post = { id, recipient_to: "Reader", content: "A song for you.", created_at: "2026-02-20T00:00:00Z",
  song_name: "Track", artist_name: "Artist", spotify_url: `${spotify}/track/${track}`, theme: "love" };
const browser = await chromium.launch();

async function open(width) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 641, hasTouch: width < 641 });
  page.setDefaultTimeout(10000);
  await page.clock.setFixedTime(new Date("2026-12-31T12:00:00+08:00"));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === spotify) return route.fulfill({ contentType: "text/html", body: "<p>Player</p>" });
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith("/settings")) return route.fulfill({ json: { allowReplies: true } });
    if (/\/(replies|top-searches)$/.test(url.pathname)) return route.fulfill({ json: [] });
    if (url.pathname.startsWith("/api/")) return route.fulfill({ json: url.searchParams.get("to") ? [] : [post] });
    let file = path.join(dist, path.extname(url.pathname) ? url.pathname : path.join(url.pathname, "index.html"));
    if (url.pathname.startsWith("/confession/") || url.search) file = path.join(dist, "private.html");
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, path: path.join(dist, "404.html") });
  });
  return page;
}
const player = page => page.locator('aside[aria-label*="scrubber"]');
const shown = (page, want) => page.waitForFunction(want => {
  const node = document.querySelector('aside[aria-label*="scrubber"]');
  return node && node.inert !== want && getComputedStyle(node).opacity === (want ? node.className.includes("opacity-70") ? "0.7" : "1" : "0");
}, want, { polling: 100 });
// Same messages as Spotify's real player, sent from its frame.
const say = (page, position, isPaused = false) => page.frames().find(f => f.url().startsWith(spotify)).evaluate(payload =>
  parent.postMessage({ type: "playback_update", payload }, "*"),
{ isPaused, position, duration: 30000, playingURI: "spotify:track:" + track });

async function song(width) {
  const page = await open(width);
  await page.goto(`${origin}/confession/${id}`);
  await page.locator('iframe[title="Spotify Player"]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('iframe[title="Spotify Player"].absolute'));
  await page.waitForTimeout(300);
  await shown(page, false);
  await say(page, 0); await shown(page, true);
  await say(page, 4000, true); await shown(page, true);
  await say(page, 4000); await say(page, 5000);
  await player(page).getByRole("button", { name: /^Hide this control/ }).click();
  await shown(page, false);
  await say(page, 6000); await page.waitForTimeout(400); await shown(page, false);
  await say(page, 6000, true); await say(page, 6000); await shown(page, true);
  await say(page, 30000); await say(page, 30000); await shown(page, false);
  await say(page, 0); await shown(page, true);
  await page.getByRole("button", { name: "Back to Home" }).click();
  await shown(page, false);
  await page.close();
}

async function space(width, routes) {
  const page = await open(width);
  let tightest = Infinity;
  for (const route of routes) {
    await page.goto(origin + route);
    await player(page).waitFor({ state: "attached" });
    if (width < 641) {
      await page.locator(".new-year").waitFor({ state: "attached" });
      const hits = await page.evaluate(() => {
        const box = document.querySelector(".new-year-sticker")?.getBoundingClientRect();
        if (!box) return [];
        const over = r => r.width && r.height && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top;
        const walker = document.createTreeWalker(document.querySelector(".site-shell"), NodeFilter.SHOW_TEXT);
        const found = [...document.querySelectorAll("a, button, input")].filter(n => !n.closest(".new-year") && over(n.getBoundingClientRect())).map(n => n.outerHTML.slice(0, 80));
        for (let node; (node = walker.nextNode());) {
          if (!node.data.trim() || node.parentElement.closest(".new-year, script, style, .sr-only")) continue;
          const range = document.createRange(); range.selectNodeContents(node);
          if ([...range.getClientRects()].some(over)) found.push(node.data.slice(0, 40));
        }
        return found;
      });
      assert.deepEqual(hits, [], route + ": the sticker covers something");
    }
    // As if a song played: the last link must stay above the player.
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" }));
    await page.waitForTimeout(150);
    const gap = await page.evaluate(() => {
      const last = Math.max(...[...document.querySelectorAll("footer a, footer p")].map(n => n.getBoundingClientRect().bottom));
      // Highest it can sit: 20px from the edge, open size, with its lift, bob and shadow.
      return innerHeight - 20 - 60 - 6 - last;
    });
    assert.ok(gap >= 0, `${route} at ${width}: the player covers the last link by ${-gap}px`);
    tightest = Math.min(tightest, gap);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route);
  }
  await page.close();
  return tightest;
}

try {
  const routes = [...INDEXABLE_ROUTES, "/browse?to=Missing", `/confession/${id}`, "/not-a-page"].map(r => r.path ?? r);
  const half = Math.ceil(routes.length / 2);
  const [, , ...gaps] = await Promise.all([song(390), song(1280), space(390, routes.slice(0, half)), space(390, routes.slice(half)), space(360, routes.slice(0, 1)), space(320, routes.slice(0, 1)), space(1280, routes.slice(0, 3))]);
  console.log(`Floating player passed: start, pause, hide, restart, end and leaving; ${routes.length} pages, at least ${Math.round(Math.min(...gaps))}px spare under the last link.`);
} finally {
  await browser.close();
}
