// Builds docs/private/user-guide.html and .pdf from docs/private/user-guide.md (git-ignored).
// Usage: npm run docs
// PDF needs Microsoft Edge or Google Chrome (set BROWSER_PATH to override the location).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import MarkdownIt from "markdown-it";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "docs", "private", "user-guide.md");
const htmlOut = path.join(root, "docs", "private", "user-guide.html");
const pdfOut = path.join(root, "docs", "private", "user-guide.pdf");

if (!fs.existsSync(src)) {
  console.log("No docs/private/user-guide.md found (the user guide is not part of the public repo). Nothing to build.");
  process.exit(0);
}

// Same anchor rules as GitHub, so the table of contents works in all three formats.
const slugify = (s) =>
  s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");

const md = new MarkdownIt({ html: true });
md.renderer.rules.heading_open = (tokens, i, opts, env, self) => {
  const text = tokens[i + 1].children.map((t) => t.content).join("");
  tokens[i].attrSet("id", slugify(text));
  return self.renderToken(tokens, i, opts);
};

const source = fs.readFileSync(src, "utf8");
const title = (source.match(/^# (.+)$/m) || [, "User guide"])[1];
const body = md.render(source);
const updated = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  :root { --text: #161616; --muted: #6b6b67; --border: #e3e2dd; --surface: #f3f2ee; --accent: #3046c5; --bg: #fafaf8; }
  @media (prefers-color-scheme: dark) { :root:not(.print) { --text: #ebebe8; --muted: #9b9b96; --border: #2d2d2a; --surface: #1c1c1a; --accent: #9aa8ff; --bg: #111110; } }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 "Instrument Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 52rem; margin: 0 auto; padding: 3rem 1rem 6rem; }
  h1 { font-size: 2rem; font-weight: 500; line-height: 1.15; letter-spacing: -0.015em; margin: 0 0 .5rem; }
  h2 { font-size: 1.5rem; font-weight: 500; line-height: 1.2; margin: 3.5rem 0 1rem; padding-top: 1rem; border-top: 1px solid var(--border); }
  h3 { font-size: 1.125rem; font-weight: 500; margin: 2.25rem 0 .5rem; }
  p, ul, ol, table, pre, blockquote { margin: 0 0 1rem; }
  ul, ol { padding-left: 1.4rem; }
  li { margin-bottom: .25rem; }
  a { color: var(--accent); }
  code { font-family: ui-monospace, "Cascadia Code", Consolas, monospace; font-size: .875em; background: var(--surface); padding: .1em .35em; border-radius: 3px; }
  pre { background: var(--surface); padding: 1rem; border-radius: 4px; overflow-x: auto; line-height: 1.5; }
  pre code { background: none; padding: 0; font-size: .85rem; }
  table { border-collapse: collapse; width: 100%; font-size: .9375rem; display: block; overflow-x: auto; }
  th, td { text-align: left; vertical-align: top; padding: .5rem .75rem .5rem 0; border-bottom: 1px solid var(--border); }
  th { font-weight: 500; color: var(--muted); }
  blockquote { margin-left: 0; padding: .75rem 1rem; border-left: 3px solid var(--accent); background: var(--surface); }
  blockquote p:last-child { margin: 0; }
  hr { display: none; }
  .updated { color: var(--muted); font-size: .875rem; margin-bottom: 2rem; }
  @media print {
    body { font-size: 10.5pt; background: #fff; }
    main { max-width: none; padding: 0; }
    h2 { break-before: page; border-top: 0; margin-top: 0; }
    h2#table-of-contents { break-before: avoid; }
    h2, h3 { break-after: avoid; }
    pre, table, blockquote { break-inside: avoid; }
    a { color: inherit; }
  }
  @page { margin: 18mm 16mm; }
</style>
</head>
<body>
<main>
${body.replace("</h1>", `</h1>\n<p class="updated">Last updated: ${updated}</p>`)}
</main>
</body>
</html>
`;
fs.writeFileSync(htmlOut, html);
console.log("Wrote", path.relative(root, htmlOut));

// PDF via a headless Edge/Chrome (always light colours: the print class disables dark mode).
const candidates = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.warn("No Edge/Chrome found: skipped PDF. Set BROWSER_PATH to build it.");
} else {
  const printHtml = path.join(root, "docs", "private", ".user-guide.print.html");
  fs.writeFileSync(printHtml, html.replace('<html lang="en">', '<html lang="en" class="print">'));
  try {
    execFileSync(browser, [
      "--headless", "--disable-gpu", "--no-pdf-header-footer",
      `--user-data-dir=${path.join(root, "node_modules", ".cache", "docs-browser")}`,
      `--print-to-pdf=${pdfOut}`, pathToFileURL(printHtml).href,
    ], { stdio: "ignore", timeout: 60000 });
    console.log("Wrote", path.relative(root, pdfOut));
  } finally {
    fs.rmSync(printHtml, { force: true });
  }
}
