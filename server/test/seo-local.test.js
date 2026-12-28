const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..", "..");
const publicDir = path.join(rootDir, "client", "public");
const distDir = path.join(rootDir, "client", "dist");
const indexHtmlPath = path.join(rootDir, "client", "index.html");
const routesJsPath = path.join(rootDir, "client", "src", "seo", "routes.js");

const FORBIDDEN_SCHEMAS = [
  "CollegeOrUniversity",
  "EducationalOrganization",
  "LocalBusiness",
];

const EXPECTED_ROUTES = [
  "/",
  "/community-guidelines",
  "/browse",
  "/confess",
  "/about",
  "/faq",
  "/privacy",
  "/guides/unsent-message-with-a-song",
  "/guides/school-confessions",
  "/guides/send-the-song-alternatives",
  "/guides/confession-messages",
  "/guides/messages-for-boyfriend-or-girlfriend",
  "/guides/paano-umamin-sa-crush",
  "/songs/love",
  "/songs/missing-someone",
  "/songs/crush",
  "/songs/friendship",
  "/songs/apology",
  "/songs/closure",
  "/guides/how-to-send-an-anonymous-song-confession",
  "/guides/how-to-choose-a-song-for-your-confession",
  "/guides/is-it-safe-to-send-an-anonymous-confession",
];

test("Global SEO, GEO, AEO & Schema Invariants Suite", async (t) => {
  await t.test("routes.js defines valid global SEO and canonical constants", () => {
    assert.ok(fs.existsSync(routesJsPath), "routes.js must exist");
    const content = fs.readFileSync(path.join(rootDir, "client/src/seo/pages.js"), "utf8") + fs.readFileSync(routesJsPath, "utf8") + fs.readFileSync(path.join(rootDir, "client/src/seo/identity.js"), "utf8");

    assert.ok(content.includes('SITE_NAME = "Say It Loud"'), "SITE_NAME must be Say It Loud");
    assert.ok(content.includes('DEFAULT_LANG = "en"'), "DEFAULT_LANG must be en");
    assert.ok(content.includes('DEFAULT_LOCALE = "en_US"'), "DEFAULT_LOCALE must be en_US");
    assert.equal(content.split('areaServed: "Worldwide"').length - 1, 1, "areaServed belongs to the Organization only");

    // Verify every indexable route is listed in routes.js
    for (const route of EXPECTED_ROUTES) {
      assert.ok(content.includes(`"${route}"`), `routes.js must configure route ${route}`);
    }
  });

  await t.test("client/index.html obeys schema safety and localization rules", () => {
    const html = fs.readFileSync(indexHtmlPath, "utf8");

    assert.ok(html.includes('lang="en"'), "index.html must have lang='en'");
    assert.doesNotMatch(html, /PH-DAS|geo\.placename|portal\.dssc/);
    assert.ok(html.includes('content="en_US"'), "index.html must declare og:locale en_US");
    assert.ok(html.includes('hreflang="en"'), "index.html must have hreflang alternate");
    assert.ok(html.includes('href="/llms.txt"'), "index.html must advertise llms.txt");

    // No forbidden schemas
    for (const forbidden of FORBIDDEN_SCHEMAS) {
      assert.ok(
        !html.includes(`"${forbidden}"`),
        `index.html must not use forbidden schema ${forbidden}`,
      );
    }

    // Never impersonate portal
    assert.ok(
      !html.includes('"DSSC Portal"'),
      "index.html alternateName must not include 'DSSC Portal'",
    );
  });

  await t.test("robots.txt enforces privacy and points to canonical sitemap", () => {
    const robotsPath = path.join(publicDir, "robots.txt");
    assert.ok(fs.existsSync(robotsPath), "robots.txt must exist");
    const robots = fs.readFileSync(robotsPath, "utf8");

    assert.ok(robots.includes("Disallow: /confession/"), "robots.txt must disallow /confession/");
    assert.ok(robots.includes("Disallow: /api/"), "robots.txt must disallow /api/");
    assert.ok(robots.includes("Disallow: /*?to="), "robots.txt must disallow name filters");
    assert.ok(
      robots.includes("Sitemap: https://sayit-loud.vercel.app/sitemap.xml"),
      "robots.txt must reference sitemap.xml",
    );
  });

  await t.test("sitemap.xml has every indexable route, 0 confession URLs", () => {
    const sitemapPath = path.join(publicDir, "sitemap.xml");
    assert.ok(fs.existsSync(sitemapPath), "sitemap.xml must exist");
    const sitemap = fs.readFileSync(sitemapPath, "utf8");

    assert.ok(!sitemap.includes("/confession/"), "sitemap.xml must not expose confessions");

    for (const route of EXPECTED_ROUTES) {
      const loc = `<loc>https://sayit-loud.vercel.app${route === "/" ? "/" : route}</loc>`;
      const count = (sitemap.match(new RegExp(loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
      assert.equal(count, 1, `sitemap.xml must contain ${loc} exactly once`);
    }
  });

  await t.test("llms.txt and llms-full.txt provide generative AI orientation", () => {
    const llmsPath = path.join(publicDir, "llms.txt");
    const llmsFullPath = path.join(publicDir, "llms-full.txt");

    assert.ok(fs.existsSync(llmsPath), "llms.txt must exist");
    assert.ok(fs.existsSync(llmsFullPath), "llms-full.txt must exist");

    const llms = fs.readFileSync(llmsPath, "utf8");
    const llmsFull = fs.readFileSync(llmsFullPath, "utf8");

    for (const reference of [llms, llmsFull]) {
      assert.ok(reference.includes("up to 500 anonymous song replies"));
      assert.ok(reference.includes("/guides/"));
      assert.doesNotMatch(reference, /Davao del Sur|portal\.dssc|10-track/);
    }
  });

  await t.test("route preloads fetch only the current screen and keep archive code on demand", () => {
    if (!fs.existsSync(path.join(distDir, ".vite/manifest.json"))) return;
    for (const [route, expected] of [["", null], ["browse", "BrowseView"], ["confess", "SubmitView"], ["faq", "FaqView"], ["community-guidelines", "GuidelinesView"]]) {
      const html = fs.readFileSync(path.join(distDir, route, "index.html"), "utf8");
      const links = [...html.matchAll(/rel="modulepreload"[^>]*href="([^"]+)"/g)].map(m => m[1]);
      if (expected) assert.ok(links.some(link => link.includes(expected)), route);
      // Home needs no page code, only the outlines its first letters are drawn with.
      else assert.deepEqual(links.map(link => link.replace(/-[^/]*$/, "")), ["/assets/frames"]);
      for (const link of links) {
        assert.ok(fs.existsSync(path.join(distDir, link.replace(/^\//, ""))));
        assert.ok(!/BotAdmin|DetailsView/.test(link));
      }
    }
  });
  await t.test("informational pages ship their full content before JavaScript runs", () => {
    const expected = {
      "community-guidelines": ["Community Guidelines", "Report a post"],
      "faq": ["faq-panel-how-many-song-replies", "up to 500 anonymous song replies"],
      "privacy": ["What the site stores"],
      "guides/how-to-send-an-anonymous-song-confession": ["Write your message", "Pick a song"],
      "guides/how-to-choose-a-song-for-your-confession": ["Start with a memory"],
      "guides/is-it-safe-to-send-an-anonymous-confession": ["Read it as a stranger would"],
    };
    for (const [route, phrases] of Object.entries(expected)) {
      const file = path.join(distDir, route, "index.html");
      assert.ok(fs.existsSync(file), "Run npm run build before the SEO suite");
      const html = fs.readFileSync(file, "utf8");
      const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
      for (const phrase of phrases) assert.ok(body.includes(phrase), `${route}: ${phrase}`);
      assert.equal((html.match(/type="application\/ld\+json"/g) || []).length, 1, route);
      assert.equal((html.match(/hreflang="en"/g) || []).length, 1, route);
    }
  });
  await t.test("All public routes use global metadata and preserve their URLs", () => {
    for (const route of EXPECTED_ROUTES) {
      const html = fs.readFileSync(path.join(distDir, route, "index.html"), "utf8");
      assert.equal((html.match(/<h1\b/gi) || []).length, 1, route);
      assert.doesNotMatch(html, /portal\.dssc|Davao del Sur|PH-DAS|student portal/i);
      assert.ok(html.includes('rel="canonical"'), route);
      if (route === "/") assert.ok(html.includes('"Worldwide"'));
      if (route.includes("how-to-send")) assert.ok(html.includes('"HowTo"'));
      if (route === "/community-guidelines") assert.ok(!html.includes("<table"));
    }
  });
});
