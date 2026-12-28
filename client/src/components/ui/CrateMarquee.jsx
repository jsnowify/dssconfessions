import { memo, useLayoutEffect, useRef, useState } from "react";
import { fetchArchiveConfessions } from "../../hooks";
import { gsap } from "gsap";
import { ConfessionCard } from "./ConfessionCard";

// Move the real cards around a ring. No clones, duplicate tab stops or extra
// playback/poke state. CSS translate leaves the existing card rotations intact.
function mountMarquee(board, feed, setStories) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = (node, event, handler) =>
    node.addEventListener(event, handler, { signal: events.signal });
  const cards = Array.from(board.children);
  const items = cards.map((node, index) => ({ node, index, y: 0, id: feed[index].id }));
  const byNode = new Map(items.map(item => [item.node, item]));
  const find = target => byNode.get(target.closest(".record-card"));
  let columns = [];
  let visible = false;
  let height = 0;
  let hover, pressed, focused;

  // Keep just the first page, mounted cards and one lookahead page. A card
  // changes identity only after leaving the viewport, never under a pointer.
  const limit = 20;
  let before = feed.at(-1).created_at;
  let queue = [];
  let loading = false;
  let exhausted = feed.length < limit;
  let retryAfter = 0;

  async function refill() {
    if (loading || exhausted || queue.length || Date.now() < retryAfter) return;
    loading = true;
    try {
      if (!before) {
        queue = [...feed];
      } else {
        queue = await fetchArchiveConfessions({ before, limit, signal: events.signal });
        if (!queue.length && before === feed.at(-1).created_at) exhausted = true;
        if (!queue.length) queue = [...feed];
      }
      const cursor = queue.at(-1)?.created_at;
      before = queue.length === limit && cursor !== before ? cursor : null;
    } catch {
      // Keep the current ring moving through transient network failures.
      retryAfter = Date.now() + 30000;
    } finally {
      loading = false;
    }
  }

  function recycle(item) {
    if (item.node.contains(document.activeElement)) return;
    while (queue.length) {
      const next = queue.shift();
      if (items.some(other => other.id === next.id)) continue;
      item.id = next.id;
      setStories(previous => previous.map((story, i) => i === item.index ? next : story));
      break;
    }
    refill();
  }

  function paint(column, moving = false) {
    for (const item of column.items) {
      // Wrap only when the entire card, including its shadow, has left.
      const y = column.wrap(item.start + column.offset + item.size) - item.size;
      // A ring can start with its last card already above the top edge.
      // Never replace that card until it has actually travelled through.
      const exited = column.speed < 0
        ? y > item.y
        : item.y <= height + 16 && y > height + 16;
      if (moving && exited && item.shown) {
        item.shown = false;
        recycle(item);
      }
      const center = y + item.size / 2;
      if (moving && center > 0 && center < height) item.shown = true;
      const hidden = y > height + 20 && item.y > height + 20;
      item.y = y;
      if (hidden && moving) continue;
      item.node.style.translate = `0 ${y}px`;
    }
  }

  function tick(_, elapsed) {
    // Keep flowing while the page scrolls; only a card in use holds its column.
    for (const column of columns) {
      if (hover?.column === column || pressed?.column === column ||
          focused?.column === column || column.expanded) continue;
      column.offset = column.wrap(column.offset + column.speed * Math.min(elapsed, 50) / 1000);
      paint(column, true);
    }
  }

  function updateTicker() {
    gsap.ticker.remove(tick);
    if (visible && !document.hidden && columns.length) gsap.ticker.add(tick);
  }

  function reset() {
    columns = [];
    delete board.dataset.flow;
    board.style.removeProperty("grid-template-columns");
    board.style.removeProperty("--crate-height");
    for (const item of items) {
      item.node.style.removeProperty("translate");
      item.node.style.removeProperty("grid-column");
      item.column = null;
    }
    updateTicker();
  }

  function reveal(item) {
    if (!item?.column) return;
    const { column, size, y } = item;
    const inset = Math.min(48, (height - size) / 2);
    const top = gsap.utils.clamp(inset, height - size - inset, y);
    column.offset += top - y;
    paint(column);
  }

  // Runs from the ResizeObserver, when layout is already done, and reads every
  // size before changing anything. Cards are as wide in the ring as before it.
  function measure() {
    const count = Number(getComputedStyle(board).columnCount);
    // Short feeds cannot fill a loop without showing the same card twice.
    if (reduced.matches || !count || items.length < count * 3) {
      if (columns.length) reset();
      return;
    }

    const gap = parseFloat(getComputedStyle(cards[0]).marginBottom);
    const desired = parseFloat(getComputedStyle(board).getPropertyValue("--crate-window")) || innerHeight * 0.86;
    for (const item of items) item.size = item.node.offsetHeight + gap;

    board.dataset.flow = "true";
    board.style.gridTemplateColumns = `repeat(${count}, minmax(0, 1fr))`;
    const next = Array.from({ length: count }, () => ({
      items: [], length: 0, tallest: 0, offset: 0,
    }));
    items.forEach(({ node }, i) => {
      node.style.gridColumn = String(i % count + 1);
    });
    items.forEach((item, i) => {
      const column = next[i % count];
      const expanded = item.node.querySelector('.read-more[aria-expanded="true"]');
      if (expanded) column.expanded = item;
      item.start = column.length;
      column.items.push(item);
      column.length += item.size;
      column.tallest = Math.max(column.tallest, item.size);
    });

    // Reserve one whole offscreen slot so even the tallest card can wrap.
    height = Math.min(desired, ...next.map(c => c.length - c.tallest - 32));
    board.style.setProperty("--crate-height", height + "px");
    next.forEach((column, index) => {
      const anchor = column.items.find(item => item === focused || item === pressed || item === hover)
        || column.items.find(item => item.y >= 0 && item.y < height);
      column.wrap = gsap.utils.wrap(0, column.length);
      column.speed = (index === 1 ? 1 : -1) * (count === 1 ? 12 : 18);
      if (columns.length === count && anchor) column.offset = anchor.y - anchor.start;
      else column.offset = 24;
      for (const item of column.items) item.column = column;
      paint(column);
      reveal(column.expanded);
    });
    columns = next;
    reveal(focused);
    updateTicker();
  }

  listen(board, "pointerover", e => {
    if (e.pointerType === "mouse") hover = find(e.target);
  });
  listen(board, "pointerout", e => {
    if (e.pointerType === "mouse") hover = undefined;
  });
  let startX, startY;
  listen(board, "pointerdown", e => {
    pressed = find(e.target);
    startX = e.clientX;
    startY = e.clientY;
  });
  // A text selection or swipe ending on the same card isn't a tap.
  board.addEventListener("click", e => {
    if (e.detail && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, { capture: true, signal: events.signal });
  const release = () => { pressed = undefined; };
  listen(window, "pointerup", release);
  listen(window, "pointercancel", release);
  listen(window, "blur", release);
  listen(board, "focusin", e => {
    if (pressed || !e.target.matches(":focus-visible")) return;
    focused = find(e.target);
    reveal(focused);
  });
  listen(board, "focusout", () => { focused = undefined; });
  listen(reduced, "change", measure);
  listen(document, "visibilitychange", updateTicker);
  listen(window, "resize", measure);
  const resize = new ResizeObserver(measure);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateTicker();
  });
  // React remounts only the keyed card being recycled. Adopt its new DOM
  // node and measure before paint, keeping the visible cards anchored.
  const replacements = new MutationObserver(() => {
    for (const item of items) {
      const node = board.children[item.index];
      if (item.node === node) continue;
      resize.unobserve(item.node);
      byNode.delete(item.node);
      cards[item.index] = item.node = node;
      byNode.set(node, item);
      resize.observe(node);
    }
  });
  replacements.observe(board, { childList: true });
  for (const card of cards) resize.observe(card);
  intersection.observe(board);
  return () => {
    events.abort();
    intersection.disconnect();
    replacements.disconnect();
    resize.disconnect();
    reset();
  };
}

const Story = memo(function Story({ story, select, onToast }) {
  return <ConfessionCard data={story} onToast={onToast} onClick={() => select(story, { fromView: "home" })} />;
});

export default function CrateMarquee({ feed, onSelectConfession, onToast }) {
  const board = useRef(null);
  const [stories, setStories] = useState(feed);
  useLayoutEffect(() => mountMarquee(board.current, feed, setStories), [feed]);
  return (
    <div className="pinboard crate-marquee" ref={board}>
      {stories.map(c => (
        <Story key={c.id} story={c} select={onSelectConfession} onToast={onToast} />
      ))}
    </div>
  );
}
