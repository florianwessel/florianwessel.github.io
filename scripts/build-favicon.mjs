// Generates the favicon set (typographic "FW") into assets/icons/.
// Usage: node scripts/build-favicon.mjs
// Renders the letters with headless Microsoft Edge or Google Chrome (set BROWSER_PATH to override),
// so the Instrument Sans font from node_modules is used. Output is copied to the site root by Eleventy.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "assets", "icons");
const font = pathToFileURL(path.join(root, "node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2")).href;
const BG = "#161616";
const FG = "#fafaf8";

const candidates = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.error("No Edge/Chrome found. Set BROWSER_PATH.");
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "favicon-"));
const html = path.join(tmp, "icon.html");
const shot = path.join(tmp, "icon.png");
// Letters are wide, so the font size is chosen to leave a comfortable margin (cap height ~37%, width ~78%).
fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: "IS"; src: url("${font}") format("woff2"); font-weight: 400 700; }
html, body { margin: 0; width: 512px; height: 512px; background: transparent; overflow: hidden; }
.icon { width: 512px; height: 512px; border-radius: 92px; background: ${BG}; color: ${FG};
  display: flex; align-items: center; justify-content: center; }
.icon span { font: 500 265px/1 "IS", sans-serif; letter-spacing: -0.02em; margin-right: -0.02em; transform: translateY(-1%); }
</style><div class="icon"><span>FW</span></div>`);

execFileSync(browser, [
  "--headless", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
  "--window-size=512,512", "--virtual-time-budget=5000",
  `--user-data-dir=${path.join(tmp, "profile")}`, `--screenshot=${shot}`, pathToFileURL(html).href,
], { stdio: "ignore" });

fs.mkdirSync(out, { recursive: true });
const png = (size, file, flatten) => {
  let img = sharp(shot).resize(size, size);
  if (flatten) img = img.flatten({ background: BG });
  return img.png().toBuffer().then((buf) => { if (file) fs.writeFileSync(path.join(out, file), buf); return buf; });
};
await png(512, "icon-512.png");
await png(192, "icon-192.png");
await png(180, "apple-touch-icon.png", true);
const p32 = await png(32, "favicon-32.png");
const p48 = await png(48, "favicon-48.png");

// favicon.ico: ICONDIR + ICONDIRENTRYs + PNG payloads
const imgs = [[32, p32], [48, p48]];
const head = Buffer.alloc(6 + 16 * imgs.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let offset = head.length;
imgs.forEach(([size, buf], i) => {
  const o = 6 + 16 * i;
  head[o] = size; head[o + 1] = size; head[o + 2] = 0; head[o + 3] = 0;
  head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(buf.length, o + 8); head.writeUInt32LE(offset, o + 12);
  offset += buf.length;
});
fs.writeFileSync(path.join(out, "favicon.ico"), Buffer.concat([head, ...imgs.map(([, b]) => b)]));
fs.rmSync(tmp, { recursive: true, force: true });
console.log("Favicons written to assets/icons/");
