// Turns original photos into web-ready, metadata-free files in media/.
// Usage: node scripts/prepare-images.mjs [files...] [--out dir] [--force] [--jpeg]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
let outDir = "media";
let force = false;
let forceJpeg = false;
const inputs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") outDir = args[++i];
  else if (args[i] === "--force") force = true;
  else if (args[i] === "--jpeg") forceJpeg = true;
  else inputs.push(args[i]);
}
if (!outDir) {
  console.error("--out needs a directory");
  process.exit(1);
}

let files = inputs;
if (!files.length) {
  if (!fs.existsSync("import")) {
    console.error("No import/ folder and no files given. Put original photos in import/ first.");
    process.exit(1);
  }
  files = fs
    .readdirSync("import", { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.posix.join("import", e.name))
    .sort();
}

const OK = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".gif"]);
const HEIC = new Set([".heic", ".heif"]);

function slug(base) {
  let s = base.normalize("NFC").toLowerCase();
  s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "image";
}
const fmt = (n) => (n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + " MB" : Math.round(n / 1024) + " KB");
const disp = (p) => p.replace(/\\/g, "/");

fs.mkdirSync(outDir, { recursive: true });
let skippedNonImage = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const heic = HEIC.has(ext);
  if (!OK.has(ext) && !heic) {
    skippedNonImage++;
    continue;
  }
  const base = path.basename(file, path.extname(file));
  let png = ext === ".png" && !forceJpeg;
  let note = "";
  // Skip early if the expected output already exists (a PNG may still switch to JPEG below).
  const expected = path.join(outDir, slug(base) + (png ? ".png" : ".jpg"));
  if (!force && fs.existsSync(expected)) {
    console.log(`${disp(file)}: ${disp(expected)} already exists, skipped (use --force to overwrite)`);
    continue;
  }
  try {
    const meta = await sharp(file).metadata();
    const pipe = () =>
      sharp(file)
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true });
    const jpegLoop = async () => {
      let b;
      for (const q of [82, 75, 70, 65, 60]) {
        // flatten: transparent PNG/GIF would otherwise turn black in JPEG
        b = await pipe().flatten({ background: "#ffffff" }).jpeg({ quality: q, mozjpeg: true }).toBuffer();
        if (b.length <= 400 * 1024) break;
      }
      return b;
    };
    let buf;
    if (png) {
      buf = await pipe().png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
      if (buf.length > 400 * 1024) {
        // Too big as PNG (typically a photo or scan saved as PNG): use JPEG if there is no
        // transparency, otherwise try a palette PNG. Keeps outputs under the build check's limit.
        const { isOpaque } = await sharp(file).stats();
        if (isOpaque) {
          buf = await jpegLoop();
          png = false;
          note = "  [PNG too large, saved as JPEG]";
        } else {
          buf = await pipe().png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();
          note = "  [reduced colours to keep transparency]";
          if (buf.length > 600 * 1024) note += " – still over 600 KB, the build check will reject it";
        }
      }
    } else {
      buf = await jpegLoop();
    }
    const outPath = path.join(outDir, slug(base) + (png ? ".png" : ".jpg"));
    if (!force && outPath !== expected && fs.existsSync(outPath)) {
      console.log(`${disp(file)}: ${disp(outPath)} already exists, skipped (use --force to overwrite)`);
      continue;
    }
    fs.writeFileSync(outPath, buf);
    const o = await sharp(buf).metadata();
    const inSize = fs.statSync(file).size;
    console.log(
      `${disp(file)} (${meta.width}×${meta.height}, ${fmt(inSize)}) → ${disp(outPath)} (${o.width}×${o.height}, ${fmt(buf.length)})${note}`
    );
  } catch (err) {
    if (heic) {
      console.log(
        `${disp(file)}: HEIC can't be converted here. Export it as JPEG (iPhone: share via Mail/AirDrop as 'Most Compatible', or Settings → Camera → Formats → Most Compatible) and run again.`
      );
    } else {
      console.log(`${disp(file)}: failed (${err.message})`);
    }
  }
}
if (skippedNonImage) console.log(`skipped ${skippedNonImage} non-image files`);
console.log(
  "\nUse these file names in your content files (image:, gallery:, home.yml). Originals in import/ are not published."
);
