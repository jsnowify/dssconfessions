import { CardSkeleton, CardBoardSkeleton } from "../components/ui/Skeletons";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import "../components/ui/CrateMarquee.css";
import { ConfessionCard } from "../components/ui/ConfessionCard";
import Vinyl from "../components/ui/Vinyl";
import Doodle from "../components/ui/Doodle";
import StepCard from "../components/ui/StepCard";
import PageLink from "../components/ui/PageLink";
import { WriteIcon, SearchIcon, ListenIcon } from "../components/icons/Index";
import ReaderFontToggle from "../components/ui/ReaderFontToggle";

// Keep GSAP and the full board off the hero cards' critical path.
const CrateMarquee = lazy(() => import("../components/ui/CrateMarquee"));

function FreshBoard({ feed, onSelectConfession }) {
  const placeholder = useRef(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "400px" });
    observer.observe(placeholder.current);
    return () => observer.disconnect();
  }, []);
  if (!nearby) return <div ref={placeholder} className="crate-placeholder" />;
  if (!feed.length) return <CardBoardSkeleton marquee />;
  return (
    <Suspense fallback={<CardBoardSkeleton marquee />}>
      <CrateMarquee key={feed[0].id} feed={feed} onSelectConfession={onSelectConfession} />
    </Suspense>
  );
}

const HomeView = ({
  feed,
  isFeedLoading,
  feedError,
  onRetry,
  onSelectConfession,
  setView,
}) => {
  const tellStory = (
    <PageLink
      href="/confess"
      view="submit"
      setView={setView}
      className="btn btn-primary px-7 py-3.5 font-bold text-sm"
    >
      Tell Your Story
    </PageLink>
  );
  return (
    <div className="home-view px-4">
      <section className="hero">
        <div className="hero-copy">
          <h1 className="font-script font-bold leading-none">
            say it{" "}
            <span className="hero-loud">
              loud.
              <svg aria-hidden="true" viewBox="0 0 220 24">
                <path
                  d="M3 15Q40 0 76 12T145 11T217 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="text-lg md:text-xl mb-3">
            Some things are easier to say with a song.
          </p>
          <p className="text-xs text-(--ink-soft) mb-8">
            Confess with a song. Pair a public message with a Spotify track and invite someone to reply with a song of their own.
          </p>
          <div className="hero-actions flex flex-wrap gap-4">
            {tellStory}
            <PageLink
              href="/browse"
              view="browse"
              setView={setView}
              className="btn btn-paper px-7 py-3.5 font-bold text-sm"
            >
              Browse Stories
            </PageLink>
          </div>
        </div>
        <div
          className={`hero-cluster ${feed.length || isFeedLoading ? "hero-cluster--cards" : ""}`}
          data-nosnippet=""
          role="group"
          aria-label="Latest confessions"
          aria-busy={isFeedLoading}
        >
          <Doodle className="hero-star" />
          <Doodle kind="note" className="hero-note" />
          {isFeedLoading && !feed.length ? (
            [3, 5, 4].map(lines => (
              <div className="hero-tile" key={lines}><CardSkeleton hero lines={lines} /></div>
            ))
          ) : feed.length ? (
            feed.slice(0, 3).map((c) => (
              <div className="hero-tile" key={c.id}>
                <ConfessionCard
                  data={c}
                  onClick={() => onSelectConfession(c, { fromView: "home" })}
                />
              </div>
            ))
          ) : (
            <div className="vinyl-illustration">
              <Vinyl size="200px" />
              <Doodle kind="heart" />
            </div>
          )}
        </div>
      </section>
      <section className="steps-section">
        <h2 className="steps-heading text-overline text-center mb-8">
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="/guides/how-to-send-an-anonymous-song-confession">How It Works</a>
        </h2>
        <div className="steps-grid">
          <svg
            className="step-path"
            aria-hidden="true"
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 30 Q 125 5, 250 30 T 500 30 Q 625 5, 750 30 T 1000 30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="6 8"
            />
          </svg>
          <StepCard
            number="01"
            title="Write it"
            description="Pick a song and write a public message. Leave From blank to appear as Anonymous."
            icon={<WriteIcon />}
          />
          <StepCard
            number="02"
            title="Find it"
            description="Search a nickname on Browse or share the link yourself. We don’t notify the recipient."
            icon={<SearchIcon />}
          />
          <StepCard
            number="03"
            title="Reply with a song"
            description="When replies are open, add a song and an optional note to the mixtape."
            icon={<ListenIcon />}
          />
        </div>
      </section>
      <section className="fresh-feed" data-nosnippet="">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10 max-w-6xl mx-auto px-4">
          <div className="text-center sm:text-left">
            <h2 className="feed-title text-4xl md:text-5xl font-script font-bold mb-2">
              Fresh from the crate
            </h2>
            <p className="feed-subtitle text-body-sm">
              The latest anonymous song confessions on our public wall.
            </p>
          </div>
          <div className="w-full sm:w-auto flex flex-col items-center sm:items-end">
            <ReaderFontToggle variant="list" />
          </div>
        </div>
        {feedError && !feed.length ? (
          <div role="alert" className="state-panel">
            <p className="mb-4">{feedError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="btn btn-primary px-6 py-3 font-bold"
            >
              Try again
            </button>
          </div>
        ) : !isFeedLoading && feed.length === 0 ? (
          <div className="state-panel">
            <div className="vinyl-illustration">
              <Vinyl size="100px" />
            </div>
            <p className="mb-6">Be the first to send a song.</p>
            {tellStory}
          </div>
        ) : (
          <FreshBoard feed={feed} onSelectConfession={onSelectConfession} />
        )}
      </section>
      <section className="bottom-cta">
        <h2 className="font-script text-4xl md:text-5xl font-bold">
          Got something you never said?
        </h2>
        {tellStory}
        <Doodle kind="heart" />
      </section>
    </div>
  );
};
export default HomeView;
