import { DEFAULT_SITE_URL } from "../seo/identity";
import { cardFrame, FRAME_BLEED } from "../theme/frames";
import { roundRect } from "./canvas";
import { recipientLabel } from "./confession-labels";
import { normalizeWhitespace } from "./confession-spacing.mjs";
import { artwork, fit, wrap } from "./shareCard";

// The card is a fixed 290 x 355 drawing, scaled to suit each image size.
const CARD = { w: 290, h: 355 };
const LAYOUT = {
  1920: { file: "story", x: 138, y: 532, unit: 803 / 290, brand: [65, 252, 950, 106], name: [121, 66], link: [462, 36] },
  1350: { file: "post", x: 227, y: 168, unit: 626 / 290, brand: [199, 1238, 682, 75], name: [239, 47], link: [483, 25.8] },
};
const MESSAGE = { top: 77, height: 139, width: 250 };

export async function createThemedShareCard(data, theme, height) {
  const layout = LAYOUT[height];
  // The city stands taller than other scenes, so its post card sits higher.
  const y = theme.id === "new-year" && height === 1350 ? 134 : layout.y;
  await document.fonts.ready;
  const style = getComputedStyle(document.documentElement);
  const token = (name) => style.getPropertyValue(name).trim();
  const ink = token("--ink"), soft = token("--ink-soft"), white = token("--surface");
  const ui = token("--font-sans"), script = token("--font-script"), hand = token("--font-message");
  const easy = document.documentElement.dataset.readerFont === "inter";
  const u = layout.unit;
  const [shape, trim] = cardFrame({
    theme: theme.id, color: theme.color, ...CARD, scale: u,
    lines: { mY: MESSAGE.top, mB: MESSAGE.top + MESSAGE.height, pitch: 31, base: 24 },
  });
  const words = `"${normalizeWhitespace(data.content || "").trim() || "Your untold words..."}"`;
  const [scene, back, front, cover] = await Promise.all([
    artwork(`${theme.folder}/${layout.file}${theme.shareSuffix ?? ""}.webp`),
    artwork(shape),
    trim ? artwork(trim) : null,
    artwork(data.album_art),
    document.fonts.load(`400 40px ${hand}`, words),
    document.fonts.load(`700 40px ${script}`, "Say It Loud"),
    document.fonts.load(`700 40px ${ui}`, words),
    document.fonts.load(`400 40px ${ui}`, words),
  ]);
  if (!scene || !back) throw new Error("Could not load the theme artwork.");

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create share image.");
  ctx.drawImage(scene, 0, 0, 1080, height);

  const pill = (x, top, w, h, r, line, shadow) => {
    if (shadow) {
      ctx.fillStyle = ink;
      roundRect(ctx, x + shadow, top + shadow, w, h, r);
      ctx.fill();
    }
    ctx.fillStyle = white;
    roundRect(ctx, x, top, w, h, r);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = line;
    ctx.stroke();
  };
  const write = (text, x, base, font, color = ink) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, base);
  };

  // Brand and link sit on one white sticker, clear of the artwork.
  const [bx, by, bw, bh] = layout.brand;
  pill(bx, by, bw, bh, bh / 2, 5, bh * 0.06);
  ctx.textBaseline = "middle";
  const middle = by + bh / 2;
  write("Say It Loud", layout.name[0], middle, `700 ${layout.name[1]}px ${script}`);
  const link = new URL(DEFAULT_SITE_URL).origin;
  ctx.font = `600 ${layout.link[1]}px ${ui}`;
  const linkX = Math.min(layout.link[0], bx + bw - bh / 2 - ctx.measureText(link).width);
  write(link, linkX, middle + 2, ctx.font);
  ctx.fillRect(linkX - 26, by + bh * 0.29, 4, bh * 0.42);
  ctx.textBaseline = "alphabetic";

  ctx.translate(layout.x, y);
  ctx.scale(u, u);
  const frame = [-FRAME_BLEED, -FRAME_BLEED, CARD.w + 2 * FRAME_BLEED, CARD.h + 2 * FRAME_BLEED];
  ctx.drawImage(back, ...frame);

  // To
  ctx.save();
  ctx.translate(20, 25);
  ctx.rotate(-0.035);
  ctx.font = `700 14px ${ui}`;
  const to = fit(ctx, `TO: ${recipientLabel(data) || "SOMEONE"}`.toUpperCase(), 205);
  pill(0, 0, ctx.measureText(to).width + 42, 32, 16, 2);
  write(to, 31, 21, ctx.font);
  ctx.lineWidth = 1.8;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(16, 21);
  ctx.lineTo(16, 10.5);
  ctx.lineTo(24, 9);
  ctx.lineTo(24, 19.5);
  ctx.stroke();
  ctx.fillStyle = ink;
  for (const [cx, cy] of [[13.8, 21.2], [21.8, 19.7]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Message: as large as fits, never smaller than the size approved for reading.
  const sizes = easy ? [26, 22, 19, 17, 15] : [44, 38, 33, 28, 25, 22];
  let size, step, lines;
  for (size of sizes) {
    step = size * (easy ? 1.45 : size > 28 ? 1 : 1.11);
    ctx.font = `400 ${size}px ${hand}`;
    lines = wrap(ctx, words, MESSAGE.width);
    if (lines.length * step <= MESSAGE.height) break;
  }
  let room = MESSAGE.height;
  const cut = lines.length * step > room;
  if (cut) {
    if (!easy) step = size;
    room -= 24;
    lines = lines.slice(0, Math.floor(room / step));
    lines[lines.length - 1] = fit(ctx, `${lines.at(-1).trimEnd()}…"`, MESSAGE.width);
  }
  const start = MESSAGE.top + (cut ? 2 : (room - lines.length * step) / 2);
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => write(line, 20, start + (i + 0.5) * step, `400 ${size}px ${hand}`));
  ctx.textBaseline = "alphabetic";
  if (cut) write("Read the rest on Say It Loud", 20, MESSAGE.top + MESSAGE.height - 6, `600 13px ${ui}`, token("--primary"));

  // Song
  pill(20, 232, 250, 68, 12, 2);
  if (cover) {
    ctx.save();
    roundRect(ctx, 31, 243, 46, 46, 8);
    ctx.clip();
    const side = Math.min(cover.naturalWidth, cover.naturalHeight);
    ctx.drawImage(cover, (cover.naturalWidth - side) / 2, (cover.naturalHeight - side) / 2, side, side, 31, 243, 46, 46);
    ctx.restore();
  } else {
    for (const [r, color] of [[23, ink], [16.5, soft], [15.8, ink], [9.5, token("--coral")], [2, white]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(54, 266, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = `700 16px ${ui}`;
  write(fit(ctx, data.song_name || "Untitled Track", 172), 88, 262, ctx.font);
  ctx.font = `400 14px ${ui}`;
  write(fit(ctx, data.artist_name || "Unknown artist", 172), 88, 282, ctx.font, soft);
  ctx.font = `400 13px ${ui}`;
  write(fit(ctx, `FROM: ${data.sender_from?.trim() || "Anonymous"}`.toUpperCase(), 250), 20, 330, ctx.font);
  if (front) ctx.drawImage(front, ...frame);

  return new Promise((resolve, reject) => canvas.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error("Could not create share image.")),
    "image/png",
  ));
}
