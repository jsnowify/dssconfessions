// Redraws the theme pictures in each palette from client/src/theme/palettes.js.
// Only the sky (and the notebook and vinyl desks) change color.
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PALETTES } from "../client/src/theme/palettes.js";
import { THEMES } from "../client/src/theme/themes.js";

const root = new URL("../client/public/themes/", import.meta.url);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const REACH = 20;

// Treat each pixel as a blend of a known background and a known ink, then
// replace only the background's share. This keeps outlines free of old color.
// Drawings that merely resemble the sky (a green lantern on a green sky) are
// left alone: see skyMask.
// Every base and ink is [original, [one replacement per palette]].
function repaint({ data, info }, copies, basesAt, inks) {
  const { width, height, channels } = info;
  const found = new Array(width * height);
  const near = new Uint8Array(width * height); // 1: mostly background, 2: exactly background
  for (let y = 0; y < height; y++) {
    const pairs = basesAt(y).flatMap(([from, to]) => inks.map(([ink, newInk]) => {
      const d = ink.map((v, i) => v - from[i]);
      return { from, to, ink, newInk, d, size: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 };
    }));
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * channels;
      if (channels === 4 && !data[o + 3]) continue;
      let best = REACH * REACH, hit, share;
      for (const pair of pairs) {
        const { from, d, size } = pair;
        const r = data[o] - from[0], g = data[o + 1] - from[1], b = data[o + 2] - from[2];
        const a = Math.min(1, Math.max(0, (r * d[0] + g * d[1] + b * d[2]) / size));
        const off = (r - d[0] * a) ** 2 + (g - d[1] * a) ** 2 + (b - d[2] * a) ** 2;
        if (off < best) { best = off; hit = pair; share = a; }
      }
      if (!hit) continue;
      const off = Math.sqrt(best);
      found[y * width + x] = { hit, share, weight: Math.min(1, 2 - (2 * off) / REACH) };
      if (share < 0.5) near[y * width + x] = share < 0.04 && off < 6 ? 2 : 1;
    }
  }
  const sky = skyMask(near, width, height, inks.length > 2 ? 3000 : 30000);
  for (let p = 0; p < found.length; p++) {
    if (!sky[p] || !found[p]) continue;
    const { hit, share, weight } = found[p];
    for (let n = 0; n < copies.length; n++) for (let i = 0; i < 3; i++) {
      const o = p * channels + i;
      const shift = (1 - share) * (hit.to[n][i] - hit.from[i]) + share * (hit.newInk[n][i] - hit.ink[i]);
      copies[n][o] = Math.max(0, Math.min(255, Math.round(data[o] + weight * shift)));
    }
  }
}

// Background is any large connected area, or a small gap that matches exactly.
// Ruled lines cut the notebook into strips, so "large" is smaller there.
// The two pixels around it are its soft edge.
function skyMask(near, width, height, large) {
  const mask = new Uint8Array(near.length);
  const seen = new Uint8Array(near.length);
  const queue = new Int32Array(near.length);
  for (let start = 0; start < near.length; start++) {
    if (!near[start] || seen[start]) continue;
    let end = 1, exact = 0;
    queue[0] = start;
    seen[start] = 1;
    for (let at = 0; at < end; at++) {
      const p = queue[at], x = p % width;
      if (near[p] === 2) exact++;
      for (const q of [x > 0 && p - 1, x < width - 1 && p + 1, p >= width && p - width, p + width < near.length && p + width])
        if (q !== false && near[q] && !seen[q]) { seen[q] = 1; queue[end++] = q; }
    }
    if (end < large && exact < end * 0.6) continue;
    for (let at = 0; at < end; at++) {
      const p = queue[at], x = p % width, y = (p - x) / width;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
        if (x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height) mask[p + dy * width + dx] = 1;
    }
  }
  return mask;
}

// How far down the picture the sky gradient runs.
function skyLength({ data, info }, sky) {
  let best = [0, 1];
  for (let k = 0.8; k <= 1.06; k += 0.01) {
    let hits = 0;
    for (let y = 0; y < info.height; y += 7) {
      const want = mix(sky[0], sky[1], Math.min(1, y / info.height / k));
      for (let x = 5; x < info.width; x += 53) {
        const o = (y * info.width + x) * info.channels;
        hits += Math.max(0, 6 - Math.hypot(...want.map((v, i) => v - data[o + i])));
      }
    }
    if (hits > best[0]) best = [hits, k];
  }
  return best[1];
}

const only = process.argv.slice(2);
for (const [id, { original, ...colors }] of Object.entries(PALETTES)) {
  if (only.length && !only.includes(id)) continue;
  const theme = THEMES[id];
  const names = Object.keys(colors);
  const palettes = Object.values(colors);
  const sky = theme.sky.map(rgb);
  const skies = palettes.map((palette) => palette.sky.map(rgb));
  const desk = palettes[0].ground ? [[rgb(theme.ground), palettes.map(({ ground }) => rgb(ground))]] : [];
  const inks = ["#1f2a44", "#ffffff"].map((hex) => [rgb(hex), palettes.map(() => rgb(hex))]);
  if (palettes[0].rule) inks.push([rgb("#b3d2ff"), palettes.map(({ rule }) => rgb(rule))]);
  for (const file of desk.length ? ["story", "post", "d-ground", "m-ground"] : ["story", "post"]) {
    const source = await sharp(fileURLToPath(new URL(`${id}/${file}.webp`, root))).raw().toBuffer({ resolveWithObject: true });
    const copies = names.map(() => Buffer.from(source.data));
    const scene = !file.endsWith("ground");
    const length = scene && skyLength(source, sky);
    repaint(source, copies, (y) => {
      if (!scene) return desk;
      const t = Math.min(1, y / source.info.height / length);
      return [[mix(...sky, t), skies.map((next) => mix(...next, t))], ...desk];
    }, inks);
    for (const [n, name] of names.entries())
      await sharp(copies[n], { raw: source.info }).webp({ quality: 86, effort: 4 })
        .toFile(fileURLToPath(new URL(`${id}/${file}-${name}.webp`, root)));
  }
  console.log(id);
}
