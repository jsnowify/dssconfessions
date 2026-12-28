import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { checkPublishedOrigin, sitemapXml } from "./seo-assets.mjs";
import { robotsForEnvironment } from "../client/src/seo/indexing.js";
import {
  ROUTES_CONFIG,
  INDEXABLE_ROUTES,
  CANONICAL_DEFINITION,
} from "../client/src/seo/routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "client", "public");
const distDir = path.join(rootDir, "client", "dist");
const indexHtmlPath = path.join(rootDir, "client", "index.html");
const manifestPath = path.join(publicDir, "site.webmanifest");

const REQUIRED_BRAND_ASSETS = [
  // Preserve full precision of the approved handwritten outline (~4 KB).
  { file: "logo.svg", type: "svg", maxSize: 4352 },
  { file: "logo-mark.svg", type: "svg", maxSize: 4352 },
  { file: "logo-mark-mono.svg", type: "svg", maxSize: 4352 },
  { file: "favicon.svg", type: "svg", maxSize: 4352 },
  { file: "favicon.ico", type: "ico" },
  { file: "favicon-32.png", type: "png", width: 32, height: 32 },
  { file: "apple-touch-icon.png", type: "png", width: 180, height: 180 },
  { file: "icon-192.png", type: "png", width: 192, height: 192 },
  { file: "icon-512.png", type: "png", width: 512, height: 512 },
  { file: "icon-maskable-192.png", type: "png", width: 192, height: 192 },
  { file: "icon-maskable-512.png", type: "png", width: 512, height: 512 },
  { file: "og-default.png", type: "png", width: 1200, height: 630 },
];

// Search results cut longer titles. The school guide keeps its title by choice.
const LONG_TITLES = { "/guides/school-confessions": 63 };

const FORBIDDEN_SCHEMAS = [
  "CollegeOrUniversity",
  "EducationalOrganization",
  "LocalBusiness",
];

async function main() {
  console.log("🔍 Running Comprehensive SEO, Brand, Global SEO & AEO Verification (seo:check)...");
  let passed = true;
  const build = JSON.parse(await fs.readFile(path.join(distDir, "seo-build.json"), "utf8"));
  if (build.siteUrl !== "https://sayit-loud.vercel.app") throw new Error("Unexpected canonical origin: " + build.siteUrl);
  for (const file of await fs.readdir(distDir, { recursive: true })) {
    if (!/\.html$|(^|[\\/])(sitemap\.xml|robots\.txt|llms(-full)?\.txt)$/i.test(file)) continue;
    checkPublishedOrigin(file, await fs.readFile(path.join(distDir, file), "utf8"));
  }
  const titles = new Set();
  const descriptions = new Set();
  const keywordSets = new Set();
  const privateShell = await fs.readFile(path.join(distDir, "private.html"), "utf8");
  if (/name="keywords"|application\/ld\+json/i.test(privateShell) ||
      !privateShell.includes('name="robots" content="noindex, nofollow"')) {
    throw new Error("Private routes require a noindex shell without keywords or structured data");
  }

  // 1. Verify Brand Assets
  console.log("\n[1/5] Verifying Brand Assets...");
  for (const asset of REQUIRED_BRAND_ASSETS) {
    const filePath = path.join(publicDir, asset.file);
    try {
      const stat = await fs.stat(filePath);
      if (asset.maxSize && stat.size > asset.maxSize) {
        console.error(`  ❌ ${asset.file} exceeds size limit (${stat.size} > ${asset.maxSize} bytes)`);
        passed = false;
      } else if (asset.type === "png" && asset.width && asset.height) {
        // Vercel installs only the client and server packages. Read the PNG IHDR directly.
        const png = await fs.readFile(filePath);
        if (png.toString("hex", 0, 8) !== "89504e470d0a1a0a" || png.toString("ascii", 12, 16) !== "IHDR") {
          throw new Error("Invalid PNG header");
        }
        const meta = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
        if (meta.width !== asset.width || meta.height !== asset.height) {
          console.error(
            `  ❌ ${asset.file} dimension mismatch: expected ${asset.width}x${asset.height}, got ${meta.width}x${meta.height}`,
          );
          passed = false;
        } else {
          console.log(`  ✓ ${asset.file} (${meta.width}x${meta.height}, ${(stat.size / 1024).toFixed(1)} KB)`);
        }
      } else {
        console.log(`  ✓ ${asset.file} (${stat.size} bytes)`);
      }
    } catch {
      console.error(`  ❌ Missing required asset: ${asset.file}`);
      passed = false;
    }
  }

  // 2. Verify site.webmanifest
  console.log("\n[2/5] Verifying site.webmanifest...");
  try {
    const manifestText = await fs.readFile(manifestPath, "utf8");
    const manifest = JSON.parse(manifestText);
    if (!manifest.name || !manifest.short_name || !manifest.icons?.length) {
      console.error("  ❌ Manifest missing essential fields (name, short_name, icons)");
      passed = false;
    } else {
      console.log(`  ✓ Manifest valid: "${manifest.name}" with ${manifest.icons.length} icon definitions.`);
    }
  } catch (err) {
    console.error(`  ❌ Failed reading site.webmanifest: ${err.message}`);
    passed = false;
  }

  // 3. Verify client/index.html Head Metadata
  console.log("\n[3/5] Verifying client/index.html Head Metadata...");
  try {
    const html = await fs.readFile(indexHtmlPath, "utf8");
    const requiredChecks = [
      { name: "lang='en' attribute", test: html.includes('lang="en"') },
      { name: "No regional targeting", test: !html.includes('name="geo.') },
      { name: "llms.txt alternate link", test: html.includes('href="/llms.txt"') },
      { name: "og:locale='en_US' meta", test: html.includes('content="en_US"') },
      { name: "hreflang='en' alternate", test: html.includes('hreflang="en"') },
      { name: "hreflang='x-default' alternate", test: html.includes('hreflang="x-default"') },
      { name: "favicon.svg link", test: html.includes('href="/favicon.svg?v=sil-2"') },
      { name: "site.webmanifest link", test: html.includes('href="/site.webmanifest"') },
      { name: "theme-color meta", test: html.includes('content="#F6F9FF"') },
      { name: "og-default.png meta", test: html.includes('og-default.png') },
      { name: "JSON-LD logo schema", test: html.includes('logo.svg') },
      { name: "No 'DSSC Portal' in alternateName", test: !html.includes('"DSSC Portal"') },
    ];

    for (const check of requiredChecks) {
      if (check.test) {
        console.log(`  ✓ ${check.name}`);
      } else {
        console.error(`  ❌ Missing or failed in index.html: ${check.name}`);
        passed = false;
      }
    }

    for (const forbidden of FORBIDDEN_SCHEMAS) {
      if (html.includes(`"@type": "${forbidden}"`) || html.includes(`"@type":"${forbidden}"`)) {
        console.error(`  ❌ Forbidden schema type found in index.html: ${forbidden}`);
        passed = false;
      }
    }
  } catch (err) {
    console.error(`  ❌ Failed reading index.html: ${err.message}`);
    passed = false;
  }

  // 4. Verify Prerendered Static Pages (client/dist/)
  console.log("\n[4/5] Verifying Prerendered HTML Outputs & Global SEO Invariants...");
  const guidelinesPath = path.join(distDir, "community-guidelines", "index.html");

  try {
    const landingHtml = await fs.readFile(guidelinesPath, "utf8");

    // 5.1 One and only one <h1>
    const h1Matches = landingHtml.match(/<h1\b[^>]*>/gi);
    if (!h1Matches || h1Matches.length !== 1) {
      console.error(`  ❌ /community-guidelines expected exactly 1 <h1>, found ${h1Matches ? h1Matches.length : 0}`);
      passed = false;
    } else {
      console.log("  ✓ /community-guidelines has exactly one <h1>");
    }

    if (!landingHtml.includes("Community Guidelines")) throw new Error("Missing community guidelines");

    // 5.5 No blacklisted schema types
    for (const forbidden of FORBIDDEN_SCHEMAS) {
      if (
        landingHtml.includes(`"@type": "${forbidden}"`) ||
        landingHtml.includes(`"@type":"${forbidden}"`)
      ) {
        console.error(`  ❌ Forbidden schema type found in /community-guidelines: ${forbidden}`);
        passed = false;
      }
    }

    const inbound = Object.fromEntries(INDEXABLE_ROUTES.map(route => [route, new Set()]));
    // Require one consistent metadata graph and complete public page content.
    for (const route of INDEXABLE_ROUTES) {
      const html = await fs.readFile(path.join(distDir, route === "/" ? "" : route.slice(1), "index.html"), "utf8");
      const tags = [...html.matchAll(/<meta\s+name="keywords"\s+content="([^"]+)"/gi)];
      const terms = tags[0]?.[1].split(",").map(term => term.trim().toLowerCase()) || [];
      const key = [...terms].sort().join(",");
      if (tags.length !== 1 || tags[0][1] !== ROUTES_CONFIG[route].keywords ||
          terms.length < 5 || terms.length > 8 || terms.includes("") ||
          new Set(terms).size !== terms.length || keywordSets.has(key)) {
        throw new Error(route + " needs one unique keyword set with 5 to 8 distinct terms");
      }
      keywordSets.add(key);
      if (/davao del sur|portal\.dssc|PH-DAS|student portal/i.test(html)) throw new Error(route + " contains obsolete local targeting");
      const { lang } = ROUTES_CONFIG[route];
      const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
      const alternates = [...html.matchAll(/hreflang="en"/g)];
      if (blocks.length !== 1 || alternates.length !== (lang === "en" ? 1 : 0) || !html.includes(`<html lang="${lang}"`) || !html.includes(`name="robots" content="${robotsForEnvironment(ROUTES_CONFIG[route].robots, build.environment)}`)) {
        throw new Error(`${route} must have one route graph, one language alternate, and indexable metadata`);
      }
      const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
      const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
      if (!title || !description || titles.has(title) || descriptions.has(description)) {
        throw new Error(`${route} needs a unique title and description`);
      }
      if (title.length > (LONG_TITLES[route] || 60)) throw new Error(`${route} title has ${title.length} characters`);
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] || "";
      if (route.startsWith("/songs/") && !image.endsWith(`/og${route}.png`)) throw new Error(route + " needs its own share image");
      await fs.access(path.join(distDir, new URL(image).pathname));
      for (const [, href] of html.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) {
        const target = href.split(/[?#]/)[0];
        if (!inbound[target]) throw new Error(`${route} links to ${href}, which has no page`);
      }
      const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] || "";
      for (const [, href] of main.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/g)) if (href !== route) inbound[href].add(route);
      titles.add(title);
      descriptions.add(description);
      if ((html.match(/<h1\b/gi) || []).length !== 1) throw new Error(`${route} needs exactly one H1`);
      if (!html.includes(`rel="canonical" href="${build.siteUrl}${route}"`)) throw new Error(`${route} canonical mismatch`);
      const nodes = JSON.parse(blocks[0][1]);
      const text = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
      if (nodes.some(node => node["@type"] === "BreadcrumbList") !== text.includes('aria-label="Breadcrumb"')) {
        throw new Error(route + " must describe a breadcrumb only when the page shows one");
      }
      const faq = nodes.find(node => node["@type"] === "FAQPage");
      if (faq) for (const question of faq.mainEntity) {
        const escaped = question.acceptedAnswer.text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
        if (!text.includes(escaped)) throw new Error(`FAQ answer missing from HTML: ${question.name}`);
      }
    }
    for (const [route, from] of Object.entries(inbound)) {
      if (/^\/(songs|guides)\//.test(route) && from.size < 5) throw new Error(`${route} has only ${from.size} linking pages`);
    }
    const missing = await fs.readFile(path.join(distDir, "404.html"), "utf8");
    if (!missing.includes('content="noindex, nofollow"') || !missing.includes('href="/browse"') || /rel="canonical"/.test(missing)) {
      throw new Error("404.html must be unindexed and link back to the site");
    }
    console.log("  OK All public routes have consistent metadata; FAQ answers exist in page HTML");

  } catch (err) {
    console.error(`  ❌ Failed verifying prerendered HTML files (run npm run build first): ${err.message}`);
    passed = false;
  }

  // 5. Verify Crawlers, AI Orientation (llms.txt) & Sitemap
  console.log("\n[5/5] Verifying robots.txt, sitemap.xml, llms.txt, and llms-full.txt...");
  try {
    // 6.1 robots.txt
    const robotsPath = path.join(distDir, "robots.txt");
    const robots = await fs.readFile(robotsPath, "utf8");
    if (!robots.includes("Disallow: /confession/") || !robots.includes("Disallow: /api/")) {
      console.error("  ❌ robots.txt must disallow /confession/ and /api/");
      passed = false;
    } else {
      console.log("  ✓ robots.txt correctly disallows /confession/ and /api/");
    }

    if (!robots.includes("Sitemap: https://sayit-loud.vercel.app/sitemap.xml")) {
      console.error("  ❌ robots.txt missing Sitemap declaration");
      passed = false;
    } else {
      console.log("  ✓ robots.txt points to correct canonical sitemap.xml");
    }

    // 6.2 sitemap.xml
    const sitemapPath = path.join(distDir, "sitemap.xml");
    const sitemap = await fs.readFile(sitemapPath, "utf8");
    if (sitemap.includes("/confession/")) {
      console.error("  ❌ sitemap.xml must NEVER contain individual /confession/ URLs");
      passed = false;
    } else {
      console.log("  ✓ sitemap.xml contains 0 /confession/ URLs (privacy preserved)");
    }

    if (sitemap !== sitemapXml(build.siteUrl, build.environment)) throw new Error("Generated sitemap does not match current canonical indexable routes");
    for (const route of INDEXABLE_ROUTES.filter(route => robotsForEnvironment(ROUTES_CONFIG[route].robots, build.environment).split(/[,\s]+/).includes("index"))) {
      const expectedUrl = `<loc>${build.siteUrl}${route}</loc>`;
      const occurrences = (sitemap.match(new RegExp(expectedUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
      if (occurrences !== 1) {
        console.error(`  ❌ sitemap.xml missing or duplicate entry for ${route} (count: ${occurrences})`);
        passed = false;
      }
    }
    console.log("  OK Generated sitemap matches the build environment and canonical routes");

    // 6.3 llms.txt and llms-full.txt
    const llmsPath = path.join(distDir, "llms.txt");
    const llms = await fs.readFile(llmsPath, "utf8");
    if (!llms.includes(CANONICAL_DEFINITION)) {
      console.error("  ❌ llms.txt missing canonical definition");
      passed = false;
    } else {
      console.log("  ✓ llms.txt contains canonical definition");
    }
    const llmsFullPath = path.join(distDir, "llms-full.txt");
    const llmsFull = await fs.readFile(llmsFullPath, "utf8");
    if (!llmsFull.includes(CANONICAL_DEFINITION) || !llmsFull.includes("Community Guidelines")) {
      console.error("  ❌ llms-full.txt missing canonical definition or community guidelines");
      passed = false;
    } else {
      console.log("  ✓ llms-full.txt contains canonical definition and community guidelines");
    }
  } catch (err) {
    console.error(`  ❌ Failed verifying crawler/AI orientation files: ${err.message}`);
    passed = false;
  }

  if (!passed) {
    console.error("\n❌ seo:check failed. Please fix the reported issues.");
    process.exit(1);
  }

  console.log("\n✅ All Brand, SEO, Global SEO, Schema & AEO checks PASSED!");
}

main().catch((err) => {
  console.error("❌ seo:check error:", err);
  process.exit(1);
});
