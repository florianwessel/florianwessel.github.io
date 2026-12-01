// Checks that everything in media/ is web-ready. Run on every build.
// Usage: node scripts/check-media.mjs [--warn]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { hasGps } from "./exif-gps.mjs";

const warnOnly = process.argv.includes("--warn");
const root = "media";
const MAX_IMG = 600 * 1024;
const MAX_DIM = 2400;
const MAX_ANY = 95 * 1024 * 1024;
const IMG = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".tif", ".tiff"]);

const fmt = (n) => (n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + " MB" : Math.round(n / 1024) + " KB");

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.posix.join(dir, e.name);
    if (e.isDirectory()) {
      if (p === "media/downloads") continue;
      out.push(...walk(p));
    } else if (e.isFile()) out.push(p);
  }
  return out;
}

const problems = [];
let okImages = 0;
for (const file of walk(root).sort()) {
  const ext = path.posix.extname(file).toLowerCase();
  const size = fs.statSync(file).size;
  const issues = [];
  if (ext === ".heic" || ext === ".heif") {
    issues.push("HEIC can't be shown by browsers");
  } else if (IMG.has(ext)) {
    if (size > MAX_IMG) issues.push(`${fmt(size)} (max 600 KB)`);
    try {
      const m = await sharp(file).metadata();
      if (m.width > MAX_DIM || m.height > MAX_DIM) issues.push(`${m.width}×${m.height} px (max ${MAX_DIM})`);
      if (m.exif && hasGps(m.exif)) issues.push("contains GPS location");
    } catch (err) {
      issues.push(`unreadable image (${err.message})`);
    }
    if (!issues.length) okImages++;
  }
  if (size > MAX_ANY) issues.push(`${fmt(size)} is too large for GitHub (max 95 MB)`);
  if (issues.length) problems.push({ file, text: issues.join(" · ") });
}

if (!problems.length) {
  console.log(`✓ Media check: ${okImages} images OK`);
} else {
  const w = Math.max(...problems.map((p) => p.file.length));
  console.log(
    `\n${warnOnly ? "⚠ Media check" : "✖ Media check failed"}: ${problems.length} file(s) in media/ are not web-ready.\n`
  );
  for (const p of problems) console.log(`  ${p.file.padEnd(w)}  ${p.text}`);
  console.log(`
To fix:
  1. Move the original file(s) from media/ into import/
  2. Run:  npm run images      (Windows PowerShell: npm.cmd run images)
  3. Use the new file name(s) it prints in your content, then commit and push again.
`);
  if (!warnOnly) process.exit(1);
}
