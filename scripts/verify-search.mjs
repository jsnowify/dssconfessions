// Run after npm run build. Records every painted frame while the name changes:
// "Searching…" must come first, and a count may only appear with its own name.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const dist = path.resolve(process.env.DIST || path.resolve(import.meta.dirname, "../client/dist"));
const origin = "http://localhost:4173";
const counts = { ana: 45, ben: 3, cara: 20, nobody: 0 };
const shown = name => counts[name] > 20 ? "20+" : String(counts[name]);
const posts = (to, count) => Array.from({ length: count }, (_, i) => ({
  id: "00000000-0000-4000-8000-" + String(i).padStart(12, "0"), recipient_to: to, content: "A song for you.",
  created_at: new Date(Date.UTC(2026, 1, 20) - i * 10000).toISOString(), song_name: "Track", artist_name: "Artist",
}));
const browser = await chromium.launch();

async function check(width) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  page.setDefaultTimeout(10000);
  let fail = false;
  const older = [];
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith("/top-searches")) return route.fulfill({ json: [{ term: "ben", hits: 5 }] });
    if (url.pathname.startsWith("/api/")) {
      const to = url.searchParams.get("to");
      const limit = Number(url.searchParams.get("limit"));
      const before = url.searchParams.get("before");
      if (before) {
        older.push(to);
        return route.fulfill({ json: posts(to, counts[to]).filter(row => row.created_at < before).slice(0, limit) });
      }
      await new Promise(done => setTimeout(done, 150));
      if (fail) return route.fulfill({ status: 503, json: { error: "Search is unavailable." } });
      return route.fulfill({ json: posts(to || "Reader", to ? counts[to] : 20).slice(0, limit) });
    }
    const file = url.search ? "private.html" : path.extname(url.pathname) ? url.pathname : path.join(url.pathname, "index.html");
    assert.ok(existsSync(path.join(dist, file)), file);
    return route.fulfill({ path: path.join(dist, file) });
  });
  const heading = () => page.locator(".result-count").textContent();
  // Runs in the page, so no painted frame is missed between two checks.
  const record = () => page.evaluate(() => {
    const frames = window.frames_ = [];
    const look = () => {
      if (window.frames_ !== frames) return;
      const text = document.querySelector(".result-count")?.textContent ?? "";
      const cards = document.querySelectorAll(".browse-results article").length;
      const last = frames.at(-1);
      if (last?.text !== text || last.cards !== cards) frames.push({ text, cards });
      requestAnimationFrame(look);
    };
    look();
  });
  const search = async (name, act) => {
    const before = await page.evaluate(() => document.querySelector(".result-count")?.textContent ?? "");
    await record();
    await act();
    const want = fail ? "Search did not finish" : `${shown(name)} confessions for ${name}`;
    await page.waitForFunction(text => document.querySelector(".result-count")?.textContent === text, want);
    const seen = await page.evaluate(() => window.frames_);
    const texts = seen.map(frame => frame.text).filter((text, i, all) => text !== all[i - 1]);
    assert.deepEqual(texts, [before, "Searching…", want], `${name} at ${width}`);
    assert.ok(seen.filter(f => f.text === "Searching…").every(f => f.cards === 0), name + ": old letters under a new search");
  };
  const type = name => async () => {
    await page.fill("#browse-search-input", name);
    await page.press("#browse-search-input", "Enter");
  };

  await page.goto(origin + "/browse");
  await page.locator(".browse-results article").first().waitFor();
  await search("ana", type("ana"));
  await search("nobody", type("nobody"));
  await search("cara", type("cara"));
  await page.getByText("End of stories for cara").waitFor();
  await search("ana", type("ana"));

  // Typing alone must not rename the results or change what loads next.
  await page.fill("#browse-search-input", "someone else");
  assert.equal(await heading(), "20+ confessions for ana");
  assert.equal(await page.locator(".browse-results").getByText("someone else").count(), 0);
  const more = page.getByRole("button", { name: "Load more confessions for ana" });
  await more.click();
  await page.waitForFunction(() => document.querySelector(".result-count").textContent === "40+ confessions for ana");
  await more.click();
  await page.getByText("End of stories for ana").waitFor();
  assert.equal(await heading(), "45 confessions for ana");
  assert.equal(await page.locator(".browse-results article").count(), 45);
  assert.deepEqual(older, ["ana", "ana"]);

  fail = true;
  await search("ben", type("ben"));
  fail = false;
  await search("ben", () => page.getByRole("button", { name: "Try Again" }).click());

  await page.getByText("Clear search", { exact: true }).click();
  await page.locator(".browse-helper").waitFor();
  assert.equal(await page.locator(".result-count").count(), 0);
  await page.locator(".browse-results article").first().waitFor();
  await search("ben", () => page.locator(".trend-chips button").click());

  await page.goto(origin + "/browse?to=ana");
  await page.waitForFunction(() => document.querySelector(".result-count")?.textContent === "20+ confessions for ana");
  await page.close();
}

try {
  await Promise.all([check(390), check(1280)]);
  console.log("Name search passed at 390px and 1280px: every frame, typing, older letters, error, retry, clear, chart name and link.");
} finally {
  await browser.close();
}
