import { CardBoardSkeleton, Placeholder } from "../components/ui/Skeletons";
import { useCallback, useEffect, useRef, useState } from "react";
import { isCancel } from "../utils/http";
import { readyRows, fetchTopSearches, fetchArchiveConfessions } from "../hooks";
import Vinyl from "../components/ui/Vinyl";
import { ConfessionCard } from "../components/ui/ConfessionCard";
import { SearchIcon } from "../components/icons/Index";
import Doodle from "../components/ui/Doodle";
import ReaderFontToggle from "../components/ui/ReaderFontToggle";

// Lightweight module-level cache to preserve pagination state and avoid scroll jump on back navigation
let cachedArchive = {
  items: [],
  hasMore: true,
  loaded: false,
};

let cachedSearch = {
  query: "",
  results: [],
  hasMore: false,
};

const BrowseView = ({
  onSelectConfession,
  searchConfessions,
  initialQuery = "",
  onQueryChange,
  onToast,
}) => {
  // A name search opened by link may already have its results.
  useState(() => {
    const query = initialQuery.trim();
    const results = query && readyRows(`to:${query}`);
    if (!results?.length) return;
    cachedSearch = { query, results, hasMore: results.length >= 20 };
    delete document.earlyRows;
  });
  const isCachedSearch = Boolean(
    initialQuery &&
      initialQuery.trim() === cachedSearch.query &&
      cachedSearch.results.length > 0,
  );

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState(
    isCachedSearch ? cachedSearch.results : [],
  );
  const [searchHasMore, setSearchHasMore] = useState(
    isCachedSearch ? cachedSearch.hasMore : false,
  );
  const [isLoadingMoreSearch, setIsLoadingMoreSearch] = useState(false);
  const [searchLoadMoreError, setSearchLoadMoreError] = useState(null);

  const [isLoading, setIsLoading] = useState(Boolean(initialQuery.trim() && !isCachedSearch));
  const [hasSearched, setHasSearched] = useState(isCachedSearch);
  const [searchError, setSearchError] = useState(null);
  const [topSearches, setTopSearches] = useState(null);

  // Archive feed state for browsing without a search filter
  const [archiveItems, setArchiveItems] = useState(cachedArchive.items);
  const [isArchiveLoading, setIsArchiveLoading] = useState(
    !cachedArchive.loaded,
  );
  const [archiveError, setArchiveError] = useState(null);
  const [archiveHasMore, setArchiveHasMore] = useState(cachedArchive.hasMore);
  const [isLoadingMoreArchive, setIsLoadingMoreArchive] = useState(false);
  const [archiveLoadMoreError, setArchiveLoadMoreError] = useState(null);

  const searchAbortRef = useRef(null);

  // Trending searches loader
  useEffect(() => {
    const controller = new AbortController();
    const loadTrends = async () => {
      try {
        const terms = await fetchTopSearches(controller.signal);
        if (!controller.signal.aborted) setTopSearches(terms);
      } catch {
        if (!controller.signal.aborted) setTopSearches([]);
      }
    };
    void loadTrends();
    return () => controller.abort();
  }, []);

  // Initial archive loader (runs when not searching)
  const loadInitialArchive = useCallback(async (signal) => {
    if (cachedArchive.loaded && cachedArchive.items.length > 0) {
      setArchiveItems(cachedArchive.items);
      setArchiveHasMore(cachedArchive.hasMore);
      setIsArchiveLoading(false);
      return;
    }
    setIsArchiveLoading(true);
    setArchiveError(null);
    try {
      const items = await fetchArchiveConfessions({ limit: 20, signal });
      const hasMore = items.length >= 20;
      cachedArchive = {
        items,
        hasMore,
        loaded: true,
      };
      setArchiveItems(items);
      setArchiveHasMore(hasMore);
    } catch (e) {
      if (isCancel(e)) return;
      console.error("Archive Load Error", e);
      setArchiveError("Unable to load the crate archive. Tap to retry.");
    } finally {
      if (!signal?.aborted) setIsArchiveLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    if (!initialQuery) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- shows the loading state for this fetch
      void loadInitialArchive(controller.signal);
    }
    return () => controller.abort();
  }, [initialQuery, loadInitialArchive]);

  const executeSearch = useCallback(
    async (queryToUse) => {
      const rawTerm = typeof queryToUse === "string" ? queryToUse : "";
      const term = rawTerm.trim().slice(0, 50);
      if (!term) return;

      // Cancel any previous in-flight search to eliminate race conditions
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      const controller = new AbortController();
      searchAbortRef.current = controller;

      // Reflect search in URL for bookmarking, refresh, and back button
      const newUrl = `/browse?to=${encodeURIComponent(term)}`;
      if (window.location.pathname + window.location.search !== newUrl) {
        window.history.replaceState(
          { ...window.history.state, view: "browse", query: term },
          "",
          newUrl,
        );
      }

      setIsLoading(true);
      setSearchError(null);
      setSearchLoadMoreError(null);
      try {
        const results = await searchConfessions(term, {
          limit: 20,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          const hasMore = results.length >= 20;
          setSearchResults(results);
          setSearchHasMore(hasMore);
          setHasSearched(true);
          cachedSearch = {
            query: term,
            results,
            hasMore,
          };
        }
      } catch (e) {
        if (isCancel(e)) {
          return; // Stale request was canceled; do not overwrite UI
        }
        console.error("Search Error", e);
        setSearchError(
          e.response?.data?.error ||
            "Search is unavailable. Please try again shortly.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [searchConfessions],
  );

  const loadMoreSearch = useCallback(async () => {
    if (isLoadingMoreSearch || !searchHasMore || searchResults.length === 0)
      return;
    const lastItem = searchResults[searchResults.length - 1];
    if (!lastItem?.created_at) return;

    setIsLoadingMoreSearch(true);
    setSearchLoadMoreError(null);
    try {
      const moreItems = await searchConfessions(searchQuery.trim(), {
        before: lastItem.created_at,
        limit: 20,
      });
      const hasMore = moreItems.length >= 20;
      setSearchHasMore(hasMore);
      setSearchResults((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const unique = moreItems.filter((c) => !existingIds.has(c.id));
        const updated = [...prev, ...unique];
        cachedSearch = {
          query: searchQuery.trim(),
          results: updated,
          hasMore,
        };
        return updated;
      });
    } catch (e) {
      console.error("Load More Search Error", e);
      setSearchLoadMoreError("Could not unpack older stories. Tap to retry.");
    } finally {
      setIsLoadingMoreSearch(false);
    }
  }, [
    isLoadingMoreSearch,
    searchHasMore,
    searchResults,
    searchConfessions,
    searchQuery,
  ]);

  const loadMoreArchive = useCallback(async () => {
    if (isLoadingMoreArchive || !archiveHasMore || archiveItems.length === 0)
      return;
    const lastItem = archiveItems[archiveItems.length - 1];
    if (!lastItem?.created_at) return;

    setIsLoadingMoreArchive(true);
    setArchiveLoadMoreError(null);
    try {
      const moreItems = await fetchArchiveConfessions({
        before: lastItem.created_at,
        limit: 20,
      });
      const hasMore = moreItems.length >= 20;
      setArchiveHasMore(hasMore);
      setArchiveItems((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const unique = moreItems.filter((c) => !existingIds.has(c.id));
        const updated = [...prev, ...unique];
        cachedArchive = {
          items: updated,
          hasMore,
          loaded: true,
        };
        return updated;
      });
    } catch (e) {
      console.error("Load More Archive Error", e);
      setArchiveLoadMoreError(
        "Could not unpack older archive stories. Tap to retry.",
      );
    } finally {
      setIsLoadingMoreArchive(false);
    }
  }, [isLoadingMoreArchive, archiveHasMore, archiveItems]);

  const handleClearSearch = useCallback(() => {
    searchAbortRef.current?.abort();
    setIsLoading(false);
    setSearchError(null);
    setSearchQuery("");
    onQueryChange("");
    setHasSearched(false);
    setSearchResults([]);
    setSearchHasMore(false);
    cachedSearch = { query: "", results: [], hasMore: false };
    if (window.location.pathname !== "/browse" || window.location.search) {
      window.history.replaceState(
        { ...window.history.state, view: "browse", query: "" },
        "",
        "/browse",
      );
    }
  }, [onQueryChange]);

  // Run search if an initial query was passed (from URL or back nav) and not cached
  useEffect(() => {
    if (initialQuery && initialQuery.trim() && !isCachedSearch) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address changed, so the field follows it
      setSearchQuery(initialQuery);
      executeSearch(initialQuery);
    }
    return () => {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
    };
  }, [initialQuery, isCachedSearch, executeSearch]);

  // Keep the route and its robots directive in sync with in-page searches.
  const submitSearch = (value) => {
    const term = value.trim().slice(0, 50);
    if (!term) return;
    if (term === initialQuery) void executeSearch(term);
    else {
      // eslint-disable-next-line react-hooks/globals -- kept across visits on purpose
      cachedSearch = { query: "", results: [], hasMore: false };
      onQueryChange(term);
    }
  };

  const handleChipClick = (name) => {
    setSearchQuery(name);
    submitSearch(name);
  };

  return (
    <div className="browse-view max-w-6xl mx-auto px-6 text-center">
      <h1 className="browse-title text-5xl md:text-6xl font-script mb-8 font-bold">
        Browse Song Dedications
      </h1>
      <label
        htmlFor="browse-search-input"
        className="block text-sm font-bold mb-3"
      >
        Recipient name
      </label>
      <div className="browse-search max-w-2xl mx-auto">
        <div className="browse-input relative flex-1 min-w-0" data-nosnippet="">
          <span aria-hidden="true">
            <SearchIcon />
          </span>
          <input
            id="browse-search-input"
            className="input w-full h-14 px-5 font-bold placeholder:font-normal"
            placeholder="Search by recipient name..."
            aria-label="Search confessions by recipient name"
            maxLength={50}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitSearch(searchQuery)}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-meta text-(--ink-soft) hover:text-(--ink)"
              aria-label="Clear search text"
            >
              ✕
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => submitSearch(searchQuery)}
          disabled={isLoading}
          aria-busy={isLoading}
          className="btn btn-ink h-14 px-8 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 shrink-0"
        >
          <SearchIcon />
          <span>Search</span>
        </button>
      </div>
      <p className="browse-helper">
        Search a name or nickname to find a song dedicated to you.
      </p>

      {/* Top Charts Trending Chips (visible when not searching) */}
      {!hasSearched && !isLoading && topSearches?.length !== 0 ? (
        <section
          data-nosnippet=""
          aria-label="Trending searches"
          className="mb-10 max-w-2xl mx-auto"
        >
          <p className="chart-label text-overline mb-4 flex items-center justify-center gap-1.5">
            <Doodle /> TOP CHARTS
          </p>
          <ul className="trend-chips no-scrollbar">
            {topSearches === null ? [1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <li key={i} className="flex shrink-0"><Placeholder className="h-11 w-24 rounded-full" /></li>
            )) : topSearches.map(({ term }, index) => (
              <li key={term} className="flex shrink-0">
                <button
                  type="button"
                  onClick={() => handleChipClick(term)}
                  className="chip font-bold capitalize"
                  style={{
                    "--chip": `var(--${["sky", "mint", "lilac", "peach", "butter", "pink"][index % 6]})`,
                  }}
                >
                  <span className="chart-number">{index + 1}.</span>
                  <span>{term}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Unified Toolbar with exactly one ReaderFontToggle (crucial invariant for typography test) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 text-center sm:text-left">
        <div>
          {isLoading ? (
              <h2 className="text-2xl sm:text-3xl font-script font-bold">Search Results</h2>
            ) : hasSearched && searchResults.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="result-count m-0 text-xl font-bold">
                {searchResults.length}{" "}
                {searchResults.length === 1 ? "confession" : "confessions"} for{" "}
                <span data-nosnippet="" className="font-bold underline decoration-2">
                  {searchQuery}
                </span>
              </p>
              <button
                type="button"
                onClick={handleClearSearch}
                className="text-meta text-(--ink-soft) hover:text-(--ink) underline font-bold"
                aria-label="Clear search and view all crate stories"
              >
                Clear search
              </button>
            </div>
          ) : hasSearched ? (
            <h2 className="text-2xl sm:text-3xl font-script font-bold">
              Search Results
            </h2>
          ) : (
            <div>
              <h2 className="text-3xl sm:text-4xl font-script font-bold mb-1">
                The Crate Archive
              </h2>
              <p className="text-body-sm text-(--ink-soft)">
                Browse all whispered letters in chronological order.
              </p>
            </div>
          )}
        </div>
        <div className="w-full sm:w-auto flex flex-col items-center sm:items-end">
          <ReaderFontToggle variant="list" />
        </div>
      </div>

      <section className="browse-results" aria-label="Confessions" data-nosnippet="">
        {isLoading ? (
          <CardBoardSkeleton search />
        ) : searchError ? (
          <div role="alert" className="col-span-full py-16">
            <p className="error-on-dark font-medium mb-4">{searchError}</p>
            <button
              type="button"
              onClick={() => executeSearch(searchQuery)}
              className="btn btn-paper px-6 py-3 text-button uppercase font-bold tracking-wider"
            >
              Try Again
            </button>
          </div>
        ) : hasSearched && searchResults.length > 0 ? (
          <>
            <div className="pinboard">
              {searchResults.map((c, i) => (
                <ConfessionCard
                  firstScreen={i < 3}
                  key={c.id}
                  data={c}
                  onToast={onToast}
                  onClick={() =>
                    onSelectConfession(c, {
                      fromView: "browse",
                      fromQuery: searchQuery,
                    })
                  }
                />
              ))}
            </div>

            {isLoadingMoreSearch && <CardBoardSkeleton search count={3} />}
            {searchHasMore ? (
              <div className="col-span-full flex flex-col items-center justify-center mt-10 mb-4 px-4">
                {searchLoadMoreError ? (
                  <div role="alert" className="text-center mb-3">
                    <p className="text-body-sm text-(--coral) font-bold mb-2">
                      {searchLoadMoreError}
                    </p>
                    <button
                      type="button"
                      onClick={loadMoreSearch}
                      className="btn btn-paper px-6 py-2.5 text-button font-bold"
                    >
                      Retry unpacking
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={loadMoreSearch}
                    disabled={isLoadingMoreSearch}
                    className="btn btn-paper px-8 py-3.5 text-button font-bold flex items-center gap-3 transition-transform active:scale-95 shadow-[3px_3px_0_var(--ink)] hover:shadow-[1px_1px_0_var(--ink)] hover:translate-x-[2px] hover:translate-y-[2px]"
                    aria-label={`Load more confessions for ${searchQuery}`}
                  >
                    <Vinyl
                      size="22px"
                      className={isLoadingMoreSearch ? "is-spinning" : ""}
                    />
                    <span>
                      {isLoadingMoreSearch
                        ? "Flipping through records…"
                        : `Dig deeper into ${searchQuery}'s crate`}
                    </span>
                  </button>
                )}
                <span className="text-meta text-(--ink-soft) mt-3">
                  Showing {searchResults.length} stories for {searchQuery}
                </span>
              </div>
            ) : (
              <div className="col-span-full text-center mt-12 mb-4 px-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-(--ink-soft)/40 bg-(--bg-wash) text-meta text-(--ink-soft) font-mono">
                  <span>●</span>
                  <span>
                    End of stories for {searchQuery} • {searchResults.length}{" "}
                    found
                  </span>
                </div>
              </div>
            )}
          </>
        ) : hasSearched ? (
          <div className="state-panel col-span-full py-16 muted-on-dark">
            <Vinyl size="100px" />
            <p className="text-lg font-medium mb-2">
              No matches for “{searchQuery}” yet.
            </p>
            <p className="text-sm mb-6">
              Try a nickname, initials or a different spelling.
            </p>
            <button
              type="button"
              onClick={handleClearSearch}
              className="btn btn-paper px-6 py-3 text-button font-bold"
            >
              Browse all crate confessions
            </button>
          </div>
        ) : isArchiveLoading && archiveItems.length === 0 ? (
          <CardBoardSkeleton />
        ) : archiveError ? (
          <div role="alert" className="state-panel">
            <p className="mb-4">{archiveError}</p>
            <button
              type="button"
              onClick={() => loadInitialArchive()}
              className="btn btn-paper px-6 py-3 text-button uppercase font-bold tracking-wider"
            >
              Try Again
            </button>
          </div>
        ) : archiveItems.length > 0 ? (
          <>
            <div className="pinboard">
              {archiveItems.map((c, i) => (
                <ConfessionCard
                  firstScreen={i < 3}
                  key={c.id}
                  data={c}
                  onToast={onToast}
                  onClick={() =>
                    onSelectConfession(c, {
                      fromView: "browse",
                      fromQuery: "",
                    })
                  }
                />
              ))}
            </div>

            {isLoadingMoreArchive && <CardBoardSkeleton count={3} />}
            {archiveHasMore ? (
              <div className="col-span-full flex flex-col items-center justify-center mt-10 mb-4 px-4">
                {archiveLoadMoreError ? (
                  <div role="alert" className="text-center mb-3">
                    <p className="text-body-sm text-(--coral) font-bold mb-2">
                      {archiveLoadMoreError}
                    </p>
                    <button
                      type="button"
                      onClick={loadMoreArchive}
                      className="btn btn-paper px-6 py-2.5 text-button font-bold"
                    >
                      Retry unpacking
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={loadMoreArchive}
                    disabled={isLoadingMoreArchive}
                    className="btn btn-paper px-8 py-3.5 text-button font-bold flex items-center gap-3 transition-transform active:scale-95 shadow-[3px_3px_0_var(--ink)] hover:shadow-[1px_1px_0_var(--ink)] hover:translate-x-[2px] hover:translate-y-[2px]"
                    aria-label="Load more older confessions from the archive"
                  >
                    <Vinyl
                      size="22px"
                      className={isLoadingMoreArchive ? "is-spinning" : ""}
                    />
                    <span>
                      {isLoadingMoreArchive
                        ? "Flipping through records…"
                        : "Dig deeper into the archive"}
                    </span>
                  </button>
                )}
                <span className="text-meta text-(--ink-soft) mt-3">
                  Showing {archiveItems.length} stories • Older records waiting below
                </span>
              </div>
            ) : (
              <div className="col-span-full text-center mt-12 mb-4 px-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-(--ink-soft)/40 bg-(--bg-wash) text-meta text-(--ink-soft) font-mono">
                  <span>●</span>
                  <span>
                    End of the archive • {archiveItems.length} stories discovered
                  </span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="state-panel col-span-full py-16 muted-on-dark">
            <Vinyl size="100px" />
            <p className="text-lg font-medium mb-2">The crate is empty.</p>
            <p className="text-sm">Be the first to send a confession.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default BrowseView;
