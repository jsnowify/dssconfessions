import { useState, useSyncExternalStore } from "react";
import { canNotify, isOn, setNotify, watchInstalled } from "../../utils/push";

function Toggle({ confessionId, className }) {
  const [on, setOn] = useState(() => isOn(confessionId));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const toggle = async () => {
    setBusy(true);
    setStatus("");
    try {
      await setNotify(!on, confessionId);
      setOn(!on);
      setStatus(on ? "Notifications are off."
        : confessionId ? "We’ll tell you when someone replies." : "We’ll tell you when a new confession is posted.");
    } catch (error) {
      setStatus(error.blocked
        ? "Notifications are blocked. Allow them for this site in your browser settings, then try again."
        : error.name === "AbortError"
        ? "This browser couldn’t connect to its notification service. Check that push messaging is on in your browser settings, then try again."
        : "That didn’t work. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        className="btn btn-paper min-h-11 px-4 py-2 text-button-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
        aria-pressed={on}
        disabled={busy}
        onClick={toggle}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill={on ? "var(--butter)" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9.5a6 6 0 0 1 12.1.2c0 5 2 6.300 2.200 7.300H3.700C4 15.800 6 14.500 6 9.500Z" />
          <path d="M9.800 20.300c.9 1.200 3.300 1.300 4.300 0" />
        </svg>
        {confessionId ? "Notify me of replies" : "Notify me of new confessions"}
      </button>
      <p role="status" className="text-meta text-(--ink-soft) mt-2 empty:hidden">{status}</p>
    </div>
  );
}

const hidden = () => false;

// Shown only inside the installed app, once notifications are configured and supported.
export default function NotifyButton({ confessionId, className = "" }) {
  const visible = useSyncExternalStore(watchInstalled, canNotify, hidden);
  if (!visible) return null;
  return <Toggle key={confessionId || "new"} confessionId={confessionId} className={className} />;
}
