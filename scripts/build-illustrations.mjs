// Draws the site's ink illustrations. Every line is a filled shape whose width
// changes along its length, and colour sits slightly off the line like a
// two-pass print. Seeds are fixed, so the output only changes with the drawing.
// Run: npm run art:build
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
export const C = {
  ink: "#1f2a44", paper: "#ffffff", coral: "#ff6b6b", blue: "#3f6ae8", butter: "#ffe08a",
  sky: "#b9d4ff", mint: "#a9dfc6", pink: "#ffc2d9",
};

let seed = 1;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const reseed = value => { seed = value; };
const f = n => String(+n.toFixed(1));
// Smooth 1D noise in the range -1 to 1.
function noise() {
  const a = random() * 7, b = random() * 7, c = random() * 7;
  return t => (Math.sin(t * 1.7 + a) + Math.sin(t * 3.1 + b) * .6 + Math.sin(t * 6.3 + c) * .3) / 1.9;
}
function spline(points, gap = 3) {
  const at = i => points[Math.max(0, Math.min(points.length - 1, i))];
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const steps = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / gap));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([0, 1].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)));
    }
  }
  out.push(points.at(-1));
  return out;
}
const smooth = pts => {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // Relative tenths keep the files small without drifting.
  const ten = p => p.map(n => Math.round(n * 10));
  let at = ten(mid(pts.at(-1), pts[0]));
  let d = "M" + at.map(n => n / 10).join(" ") + "q";
  pts.forEach((p, i) => {
    const end = ten(mid(p, pts[(i + 1) % pts.length]));
    d += [...ten(p), ...end].map((n, k) => { const v = String((n - at[k % 2]) / 10); return v[0] === "-" ? v : " " + v; }).join("");
    at = end;
  });
  return d + "z";
};
/** One pen stroke through the given points, returned as path data. */
export function ink(points, { w = 3.4, wobble = .7, gap = 5, taper = .4 } = {}) {
  const line = spline(points, gap), bend = noise(), press = noise();
  const left = [], right = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const t = i / (line.length - 1), end = Math.min(1, Math.min(t, 1 - t) * 7);
    const half = w / 2 * (.86 + .24 * press(i * gap / 22)) * (taper + (1 - taper) * end);
    const shift = bend(i * gap / 30) * wobble;
    left.push([p[0] + n[0] * (shift + half), p[1] + n[1] * (shift + half)]);
    right.unshift([p[0] + n[0] * (shift - half), p[1] + n[1] * (shift - half)]);
  });
  return smooth([...left, ...right]);
}
const seg = (a, b, over = 1.5) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], bow = (random() - .5) * l * .018;
  return [[a[0] - u[0] * over, a[1] - u[1] * over], [(a[0] + b[0]) / 2 - u[1] * bow, (a[1] + b[1]) / 2 + u[0] * bow], [b[0] + u[0] * over, b[1] + u[1] * over]];
};
export const oval = (cx, cy, rx, ry = rx, from = -100, to = 275, steps = 18) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = (from + (to - from) * i / steps) * Math.PI / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
export const turn = (pts, deg, [cx, cy]) => {
  const a = deg * Math.PI / 180;
  return pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
};
const flat = pts => "M" + pts.map(p => p.map(f).join(" ")).join("L") + "Z";
const el = (d, fill) => `<path fill="${fill}" d="${d}"/>`;
export const pen = (pts, options, color = C.ink) => el(ink(pts, options), color);
/** A closed shape: paper knockout, off-register colour, then ink. */
export function box(corners, color, { w = 3.4, off = [2.5, 2.5] } = {}) {
  return el(flat(corners), C.paper) + (color ? el(flat(corners.map(([x, y]) => [x + off[0], y + off[1]])), color) : "") +
    el(corners.map((p, i) => ink(seg(p, corners[(i + 1) % corners.length]), { w, gap: 9 })).join(""), C.ink);
}
export function disc(cx, cy, r, color, { w = 3.4, off = [2, 2], ry = r } = {}) {
  return el(smooth(oval(cx, cy, r, ry, 0, 340, 17)), C.paper) + el(smooth(oval(cx + off[0], cy + off[1], r, ry, 0, 340, 17)), color) + pen(oval(cx, cy, r, ry), { w });
}
/** Handwriting that suggests words without spelling any. */
export function scrawl(x, y, length, size = 5, w = 1.8) {
  const words = [];
  let at = x;
  while (at < x + length - size * 1.5) {
    const width = Math.min(size * (2 + random() * 4), x + length - at), pts = [];
    for (let i = 0; i <= width / size * 3; i++) {
      const tall = random() > .8 ? 1.9 : 1;
      pts.push([at + i * size / 3 + (i % 2 ? size * .12 : 0), y + (i % 2 ? -size * .5 * tall : size * .32) + (random() - .5)]);
    }
    if (pts.length > 2) words.push(pts);
    at += width + size * .9;
  }
  return words.map(pts => ({ pts, w }));
}
const write = (lines, map = p => p, color = C.ink) =>
  el(lines.map(({ pts, w }) => ink(map(pts), { w, wobble: .2, gap: 3.4 })).join(""), color);
/** A record: dark disc, two worn light bands, uneven grooves and a paper label. */
export function record(cx, cy, r, label = C.coral) {
  let out = el(smooth(oval(cx, cy, r, r, 0, 345, 23)), C.ink);
  const groove = [];
  for (let k = .9; k > .47; k -= .085) for (const start of [-68, 112]) {
    groove.push(ink(oval(cx, cy, r * k, r * k, start + random() * 12, start + 40 + random() * 22, 8), { w: Math.max(.9, r * .02), wobble: .15, taper: .1 }));
  }
  out += el(groove.join(""), "#8794b5");
  out += el(smooth(oval(cx, cy, r * .37, r * .37, 0, 340, 15)), label);
  out += pen(oval(cx, cy, r * .28), { w: Math.max(.8, r * .018), wobble: .2 });
  return out + el(smooth(oval(cx, cy, r * .055, r * .055, 0, 320, 8)), C.paper);
}
export const heart = (x, y, s) => [[x, y + s * .95], [x - s * .62, y + s * .38], [x - s * .98, y - s * .2], [x - s * .72, y - s * .72], [x - s * .25, y - s * .68], [x, y - s * .28], [x + s * .3, y - s * .74], [x + s * .8, y - s * .66], [x + s * .96, y - s * .12], [x + s * .58, y + s * .42], [x - s * .04, y + s * 1]];

function letter() {
  reseed(11);
  const paper = [[56, 26], [148, 18], [168, 38], [177, 152], [66, 161]];
  let out = el(flat([[44, 40], [160, 30], [170, 164], [54, 172]]), C.pink) + box(paper, null);
  out += box([[148, 18], [150, 40], [168, 38]], C.pink, { w: 2.6, off: [0, 0] });
  const tilt = p => turn(p, -4.5, [110, 90]);
  out += write([...scrawl(70, 50, 48, 6.5, 2.1), ...scrawl(72, 70, 84, 5.5), ...scrawl(73, 87, 82, 5.5), ...scrawl(74, 104, 86, 5.5), ...scrawl(75, 121, 46, 5.5)], tilt);
  out += el(smooth(heart(96, 141, 8).slice(0, -1)), C.coral) + pen(heart(94, 139, 8), { w: 2.1 });
  // Pencil resting across the page.
  const p = pts => turn(pts, -47, [150, 128]);
  out += box(p([[163, 121], [226, 121], [226, 135], [163, 135]]), C.butter, { w: 3 });
  out += box(p([[163, 121], [163, 135], [144, 128]]), "#f6d9bd", { w: 2.8, off: [0, 0] });
  out += el(flat(p([[144, 128], [150.5, 125.6], [150.5, 130.4]])), C.ink);
  out += box(p([[226, 121], [240, 121], [240, 135], [226, 135]]), C.coral, { w: 3 });
  out += pen(p([[166, 126], [195, 125.6], [223, 126]]), { w: 1.8 }) + pen(p([[230, 122], [230, 134]]), { w: 1.8 });
  return out;
}
function crate() {
  reseed(29);
  const sleeve = (x, top, tilt, color, wide = 104) => box(turn([[x, top], [x + wide, top], [x + wide, 128], [x, 128]], tilt, [x + wide / 2, 128]), color);
  let out = sleeve(78, 48, 7, C.sky) + sleeve(68, 45, 3, C.mint);
  // The one you were looking for, pulled halfway out of the row.
  out += record(112, 38, 33, C.coral);
  out += box(turn([[60, 34], [160, 34], [160, 128], [60, 128]], -3, [110, 128]), C.pink);
  const p = pts => turn(pts, -3, [110, 128]);
  out += box(p([[78, 52], [142, 52], [142, 74], [78, 74]]), null, { w: 2.4 }) + write(scrawl(85, 65, 50, 7, 2.2), p);
  out += el(smooth(heart(111, 88, 7).slice(0, -1)), C.coral);
  out += sleeve(52, 82, -5, C.butter, 106);
  // Crate front: three slats and two corner posts.
  for (const y of [98, 121, 144]) out += box([[34, y], [206, y - 1], [205, y + 19], [35, y + 20]], "#f3cf9b", { w: 3.2 });
  for (const [y, a, b] of [[107, 70, 122], [129, 112, 176], [135, 62, 96], [154, 74, 142]]) out += pen([[a, y], [(a + b) / 2, y + 1.5], [b, y - .5]], { w: 1.5 });
  for (const x of [34, 190]) {
    out += box([[x, 95], [x + 16, 95], [x + 16, 167], [x, 167]], "#e6b678", { w: 3.2 });
    for (const y of [108, 131, 154]) out += el(smooth(oval(x + 8, y, 1.9, 1.9, 0, 320, 7)), C.ink);
  }
  return out;
}
function cassette() {
  reseed(47);
  const p = pts => turn(pts, -7, [112, 86]);
  const round = (x, y, X, Y, r) => [[x + r, y], [(x + X) / 2, y], [X - r, y], [X, y + r], [X, (y + Y) / 2], [X, Y - r], [X - r, Y], [(x + X) / 2, Y], [x + r, Y], [x, Y - r], [x, (y + Y) / 2], [x, y + r]];
  let out = "";
  // Loose tape loops out of the shell.
  const tape = [[122, 132], [128, 152], [150, 164], [180, 158], [203, 138], [221, 114], [220, 94], [205, 89], [196, 104], [185, 91], [170, 97], [172, 119], [196, 141], [222, 152], [234, 150]];
  out += pen(tape, { w: 5.4, gap: 4 }) + pen(tape.map(([x, y]) => [x - .6, y - .8]), { w: 1.4, gap: 4 }, "#9a7b6b");
  out += box(p(round(34, 32, 190, 136, 7)), C.sky, { off: [3, 3] });
  out += box(p([[48, 44], [176, 44], [176, 106], [48, 106]]), C.butter, { w: 2.8 });
  out += el(flat(p([[49, 84], [176, 84], [176, 93], [49, 93]])), C.coral);
  out += write(scrawl(58, 57, 96, 7, 2.2), p) + pen(p([[56, 65], [110, 66], [168, 65]]), { w: 1.3 });
  out += box(p([[76, 71], [148, 71], [148, 97], [76, 97]]), null, { w: 2.8 });
  for (const [x, r] of [[91, 9.5], [133, 9.5]]) {
    const [[cx, cy]] = p([[x, 84]]);
    out += disc(cx, cy, r, C.paper, { w: 2.6, off: [0, 0] });
    for (let k = 0; k < 6; k++) out += pen(turn([[cx + r * .35, cy], [cx + r * .85, cy]], k * 60 + 12, [cx, cy]), { w: 2, wobble: 0 });
  }
  out += el(flat(p([[102, 74], [111, 74], [109, 94], [100, 94]])), C.ink);
  out += box(p([[66, 136], [74, 117], [150, 117], [158, 136]]), C.sky, { w: 2.8, off: [0, 0] });
  for (const q of [[84, 127], [140, 127], [42, 39], [182, 39], [42, 129], [182, 129]]) out += el(smooth(oval(...p([q])[0], 2, 2, 0, 320, 7)), C.ink);
  return out;
}

// Small marks stay inline so they can take a colour from CSS.
function marks() {
  reseed(5);
  const star = Array.from({ length: 11 }, (_, i) => {
    const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 11 + random() * 1.5 : 26 + random() * 3;
    return [32 + Math.cos(a) * r, 33 + Math.sin(a) * r];
  });
  const starInk = star.slice(0, -1).map((p, i) => ink(seg(p, star[(i + 1) % 10], 1.2), { w: 4.4, gap: 6 })).join("");
  const note = [
    ink([[22, 49], [22.5, 32], [23, 14]], { w: 4.4 }), ink([[50, 43], [50, 26], [50.5, 8]], { w: 4.4 }),
    ink([[22, 14], [36, 11.5], [51, 8]], { w: 7, taper: .8 }), ink([[23, 23], [37, 20.5], [50, 17.5]], { w: 3.6 }),
  ].join("");
  const heads = smooth(turn(oval(15, 50, 9, 6.6, 0, 335, 13), -18, [15, 50]).reverse()) + smooth(turn(oval(43, 44, 9, 6.6, 0, 335, 13), -18, [43, 44]).reverse());
  return {
    star: { fill: flat(star.slice(0, -1).map(([x, y]) => [x + 2.5, y + 2.5])), ink: starInk },
    note: { fill: "", ink: note + heads },
    heart: { fill: smooth(heart(34.5, 32.5, 24).slice(0, -1)), ink: ink(heart(32, 30, 24), { w: 4.6 }) + ink([[17, 19], [14.5, 24], [15, 30]], { w: 3 }) },
    underline: { fill: "", ink: ink([[3, 14], [48, 8], [104, 11], [160, 7], [217, 9]], { w: 5.5, wobble: 1.2, taper: .25, gap: 8 }) + ink([[214, 10], [150, 15], [92, 18]], { w: 3, taper: .15, gap: 8 }) },
    plus: { fill: "", ink: ink([[32, 9], [31, 30], [33, 55]], { w: 6.4, wobble: .5 }) + ink([[9, 33], [32, 31], [55, 32]], { w: 6.4, wobble: .5 }) },
    back: { fill: "", ink: ink([[58, 30], [40, 34], [24, 31], [8, 33]], { w: 5.6, wobble: .5 }) + ink([[25, 15], [17, 25], [7, 33], [16, 40], [26, 50]], { w: 5.6, wobble: .3, gap: 4 }) },
    // Leaves the end of a line, then turns down toward the rest of the letter.
    unfold: { fill: "", ink: ink([[6, 17], [22, 10], [37, 15], [43, 31], [41, 55]], { w: 5.6, wobble: .5 }) + ink([[26, 42], [33, 50], [41, 57], [48, 48], [57, 40]], { w: 5.6, wobble: .3, gap: 4 }) },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = path.join(root, "client/public/art");
  await fs.mkdir(dir, { recursive: true });
  for (const [name, draw] of Object.entries({ letter, crate, cassette })) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 230 180">${draw()}</svg>\n`;
    await fs.writeFile(path.join(dir, name + ".svg"), svg);
    console.log(name, (svg.length / 1024).toFixed(1) + " KB");
  }
  const text = "// Generated by scripts/build-illustrations.mjs. Edit the drawing there.\nexport const MARKS = " + JSON.stringify(marks(), null, 2) + ";\n";
  await fs.writeFile(path.join(root, "client/src/components/ui/doodle-paths.js"), text);
  console.log("marks", (text.length / 1024).toFixed(1) + " KB");
}
