import { PAGE_VIEWS } from "../seo/pages.js";

/**
 * Parses current window pathname and search query into a structured route.
 */
export function parseCurrentLocation(location = window.location) {
  const pathname =
    location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const searchParams = new URLSearchParams(location.search);
  if (
    pathname === "/admin" ||
    pathname === "/admin/bots" ||
    pathname === "/admin/reports" ||
    pathname === "/admin/moderation"
  ) {
    return {
      view: "bot-admin",
      query: "",
      confessionId: null,
      adminTab: pathname === "/admin/bots" ? "bots" : "moderation",
    };
  }

  // 1. Confession deep link: /confession/:id or ?confession=:id or ?id=:id
  const confessionMatch = pathname.match(/^\/confession(?:s)?\/([a-f0-9-]+)$/i);
  const confessionId =
    confessionMatch?.[1] ||
    searchParams.get("confession") ||
    searchParams.get("id");
  if (confessionId) {
    return { view: "details", confessionId, query: "" };
  }

  // 2. Browse: /browse or ?to= or ?search=
  if (
    pathname === "/browse" ||
    searchParams.has("to") ||
    searchParams.has("search")
  ) {
    const query = searchParams.get("to") || searchParams.get("search") || "";
    return { view: "browse", query, confessionId: null };
  }

  // 3. Pages with a fixed address, and two older addresses that still work
  if (pathname === "/submit") return { view: "submit", query: "", confessionId: null };
  if (pathname === "/guides/how-to-send-an-anonymous-confession") {
    return { view: "guide-how-to-send", query: "", confessionId: null };
  }
  if (Object.hasOwn(PAGE_VIEWS, pathname)) {
    return { view: PAGE_VIEWS[pathname], query: "", confessionId: null };
  }

  // Anything else has no page.
  return { view: "not-found", query: "", confessionId: null };
}

