import { useEffect, useState } from "react";
import Vinyl from "./Vinyl";

const STORAGE_KEY = "sayitloud_rebrand_notice_seen";

function hasSeenNotice() {
  try {
    if (typeof localStorage === "undefined") return true;
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markNoticeSeen() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, "1");
    }
  } catch {
    // Ignore storage limits or private browsing restrictions.
  }
}

export default function RebrandNotice({ hidden = false }) {
  const [dismissed, setDismissed] = useState(hasSeenNotice);

  const dismiss = () => {
    markNoticeSeen();
    setDismissed(true);
  };

  useEffect(() => {
    if (dismissed || hidden) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        markNoticeSeen();
        setDismissed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissed, hidden]);

  if (dismissed || hidden) return null;

  return (
    <aside
      className="rebrand-notice"
      aria-labelledby="rebrand-notice-title"
    >
      <div className="rebrand-notice__top">
        <div className="rebrand-notice__brand">
          <span className="rebrand-notice__disc" aria-hidden="true">
            <Vinyl size="36px" label="var(--butter)" />
          </span>
          <h2
            id="rebrand-notice-title"
            className="rebrand-notice__title font-script font-bold"
          >
            DSSConfessions is now{" "}
            <span className="whitespace-nowrap">Say It Loud</span>
          </h2>
        </div>
        <button
          type="button"
          className="rebrand-notice__close"
          aria-label="Close notice"
          onClick={dismiss}
        >
          ×
        </button>
      </div>
      <div className="rebrand-notice__body">
        <p className="rebrand-notice__lead">
          Same idea, new name.
        </p>
        <p>
          You can still post a public message without signing up. Pair it with
          a song and invite people to reply with a track of their own.
        </p>
      </div>
      <div className="rebrand-notice__actions">
        <button
          type="button"
          className="btn btn-primary rebrand-notice__cta"
          onClick={dismiss}
        >
          Got it
        </button>
      </div>
    </aside>
  );
}
