// Browser checks against built files with neutral API responses. This verifies
// page behavior, not Vercel's deployed routing or production Core Web Vitals.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { INDEXABLE_ROUTES } from "../client/src/seo/routes.js";
import { robotsForEnvironment } from "../client/src/seo/indexing.js";

const dist = path.resolve(import.meta.dirname, "../client/dist");
const build = JSON.parse(await readFile(path.join(dist, "seo-build.json"), "utf8"));
const types = { ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".html": "text/html" };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://local").pathname);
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
try {
  browser = await chromium.launch({ headless: true });
  const staticContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  const staticPage = await staticContext.newPage();
  for (const route of INDEXABLE_ROUTES) {
    const response = await staticPage.goto(origin + route);
    assert.equal(response.status(), 200, route);
    assert.equal(await staticPage.locator("h1").count(), 1, route);
    assert.ok(await staticPage.getByRole("navigation", { name: "Main navigation", exact: true }).isVisible(), route);
    assert.ok(await staticPage.locator('a[href="/confess"]').count(), route);
    assert.ok(await staticPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}: static mobile overflow`);
  }
  await staticContext.close();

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
  let blocked = false;
  await context.route("**/api/**", route => {
    const path = new URL(route.request().url()).pathname;
    reads.add(path);
    if (blocked) return route.abort("blockedbyclient");
    const json = path === "/api/top-searches" ? [{ term: "FixtureTrend", hits: 5 }]
      : path === "/api/confessions" ? [fixture] : [];
    return route.fulfill({ json });
  });
  const page = await context.newPage();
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
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of INDEXABLE_ROUTES) {
    await page.goto(origin + route);
    await page.waitForFunction(() => !!document.getElementById("dynamic-jsonld"));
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
    const response = await page.goto(origin + route);
    assert.doesNotMatch(await response.text(), /Fixture|class="read-text|class="record-card/);
    await page.getByText(/FixtureNote/).first().waitFor({ state: "attached", timeout: 5000 });
    await assertCleanHead();
    const search = route.includes("?");
    assert.equal(await robotsMeta.getAttribute("content"), search ? "noindex, nofollow" : publicRobots);
    assert.equal(await page.locator('script[type="application/ld+json"]').count(), search ? 0 : 1);
    if (route === "/browse") await page.getByText(/FixtureTrend/).first().waitFor();
    const publicText = await page.evaluate(() => {
      const copy = document.body.cloneNode(true);
      copy.querySelectorAll("[data-nosnippet]").forEach(node => node.remove());
      return copy.textContent;
    });
    assert.doesNotMatch(publicText, /Fixture/);
    if (route === "/browse") {
      const input = page.locator("#browse-search-input");
      await input.fill("FixtureRecipient");
      await input.press("Enter");
      await page.locator(".result-count").waitFor();
      assert.equal(await robotsMeta.getAttribute("content"), "noindex, nofollow");
      await assertCleanHead();
      await page.getByLabel("Clear search text").click();
      assert.equal(await robotsMeta.getAttribute("content"), publicRobots);
    }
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
  assert.deepEqual(errors, []);
  console.log(`SEO browser checks passed: ${INDEXABLE_ROUTES.length} pages, with/without JavaScript, automatic feeds, blocked APIs and retry at 360px and 1440px, FAQ, keyboard navigation, metadata (${build.environment || "local production validation"}).`);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
