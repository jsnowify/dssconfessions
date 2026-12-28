import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { canonicalOrigin, sitemapXml, urlInventoryCsv } from "./seo-assets.mjs";
import { robotsForEnvironment } from "../client/src/seo/indexing.js";
import { EDITORIAL_PAGES } from "../client/src/seo/pages.js";
import { messageSize, normalizeWhitespace } from "../client/src/utils/confession-spacing.mjs";
import { THEMES } from "../client/src/theme/themes.js";
import {
  ROUTES_CONFIG,
  DEFAULT_SITE_URL,
  LOCALES,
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
  "/community-guidelines": "src/views/GuidelinesView.jsx",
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

// Ask for the page's first data before the stylesheets and app download.
// `pick` is source text for a function returning [key, query] or nothing.
const earlyRows = (pick) => process.env.VITE_API_BASE_URL ? "" : `<script>
      (function () {
        const want = window.AbortSignal?.timeout && (${pick})();
        if (want) document.earlyRows = { key: want[0], rows:
          fetch("/api/confessions?" + new URLSearchParams(want[1]), { signal: AbortSignal.timeout(35000) })
            .then(response => response.ok ? response.json() : null)
            .catch(() => null) };
      })();
    </script>`;

// Paint plain text in the waiting cards while the app loads, never in HTML.
const fillCards = (selector) => `
        document.earlyRows?.rows.then(rows => {
          if (!Array.isArray(rows)) return;
          const normalize = ${normalizeWhitespace.toString()};
          const fill = (node, text) => {
            if (!node?.isConnected || typeof text !== "string" || !text.trim()) return;
            node.textContent = text;
            node.dataset.ready = "";
          };
          document.querySelectorAll("${selector} .hero-excerpt").forEach((node, i) => {
            const text = normalize(rows[i]?.content || "").trim();
            if (text) fill(node, '"' + (node.classList.contains("line-clamp-5") ? text.replace(/\\n+/g, "\\n") : text) + '"');
          });
          const row = rows[0];
          if (row) fill(document.querySelector("${selector} .hero-greeting"), "Hello, " +
            (row.is_automated || row.content?.startsWith("[Automated fiction]") ? "Short Stories" : row.recipient_to));
        });`;

// Opened confessions, name searches and admin share one unindexed file. It
// carries each page's empty loading state and shows the one the address needs.
async function writePrivateShell(shell, { App, load, chunks }) {
  const query = "PRIVATE_QUERY";
  const routes = {
    details: ["src/views/DetailsView.jsx", { view: "details", confessionId: "loading", query: "" }],
    browse: ["src/views/BrowseView.jsx", { view: "browse", confessionId: null, query }],
    "bot-admin": ["src/views/BotAdminView.jsx", { view: "bot-admin", confessionId: null, query: "" }],
  };
  const files = {};
  let templates = "";
  for (const [view, [source, initialRoute]] of Object.entries(routes)) {
    files[view] = chunks(source);
    const body = renderToString(React.createElement(App, { initialRoute, initialViews: { [view]: (await load(source)).default } }));
    if (body.includes("<!--$!-->")) throw new Error("SSR fallback on " + view);
    templates += `<template data-shell="${view}">${body.replaceAll(query, "")}</template>\n`;
  }
  const head = earlyRows(`() => {
          const id = location.pathname.match(/^\\/confessions?\\/([0-9a-f-]{36})\\/?$/i)?.[1];
          if (id) return ["id:" + id.toLowerCase(), { id: id.toLowerCase() }];
          const params = new URLSearchParams(location.search);
          if (location.pathname.startsWith("/admin") || params.has("id") || params.has("confession")) return;
          const to = (params.get("to") || params.get("search") || "").trim().slice(0, 50);
          if (to) return ["to:" + to, { to, limit: 21 }];
        }`);
  const show = `<script>
      (function () {
        const params = new URLSearchParams(location.search);
        const view = location.pathname.startsWith("/admin") ? "bot-admin"
          : /^\\/confessions?\\//i.test(location.pathname) || params.get("confession") || params.get("id") ? "details" : "browse";
        for (const file of ${JSON.stringify(files)}[view]) {
          const link = document.createElement("link");
          link.rel = "modulepreload";
          link.crossOrigin = "";
          link.href = "/" + file;
          document.head.append(link);
        }
        const root = document.getElementById("root");
        root.append(document.querySelector('template[data-shell="' + view + '"]').content.cloneNode(true));
        const search = view === "browse" && root.querySelector("#browse-search-input");
        if (search) search.value = params.get("to") || params.get("search") || "";
${fillCards("#root")}
      })();
    </script>`;
  const html = shell
    .replace("<head>", () => "<head>" + head)
    .replace('<div id="root"></div>', () => '<div id="root"></div>\n' + templates + show);
  await fs.writeFile(path.join(distDir, "private.html"), html);
}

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

  // The whole stylesheet is small once compressed. In the page itself, the first
  // paint does not wait for another request, and the browser finds the fonts at
  // once. Do not preload them: that delayed the first paint by half a second.
  const sheet = templateHtml.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/);
  if (!sheet) throw new Error("Stylesheet link not found");
  const css = await fs.readFile(path.join(distDir, sheet[1]), "utf8");
  if (/<\/style/i.test(css)) throw new Error("Stylesheet cannot be inlined");
  templateHtml = templateHtml.replace(sheet[0], () => `<style>${css.trim()}</style>`);

  const siteUrl = canonicalOrigin(process.env.VITE_SITE_URL || DEFAULT_SITE_URL);
  const environment = process.env.VERCEL_ENV || "";
  const pages = {};
  // Query, admin and post rewrites need an unindexed shell before JS starts.
  const privateShell = templateHtml
    .replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<link\s+rel="(?:canonical|alternate)"[^>]*>/gi, "")
    .replace(/<meta\s+name="robots"[^>]*>/i, '<meta name="robots" content="noindex, nofollow" />')
    .replace(/<meta\s+property="og:url"[^>]*>/i, "")
    .replace(/<title>.*?<\/title>/, "<title>Say It Loud</title>");
  const manifest = JSON.parse(await fs.readFile(path.join(distDir, ".vite/manifest.json"), "utf8"));

  const renderer = await createServer({
    root: path.join(rootDir, "client"),
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: "custom",
  });
  try {
    const { default: App } = await renderer.ssrLoadModule("/src/App.jsx");
    const { parseCurrentLocation } = await renderer.ssrLoadModule("/src/utils/routing.js");
    const chunks = (source) => {
      const files = new Set();
      const visit = (key) => {
        const chunk = manifest[key];
        if (!chunk || chunk.isEntry || files.has(chunk.file)) return;
        files.add(chunk.file);
        for (const imported of chunk.imports || []) visit(imported);
      };
      // A page that shares code with another is listed by name, not by source.
      visit(manifest[source] ? source : Object.keys(manifest).find(key => manifest[key].name === path.basename(source ?? "", ".jsx")));
      return [...files];
    };
    await writePrivateShell(privateShell, { App, chunks, load: source => renderer.ssrLoadModule("/" + source) });
    // Vercel answers unknown addresses with this file and a 404 status.
    const { default: NotFoundView } = await renderer.ssrLoadModule("/src/views/NotFoundView.jsx");
    const missing = renderToString(React.createElement(App, {
      initialRoute: { view: "not-found", query: "", confessionId: null }, initialViews: { "not-found": NotFoundView },
    }));
    await fs.writeFile(path.join(distDir, "404.html"), privateShell
      .replace(/<title>.*?<\/title>/, "<title>Page not found | Say It Loud</title>")
      .replace('<div id="root"></div>', () => `<div id="root" data-view="not-found">${missing}</div>`));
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
        ${messageSize.toString()}
        const rims = ${JSON.stringify(Object.fromEntries(Object.entries(THEMES).map(([id, { rim }]) => [id, rim[1]])))};
        const slots = document.querySelectorAll(".hero-cluster[data-nosnippet] .hero-excerpt");
        const normalize = ${normalizeWhitespace.toString()};
        document.homeFeed.then(rows => {
          if (!Array.isArray(rows)) return;
          slots.forEach((node, i) => {
            if (!node.isConnected || typeof rows[i]?.content !== "string") return;
            const text = normalize(rows[i].content).trim().replace(/\\n+/g, "\\n");
            if (!text) return;
            const size = messageSize(text);
            if (size) node.dataset.size = size;
            if (rims[rows[i].theme]) node.style.setProperty("--rim-side", rims[rows[i].theme]);
            node.textContent = '"' + text + '"';
            node.dataset.ready = "";
          });
        });
      }
    </script></body>`);
      }
      if (route === "/browse") html = html.replace("<head>", () => "<head>" +
        earlyRows(`() => location.search ? null : ["archive", { limit: 20 }]`))
        .replace("</body>", () => `<script>${fillCards(".browse-results")}\n    </script></body>`);
      // Fetch only this page's chunk in parallel with the entry script, rather
      // than waiting for React to request it. Other screens stay on demand.
      const preloads = [...chunks(routeModules[route]),
        ...(["/", "/browse"].includes(route) ? chunks("src/theme/frames.js") : [])];
      if (preloads.length) html = html.replace("</head>", preloads.map(file =>
        `    <link rel="modulepreload" crossorigin href="/${file}" />\n`).join("") + "  </head>");

      // 1. Language attribute
      html = html.replace(/<html[^>]*>/i, `<html lang="${config.lang}">`);
      html = html.replace(/(<meta\s+property="og:locale"\s+content=")[^"]*/i, `$1${LOCALES[config.lang]}`);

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
        `<link rel="canonical" href="${canonicalUrl}" />` + (config.lang === "en" ? `\n    <link rel="alternate" hreflang="en" href="${canonicalUrl}" />\n    <link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />` : ""),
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

      for (const [attribute, name] of [["property", "og:image"], ["name", "twitter:image"]]) {
        html = html.replace(new RegExp(`<meta\\s+${attribute}="${name}(?::alt)?"[^>]*>\\s*`, "gi"), "")
          .replace("</head>", () => `  <meta ${attribute}="${name}" content="${siteUrl}${config.image.src}" />\n    <meta ${attribute}="${name}:alt" content="${escapeHtml(config.image.alt)}" />\n  </head>`);
      }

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

