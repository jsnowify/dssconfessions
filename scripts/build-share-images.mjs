// Draws the 1200x630 share image of each song list into client/public/og.
// Run it after changing a list's name: node scripts/build-share-images.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const font = async (name) =>
  `data:font/woff2;base64,${(await fs.readFile(path.join(root, "client/src/assets/fonts", name))).toString("base64")}`;
const caveat = await font("caveat-700-latin.woff2");
const inter = await font("inter-latin.woff2");

// Name, one line under it, and the site's pastel for the background and label.
const IMAGES = {
  "songs/crush": ["Songs for your crush", "For the feeling you haven’t said yet", "#FFC9DC", "#FF6B6B"],
  "songs/love": ["Love songs to dedicate", "Tagalog and OPM picks", "#FFD9C7", "#FF6B6B"],
  "songs/missing-someone": ["Songs for someone you miss", "Near, far or gone", "#B5CFFF", "#3F6AE8"],
  "songs/friendship": ["Friendship songs", "OPM, Tagalog and English", "#FFE9A8", "#3F6AE8"],
  "songs/apology": ["Apology songs", "When sorry needs a little help", "#C6EFDC", "#FF6B6B"],
  "songs/closure": ["Moving on songs", "OPM and Tagalog picks", "#DCCBFF", "#3F6AE8"],
};

const vinyl = (label) => `<svg viewBox="-150 -150 300 300">
  <circle cx="9" cy="9" r="140" fill="#1F2A44"/><circle r="140" fill="#2B3654" stroke="#1F2A44" stroke-width="6"/>
  ${[122, 106, 90, 74].map((r) => `<circle r="${r}" fill="none" stroke="#5B678A" stroke-width="2" stroke-dasharray="${r * 1.6} ${r * 0.35}"/>`).join("")}
  <circle r="52" fill="${label}" stroke="#1F2A44" stroke-width="5"/>
  <path d="M0 24C-34 2-24-22-9-20-3-19 0-13 0-10 0-13 3-19 9-20 24-22 34 2 0 24Z" fill="#fff" stroke="#1F2A44" stroke-width="4" stroke-linejoin="round"/>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [title, line, sky, label]] of Object.entries(IMAGES)) {
  await page.setContent(`<style>
    @font-face { font-family: Caveat; font-weight: 700; src: url(${caveat}); }
    @font-face { font-family: Inter; font-weight: 400 800; src: url(${inter}); }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: ${sky}; color: #1F2A44; }
    .record { position: absolute; width: 520px; right: -40px; top: 55px; transform: rotate(-12deg); }
    .card { position: absolute; left: 64px; top: 84px; width: 760px; height: 462px; padding: 48px 56px;
      display: flex; flex-direction: column; background: #fff; border: 6px solid #1F2A44; border-radius: 44px;
      box-shadow: 14px 14px 0 #1F2A44; }
    h1 { font: 700 100px/0.95 Caveat; margin: auto 0 20px; text-wrap: balance; }
    p { font: 600 34px/1.3 Inter; }
    footer { margin-top: auto; display: flex; align-items: baseline; justify-content: space-between; font: 500 26px Inter; }
    footer b { font: 700 48px Caveat; }
  </style><div class="record">${vinyl(label)}</div>
  <div class="card"><h1>${title}</h1><p>${line}</p><footer><b>say it loud.</b><span>sayit-loud.vercel.app</span></footer></div>`);
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(root, "client/public/og", name + ".png");
  await fs.mkdir(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file });
  console.log(name, (await fs.stat(file)).size);
}
await browser.close();
