import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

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

  // og-default.png and og-image.png (the same picture) are exported from the
  // approved Figma frame "Approved share image", so this script leaves them alone.

  console.log("✅ Brand assets built successfully!");
}

main().catch((err) => {
  console.error("❌ Failed to build brand assets:", err);
  process.exit(1);
});
