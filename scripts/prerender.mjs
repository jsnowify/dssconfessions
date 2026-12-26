import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { canonicalOrigin, sitemapXml, urlInventoryCsv } from "./seo-assets.mjs";
import { robotsForEnvironment } from "../client/src/seo/indexing.js";
import { EDITORIAL_PAGES } from "../client/src/seo/pages.js";
import { normalizeWhitespace } from "../client/src/utils/confession-spacing.mjs";
import {
  ROUTES_CONFIG,
  DEFAULT_SITE_URL,
} from "../client/src/seo/routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "client", "dist");
const publicDir = path.join(rootDir, "client", "public");
const routeModules = {
  ...Object.fromEntries(Object.keys(EDITORIAL_PAGES).map(path =>
    [path, "src/views/guides/DedicationGuide.jsx"])),
  "/browse": "src/views/BrowseView.jsx",
  "/confess": "src/views/SubmitView.jsx",
  "/about": "src/views/AboutView.jsx",
  "/dssc-confessions": "src/views/DsscLandingView.jsx",
  "/faq": "src/views/FaqView.jsx",
  "/privacy": "src/views/PrivacyView.jsx",
  "/guides/how-to-send-an-anonymous-song-confession": "src/views/guides/HowToSendGuide.jsx",
  "/guides/how-to-choose-a-song-for-your-confession": "src/views/guides/HowToChooseSongGuide.jsx",
  "/guides/is-it-safe-to-send-an-anonymous-confession": "src/views/guides/IsItSafeGuide.jsx",
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Reuse the existing build dependencies. No browser, API requests, or user
// content are involved in rendering these public informational views.
const clientRequire = createRequire(path.join(rootDir, "client/package.json"));
const { createServer } = await import(pathToFileURL(clientRequire.resolve("vite")).href);
const React = clientRequire("react");
const { renderToString } = clientRequire("react-dom/server");

async function prerender() {
  console.log("⚡ Starting Say It Loud Prerender & Static Generation...");

  const baseHtmlPath = path.join(distDir, "index.html");
  let templateHtml;
  try {
    templateHtml = await fs.readFile(baseHtmlPath, "utf8");
  } catch (err) {
    console.error(`❌ Cannot find ${baseHtmlPath}. Run vite build first.`);
    process.exit(1);
  }

  const siteUrl = canonicalOrigin(process.env.VITE_SITE_URL || DEFAULT_SITE_URL);
  const environment = process.env.VERCEL_ENV || "";
  const pages = {};
  // Query, admin and post rewrites need an unindexed shell before JS starts.
  const privateShell = templateHtml
    .replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<link\s+rel="(?:canonical|alternate)"[^>]*>/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>/i, '<meta name="robots" content="noindex, nofollow" />')
    .replace(/<title>.*?<\/title>/, "<title>Say It Loud</title>");
  await fs.writeFile(path.join(distDir, "private.html"), privateShell);
  const manifest = JSON.parse(await fs.readFile(path.join(distDir, ".vite/manifest.json"), "utf8"));

  const renderer = await createServer({
    root: path.join(rootDir, "client"),
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: "custom",
  });
  try {
    const { default: App } = await renderer.ssrLoadModule("/src/App.jsx");
    const { parseCurrentLocation } = await renderer.ssrLoadModule("/src/utils/routing.js");
    for (const [route, config] of Object.entries(ROUTES_CONFIG)) {
      const canonicalUrl = `${siteUrl}${config.path === "/" ? "/" : config.path}`;
      const jsonLdData = config.getJsonLd ? config.getJsonLd(siteUrl) : null;
      const initialRoute = parseCurrentLocation(new URL(canonicalUrl));
      const initialViews = {};
      if (routeModules[route]) {
        const module = await renderer.ssrLoadModule("/" + routeModules[route]);
        initialViews[initialRoute.view] = module.default;
      }
      // Effects never run here. Only public content and empty loading states ship.
      const bodyContent = renderToString(React.createElement(App, { initialRoute, initialViews }));
      if (bodyContent.includes("<!--$!-->")) throw new Error("SSR fallback on " + route);

      let html = templateHtml.replaceAll(DEFAULT_SITE_URL, siteUrl);
      html = html.replace("</head>", `<meta name="keywords" content="${escapeHtml(config.keywords)}" />\n  </head>`);
      // Start the same-origin request before blocking stylesheets. Paint plain
      // text in the existing nosnippet slots while React loads, never in HTML.
      if (route === "/" && !process.env.VITE_API_BASE_URL) {
        html = html.replace("<head>", `<head><script>
      if (location.pathname === "/" && !location.search && window.AbortSignal?.timeout) {
        document.homeFeed = fetch("/api/confessions?limit=20", { signal: AbortSignal.timeout(35000) })
          .then(response => response.ok ? response.json() : null)
          .catch(() => null);
      }
    </script>`);
        html = html.replace("</body>", `<script>
      if (document.homeFeed) {
        const slots = document.querySelectorAll(".hero-cluster[data-nosnippet] .hero-excerpt");
        const normalize = ${normalizeWhitespace.toString()};
        document.homeFeed.then(rows => {
          if (!Array.isArray(rows)) return;
          slots.forEach((node, i) => {
            const text = rows[i]?.content;
            if (!node.isConnected || typeof text !== "string" || !text.trim()) return;
            node.textContent = '"' + normalize(text).trim() + '"';
            node.dataset.ready = "";
          });
        });
      }
    </script></body>`);
      }
      // Fetch only this page's chunk in parallel with the entry script, rather
      // than waiting for React to request it. Other screens stay on demand.
      const preloads = new Set();
      const visit = (key) => {
        const chunk = manifest[key];
        if (!chunk || chunk.isEntry || preloads.has(chunk.file)) return;
        preloads.add(chunk.file);
        for (const imported of chunk.imports || []) visit(imported);
      };
      visit(routeModules[route]);
      if (preloads.size) html = html.replace("</head>", [...preloads].map(file =>
        `    <link rel="modulepreload" crossorigin href="/${file}" />\n`).join("") + "  </head>");

      // 1. Language attribute
      html = html.replace(/<html[^>]*>/i, '<html lang="en">');

      // 2. Title & Descriptions
      html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(config.title)}</title>`);
      html = html.replace(
        /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(config.description)}" />`,
      );

      // Replace template alternates before adding route-specific URLs.
      html = html.replace(/<link\s+rel="alternate"\s+hreflang="[^"]+"[^>]*>/gi, "");
      html = html.replace(/<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
        `<meta name="robots" content="${escapeHtml(robotsForEnvironment(config.robots, environment))}, max-image-preview:large" />`);

      // 3. Canonical & Hreflang
      html = html.replace(
        /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i,
        `<link rel="canonical" href="${canonicalUrl}" />\n    <link rel="alternate" hreflang="en" href="${canonicalUrl}" />\n    <link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`,
      );

      // 4. Open Graph & Twitter
      html = html.replace(
        /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(config.title)}" />`,
      );
      html = html.replace(
        /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(config.description)}" />`,
      );
      html = html.replace(
        /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:url" content="${canonicalUrl}" />`,
      );
      html = html.replace(
        /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
        `<meta name="twitter:title" content="${escapeHtml(config.title)}" />`,
      );
      html = html.replace(
        /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
        `<meta name="twitter:description" content="${escapeHtml(config.description)}" />`,
      );

      // 5. Injected JSON-LD
      if (jsonLdData) {
        const jsonLdBlock = `\n    <!-- Prerendered JSON-LD -->\n    <script type="application/ld+json" id="prerendered-jsonld">\n${JSON.stringify(
          jsonLdData,
          null,
          2,
        )}\n    </script>\n`;
        // The template graph belongs to Home. Keep one graph for this route.
        html = html.replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "");
        html = html.replace("</head>", `${jsonLdBlock}  </head>`);
      }

      // 6. Inject prerendered body into <div id="root"></div>
      html = html.replace(
        '<div id="root"></div>',
        () => `<div id="root" data-view="${initialRoute.view}">${bodyContent}</div>`,
      );

      const h1 = bodyContent.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1].replace(/<[^>]+>/g, "").trim();
      pages[route] = { h1: h1?.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'") };

      // 7. Write to dist folder
      const targetDir =
        route === "/" ? distDir : path.join(distDir, route.replace(/^\//, ""));
      await fs.mkdir(targetDir, { recursive: true });
      const targetFile = path.join(targetDir, "index.html");
      await fs.writeFile(targetFile, html, "utf8");

      console.log(`  ✓ Prerendered: ${route} -> ${path.relative(rootDir, targetFile)}`);
    }

  } finally {
    await renderer.close();
  }

  // 8. Copy reference assets; generate the sitemap from canonical indexable routes.
  const staticFiles = ["robots.txt", "llms.txt", "llms-full.txt"];
  for (const file of staticFiles) {
    const src = path.join(publicDir, file);
    const dest = path.join(distDir, file);
    try {
      const content = await fs.readFile(src, "utf8");
      await fs.writeFile(dest, content.replaceAll(DEFAULT_SITE_URL, siteUrl));
      console.log(`  ✓ Copied static asset: ${file}`);
    } catch {
      console.warn(`  ⚠️ Could not copy ${file} from public to dist`);
    }
  }

  await fs.writeFile(path.join(distDir, "sitemap.xml"), sitemapXml(siteUrl, environment), "utf8");
  const robotsPath = path.join(distDir, "robots.txt");
  const robots = await fs.readFile(robotsPath, "utf8");
  await fs.writeFile(robotsPath, robots.replace(/^Sitemap: .*$/m, `Sitemap: ${siteUrl}/sitemap.xml`), "utf8");
  await fs.writeFile(path.join(distDir, "seo-build.json"), JSON.stringify({ siteUrl, environment }), "utf8");
  await fs.mkdir(path.join(rootDir, "docs/seo"), { recursive: true });
  await fs.writeFile(path.join(rootDir, "docs/seo/url-inventory.csv"), urlInventoryCsv(siteUrl, pages), "utf8");
  console.log("✅ Prerender completed successfully!");
}

prerender().catch((err) => {
  console.error("❌ Prerender failed:", err);
  process.exit(1);
});

