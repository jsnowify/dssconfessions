// Run after npm run build. Hold responses until each placeholder can be inspected.
import assert from "node:assert/strict";
import path from "node:path";
import { chromium } from "playwright";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const origin = "http://localhost:4173";
const posts = Array.from({ length: 20 }, (_, i) => ({
  id: "00000000-0000-4000-8000-" + String(i).padStart(12, "0"),
  recipient_to: "Reader " + i,
  created_at: new Date(Date.UTC(2026, 1, 20) - i * 10000).toISOString(),
  content: "A song for you. ".repeat(i % 9 + 1),
  song_name: "Track " + i,
  artist_name: "Artist",
  album_art: origin + "/cover.png",
  spotify_url: "https://open.spotify.com/track/0000000000000000000000",
}));

async function check(browser, width) {
  const mobile = width === 360;
  const page = await browser.newPage({
    viewport: { width, height: 840 }, hasTouch: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const gates = new Map();
  function hold(key) {
    const gate = Promise.withResolvers();
    gates.set(key, gate.promise);
    return () => {
      gates.delete(key);
      gate.resolve();
    };
  }
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    const p = url.pathname;
    if (url.hostname === "open.spotify.com") {
      await gates.get("player");
      return route.fulfill({ contentType: "text/html", body: "<p>Player fixture</p>" });
    }
    if (url.origin !== origin) return route.abort();
    if (p === "/cover.png") {
      await gates.get("cover");
      return route.fulfill({ path: path.join(dist, "favicon-32.png") });
    }
    if (p.startsWith("/api/")) {
      await gates.get(p.split("/").at(-1));
      if (p.endsWith("/settings")) return route.fulfill({ json: { allowReplies: true } });
      if (p.endsWith("/replies")) return route.fulfill({ json: [] });
      if (p.endsWith("/top-searches")) return route.fulfill({ json: [{ term: "Reader", hits: 5 }] });
      if (p.endsWith("/search-song")) return route.fulfill({ json: [
        { id: "test", name: "Fixture track", artists: [{ name: "Artist" }] },
      ] });
      if (url.searchParams.get("to") === "Missing") return route.fulfill({ json: [] });
      return route.fulfill({ json: url.searchParams.has("id") ? posts.slice(0, 1) : posts });
    }
    const file = path.resolve(dist, "." + (path.extname(p) ? p : "/index.html"));
    assert.ok(file.startsWith(dist + path.sep));
    return route.fulfill({ path: file });
  });

  const show = selector => page.locator(selector).first().waitFor();
  const fits = async () => assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth), page.url());
  try {
    const home = hold("confessions");
    const cover = hold("cover");
    await page.goto(origin);
    const rebrandNotice = page.getByRole("complementary", { name: "DSSConfessions is now Say It Loud" });
    await rebrandNotice.waitFor();
    await show(".crate-placeholder");
    assert.equal(await page.locator(".hero-tile .card-skeleton").count(), 3);
    assert.equal(await page.locator(".crate-marquee").count(), 0);
    if (mobile) assert.equal(await page.locator(".placeholder-shape").first()
      .evaluate(e => getComputedStyle(e).animationName), "none");
    await fits();
    await rebrandNotice.getByRole("button", { name: "Got it" }).click();
    await rebrandNotice.waitFor({ state: "detached" });
    home();
    await show(".hero-tile img.placeholder-shape");
    await show(".crate-marquee article");
    cover();
    await show(".hero-tile img.media-ready");
    if (!mobile) await show(".crate-marquee[data-flow]");

    const archive = hold("confessions");
    const trends = hold("top-searches");
    await page.goto(origin + "/browse");
    await show(".browse-results .card-skeleton");
    await show('[aria-label="Trending searches"] .placeholder-shape');
    await fits();
    trends();
    await show('[aria-label="Trending searches"] .chip');
    archive();
    await show(".browse-results article");
    const search = hold("confessions");
    await page.fill("#browse-search-input", "Missing");
    await page.press("#browse-search-input", "Enter");
    await show('[aria-label="Searching confessions"]');
    search();
    await page.getByText(/No matches for/).waitFor();

    const songs = hold("search-song");
    await page.goto(origin + "/confess");
    await page.fill("#song-search-input", "Test");
    await show('.song-dropdown [aria-label="Searching Spotify"]');
    await fits();
    songs();
    await show(".song-option");

    const details = hold("confessions");
    const replies = hold("replies");
    const player = hold("player");
    await page.goto(origin + "/confession/" + posts[0].id);
    await show(".detail-card-wrap .card-skeleton");
    await fits();
    details();
    await show(".detail-card-wrap article");
    await show('[aria-label="Loading tracklist"]');
    await show(".player-placeholder");
    replies();
    player();
    await page.locator("iframe").first().scrollIntoViewIfNeeded();
    await page.locator(".player-placeholder").waitFor({ state: "detached" });
    await page.locator('[aria-label="Loading tracklist"]').waitFor({ state: "detached" });
    await page.locator("button:visible", { hasText: "Save for IG" }).click();
    await page.locator('img[alt="Confession share card preview"]').waitFor();
    await page.getByRole("button", { name: /^Close / }).click();

    await page.goto(origin + "/faq");
    await page.locator(".editorial .geo-answer-box").waitFor();
    const firstFaqBtn = page.locator(".faq-row button").first();
    await firstFaqBtn.waitFor();
    assert.equal(await page.locator('.faq-row [aria-expanded="true"]').count(), 1);
    await fits();
    if (mobile) await firstFaqBtn.tap();
    else await firstFaqBtn.press("Space");
    assert.equal(await page.locator('.faq-row [aria-expanded="true"]').count(), 0);
    await page.locator(".faq-row button").nth(1).click();
    assert.equal(await page.locator('.faq-row [aria-expanded="true"]').count(), 1);
    assert.deepEqual(errors, []);
    console.log("Loading states and FAQ passed at", width);
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
try {
  for (const width of [1280, 360]) await check(browser, width);
} finally {
  await browser.close();
}
