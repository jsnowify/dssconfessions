import { useRef, useState } from "react";
import { ConfessionCard } from "./ConfessionCard";
import { CardSkeleton } from "./Skeletons";

const DECK = 3;
const isDeck = () => window.matchMedia("(max-width: 639px)").matches;

// The newest letters: a fan on wide screens, a pile to swipe through on phones.
// The newest is first in the page and sits in the middle or on top.
export default function HeroLetters({ letters, isLoading, onSelect, onToast }) {
  const [front, setFront] = useState(0);
  const start = useRef(null);
  const swiped = useRef(false);
  const waiting = isLoading && !letters.length;
  const shown = waiting ? Array(5).fill(null) : letters.slice(0, 5);
  const piled = Math.min(shown.length, DECK);
  const place = (i) => (i < piled ? (i - front + piled) % piled : "none");

  const onPointerUp = (event) => {
    const from = start.current;
    start.current = null;
    if (!from || piled < 2 || !isDeck()) return;
    const x = event.clientX - from.x;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(event.clientY - from.y)) return;
    swiped.current = true;
    setFront((front + (x < 0 ? 1 : piled - 1)) % piled);
  };
  // A swipe is not a tap, and a tap on a letter behind only brings it forward.
  const onClickCapture = (event) => {
    if (!isDeck()) return;
    const tile = event.target.closest(".hero-tile");
    const index = tile ? Number(tile.dataset.letter) : front;
    if (!swiped.current && index === front) return;
    event.preventDefault();
    event.stopPropagation();
    if (!swiped.current) setFront(index);
    swiped.current = false;
  };

  return (
    <div className="hero-letters">
      <div
        className="hero-cluster"
        data-count={shown.length}
        data-nosnippet=""
        role="group"
        aria-label="Latest confessions"
        aria-busy={isLoading}
        onPointerDown={(event) => {
          start.current = { x: event.clientX, y: event.clientY };
          swiped.current = false;
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { start.current = null; }}
        onClickCapture={onClickCapture}
      >
        {shown.map((letter, i) => (
          <div className="hero-tile" key={letter?.id || i} data-letter={i} data-place={place(i)}>
            {letter ? (
              <ConfessionCard firstScreen data={letter} onToast={onToast} onClick={() => onSelect(letter, { fromView: "home" })} />
            ) : (
              <CardSkeleton hero lines={3} />
            )}
          </div>
        ))}
      </div>
      <div className="hero-dots" role="group" aria-label="Choose a letter">
        {piled > 1 && Array.from({ length: piled }, (_, i) => (
          <button
            key={i}
            type="button"
            disabled={waiting}
            aria-label={`Show letter ${i + 1} of ${piled}`}
            aria-current={i === front ? "true" : undefined}
            onClick={() => setFront(i)}
          />
        ))}
      </div>
    </div>
  );
}
