// A message too long for one picture becomes a set of pictures that read as one letter.

// Chrome refuses to share more than 10 files at once.
export const MAX_PARTS = 10;

// Only the real family: a device without one of the fallback fonts would reject
// the whole list before the real one has loaded.
export const loadFonts = (fonts) => Promise.allSettled(fonts.map(([font, family, sample]) =>
  document.fonts.load(`${font} ${family.split(",")[0]}`, sample)));

const SENTENCE = /[.!?…]["'”’)\]]*$/;
const CLAUSE = /[,;:]["'”’)\]]*$/;

// Pages of lines, in as few pages as possible. ends and middle are how many lines
// the first and last pages and the pages between them hold. A page stops at the end
// of a sentence when one is near, and the last page is never left almost empty.
function paginate(ctx, text, width, characters, { ends, middle }) {
  const space = ctx.measureText(" ").width;
  const words = [];
  let breaks = 0;
  for (const paragraph of text.split("\n")) {
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      // A word wider than the card continues on the next line.
      let piece = "", glued = false;
      const add = () => {
        words.push({ text: piece, width: ctx.measureText(piece).width, breaks, glued });
        breaks = 0;
        glued = true;
      };
      if (ctx.measureText(word).width > width) {
        for (const letter of characters(word)) {
          if (piece && ctx.measureText(piece + letter).width > width) {
            add();
            piece = "";
          }
          piece += letter;
        }
      } else piece = word;
      add();
    }
    breaks++;
  }

  // Lines filled from one word on, called after each word until it returns false.
  const flow = (start, visit) => {
    let lines = 1, x = 0;
    for (let i = start; i < words.length; i++) {
      const { width: w, breaks, glued } = words[i];
      const gap = glued ? 0 : space;
      let turn = 0;
      if (i > start) {
        turn = breaks || (x + gap + w > width ? 1 : 0);
        lines += turn;
      }
      x = turn || i === start ? w : x + gap + w;
      if (visit(i, lines, x) === false) return;
    }
  };

  const pageCost = (end, used, room, x) => {
    const empty = (room - used) / room;
    let cost = 40 * empty * empty;
    const next = words[end];
    if (next && !next.breaks && !SENTENCE.test(words[end - 1].text)) {
      cost += CLAUSE.test(words[end - 1].text) ? 5 : 10;
      // Mid-sentence, at least let the line run to the edge.
      if (x + space + next.width <= width) cost += 8;
    }
    return cost;
  };

  const total = words.length;
  let reached = new Map([[0, { cost: 0, from: null }]]);
  const steps = [reached];
  while (!reached.has(total)) {
    const next = new Map();
    const first = steps.length === 1;
    for (const [start, { cost }] of reached) {
      flow(start, (i, used, x) => {
        const end = i + 1;
        const room = first || end === total ? ends : middle;
        if (used > (first ? ends : middle)) return false;
        if (used > room) return;
        const sum = cost + pageCost(end, used, room, x);
        if (sum < (next.get(end)?.cost ?? Infinity)) next.set(end, { cost: sum, from: start });
      });
    }
    steps.push(next);
    reached = next;
  }

  const pages = [];
  for (let step = steps.length - 1, end = total; step > 0; step--) {
    const { from } = steps[step].get(end);
    const lines = [];
    flow(from, (i, used) => {
      if (i >= end) return false;
      while (lines.length < used) lines.push("");
      const line = lines.length - 1;
      lines[line] += (lines[line] && !words[i].glued ? " " : "") + words[i].text;
    });
    pages.unshift(lines);
    end = from;
  }
  return pages;
}

// Each size has a font and a step between lines, and all parts share one size.
// Larger text is used only when it needs no extra part, smaller text only when the
// normal size needs too many.
export function splitIntoParts(ctx, text, width, characters, rooms, { larger = [], normal, smaller }) {
  const attempt = (size, words = text) => {
    ctx.font = size.font;
    const pages = paginate(ctx, words, width, characters, {
      ends: Math.floor(rooms.ends / size.step), middle: Math.floor(rooms.middle / size.step),
    });
    return { ...size, pages };
  };
  const usual = attempt(normal);
  if (usual.pages.length <= MAX_PARTS)
    return larger.map((size) => attempt(size)).find(({ pages }) => pages.length <= usual.pages.length) ?? usual;
  for (const size of smaller) {
    const parts = attempt(size);
    if (parts.pages.length <= MAX_PARTS) return parts;
  }
  // Hundreds of line breaks: keep every word, let the lines run on.
  return attempt(smaller.at(-1), text.replace(/\s*\n\s*/g, " "));
}

// "Part 1/4" with an arrow while there is more, where the letter's page ends.
export function drawPartTag(ctx, { right, middle, index, count, family, ink, paper, box }) {
  const more = index < count - 1;
  ctx.save();
  ctx.font = `700 12px ${family}`;
  const label = `Part ${index + 1}/${count}`;
  const width = ctx.measureText(label).width;
  const w = width + (more ? 42 : 22), x = right - w;
  ctx.fillStyle = ink;
  box(ctx, x + 2, middle - 10, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = paper;
  box(ctx, x, middle - 12, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + 11, middle + 0.5);
  if (more) {
    const tip = right - 11;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(tip - 13, middle);
    ctx.lineTo(tip, middle);
    ctx.moveTo(tip - 5, middle - 4.5);
    ctx.lineTo(tip, middle);
    ctx.lineTo(tip - 5, middle + 4.5);
    ctx.stroke();
  }
  ctx.restore();
  return w;
}

// One cord runs behind every card. It leaves the right edge of a part exactly where
// it enters the next, so swiping reads as one long letter. In full picture pixels.
export function drawCord(ctx, { index, count, left, right, y, ink, color }) {
  ctx.save();
  ctx.lineCap = "butt";
  ctx.beginPath();
  if (index > 0) {
    ctx.moveTo(-10, y);
    ctx.bezierCurveTo(left * 0.45, y, left * 0.55, y + 46, left + 60, y + 46);
  }
  if (index < count - 1) {
    ctx.moveTo(right - 60, y - 46);
    ctx.bezierCurveTo(right + (1080 - right) * 0.45, y - 46, right + (1080 - right) * 0.55, y, 1090, y);
  }
  for (const [width, stroke] of [[20, ink], [10, color]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}
