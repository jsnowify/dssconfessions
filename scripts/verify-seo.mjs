// Browser checks against built files with neutral API responses. This verifies
// page behavior, not Vercel's deployed routing or production Core Web Vitals.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { INDEXABLE_ROUTES, ROUTES_CONFIG } from "../client/src/seo/routes.js";
import { robotsForEnvironment } from "../client/src/seo/indexing.js";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const build = JSON.parse(await readFile(path.join(dist, "seo-build.json"), "utf8"));
const types = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".html": "text/html" };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://local");
    const privatePage = url.pathname === "/feedback" || [ "to", "search", "id", "confession" ].some(key => url.searchParams.has(key))
      || /^\/(admin|confessions?)(\/|$)/.test(url.pathname);
    const pathname = privatePage ? "/private.html" : decodeURIComponent(url.pathname);
    const filePath = path.resolve(dist, `.${pathname}`);
    if (!filePath.startsWith(dist + path.sep) && filePath !== dist) throw new Error("Outside build");
    const file = (await stat(filePath)).isDirectory() ? path.join(filePath, "index.html") : filePath;
    res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end("Not found"); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
// Compare public copy and destinations, excluding only live feed content.
function publicContent() {
  const copy = document.querySelector(".site-shell").cloneNode(true);
  copy.querySelectorAll("aside, svg, .hero-cluster, .card-skeleton, .crate-placeholder, .crate-marquee, .browse-results, [aria-label='Trending searches']").forEach(node => node.remove());
  return {
    text: copy.textContent.replace(/\s+/g, " ").trim(),
    links: [...copy.querySelectorAll("a")].map(link => link.getAttribute("href")),
  };
}
const snapshots = new Map();
try {
  browser = await chromium.launch({ headless: true });
  const staticContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const staticPage = await staticContext.newPage();
  for (const route of INDEXABLE_ROUTES) {
    const response = await staticPage.goto(origin + route);
    assert.equal(response.status(), 200, route);
    snapshots.set(route, await staticPage.evaluate(publicContent));
    assert.equal(await staticPage.locator('meta[name="keywords"]').getAttribute("content"), ROUTES_CONFIG[route].keywords);
    assert.equal(await staticPage.locator("h1").count(), 1, route);
    assert.ok(await staticPage.getByRole("navigation", { name: "Main navigation", exact: true }).isVisible(), route);
    assert.ok(await staticPage.locator('a[href="/confess"]').count(), route);
    assert.ok(await staticPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}: static mobile overflow`);
  }
  await staticContext.close();
  const linked = new Set([...snapshots.values()].flatMap(({ links }) => links));
  for (const route of INDEXABLE_ROUTES) assert.ok(linked.has(route), "Missing internal link to " + route);

  const context = await browser.newContext({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" });
  const fixture = {
    id: "12345678-1234-4123-8123-123456789abc",
    recipient_to: "FixtureRecipient", sender_from: "FixtureSender",
    content: "FixtureNote", created_at: "2026-01-01T00:00:00Z",
    song_name: "Sample", artist_name: "Artist",
  };
  const robots = await readFile(path.join(dist, "robots.txt"), "utf8");
  assert.match(robots, /^Disallow: \/api\/\s*$/m);
  const reads = new Set();
  let feedRequests = 0;
  let blocked = false;
  await context.route("**/api/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/confessions") feedRequests++;
    reads.add(path);
    if (blocked) return route.abort("blockedbyclient");
    const json = path === "/api/top-searches" ? [{ term: "FixtureTrend", hits: 5 }]
      : path === "/api/confessions" ? [fixture] : [];
    return route.fulfill({ json, headers: { "Cache-Control": "no-store" } });
  });
  // Check early text before hydration, including HTML-like input.
  const early = await context.newPage();
  await early.route("**/assets/*.js", route => route.abort());
  await early.route("**/api/confessions?limit=20", route =>
    route.fulfill({ json: [{ ...fixture, content: "<b>FixtureNote</b>" }] }));
  await early.goto(origin + "/");
  const excerpt = early.locator(".hero-cluster[data-nosnippet] .hero-excerpt[data-ready]");
  await excerpt.waitFor({ timeout: 5000 });
  assert.equal(await excerpt.textContent(), '"<b>FixtureNote</b>"');
  assert.equal(await excerpt.locator("*").count(), 0);
  assert.doesNotMatch(await early.locator("head").innerHTML(), /Fixture/);
  assert.doesNotMatch(await early.locator("body").innerText(), /FixtureRecipient|FixtureSender/);
  await early.close();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => {
    if (/hydration|Minified React error/i.test(msg.text())) errors.push(msg.text());
  });
  await page.addInitScript(() => {
    window.originalHeading = null;
    const observer = new MutationObserver(() => {
      const heading = document.querySelector("main h1");
      if (heading) {
        window.originalHeading = heading;
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin + "/");
    const marks = page.locator('img.logo-mark');
    const header = page.locator('a.site-logo').first();
    assert.equal((await header.innerText()).trim(), "say it loud");
    assert.equal(await header.locator("img,svg").count(), 0);
    assert.ok(await marks.count() >= 1);
    for (const mark of await marks.all()) {
      await mark.evaluate(img => img.decode());
      assert.equal(await mark.getAttribute("src"), "/logo.svg");
      assert.ok(await mark.isVisible());
    }
    assert.equal(await page.locator('meta[property="og:site_name"]').getAttribute("content"), "Say It Loud");
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), build.siteUrl + "/og-default.png");
  }
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of INDEXABLE_ROUTES) {
    await page.goto(origin + route);
    await page.waitForFunction(() => !!document.getElementById("dynamic-jsonld"));
    await page.locator('aside[aria-label*="scrubber"]').waitFor({ state: "attached" });
    assert.deepEqual(await page.evaluate(publicContent), snapshots.get(route), route);
    assert.equal(await page.locator('meta[name="keywords"]').getAttribute("content"), ROUTES_CONFIG[route].keywords);
    assert.ok(await page.evaluate(() => window.originalHeading === document.querySelector("main h1")), route + " replaced prerendered heading");
    assert.equal(await page.locator('body img[src*="favicon"], nav.site-header a.site-logo img').count(), 0, route);
    assert.equal(await page.locator('footer img.logo-mark').getAttribute("src"), "/logo.svg", route);
    assert.equal(await page.locator("h1").count(), 1, route);
    assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1, route);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), build.siteUrl + route, route);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), robotsForEnvironment("index, follow", build.environment), route);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}: mobile overflow`);
  }
  const publicRobots = robotsForEnvironment("index, follow", build.environment);
  const robotsMeta = page.locator('meta[name="robots"]');
  const assertCleanHead = async () => {
    assert.doesNotMatch(await page.locator("head").innerHTML(), /Fixture|dssconfessions\.vercel\.app/);
  };
  for (const route of ["/", "/browse", "/browse?to=FixtureRecipient"]) {
    feedRequests = 0;
    const response = await page.goto(origin + route);
    assert.doesNotMatch(await response.text(), /Fixture|class="read-text|<article class="record-card/);
    await page.getByText(/FixtureNote/).first().waitFor({ state: "attached", timeout: 5000 });
    assert.equal(feedRequests, 1, route + " should fetch the first page only once");
    await assertCleanHead();
    const search = route.includes("?");
    if (search) assert.doesNotMatch(await response.text(), /name="keywords"/i);
    assert.equal(await page.locator('meta[name="keywords"]').count(), search ? 0 : 1);
    assert.equal(await robotsMeta.getAttribute("content"), search ? "noindex, nofollow" : publicRobots);
    assert.equal(await page.locator('script[type="application/ld+json"]').count(), search ? 0 : 1);
    if (route === "/browse") await page.getByText(/FixtureTrend/).first().waitFor();
    const publicText = await page.evaluate(() => {
      const copy = document.body.cloneNode(true);
      copy.querySelectorAll("[data-nosnippet]").forEach(node => node.remove());
      return copy.textContent;
    });
    assert.doesNotMatch(publicText, /Fixture/);
    if (route === "/") {
      await page.locator(".fresh-feed").scrollIntoViewIfNeeded();
      await page.locator(".crate-marquee .read-text").first().waitFor({ state: "attached", timeout: 5000 });
    }
    if (route === "/browse") {
      const input = page.locator("#browse-search-input");
      await input.fill("FixtureRecipient");
      await input.press("Enter");
      await page.locator(".result-count").waitFor();
      assert.equal(await page.locator('meta[name="keywords"]').count(), 0);
      assert.equal(await robotsMeta.getAttribute("content"), "noindex, nofollow");
      await assertCleanHead();
      await page.getByLabel("Clear search text").click();
      assert.equal(await page.locator('meta[name="keywords"]').getAttribute("content"), ROUTES_CONFIG["/browse"].keywords);
      assert.equal(await robotsMeta.getAttribute("content"), publicRobots);
    }
  }
  for (const route of ["/admin", "/confession/" + fixture.id + "?_spa=1", "/?search=FixtureRecipient"]) {
    const response = await page.goto(origin + route);
    assert.doesNotMatch(await response.text(), /name="keywords"|Fixture/);
    await page.locator(".site-shell").waitFor({ state: "attached", timeout: 5000 });
    assert.equal(await page.locator('meta[name="keywords"]').count(), 0, route);
    assert.match(await robotsMeta.getAttribute("content"), /noindex/, route);
    await assertCleanHead();
  }
  blocked = true;
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const route of ["/", "/browse"]) {
      reads.clear();
      await page.goto(origin + route);
      const panel = page.locator(".state-panel[role=alert]");
      await panel.waitFor({ timeout: 5000 });
      const notice = page.getByRole("button", { name: "Got it", exact: true });
      if (await notice.isVisible()) await notice.click();
      await page.locator('[aria-label="Trending searches"]').waitFor({ state: "detached" });
      assert.deepEqual([...reads].sort(), route === "/" ? ["/api/confessions"] : ["/api/confessions", "/api/top-searches"]);
      assert.doesNotMatch(await page.content(), /Fixture|Show (latest )?confessions/);
      assert.equal(await page.locator(".card-skeleton, .read-text").count(), 0);
      assert.equal(await robotsMeta.getAttribute("content"), publicRobots);
      await assertCleanHead();
      assert.ok(await panel.getByRole("button", { name: /try again/i }).isVisible());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (process.env.FEED_SCREENSHOTS) {
        await page.screenshot({ path: path.join(process.env.FEED_SCREENSHOTS, (route === "/" ? "home" : "browse") + width + ".png"), fullPage: true });
      }
      blocked = false;
      await panel.getByRole("button").click();
      await page.getByText(/FixtureNote/).first().waitFor({ state: "attached", timeout: 5000 });
      blocked = true;
    }
  }
  blocked = false;
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(() => localStorage.setItem("reader-font", "inter"));
  await page.goto(origin + "/");
  await page.locator('[role="radio"][aria-checked="true"]').filter({ hasText: "Easy read" }).waitFor();
  await page.goto(origin + "/faq#how-to-report-confession");
  await page.locator("#faq-panel-how-to-report-confession").waitFor();
  assert.ok((await page.locator("#faq-panel-how-to-report-confession").innerText()).includes("Submit report"));
  await page.goto(origin + "/faq");
  await page.waitForFunction(() => !!document.getElementById("dynamic-jsonld"));
  const panel = page.locator("#faq-panel-how-many-song-replies");
  assert.equal(await panel.isVisible(), false);
  await page.locator("#faq-btn-how-many-song-replies").click();
  assert.equal(await panel.isVisible(), true);
  assert.ok((await panel.textContent()).includes("500"));
  await page.getByRole("link", { name: "Community Guidelines", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/dssc-confessions");
  await page.waitForFunction(() => document.title.includes("Community Guidelines"));
  assert.equal(await page.locator('script[type="application/ld+json"]').count(), 1);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), robotsForEnvironment("index, follow", build.environment));
  await page.locator('footer a[href="/feedback"]').click();
  await page.waitForURL("**/feedback");
  await page.getByRole("heading", { name: "What would you like to share?" }).waitFor();
  assert.equal(await robotsMeta.getAttribute("content"), "noindex, nofollow");
  assert.equal(await page.locator('meta[name="keywords"]').count(), 0);
  const direct = await page.reload();
  assert.match(await direct.text(), /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(await readFile(path.join(dist, "sitemap.xml"), "utf8"), /\/feedback/);
  const form = page.locator("main form");
  const choose = name => page.locator("main").getByRole("button", { name }).click();
  await choose(/Experience/);
  await choose("Submit");
  assert.equal(await form.locator(":invalid[type=radio]").count(), 5);
  assert.ok(await form.locator("#error-rating").isVisible());
  await page.getByRole("radio", { name: "1 star" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.ok(await page.getByRole("radio", { name: "2 stars" }).isChecked());
  assert.ok(await form.locator(".feedback-star:has(:focus-visible)").count());
  assert.equal(await form.locator("#error-rating").count(), 0);
  await choose("Back");
  assert.ok(await page.locator('.feedback-choice[aria-pressed="true"]').isVisible());
  await choose(/Report a problem/);
  const link = form.locator("[name=link]");
  for (const problem of ["A post about me", "Inappropriate content", "Bug"]) {
    await form.locator("select").selectOption(problem);
    assert.equal(await link.evaluate(el => el.required), problem !== "Bug");
    assert.equal(await form.getByText(/For moderator action/).isVisible(), problem !== "Bug");
    if (problem === "A post about me") {
      await choose("Submit");
      assert.ok(await form.locator("#error-link").isVisible());
      assert.ok(await form.locator("#error-message").isVisible());
    }
  }
  await choose("Back");
  await choose(/Suggestion/);
  const message = form.locator("[name=message]");
  await message.fill("Fixture draft");
  await form.locator("select").selectOption("Design");
  await form.locator('input[type=email]').fill("reader@example.org");
  assert.equal(await message.getAttribute("maxlength"), "2000");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const send = form.locator('button[type="submit"]');
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/api/feedback", async route => {
    await pending;
    await route.fulfill({ status: 503, json: {} });
  });
  await send.click();
  try {
    await form.getByRole("button", { name: "Sending…" }).waitFor();
    assert.ok(await send.isDisabled());
  } finally {
    release();
  }
  await form.getByRole("alert").waitFor();
  await choose("Back");
  await choose(/Suggestion/);
  assert.equal(await message.inputValue(), "Fixture draft");
  await page.route("**/api/feedback", route => route.fulfill({ json: { ok: true } }));
  await send.click();
  await page.getByText("Thanks for speaking up!").waitFor();
  assert.equal(await form.count(), 0);
  assert.deepEqual(errors, []);
  console.log(`SEO browser checks passed: ${INDEXABLE_ROUTES.length} pages, with/without JavaScript, automatic feeds, blocked APIs and retry at 360px and 1440px, FAQ, keyboard navigation, metadata (${build.environment || "local production validation"}).`);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
