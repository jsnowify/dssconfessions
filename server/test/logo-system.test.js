const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..", "..");
const publicDir = path.join(rootDir, "client", "public");
const manifestPath = path.join(publicDir, "site.webmanifest");

test("Logo System & PWA Manifest Suite", async (t) => {
  await t.test("Brand logo SVG assets satisfy architectural & security constraints", () => {
    const markSvgPath = path.join(publicDir, "logo-mark.svg");
    const monoSvgPath = path.join(publicDir, "logo-mark-mono.svg");
    const faviconSvgPath = path.join(publicDir, "favicon.svg");

    assert.ok(fs.existsSync(markSvgPath), "logo-mark.svg must exist");
    assert.ok(fs.existsSync(monoSvgPath), "logo-mark-mono.svg must exist");
    assert.ok(fs.existsSync(faviconSvgPath), "favicon.svg must exist");

    const siteLogo = fs.readFileSync(path.join(publicDir, "logo.svg"), "utf8");
    const markContent = fs.readFileSync(markSvgPath, "utf8");
    const monoContent = fs.readFileSync(monoSvgPath, "utf8");
    const faviconContent = fs.readFileSync(faviconSvgPath, "utf8");

    // Security: no script, foreignObject, or remote external links
    for (const svg of [siteLogo, markContent, monoContent, faviconContent]) {
      assert.ok(!svg.includes("<script"), "SVGs must not contain scripts");
      assert.ok(!svg.includes("<foreignObject"), "SVGs must not contain foreignObject");
      const cleanSvg = svg.replace("http://www.w3.org/2000/svg", "");
      assert.ok(!cleanSvg.includes("http://") && !cleanSvg.includes("https://"), "no remote links");
      assert.ok(!svg.includes("xlink:href"), "no remote links");
    }

    const outline = markContent.match(/<path d="([^"]+)"/)?.[1];
    assert.ok(outline && markContent.includes('#192337'));
    for (const svg of [siteLogo, markContent, monoContent, faviconContent]) {
      assert.ok(svg.includes(outline));
      assert.doesNotMatch(svg, /<text|<mask|font-family/i);
    }
    assert.doesNotMatch(siteLogo, /<rect|background|#fff/i);
    assert.doesNotMatch(markContent, /<rect/);
    assert.match(faviconContent, /<rect [^>]*rx="12" fill="#FFFFFF"/);
    assert.ok(monoContent.includes("currentColor"));
  });

  await t.test("site.webmanifest conforms to PWA specification", () => {
    assert.ok(fs.existsSync(manifestPath), "site.webmanifest must exist");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

    assert.equal(manifest.name, "Say It Loud");
    assert.equal(manifest.short_name, "SIL");
    assert.equal(manifest.theme_color, "#F6F9FF");
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);

    const maskable = manifest.icons.filter((i) => i.purpose === "maskable");
    assert.ok(maskable.length >= 2, "must provide maskable icons");
  });

  await t.test("app icons are opaque and versioned", async () => {
    // Phones paint transparent icons black. Installed apps keep the old icon until its URL changes.
    const sharp = require("sharp");
    const { icons } = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    for (const src of [...icons.map((i) => i.src), "/apple-touch-icon.png?v="]) {
      assert.match(src, /\?v=/);
      const { isOpaque } = await sharp(path.join(publicDir, src.split("?")[0])).stats();
      assert.ok(isOpaque, `${src} must be opaque`);
    }
  });
});
