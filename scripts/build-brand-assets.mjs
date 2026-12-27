import { canonicalOrigin } from "./seo-assets.mjs";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";
import { C, box, ink, pen, record, reseed, turn } from "./build-illustrations.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "client", "public");

/**
 * Builds a multi-resolution .ico file from an array of PNG buffers.
 */
function createIcoFromPngs(pngBuffers) {
  const count = pngBuffers.length;
  // Header: 6 bytes
  // Directory entries: 16 bytes per image
  let offset = 6 + count * 16;
  const entries = [];

  for (const item of pngBuffers) {
    const { width, height, buffer } = item;
    const size = buffer.length;

    const entry = Buffer.alloc(16);
    entry.writeUInt8(width === 256 ? 0 : width, 0);
    entry.writeUInt8(height === 256 ? 0 : height, 1);
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(size, 8); // image size
    entry.writeUInt32LE(offset, 12); // image offset

    entries.push(entry);
    offset += size;
  }

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(count, 4); // image count

  return Buffer.concat([
    header,
    ...entries,
    ...pngBuffers.map((item) => item.buffer),
  ]);
}

const ICON_PAPER = "#FFF2B8";

async function main() {
  console.log("🎨 Building Say It Loud Brand Assets...");

  const markSvgPath = path.join(publicDir, "logo-mark.svg");
  const faviconSvgPath = path.join(publicDir, "favicon.svg");

  const markSvgBuffer = await fs.readFile(markSvgPath);
  // Keep the website signature centered in its existing square without a backdrop.
  const brandIcon = Buffer.from(markSvgBuffer.toString()
    .replace('width="102" height="82" viewBox="0 0 102 82"', 'width="128" height="128" viewBox="-13 -23 128 128"'));
  await fs.writeFile(path.join(publicDir, "logo.svg"), brandIcon);

  // Four units of side padding leave the signature almost 15px wide at 16px.
  const faviconSvgBuffer = Buffer.from(markSvgBuffer.toString()
    .replace('width="102" height="82" viewBox="0 0 102 82"', 'width="110" height="110" viewBox="-4 -14 110 110"')
    .replace('<path ', '<rect x="-4" y="-14" width="110" height="110" rx="12" fill="#FFFFFF"/><path '));
  await fs.writeFile(faviconSvgPath, faviconSvgBuffer);

  // 1. Generate favicon-32.png
  console.log("Generating favicon-32.png...");
  await sharp(faviconSvgBuffer)
    .resize(32, 32, { fit: "contain", background: "transparent" })
    .png()
    .toFile(path.join(publicDir, "favicon-32.png"));

  // 2. Generate multi-resolution favicon.ico (16, 32, 48)
  console.log("Generating favicon.ico (16x16, 32x32, 48x48)...");
  const icoSizes = [16, 32, 48];
  const icoBuffers = [];
  for (const size of icoSizes) {
    const buf = await sharp(faviconSvgBuffer).resize(size, size, { fit: "contain", background: "transparent" }).png().toBuffer();
    icoBuffers.push({ width: size, height: size, buffer: buf });
  }
  const icoData = createIcoFromPngs(icoBuffers);
  await fs.writeFile(path.join(publicDir, "favicon.ico"), icoData);

  for (const [size, file] of [[180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]]) {
    // iOS paints transparent icons black, so give the ink signature paper to sit on.
    await sharp(brandIcon, { density: 288 }).resize(size, size).flatten({ background: ICON_PAPER }).png().toFile(path.join(publicDir, file));
  }

  // 5. Generate maskable PWA icons (20% safe zone padding on the paper colour)
  console.log("Generating icon-maskable-192.png and icon-maskable-512.png...");
  for (const size of [192, 512]) {
    const inner = Math.round(size * 0.64); // 18-20% margin on each side
    const resizedMark = await sharp(markSvgBuffer, { density: 576 })
      .resize(inner, inner, { fit: "contain", background: "transparent" })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: ICON_PAPER,
      },
    })
      .composite([
        {
          input: resizedMark,
          top: Math.round((size - inner) / 2),
          left: Math.round((size - inner) / 2),
        },
      ])
      .png()
      .toFile(path.join(publicDir, `icon-maskable-${size}.png`));
  }

  // 6. Generate og-default.png (1200x630) using Playwright for exact font fidelity
  console.log("Generating og-default.png (1200x630) with Playwright...");
  reseed(73);
  const sleeve = pts => turn(pts, 5, [790, 320]);
  const note = pts => turn(pts, -5, [715, 380]);
  const art = [
    record(950, 292, 212, C.coral),
    box(sleeve([[618, 138], [956, 138], [956, 500], [618, 500]]), C.blue, { w: 7, off: [7, 7] }),
    pen(sleeve([[642, 166], [642, 320], [643, 474]]), { w: 3 }, "#9fb6ff"),
    box(note([[560, 268], [868, 268], [868, 496], [560, 496]]), null, { w: 6 }),
    // A torn strip of tape holds the note to the sleeve.
    `<path fill="${C.pink}" d="M${note([[660, 250], [764, 250], [758, 259], [765, 268], [759, 277], [764, 288], [660, 288], [666, 278], [659, 269], [665, 260]]).map(p => p.map(n => n.toFixed(1)).join(" ")).join("L")}Z"/>`,
  ].join("");
  const ogHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:wght@500;600&family=Reenie+Beanie&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #FFE08A; color: #1F2A44; font-family: Inter, sans-serif; }
  svg { position: absolute; inset: 0; }
  .words { position: absolute; left: 76px; top: 76px; width: 460px; }
  h1 { font: 700 158px/.86 Caveat, cursive; margin-left: -6px; }
  .tagline { margin-top: 66px; font-size: 32px; font-weight: 600; line-height: 1.35; width: 420px; }
  .site { position: absolute; left: 76px; bottom: 60px; font-size: 22px; font-weight: 500; }
  .note { position: absolute; left: 594px; top: 312px; width: 262px; font: 47px/1.05 "Reenie Beanie", cursive; transform: rotate(-5deg); }
</style></head><body>
  <svg viewBox="0 0 1200 630" width="1200" height="630">${art}<path fill="${C.coral}" d="${ink([[82, 372], [160, 362], [240, 367], [330, 358]], { w: 12, wobble: 1.5, taper: .25, gap: 9 })}"/></svg>
  <div class="words"><h1>say it<br>loud.</h1><p class="tagline">Some things are easier to say with a song.</p></div>
  <p class="note">I saved you a seat every single morning.</p>
  <p class="site">${new URL(canonicalOrigin(process.env.VITE_SITE_URL)).host}</p>
</body></html>`;

  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });

  await page.setContent(ogHtml, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const ogBuffer = await page.screenshot({ type: "png" });
  await browser.close();

  await sharp(ogBuffer)
    .png({ quality: 90 })
    .toFile(path.join(publicDir, "og-default.png"));
  // Keep the historical public preview URL working for older shares.
  await fs.copyFile(path.join(publicDir, "og-default.png"), path.join(publicDir, "og-image.png"));

  console.log("✅ Brand assets built successfully!");
}

main().catch((err) => {
  console.error("❌ Failed to build brand assets:", err);
  process.exit(1);
});
