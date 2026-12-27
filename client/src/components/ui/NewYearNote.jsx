import { useEffect, useRef, useState } from "react";
import Doodle from "./Doodle";
import "./NewYearNote.css";

// Stays mounted across in-app navigation so the song keeps playing.
export default function NewYearNote({ view, hidden = false }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lastView, setLastView] = useState(view);
  const audio = useRef(null);
  const sticker = useRef(null);
  const closeButton = useRef(null);
  const returnFocus = useRef(false);

  // Leaving a page closes the card, never the music.
  if (lastView !== view) {
    setLastView(view);
    setOpen(false);
  }
  const showCard = open && !hidden;

  useEffect(() => {
    if (!showCard) {
      if (returnFocus.current) sticker.current?.focus();
      returnFocus.current = false;
      return;
    }
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      returnFocus.current = true;
      setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCard]);

  // Clicking into a Spotify player should not leave two songs playing.
  useEffect(() => {
    const onBlur = () => {
      if (document.activeElement?.tagName === "IFRAME") audio.current?.pause();
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, []);

  const close = () => {
    returnFocus.current = true;
    setOpen(false);
  };

  const toggleSong = async () => {
    if (playing) return audio.current.pause();
    setFailed(false);
    try {
      await audio.current.play();
    } catch (error) {
      if (error.name !== "AbortError") setFailed(true);
    }
  };

  return (
    <aside className={`new-year ${view === "submit" && !playing ? "new-year--form" : ""}`} aria-label="New Year note">
      <audio
        ref={audio}
        id="new-year-audio"
        src="/auld-lang-syne.mp3"
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {!hidden && !open && (
        <button
          ref={sticker}
          type="button"
          className={`new-year-sticker ${opened ? "" : "new-year-sticker--fresh"}`}
          aria-label={playing ? "Now playing. Open the New Year note" : "Happy New Year! Open a note from Snowi"}
          onClick={() => { setOpen(true); setOpened(true); }}
        >
          <span className={`new-year-disc ${playing ? "is-playing" : ""}`} aria-hidden="true">
            <span><Doodle /></span>
          </span>
          <span className="new-year-tag font-script" aria-hidden="true">
            {playing ? "Now playing" : "Happy New Year!"}
          </span>
        </button>
      )}
      {showCard && (
        <section className="new-year-card no-scrollbar" aria-labelledby="new-year-title">
          <div className="new-year-card__top">
            <h2 id="new-year-title" className="font-script font-bold">Happy New Year, everyone!</h2>
            <button ref={closeButton} type="button" className="new-year-card__close" aria-label="Close New Year note" onClick={close}>×</button>
          </div>
          <p>
            Thank you for every song you sent, every reply you left and every quiet visit just to read. You trusted this little wall with things that are hard to say, and I don’t take that lightly.
          </p>
          <p>
            If this year was heavy, I’m glad you’re still here. I hope 2027 brings you softer days, good songs and the courage to say it loud.
          </p>
          <p className="new-year-card__sign font-script">— Snowi</p>
          <div className="new-year-player">
            <span className={`new-year-disc ${playing ? "is-playing" : ""}`} aria-hidden="true"><span><Doodle /></span></span>
            <div>
              <strong>Auld Lang Syne</strong>
              <span>Piano by isisip</span>
            </div>
            <button type="button" className="btn btn-primary" onClick={toggleSong}>
              {playing ? "Pause" : "Play"}<span className="sr-only"> Auld Lang Syne</span>
            </button>
          </div>
          <p className="new-year-card__hint" role="status">
            {failed ? "The song couldn’t load. Check your connection and try again."
              : playing ? "Keep browsing. The song will keep playing." : ""}
          </p>
          <h3>DSSConfessions is now Say It Loud</h3>
          <p>
            Same idea, new name. You can still post a public message without signing up, pair it with a song and invite people to reply with a track of their own.
          </p>
        </section>
      )}
    </aside>
  );
}
