import { RouteSkeleton } from "./components/ui/Skeletons";
import { ROUTES_CONFIG } from "./seo/routes";
import { EDITORIAL_PAGES } from "./seo/pages";
import PageLink from "./components/ui/PageLink";
import "./views/editorial.css";
import { lazy, useState, useEffect, useCallback, useRef, Suspense } from "react";
import Navbar from "./components/layout/Navbar";
import ErrorBoundary from "./components/ui/ErrorBoundary";
import HomeView from "./views/HomeView";
import { useConfessions, fetchConfessionById, readyRows } from "./hooks";
import DeleteKeyReceipt from "./components/ui/DeleteKeyReceipt";
import Toast from "./components/ui/Toast";
import Logo from "./components/ui/Logo";
import NewConfessionsNotice from "./components/ui/NewConfessionsNotice";
import { useSeo } from "./seo/useSeo";
import { routeViews } from "./route-views";
import { parseCurrentLocation } from "./utils/routing";
import { useHydrated } from "./hooks/useHydrated";
import { useNewYearSeason } from "./hooks/useNewYearSeason";

const MixtapeScrubber = lazy(() => import("./components/ui/MixtapeScrubber"));
const NewYearNote = lazy(() => import("./components/ui/NewYearNote"));

function ClientOverlays({ view, isMenuOpen, hideNotice }) {
  const newYear = useNewYearSeason();
  if (!useHydrated()) return null;
  return (
    <>
      <Suspense fallback={null}>
        <MixtapeScrubber isMenuOpen={isMenuOpen} activeView={view} />
      </Suspense>
      {newYear && (
        <Suspense fallback={null}>
          <NewYearNote view={view} hidden={hideNotice} />
        </Suspense>
      )}
    </>
  );
}

export default function App({ initialViews = {}, initialRoute = parseCurrentLocation() }) {
  const BrowseView = initialViews["browse"] || routeViews["browse"];
  const SubmitView = initialViews["submit"] || routeViews["submit"];
  const AboutView = initialViews["about"] || routeViews["about"];
  const DetailsView = initialViews["details"] || routeViews["details"];
  const FaqView = initialViews["faq"] || routeViews["faq"];
  const PrivacyView = initialViews["privacy"] || routeViews["privacy"];
  const DsscLandingView =
    initialViews["dssc-landing"] || routeViews["dssc-landing"];
  const HowToSendGuide =
    initialViews["guide-how-to-send"] || routeViews["guide-how-to-send"];
  const HowToChooseSongGuide =
    initialViews["guide-choose-song"] || routeViews["guide-choose-song"];
  const IsItSafeGuide =
    initialViews["guide-is-it-safe"] || routeViews["guide-is-it-safe"];
  const BotAdminView = initialViews["bot-admin"] || routeViews["bot-admin"];
  const initialRouteRef = useRef(initialRoute);
  const [view, setView] = useState(initialRouteRef.current.view);
  const EditorialView = Object.hasOwn(EDITORIAL_PAGES, view)
    ? initialViews[view] || routeViews[view] : null;
  const [selectedConfession, setSelectedConfession] = useState(
    () => readyRows(`id:${initialRoute.confessionId}`)?.[0] ?? null,
  );
  const [isConfessionLoading, setIsConfessionLoading] = useState(view === "details" && !selectedConfession);
  const [confessionError, setConfessionError] = useState(null);
  const [canRetry, setCanRetry] = useState(false);
  const [fromView, setFromView] = useState("home");
  const [browseQuery, setBrowseQuery] = useState(initialRouteRef.current.query);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [deleteReceipt, setDeleteReceipt] = useState(null);
  const [notice, setNotice] = useState("");
  const closeNotice = useCallback(() => setNotice(""), []);

  useSeo({
    view,
    query: browseQuery,
    confessionId:
      view === "details" ? selectedConfession?.id ||
        (typeof window === "undefined" ? initialRoute : parseCurrentLocation()).confessionId : null,
  });

  const {
    feed,
    isFeedLoading,
    feedError,
    fetchFeed,
    submitConfession,
    searchConfessions,
    hasNewPosts,
    dismissNewPosts,
  } = useConfessions({ enabled: view === "home" });

  const loadConfessionDetails = useCallback(async (id, signal) => {
    setIsConfessionLoading(true);
    setConfessionError(null);
    setCanRetry(false);
    try {
      const confession = await fetchConfessionById(id, signal);
      if (!confession) {
        setConfessionError("Confession not found. It may have been removed.");
        setSelectedConfession(null);
      } else {
        setSelectedConfession(confession);
      }
    } catch {
      setConfessionError(
        "Please check your connection, then try again.",
      );
      setCanRetry(true);
      setSelectedConfession(null);
    } finally {
      setIsConfessionLoading(false);
    }
  }, []);

  // Sync initial state and handle deep links on initial page load
  useEffect(() => {
    const init = initialRouteRef.current;
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    if (init.view === "details" && init.confessionId) {
      if (readyRows(`id:${init.confessionId}`)?.length) delete document.earlyRows;
      else loadConfessionDetails(init.confessionId);
    }

    // Set initial history state if empty
    if (!window.history.state) {
      const targetUrl =
        init.view === "home"
          ? "/"
          : init.view === "browse"
            ? init.query
              ? `/browse?to=${encodeURIComponent(init.query)}`
              : "/browse"
            : init.view === "submit"
              ? "/confess"
              : init.view === "about"
                ? "/about"
                : init.view === "faq"
                  ? "/faq"
                  : init.view === "privacy"
                    ? "/privacy"
                    : init.view === "guide-how-to-send"
                      ? "/guides/how-to-send-an-anonymous-song-confession"
                      : init.view === "guide-choose-song"
                        ? "/guides/how-to-choose-a-song-for-your-confession"
                        : init.view === "guide-is-it-safe"
                          ? "/guides/is-it-safe-to-send-an-anonymous-confession"
                          : window.location.pathname + window.location.search;
      window.history.replaceState(
        // No fromView: a link opened from another site has no page of ours behind
        // it, so Back must go Home instead of leaving the site.
        { view: init.view, query: init.query, scrollY: 0 },
        "",
        targetUrl + window.location.hash,
      );
    }
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, [loadConfessionDetails]);

  // Handle browser back and forward button events
  useEffect(() => {
    const onPopState = (event) => {
      const route = parseCurrentLocation();
      const state = event.state;

      if (route.view === "details") {
        const origin = state?.fromView || fromView || "home";
        setFromView(origin);
        if (state?.confession) {
          setSelectedConfession(state.confession);
          setConfessionError(null);
          setView("details");
        } else if (route.confessionId) {
          setView("details");
          loadConfessionDetails(route.confessionId);
        }
      } else {
        setView(route.view);
        setSelectedConfession(null);
        setConfessionError(null);
        if (route.view === "browse") {
          setBrowseQuery(route.query || state?.query || "");
        }

        // Restore exact scroll position if returning to previous view
        if (typeof state?.scrollY === "number") {
          requestAnimationFrame(() => {
            window.scrollTo({ top: state.scrollY, behavior: "instant" });
          });
        }
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [fromView, loadConfessionDetails]);

  // Centralized navigation handler
  const handleNavigate = useCallback(
    (targetView, options = {}) => {
      setIsMenuOpen(false);
      // Back/Forward restores the entry being revisited, so save the position
      // on the page we are leaving before pushing the destination entry.
      window.history.replaceState(
        { ...window.history.state, scrollY: window.scrollY },
        "",
        window.location.href,
      );

      if (targetView === "details") {
        const confession = options.confession;
        if (!confession) return;
        // A second quick tap must not add the same page to history again.
        if (window.location.pathname === `/confession/${confession.id}`) return;

        const currentScrollY = window.scrollY;
        const origin = options.fromView || view || "home";
        const originQuery = options.fromQuery || browseQuery || "";
        setFromView(origin);

        const targetUrl = `/confession/${confession.id}`;
        window.history.pushState(
          {
            view: "details",
            confession,
            fromView: origin,
            fromQuery: originQuery,
            scrollY: currentScrollY,
          },
          "",
          targetUrl,
        );

        setSelectedConfession(confession);
        setConfessionError(null);
        setView("details");
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }

      // Navigating to standard tabs (home, browse, submit, about, faq, privacy, guides)
      let targetUrl = "/";
      if (targetView === "browse") {
        targetUrl = options.query
          ? `/browse?to=${encodeURIComponent(options.query)}`
          : "/browse";
        setBrowseQuery(options.query || "");
      } else if (targetView === "submit") {
        targetUrl = "/confess";
      } else if (targetView === "about") {
        targetUrl = "/about";
      } else if (targetView === "dssc-landing") {
        targetUrl = "/dssc-confessions";
      } else if (targetView === "faq") {
        targetUrl = "/faq";
      } else if (targetView === "privacy") {
        targetUrl = "/privacy";
      } else if (targetView === "guide-how-to-send") {
        targetUrl = "/guides/how-to-send-an-anonymous-song-confession";
      } else if (targetView === "guide-choose-song") {
        targetUrl = "/guides/how-to-choose-a-song-for-your-confession";
      } else if (targetView === "guide-is-it-safe") {
        targetUrl = "/guides/is-it-safe-to-send-an-anonymous-confession";
      } else if (Object.hasOwn(EDITORIAL_PAGES, targetView)) {
        targetUrl = targetView;
      } else if (targetView === "bot-admin") {
        targetUrl = options.tab === "bots" ? "/admin/bots" : "/admin";
      }

      const state = { view: targetView, query: options.query || "" };
      if (options.replace || targetUrl === window.location.pathname + window.location.search) {
        window.history.replaceState(state, "", targetUrl);
      } else {
        window.history.pushState(state, "", targetUrl);
      }

      setView(targetView);
      setSelectedConfession(null);
      setConfessionError(null);
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [view, browseQuery],
  );

  // In-app Back button handler for DetailsView
  const handleBack = useCallback(() => {
    // If the browser history has a previous entry from our app, use history.back()
    if (window.history.length > 1 && window.history.state?.fromView) {
      window.history.back();
    } else {
      // Fallback: return cleanly to origin view
      handleNavigate(fromView || "home", {
        query: fromView === "browse" ? browseQuery : undefined,
        replace: true,
      });
    }
  }, [fromView, browseQuery, handleNavigate]);

  // Adapter for components calling onSelectConfession(confession, options)
  const handleSelectConfession = useCallback(
    (confessionOrView, maybeOptions = {}) => {
      if (
        confessionOrView &&
        typeof confessionOrView === "object" &&
        confessionOrView.id
      ) {
        handleNavigate("details", {
          confession: confessionOrView,
          fromView: maybeOptions.fromView || view || "home",
          fromQuery: maybeOptions.fromQuery || browseQuery || "",
        });
        return;
      }
      handleNavigate(confessionOrView, maybeOptions);
    },
    [handleNavigate, view, browseQuery],
  );

  // Guide pages use plain links. While the New Year song plays, open them
  // in-app because a full page load would stop it.
  const keepSongPlaying = (event) => {
    const link = event.target.closest?.("a[href]");
    const audio = document.getElementById("new-year-audio");
    if (!link || !audio || audio.paused || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || url.search ||
        url.pathname === window.location.pathname || !Object.hasOwn(ROUTES_CONFIG, url.pathname)) return;
    event.preventDefault();
    handleNavigate(parseCurrentLocation(url).view);
    if (url.hash) window.history.replaceState(window.history.state, "", url.pathname + url.hash);
  };

  return (
    <div onClick={keepSongPlaying} className="site-shell min-h-screen flex flex-col font-sans selection:bg-(--ink) selection:text-(--sleeve) overflow-x-hidden">
      {view !== "details" && (
        <Navbar
          view={view}
          setView={handleNavigate}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />
      )}

      {/* Main content area */}
      <main className={`flex-1 ${view === "details" ? "" : "pt-28 pb-20"}`}>
        <ErrorBoundary key={view}>
          <Suspense
            fallback={<RouteSkeleton view={view} heading={ROUTES_CONFIG[globalThis.location?.pathname]?.h1} />}
          >
            {view === "bot-admin" && (
              <BotAdminView
                initialTab={initialRouteRef.current.adminTab || "moderation"}
                setView={handleNavigate}
              />
            )}
            {view === "home" && (
              <HomeView
                feed={feed}
                isFeedLoading={isFeedLoading}
                feedError={feedError}
                onRetry={fetchFeed}
                onSelectConfession={handleSelectConfession}
                setView={handleNavigate}
                onToast={setNotice}
              />
            )}
            {view === "browse" && (
              <BrowseView
                onSelectConfession={handleSelectConfession}
                searchConfessions={searchConfessions}
                initialQuery={browseQuery}
                onQueryChange={setBrowseQuery}
                onToast={setNotice}
              />
            )}
            {view === "submit" && (
              <SubmitView
                submitConfession={submitConfession}
                fetchFeed={fetchFeed}
                setView={handleNavigate}
                onPosted={setDeleteReceipt}
              />
            )}
            {view === "about" && <AboutView />}
            {EditorialView && <EditorialView path={view} />}
            {view === "dssc-landing" && (
              <DsscLandingView setView={handleNavigate} />
            )}
            {view === "faq" && <FaqView setView={handleNavigate} />}
            {view === "privacy" && <PrivacyView setView={handleNavigate} />}
            {view === "guide-how-to-send" && (
              <HowToSendGuide setView={handleNavigate} />
            )}
            {view === "guide-choose-song" && (
              <HowToChooseSongGuide setView={handleNavigate} />
            )}
            {view === "guide-is-it-safe" && (
              <IsItSafeGuide setView={handleNavigate} />
            )}
            {view === "details" && (
              <DetailsView
                key={selectedConfession?.id || "loading"}
                selectedConfession={selectedConfession}
                onBack={handleBack}
                fromView={fromView}
                isLoading={isConfessionLoading}
                error={confessionError}
                onRetry={canRetry && confessionError ? () => loadConfessionDetails(parseCurrentLocation().confessionId) : undefined}
                onToast={setNotice}
                onDeleted={() => {
                  fetchFeed();
                  handleNavigate("home", { replace: true });
                  setNotice("Confession deleted.");
                }}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Footer */}
      <footer className="site-footer pt-10 sm:pt-12 pb-28 px-5 sm:px-6 border-t-2 border-(--ink) bg-(--bg-wash) text-(--ink-soft)">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8 sm:gap-12">
          <div>
            <PageLink href="/" view="home" setView={handleNavigate} className="site-logo">
              <Logo variant="footer" />
            </PageLink>
            <p className="text-meta mt-1.5">© 2026 Say It Loud</p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:items-start gap-x-8 gap-y-6 sm:gap-12 md:gap-16 lg:gap-20">
            {[
              ["Explore", [["Home", "/", "home"], ["Browse", "/browse", "browse"], ["Send a Message", "/confess", "submit"], ["About", "/about", "about"]]],
              ["Help", [["FAQ", "/faq", "faq"], ["Community Guidelines", "/dssc-confessions", "dssc-landing"], ["Privacy Policy", "/privacy", "privacy"]]],
              ["Songs & Words", [
                "/guides/confession-messages", "/songs/crush", "/songs/love", "/songs/missing-someone",
                "/guides/send-the-song-alternatives",
              ].map(path => [EDITORIAL_PAGES[path].label, path, path])
                .concat([["All Songs by Feeling", "/guides/how-to-choose-a-song-for-your-confession", "guide-choose-song"]])],
            ].map(([heading, links]) => (
              <nav key={heading} aria-label={heading} className={links.length > 4 ? "col-span-2" : ""}>
                <h2 className="text-overline font-bold uppercase text-(--ink) mb-2.5">{heading}</h2>
                <ul className={links.length > 4 ? "grid grid-cols-2 gap-x-8 sm:block sm:space-y-1" : "sm:space-y-1"}>
                  {links.map(([label, href, target]) => (
                    <li key={href}>
                      <PageLink
                        href={href}
                        view={target}
                        setView={handleNavigate}
                        className="text-body-sm w-full sm:w-auto min-h-11 py-1.5 sm:min-h-0 sm:py-0.5 hover:text-(--ink) hover:underline transition-colors"
                      >
                        {label}
                      </PageLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </footer>
      {deleteReceipt && (
        <DeleteKeyReceipt
          deleteKey={deleteReceipt.deleteKey}
          confessionId={deleteReceipt.id}
          onSaved={() => {
            setDeleteReceipt(null);
            handleNavigate("home");
          }}
        />
      )}
      <ClientOverlays
        view={view}
        isMenuOpen={isMenuOpen}
        hideNotice={
          view === "bot-admin" ||
          isMenuOpen ||
          Boolean(deleteReceipt)
        }
      />
      {view === "home" && hasNewPosts && !isMenuOpen && !deleteReceipt && (
        <NewConfessionsNotice onRefresh={fetchFeed} onLater={dismissNewPosts} />
      )}
      <Toast message={notice} show={Boolean(notice)} onClose={closeNotice} />
    </div>
  );
}
