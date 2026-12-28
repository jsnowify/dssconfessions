import { lazy } from "react";
import { EDITORIAL_PAGES } from "./seo/pages";

const loaders = {
  ...Object.fromEntries(Object.keys(EDITORIAL_PAGES).map(path =>
    [path, () => import("./views/guides/DedicationGuide")])),
  browse: () => import("./views/BrowseView"),
  submit: () => import("./views/SubmitView"),
  about: () => import("./views/AboutView"),
  details: () => import("./views/DetailsView"),
  faq: () => import("./views/FaqView"),
  privacy: () => import("./views/PrivacyView"),
  guidelines: () => import("./views/GuidelinesView"),
  "not-found": () => import("./views/NotFoundView"),
  "guide-how-to-send": () => import("./views/guides/HowToSendGuide"),
  "guide-choose-song": () => import("./views/guides/HowToChooseSongGuide"),
  "guide-is-it-safe": () => import("./views/guides/IsItSafeGuide"),
  "bot-admin": () => import("./views/BotAdminView"),
};

export const routeViews = Object.fromEntries(
  Object.entries(loaders).map(([view, load]) => [view, lazy(load)]),
);

// Fetch the likeliest next pages once this one is idle, so a tap opens them
// without waiting on the network.
export function warmNextViews() {
  if (navigator.connection?.saveData) return;
  const warm = () => [loaders.details, loaders.browse, loaders.submit, () => import("./seo/routes")]
    .forEach(load => load().catch(() => {}));
  const idle = window.requestIdleCallback || (task => setTimeout(task, 1500));
  if (document.readyState === "complete") idle(warm);
  else window.addEventListener("load", () => idle(warm), { once: true });
}

export async function preloadInitialView(view) {
  if (!loaders[view]) return {};
  try {
    const module = await loaders[view]();
    return { [view]: module.default };
  } catch {
    // Let the normal lazy route and ErrorBoundary display the retry UI.
    return {};
  }
}
