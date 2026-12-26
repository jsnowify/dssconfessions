import { useCallback, useState } from "react";
import "./Skeletons.css";

export function Placeholder({ className = "" }) {
  return <span aria-hidden="true" className={"placeholder-shape " + className} />;
}

function TrackCopy() {
  return (
    <div className="flex-1 min-w-0 space-y-2">
      <Placeholder className="h-4 w-3/4" />
      <Placeholder className="h-3 w-1/2" />
    </div>
  );
}

export function CardSkeleton({ lines = 4, hero = false }) {
  return (
    <div className="record-card card-skeleton" aria-hidden="true">
      <div className="record-card__face">
        <div className="record-card__header">
          <Placeholder className="w-2/5 h-8 rounded-full" />
          <Placeholder className="w-1/4 h-3" />
        </div>
        <div className="record-message">
          {/* Only this text node can be filled by the Home bootstrap before hydration. */}
          {hero && <p className="hero-excerpt read-text whitespace-pre-line line-clamp-5" suppressHydrationWarning>{" "}</p>}
          {Array.from({ length: lines }, (_, i) => (
            <div className="skeleton-line" key={i}>
              <Placeholder className={i === lines - 1 ? "w-3/5 h-1/2" : "w-full h-1/2"} />
            </div>
          ))}
        </div>
        <div className="song-strip">
          <Placeholder className="size-11 rounded-full" />
          <Placeholder className="size-11 rounded-lg" />
          <TrackCopy />
        </div>
        <div className="record-card__footer">
          <Placeholder className="w-1/3 h-3" />
          <Placeholder className="w-20 h-7 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function CardBoardSkeleton({ marquee = false, search = false }) {
  const board = (
    <div className="pinboard" role="status" aria-busy="true"
      aria-label={search ? "Searching confessions" : "Loading confessions"}>
      {[4, 3, 5, 3, 5, 4, 4, 5, 3].map((lines, i) => <CardSkeleton key={i} lines={lines} />)}
    </div>
  );
  return marquee ? <div className="crate-placeholder">{board}</div> : board;
}

export function PlayerSkeleton({ compact = false }) {
  return (
    <div className={compact ? "player-placeholder compact" : "player-placeholder"} role="status" aria-label="Loading music player">
      <div className="flex items-center gap-4 p-3">
        <Placeholder className={compact ? "size-14 rounded-lg" : "size-24 rounded-xl"} />
        <TrackCopy />
        <Placeholder className="size-11 rounded-full" />
      </div>
      {!compact && <div className="mx-4 mt-8 space-y-6">
        <Placeholder className="h-2 w-full" />
        <Placeholder className="h-4 w-2/3" />
        <Placeholder className="h-4 w-1/2" />
      </div>}
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading confession" aria-busy="true"
      className="w-full flex flex-col items-center">
      <Placeholder className="h-14 w-2/3 max-w-80 mb-8" />
      <div className="detail-card-wrap"><CardSkeleton lines={5} /></div>
      <div className="w-full max-w-112.5 shadow-[6px_6px_0_var(--ink)] rounded-xl border-2 border-(--ink) overflow-hidden bg-(--surface) mb-8">
        <PlayerSkeleton />
      </div>
      <Placeholder className="mt-6 h-4 w-56" />
    </div>
  );
}

export function SongResultsSkeleton({ reply = false }) {
  return (
    <div role="status" aria-label="Searching Spotify" aria-busy="true">
      {[1, 2, 3].map(n => (
        <div key={n} className="p-3 border-b border-(--ink)/10 flex items-center gap-3" aria-hidden="true">
          {!reply && <Placeholder className="size-10 rounded" />}
          <TrackCopy />
          {reply && <Placeholder className="w-12 h-3" />}
        </div>
      ))}
    </div>
  );
}

export function TracklistSkeleton() {
  return (
    <div className="mt-5 space-y-3" role="status" aria-label="Loading tracklist" aria-busy="true">
      {[1, 2, 3].map(n => (
        <div key={n} aria-hidden="true" className="p-3.5 md:p-4 rounded-xl border-2 border-(--ink) bg-(--surface) flex items-center gap-3 md:gap-4">
          <Placeholder className="size-8 rounded-lg" />
          <Placeholder className="size-12 rounded-lg" />
          <TrackCopy />
          <Placeholder className="size-11 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function RouteSkeleton({ view, heading }) {
  if (view === "details") return (
    <div className="details-view min-h-screen px-4 pt-10">
      <div className="max-w-4xl mx-auto mb-8 flex flex-wrap justify-between gap-4">
        <Placeholder className="h-11 w-36" />
        <Placeholder className="h-11 w-full md:w-64 order-last md:order-none" />
        <Placeholder className="h-11 w-32" />
      </div>
      <DetailsSkeleton />
    </div>
  );
  if (view === "browse") return (
    <div className="browse-view max-w-6xl mx-auto px-6 text-center">
      <h1 className="browse-title text-5xl md:text-6xl font-script mb-8 font-bold">Browse</h1>
      <Placeholder className="h-5 w-32 mx-auto mb-3" />
      <Placeholder className="h-14 max-w-2xl mx-auto mb-6" />
      <div className="flex justify-between mb-6 gap-6"><Placeholder className="h-14 w-48" /><Placeholder className="h-11 w-60" /></div>
      <CardBoardSkeleton />
    </div>
  );
  if (view === "submit") return (
    <div className="submit-view max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12" role="status" aria-label="Loading form">
      <div className="space-y-6">
        <h1 className="text-5xl md:text-6xl font-script font-bold">Confess</h1>
        <Placeholder className="h-5 w-3/4" />
        <Placeholder className="h-44 rounded-2xl" />
        <Placeholder className="h-64 rounded-2xl" />
        <Placeholder className="h-36 rounded-2xl" />
      </div>
      <div><Placeholder className="h-11 w-2/3 mb-6" /><CardSkeleton /></div>
    </div>
  );
  if (view === "bot-admin") return (
    <div className="bot-admin" role="status" aria-label="Loading dashboard">
      <header className="bot-admin__intro"><h1>Say It Loud Admin Dashboard</h1></header>
      <div className="bot-editor bot-login space-y-4">
        <Placeholder className="w-36 h-6" /><Placeholder className="h-14" /><Placeholder className="w-24 h-11" />
      </div>
    </div>
  );
  return (
    <div className="editorial" role="status" aria-label="Loading content">
      <h1 className="font-script font-bold">{heading}</h1>
      {view === "faq" ? <>
        <Placeholder className="h-6 w-3/4 mb-4" />
        {[1, 2, 3, 4, 5].map(n => (
          <div key={n} className="faq-row flex justify-between items-center py-5">
            <Placeholder className="h-5 w-3/5" /><Placeholder className="size-4" />
          </div>
        ))}
      </> : [1, 2, 3].map(n => (
        <div className="mb-8 space-y-3" key={n}>
          <Placeholder className="w-1/3 h-5" />
          <Placeholder className="h-4" />
          <Placeholder className="h-4 w-5/6" />
        </div>
      ))}
    </div>
  );
}

// Keep the real media element mounted so native lazy loading still works.
export function Artwork({ src, alt = "", className = "", onError, ...props }) {
  const [ready, setReady] = useState(null);
  const imgRef = useCallback((node) => {
    if (node?.complete && node.naturalWidth > 0) {
      queueMicrotask(() => setReady((prev) => (prev === src ? prev : src)));
    }
  }, [src]);

  return (
    <img {...props} ref={imgRef} src={src} alt={alt}
      className={className + (ready === src ? " media-ready" : " placeholder-shape")}
      onLoad={() => setReady(src)}
      onError={event => { setReady(src); onError?.(event); }}
    />
  );
}

export function PlayerFrame({ src, title, ...props }) {
  const [ready, setReady] = useState(null);
  return (
    <div className="relative" style={{ height: Number(props.height) }}>
      {ready !== src && <PlayerSkeleton compact={Number(props.height) === 80} />}
      <iframe {...props} title={title} src={src} onLoad={() => setReady(src)}
        className="absolute inset-0 w-full h-full" />
    </div>
  );
}
