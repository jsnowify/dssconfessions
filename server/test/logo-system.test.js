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

    const markContent = fs.readFileSync(markSvgPath, "utf8");
    const monoContent = fs.readFileSync(monoSvgPath, "utf8");
    const faviconContent = fs.readFileSync(faviconSvgPath, "utf8");

    // Security: no script, foreignObject, or remote external links
    for (const svg of [markContent, monoContent, faviconContent]) {
      assert.ok(!svg.includes("<script"), "SVGs must not contain scripts");
      assert.ok(!svg.includes("<foreignObject"), "SVGs must not contain foreignObject");
      const cleanSvg = svg.replace("http://www.w3.org/2000/svg", "");
      assert.ok(!cleanSvg.includes("http://") && !cleanSvg.includes("https://"), "no remote links");
      assert.ok(!svg.includes("xlink:href"), "no remote links");
    }

    // Full mark: includes title, desc, and grooves group
    assert.ok(markContent.includes("<title>"), "mark must include <title>");
    assert.ok(markContent.includes("<desc>"), "mark must include <desc>");
    assert.ok(markContent.includes('class="grooves"'), "mark must include .grooves group for spin animation");

    // Mono mark: uses evenodd compound path cutout, NO masks
    assert.ok(monoContent.includes('fill-rule="evenodd"'), "mono mark must use evenodd compound path");
    assert.ok(!monoContent.includes("<mask"), "mono mark must NOT use SVG mask elements");
    assert.ok(monoContent.includes("currentColor"), "mono mark must use currentColor");

    // Favicon: simplified, compact
    assert.ok(faviconContent.length < 1536, "favicon.svg must be compact (< 1.5KB)");
  });

  await t.test("site.webmanifest conforms to PWA specification", () => {
    assert.ok(fs.existsSync(manifestPath), "site.webmanifest must exist");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

    assert.equal(manifest.name, "DSSC Confessions");
    assert.equal(manifest.short_name, "DSSConfessions");
    assert.equal(manifest.theme_color, "#F6F9FF");
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);

    const maskable = manifest.icons.filter((i) => i.purpose === "maskable");
    assert.ok(maskable.length >= 2, "must provide maskable icons");
  });
});
