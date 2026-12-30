import { DEFAULT_SITE_URL } from "../seo/identity";
import { cardPastel } from "./pastel";
import { normalizeWhitespace } from "./confession-spacing.mjs";
import { roundRect } from "./canvas";
import { recipientLabel } from "./confession-labels";
import { themeOf } from "../theme/themes";
import { drawCord, drawPartTag, loadFonts, splitIntoParts } from "./shareParts";

const graphemes = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
export const characters = (text) => graphemes
  ? Array.from(graphemes.segment(text), (part) => part.segment)
  : Array.from(text);

export function fit(ctx, text, width) {
  const value = String(text || "");
  if (ctx.measureText(value).width <= width) return value;
  const parts = characters(value);
  while (parts.length && ctx.measureText(parts.join("") + "…").width > width)
    parts.pop();
  return parts.join("") + "…";
}

export function wrap(ctx, text, width) {
  const lines = [];
  for (const paragraph of String(text).split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (ctx.measureText((line ? line + " " : "") + word).width <= width) {
        line += (line ? " " : "") + word;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const letter of characters(word)) {
        if (ctx.measureText(line + letter).width > width && line) {
          lines.push(line);
          line = "";
        }
        line += letter;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function artwork(url) {
  if (!/^(https:\/\/|data:image\/svg|\/(logo-mark\.svg$|themes\/))/.test(url || "")) return null;
  return new Promise((resolve) => {
    const image = new Image();
    const finish = (value) => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      resolve(value);
    };
    const timer = setTimeout(() => {
      finish(null);
      image.src = "";
    }, 4000);
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        // A failed CDN response must never taint the PNG canvas.
        const probe = document.createElement("canvas");
        probe.width = probe.height = 1;
        const ctx = probe.getContext("2d");
        ctx.drawImage(image, 0, 0, 1, 1);
        ctx.getImageData(0, 0, 1, 1);
        finish(image);
      } catch {
        finish(null);
      }
    };
    image.onerror = () => finish(null);
    image.src = url;
  });
}

// Export at a fixed 360-unit layout and 3x resolution. Resolve the existing type
// tokens at that width so a tablet and a phone produce the same composition.
function typography(style) {
  const probe = document.createElement("span");
  probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  const length = (token) => {
    probe.style.fontSize = style.getPropertyValue(token).trim()
      .replace(/([\d.]+)vw/g, (_, value) => `${Number(value) * 3.6}px`);
    return parseFloat(getComputedStyle(probe).fontSize);
  };
  try {
    return {
      brand: length("--fs-h2"),
      heading: length("--fs-h3"),
      body: length("--fs-body"),
      small: length("--fs-body-sm"),
      meta: length("--fs-meta"),
      message: length("--fs-message"),
    };
  } finally {
    probe.remove();
  }
}

// Returns how many pictures the confession needs and a function that draws one.
// Only a story whose message does not fit in one picture has more than one.
export async function prepareShareCard(data, height = 1350) {
  if (![1350, 1920].includes(height)) throw new Error("Unsupported image size.");
  const theme = themeOf(data);
  if (theme) return (await import("./themedShareCard")).prepareThemedShareCard(data, theme, height);
  await document.fonts.ready;
  const style = getComputedStyle(document.documentElement);
  const token = (name) => style.getPropertyValue(name).trim();
  const fonts = {
    script: token("--font-script"),
    message: token("--font-message"),
    ui: token("--font-sans"),
  };
  const sizes = typography(style);
  const weight = token("--fw-bold");
  const normal = token("--fw-normal");
  const sample = `${recipientLabel(data) || ""} ${data.content || ""} ${data.song_name || ""} ${data.artist_name || ""} ${data.sender_from || ""}`;
  await loadFonts([
    [`${weight} ${sizes.brand}px`, fonts.script, `Say It Loud ${sample}`],
    [`${normal} ${sizes.message}px`, fonts.message, sample],
    [`${weight} ${sizes.body}px`, fonts.ui, sample],
    [`${normal} ${sizes.small}px`, fonts.ui, sample],
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create share image.");
  const h = height / 3;
  const color = (name) => token(name);
  const fill = (x, y, w, boxHeight, radius, background, border = false) => {
    ctx.fillStyle = background;
    roundRect(ctx, x, y, w, boxHeight, radius);
    ctx.fill();
    if (border) {
      ctx.strokeStyle = color("--ink");
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  const text = (value, x, y, size, family, bold = false, ink = "--ink") => {
    ctx.font = `${bold ? weight : normal} ${size}px ${family}`;
    ctx.fillStyle = color(ink);
    ctx.fillText(value, x, y);
  };
  const vinyl = (x, y, radius) => {
    ctx.fillStyle = color("--ink");
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color("--ink-soft");
    ctx.lineWidth = 1;
    for (const ratio of [0.58, 0.75, 0.9]) {
      ctx.beginPath();
      ctx.arc(x, y, radius * ratio, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = color("--pink");
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color("--ink");
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.09, 0, Math.PI * 2);
    ctx.fill();
  };

  const top = height === 1920 ? 114 : 88;
  const bottom = h - (height === 1920 ? 96 : 54);
  const songY = bottom - 110;
  ctx.font = `${weight} ${sizes.heading}px ${fonts.script}`;
  const recipientLines = wrap(ctx, recipientLabel(data) || "Someone", 276);
  const contentTop = top + (recipientLines.length > 1 ? 96 : 72);
  const words = `“${normalizeWhitespace(data.content || "").trim() || "Your untold words…"}”`;
  ctx.font = `${normal} ${sizes.message}px ${fonts.message}`;
  const baseLine = sizes.message * Number(token("--lh-message"));
  const lines = wrap(ctx, words, 276);
  const maxLines = Math.max(1, Math.floor((songY - 18 - contentTop) / baseLine));
  // The first and last parts carry the song; the pages between use its place.
  const rooms = { ends: songY - 16 - contentTop, middle: bottom - 40 - contentTop };
  const partSize = (scale) => ({
    size: sizes.message * scale, step: baseLine * scale, font: `${normal} ${sizes.message * scale}px ${fonts.message}`,
  });
  const parts = height === 1920 && lines.length > maxLines
    ? splitIntoParts(ctx, words, 276, characters, rooms, { normal: partSize(1), smaller: [partSize(0.92), partSize(0.84)] })
    : null;
  const count = parts?.pages.length ?? 1;
  let art;

  const draw = async (index = 0) => {
    art ??= Promise.all([artwork(data.album_art), artwork("/logo-mark.svg")]);
    const [image, logo] = await art;
    const song = index === 0 || index === count - 1;
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    ctx.textAlign = "left";
    ctx.fillStyle = color("--bg");
    ctx.fillRect(0, 0, 360, h);
    ctx.fillStyle = color("--bg-wash");
    ctx.beginPath();
    ctx.arc(350, 55, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(15, h - 15, 120, 0, Math.PI * 2);
    ctx.fill();

    if (parts) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      drawCord(ctx, { index, count, left: 60, right: 1008, y: 520, ink: color("--ink"), color: color("--coral") });
      ctx.setTransform(3, 0, 0, 3, 0, 0);
    }
    if (logo) ctx.drawImage(logo, 21, top - 62, 36, 36 * logo.naturalHeight / logo.naturalWidth);
    text("Say It Loud", 66, top - 43, sizes.brand, fonts.script, true);
    text("Some things are easier to say with a song.", 22, top - 17, sizes.meta, fonts.ui, false, "--ink-soft");

    fill(24, top + 4, 316, bottom - top, 18, color("--ink"));
    fill(20, top, 316, bottom - top, 18, color(cardPastel(data.id).slice(4, -1)), true);
    ctx.save();
    ctx.translate(258, top + 2);
    ctx.rotate(-0.1);
    fill(-34, -8, 68, 17, 2, color("--butter"), true);
    ctx.restore();

    text("To", 38, top + 30, sizes.meta, fonts.ui, true);
    ctx.font = `${weight} ${sizes.heading}px ${fonts.script}`;
    text(recipientLines[0], 38, top + 55, sizes.heading, fonts.script, true);
    if (recipientLines.length > 1) {
      const second = recipientLines.slice(1).join(" ");
      text(fit(ctx, second, 276), 38, top + 79, sizes.heading, fonts.script, true);
    }

    ctx.font = `${normal} ${sizes.message}px ${fonts.message}`;
    const visible = parts ? parts.pages[index] : lines.slice(0, maxLines);
    const truncated = !parts && lines.length > visible.length;
    if (truncated) visible[visible.length - 1] = fit(ctx, `${visible.at(-1)}…`, 276);
    const { size, step } = parts ?? { size: sizes.message, step: baseLine };
    const messageY = parts ? contentTop
      : contentTop + Math.max(0, (songY - 18 - contentTop - visible.length * step) / 2);
    ctx.textBaseline = "top";
    visible.forEach((line, i) => text(line, 38, messageY + i * step, size, fonts.message));
    ctx.textBaseline = "alphabetic";

    if (song) {
      fill(38, songY, 280, 64, 12, color("--surface"), true);
      if (image) {
        ctx.save();
        roundRect(ctx, 48, songY + 10, 44, 44, 7);
        ctx.clip();
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 48, songY + 10, 44, 44);
        ctx.restore();
      } else vinyl(70, songY + 32, 22);
      ctx.font = `${weight} ${sizes.body}px ${fonts.ui}`;
      text(fit(ctx, data.song_name || "Untitled Track", 202), 104, songY + 27, sizes.body, fonts.ui, true);
      ctx.font = `${normal} ${sizes.small}px ${fonts.ui}`;
      text(fit(ctx, data.artist_name || "Unknown artist", 202), 104, songY + 47, sizes.small, fonts.ui, false, "--ink-soft");
    }
    ctx.font = `${normal} ${sizes.meta}px ${fonts.ui}`;
    const tag = parts ? 12 + drawPartTag(ctx, {
      right: 318, middle: bottom - 23, index, count, family: fonts.ui, ink: color("--ink"), paper: color("--surface"), box: roundRect,
    }) : 0;
    text(fit(ctx, `From: ${data.sender_from?.trim() || "Anonymous"}`, 276 - tag), 38, bottom - 18, sizes.meta, fonts.ui);

    ctx.textAlign = "center";
    text(truncated ? "Read the full confession on Say It Loud" : "A little courage. A song. A confession.", 180, bottom + 28, sizes.meta, fonts.ui, false, "--ink-soft");
    text(new URL(DEFAULT_SITE_URL).host, 180, bottom + 46, sizes.meta, fonts.ui, true);

    return new Promise((resolve, reject) => canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Could not create share image.")),
      "image/png",
    ));
  };
  return { count, draw };
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  // Attached anchors and delayed cleanup also support mobile Safari downloads.
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
