const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "../..");
const moduleAt = relative => import(pathToFileURL(path.join(root, relative)).href);

test("published answers and guide schema match the posting and reply controls", async () => {
  const { MAX_REPLIES_PER_CONFESSION } = require("../config/features");
  const { FAQ_ITEMS } = await moduleAt("client/src/content/faq.js");
  const { SEND_STEPS } = await moduleAt("client/src/content/how-to-send.js");
  const { ROUTES_CONFIG, DEFAULT_SITE_URL } = await moduleAt("client/src/seo/routes.js");
  const answer = id => FAQ_ITEMS.find(item => item.id === id).answer;
  assert.ok(answer("what-is-dssconfessions").includes("formerly dssconfessions"));
  assert.ok(answer("how-many-song-replies").includes(`up to ${MAX_REPLIES_PER_CONFESSION} anonymous song replies`));
  const controls = fs.readFileSync(path.join(root, "client/src/components/ui/ConfessionFeatures.jsx"), "utf8");
  const removal = controls.match(/\["names_me", "([^"]+)"\]/)[1];
  assert.ok(answer("how-to-report-confession").includes(removal));
  const guide = ROUTES_CONFIG["/guides/how-to-send-an-anonymous-song-confession"];
  const howTo = guide.getJsonLd(DEFAULT_SITE_URL).find(node => node["@type"] === "HowTo");
  assert.deepEqual(howTo.step.map(({ name, text }) => ({ name, text })), SEND_STEPS);
});

test("build rejects legacy metadata anywhere in the document and crawler assets", async () => {
  const { checkPublishedOrigin } = await moduleAt("scripts/seo-assets.mjs");
  const old = "https://dssconfessions.vercel.app";
  for (const tag of [
    `<link rel="canonical" href="${old}/about">`,
    `<meta property="og:image" content="${old}/og-default.png">`,
    `<meta name="twitter:image" content="${old}/og-default.png">`,
    `<script type="application/ld+json">{"publisher":{"@id":"${old}/#organization"}}</script>`,
  ]) {
    assert.throws(() => checkPublishedOrigin("about/index.html", tag), /Old origin/);
  }
  for (const file of ["sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt"]) {
    assert.throws(() => checkPublishedOrigin(file, `<loc>${old}/</loc>`), /Old origin/);
  }
  checkPublishedOrigin("index.html", `<p>Originally at ${old}</p>`);
});

test("old host aliases and API take priority over the general page redirect", () => {
  const { redirects } = require("../../vercel.json");
  const oldRules = redirects.filter(rule =>
    rule.has?.some(condition => condition.type === "host" && condition.value === "dssconfessions.vercel.app"));
  assert.deepEqual(oldRules.map(({ source, destination, statusCode }) =>
    [source, destination, statusCode]), [
    ["/submit", "https://sayit-loud.vercel.app/confess", 301],
    ["/guides/how-to-send-an-anonymous-confession", "https://sayit-loud.vercel.app/guides/how-to-send-an-anonymous-song-confession", 301],
    ["/api/:path*", "https://sayit-loud.vercel.app/api/:path*", 308],
    ["/", "https://sayit-loud.vercel.app/", 301],
    ["/dssc-confessions(/?)", "https://sayit-loud.vercel.app/community-guidelines", 301],
    ["/index.html", "https://sayit-loud.vercel.app/", 301],
    ["/:path(.+)/index.html", "https://sayit-loud.vercel.app/:path", 301],
    ["/:path((?!api/).+)/", "https://sayit-loud.vercel.app/:path", 301],
    ["/:path((?!googledeb4d018bddb3f5c[.]html$).+)", "https://sayit-loud.vercel.app/:path", 301],
  ]);
});

test("old homepage redirects directly and Google verification stays a static file", () => {
  const { redirects } = require("../../vercel.json");
  const home = redirects.find(rule => rule.source === "/");
  assert.deepEqual(home.has, [{ type: "host", value: "dssconfessions.vercel.app" }]);
  assert.equal(home.statusCode, 301);
  assert.equal(home.destination, "https://sayit-loud.vercel.app/");

  const file = "googledeb4d018bddb3f5c.html";
  const fallback = redirects.findLast(rule => rule.has);
  const pattern = new RegExp("^/" + fallback.source.slice("/:path".length) + "$");
  assert.ok(!pattern.test("/" + file));
  assert.ok(pattern.test("/about"));
  assert.ok(pattern.test("/guides/" + file));
  assert.equal(fs.readFileSync(path.join(root, "client/public", file), "utf8").trim(),
    "google-site-verification: " + file);
});

test("duplicate addresses redirect once, straight to the page", () => {
  const { redirects } = require("../../vercel.json");
  const go = (url) => {
    for (const { source, destination, statusCode } of redirects.filter(rule => !rule.has)) {
      const named = source.replace(/:path(\(.+\))(?=\/)/, (_, group) => "(?<path>" + group.slice(1, -1) + ")");
      const match = url.match(new RegExp("^" + named + "$"));
      if (match) return { to: destination.replace(":path", match.groups?.path), statusCode };
    }
    return null;
  };
  for (const [from, to] of [
    ["/about/", "/about"], ["/songs/crush/", "/songs/crush"], ["/index.html", "/"], ["/about/index.html", "/about"],
    ["/dssc-confessions", "/community-guidelines"], ["/dssc-confessions/", "/community-guidelines"],
  ]) {
    assert.deepEqual(go(from), { to, statusCode: 301 }, from);
    assert.equal(go(to), null, to + " must not redirect again");
  }
  for (const url of ["/", "/about", "/api/confessions/", "/songs/crush"]) assert.equal(go(url), null, url);
});

test("sitemap follows current route configuration and excludes noindex pages and previews", async () => {
  const { sitemapXml, canonicalOrigin } = await moduleAt("scripts/seo-assets.mjs");
  const { ROUTES_CONFIG } = await moduleAt("client/src/seo/routes.js");
  assert.equal(canonicalOrigin("https://example.com/"), "https://example.com");
  for (const url of ["https://example.com/path", "https://user:pass@example.com", "https://example.com?to=name", "ftp://example.com"]) {
    assert.throws(() => canonicalOrigin(url));
  }
  ROUTES_CONFIG["/test-public"] = { path: "/test-public", robots: "index, follow" };
  ROUTES_CONFIG["/test-private"] = { path: "/test-private", robots: "noindex, follow" };
  try {
    const xml = sitemapXml("https://example.com/");
    assert.ok(xml.includes("<loc>https://example.com/test-public</loc>"));
    assert.ok(!xml.includes("test-private"));
    assert.ok(!xml.includes("dssconfessions.vercel.app"));
    assert.ok(!xml.includes("/confession/"));
    assert.ok(!sitemapXml("https://example.com", "preview").includes("<loc>"));
  } finally {
    delete ROUTES_CONFIG["/test-public"];
    delete ROUTES_CONFIG["/test-private"];
  }
});

test("preview noindex persists independently of page-level index directives", async () => {
  const { robotsForEnvironment } = await moduleAt("client/src/seo/indexing.js");
  for (const environment of ["preview", "development", "staging"]) {
    assert.equal(robotsForEnvironment("index, follow", environment), "noindex, nofollow");
  }
  assert.equal(robotsForEnvironment("index, follow", "production"), "index, follow");
  assert.equal(robotsForEnvironment("noindex, nofollow", "production"), "noindex, nofollow");
});

test("Homepage robots headers match private keys independently, including empty values", () => {
  const rules = require("../../vercel.json").headers.filter(rule =>
    rule.source === "/" && rule.headers.some(h => h.key.toLowerCase() === "x-robots-tag"));
  const keys = ["to", "search", "id", "confession"];
  assert.equal(rules.length, keys.length);
  for (const key of keys) {
    const rule = rules.find(r => r.has?.[0]?.key === key);
    assert.deepEqual(rule?.has, [{ type: "query", key }]);
    assert.deepEqual(rule.headers, [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]);
  }
  for (const query of ["", "utm_source=test"]) {
    const params = new URLSearchParams(query);
    assert.ok(!rules.some(rule => params.has(rule.has[0].key)));
  }
});

test("Vercel routes preserve public pages and aliases without a homepage catch-all", async () => {
  const { INDEXABLE_ROUTES } = await moduleAt("client/src/seo/routes.js");
  const config = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  for (const route of INDEXABLE_ROUTES.filter(route => route !== "/")) {
    assert.ok(config.rewrites.some(rule => rule.source === route && rule.destination === `${route}/index.html`), route);
  }
  for (const alias of ["/submit", "/guides/how-to-send-an-anonymous-confession", "/confessions/:id"]) {
    assert.ok(config.rewrites.some(rule => rule.source === alias), alias);
  }
  for (const key of ["to", "search", "id", "confession"]) {
    for (const source of ["/", "/:path*"]) {
      assert.ok(config.rewrites.some(rule => rule.source === source && rule.destination === "/private.html" &&
        rule.has?.some(condition => condition.type === "query" && condition.key === key)));
    }
    assert.ok(config.headers.some(rule => rule.has?.some(condition => condition.type === "query" && condition.key === key) &&
      rule.headers.some(header => header.key === "X-Robots-Tag" && header.value.includes("noindex"))), key);
  }
  for (const source of ["/admin", "/admin/:tab(bots|reports|moderation)", "/confessions/:id", "/confession/:id"]) {
    assert.ok(config.rewrites.some(rule => rule.source === source && rule.destination === "/private.html"));
  }
  assert.ok(!config.rewrites.some(rule => /\.\*|:path\*/.test(rule.source) && rule.destination === "/index.html"));
  assert.ok(config.rewrites.some(rule => rule.source === "/api/:path*" && rule.destination === "/api/index"));
  assert.ok(config.rewrites.some(rule => rule.source === "/confession/:id" && rule.destination === "/api/index"));
});
