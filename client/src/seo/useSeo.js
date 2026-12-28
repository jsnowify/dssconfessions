import { useLayoutEffect } from "react";
import { robotsForEnvironment } from "./indexing";
import { DEFAULT_SITE_URL, SITE_NAME, DEFAULT_LANG, DEFAULT_LOCALE, LOCALES } from "./identity";
import { EDITORIAL_PAGES, VIEW_PATHS } from "./pages";

function setMetaTag(selector, attribute, value) {
  if (typeof document === "undefined") return;
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    const match = selector.match(/meta\[([^=]+)="?([^"\]]+)"?\]/);
    if (match) {
      tag.setAttribute(match[1], match[2]);
    }
    document.head.appendChild(tag);
  }
  tag.setAttribute(attribute, value);
}

function setCanonical(href) {
  if (typeof document === "undefined") return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function setHreflang(hreflang, href) {
  if (typeof document === "undefined") return;
  let link = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "alternate");
    link.setAttribute("hreflang", hreflang);
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function setJsonLd(data) {
  if (typeof document === "undefined") return;
  let script = document.head.querySelector('script[id="dynamic-jsonld"]');
  if (!script) {
    script = document.createElement("script");
    script.setAttribute("type", "application/ld+json");
    script.setAttribute("id", "dynamic-jsonld");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function useSeo({ view, query = "", confessionId = null }) {
  useLayoutEffect(() => {
    const siteUrl = DEFAULT_SITE_URL;
    const privateSearch = view === "browse" && Boolean(query.trim());
    const canonicalUrl = siteUrl + (VIEW_PATHS[view] || "/");
    // The page's own HTML already describes it. The rest of the site's titles
    // and descriptions are fetched only when someone moves to another page.
    if (!privateSearch && !confessionId && VIEW_PATHS[view] && document.getElementById("prerendered-jsonld") &&
        document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") === canonicalUrl) return;

    // Static route data must not survive navigation to another page or private post.
    document.head.querySelector('script[id="prerendered-jsonld"]')?.remove();
    document.head.querySelector('meta[name="keywords"]')?.remove();

    // Set document language
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = EDITORIAL_PAGES[view]?.lang || DEFAULT_LANG;
    }

    // Optional search console verification tags
    const googleVerification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
    const bingVerification = import.meta.env.VITE_BING_SITE_VERIFICATION;
    if (googleVerification) {
      setMetaTag('meta[name="google-site-verification"]', "content", googleVerification);
    }
    if (bingVerification) {
      setMetaTag('meta[name="msvalidate.01"]', "content", bingVerification);
    }

    setMetaTag('meta[property="og:locale"]', "content", DEFAULT_LOCALE);

    // 1. Confession deep link: strictly private, noindex
    if (view === "bot-admin") {
      document.title = `Bot administration | ${SITE_NAME}`;
      setMetaTag('meta[name="robots"]', "content", "noindex, nofollow");
      document.head.querySelector('script[id="dynamic-jsonld"]')?.remove();
      return;
    }
    if (view === "not-found") {
      document.title = `Page not found | ${SITE_NAME}`;
      setMetaTag('meta[name="robots"]', "content", "noindex, nofollow");
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('script[id="dynamic-jsonld"]')?.remove();
      return;
    }
    if (view === "details" || confessionId) {
      const detailUrl = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(confessionId)
        ? siteUrl + "/confession/" + confessionId : siteUrl + "/";
      document.title = `Confession | ${SITE_NAME}`;
      setMetaTag('meta[name="description"]', "content", "A community story and song on Say It Loud.");
      setMetaTag('meta[name="robots"]', "content", "noindex, nofollow");
      setCanonical(detailUrl);
      setMetaTag('meta[property="og:title"]', "content", `Confession | ${SITE_NAME}`);
      setMetaTag('meta[property="og:description"]', "content", "Listen to an untold story paired with a song.");
      setMetaTag('meta[property="og:url"]', "content", detailUrl);
      setMetaTag('meta[property="og:type"]', "content", "website");
      setMetaTag('meta[name="twitter:card"]', "content", "summary");
      setMetaTag('meta[name="twitter:title"]', "content", `Confession | ${SITE_NAME}`);
      setMetaTag('meta[name="twitter:description"]', "content", "Listen to an untold story paired with a song.");

      // Remove structured data for user content
      const oldScript = document.head.querySelector('script[id="dynamic-jsonld"]');
      if (oldScript) oldScript.remove();
      return;
    }

    // 3. Known static routes
    // Hide searches from search engines now, before the rest has loaded.
    if (privateSearch) setMetaTag('meta[name="robots"]', "content", "noindex, nofollow");
    let current = true;
    import("./routes").then(({ ROUTES_CONFIG }) => {
      if (!current) return;
      const config = ROUTES_CONFIG[VIEW_PATHS[view]] || ROUTES_CONFIG["/"];
      if (!privateSearch) setMetaTag('meta[name="keywords"]', "content", config.keywords);
      document.title = config.title;
      setMetaTag('meta[name="description"]', "content", config.description);
      setMetaTag('meta[name="robots"]', "content", privateSearch ? "noindex, nofollow" : robotsForEnvironment(config.robots, import.meta.env.VITE_DEPLOYMENT_ENV));
      setCanonical(canonicalUrl);
      setMetaTag('meta[property="og:locale"]', "content", LOCALES[config.lang]);
      if (config.lang === DEFAULT_LANG) {
        setHreflang(DEFAULT_LANG, canonicalUrl);
        setHreflang("x-default", canonicalUrl);
      } else {
        document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
      }

      // Open Graph
      setMetaTag('meta[property="og:title"]', "content", config.title);
      setMetaTag('meta[property="og:description"]', "content", config.description);
      setMetaTag('meta[property="og:url"]', "content", canonicalUrl);
      setMetaTag('meta[property="og:type"]', "content", config.ogType || "website");
      setMetaTag('meta[property="og:site_name"]', "content", SITE_NAME);
      setMetaTag('meta[property="og:image"]', "content", siteUrl + config.image.src);
      setMetaTag('meta[property="og:image:alt"]', "content", config.image.alt);
      setMetaTag('meta[property="og:image:width"]', "content", "1200");
      setMetaTag('meta[property="og:image:height"]', "content", "630");

      // Twitter Card
      setMetaTag('meta[name="twitter:card"]', "content", "summary_large_image");
      setMetaTag('meta[name="twitter:title"]', "content", config.title);
      setMetaTag('meta[name="twitter:description"]', "content", config.description);
      setMetaTag('meta[name="twitter:image"]', "content", siteUrl + config.image.src);
      setMetaTag('meta[name="twitter:image:alt"]', "content", config.image.alt);

      // Dynamic JSON-LD structured data
      if (privateSearch) {
        document.getElementById("dynamic-jsonld")?.remove();
      } else if (typeof config.getJsonLd === "function") {
        setJsonLd(config.getJsonLd(siteUrl));
      }
    }).catch(() => { /* The page works without its new title. */ });
    return () => { current = false; };
  }, [view, query, confessionId]);
}
