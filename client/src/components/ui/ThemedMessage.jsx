import { useLayoutEffect, useRef, useState } from "react";
import Doodle from "./Doodle";

// A message can be thousands of line breaks, so each tap opens a set number of
// lines. An ordinary 3000-character message opens in one tap.
const LINES_PER_TAP = 120;

export default function ThemedMessage({ content, onLong }) {
  const ref = useRef(null);
  const [taps, setTaps] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    const measure = () => {
      const more = node.scrollHeight > node.clientHeight + 2;
      setHasMore(more);
      if (!taps) onLong(more);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [content, taps, onLong]);

  return (
    <div className="record-message">
      <p
        ref={ref}
        tabIndex={-1}
        className="read-text themed-message whitespace-pre-line"
        style={taps ? { "--lines": taps * LINES_PER_TAP } : undefined}
      >
        {`"${content}"`}
      </p>
      {hasMore && (
        <button
          type="button"
          className="btn btn-paper keep-reading"
          onClick={() => {
            setTaps(taps + 1);
            // The button goes away once everything is open; keep the reading place.
            ref.current.focus({ preventScroll: true });
          }}
        >
          Keep reading <Doodle kind="unfold" />
        </button>
      )}
    </div>
  );
}
