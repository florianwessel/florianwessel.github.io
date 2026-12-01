import fs from "node:fs";
import yaml from "js-yaml";

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const todayBerlin = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

const ymd = (d) => {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
};

const PRIVACY = {
  YouTube: "https://policies.google.com/privacy",
  Vimeo: "https://vimeo.com/privacy",
  SoundCloud: "https://soundcloud.com/pages/privacy",
};

// External embeds render as a click-to-load facade (no third-party requests until click).
function facade(provider, src, orig, kind, title, image) {
  const t = esc(title || "Media");
  const noun = kind === "audio" ? "audio" : "video";
  const audioCls = provider === "SoundCloud" ? " embed--audio" : "";
  const bg = image ? ` style="--embed-bg: url('/media/${esc(image)}')"` : "";
  return `<div class="embed facade${audioCls}${image ? " facade--image" : ""}"${bg} data-embed-src="${esc(src)}" data-embed-title="${t} (${noun}, ${provider})">
<div class="facade__inner">
<button type="button" class="facade__play" aria-label="Load ${noun} from ${provider}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>
<p class="facade__note">Clicking loads content from ${provider}. Their <a href="${PRIVACY[provider]}" rel="noopener">privacy policy</a> applies.</p>
<p class="facade__note"><a href="${esc(orig)}" rel="noopener">${kind === "audio" ? "Listen" : "Watch"} on ${provider} ↗</a></p>
</div></div>`;
}

function embed(value, kind, title, image) {
  if (!value) return "";
  const v = String(value).trim();
  let m;
  if ((m = v.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{6,})/))) {
    return facade("YouTube", `https://www.youtube-nocookie.com/embed/${m[1]}`, v, kind, title, image);
  }
  if ((m = v.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
    return facade("Vimeo", `https://player.vimeo.com/video/${m[1]}?dnt=1`, v, kind, title, image);
  }
  if (/soundcloud\.com\//.test(v)) {
    return facade("SoundCloud", `https://w.soundcloud.com/player/?url=${encodeURIComponent(v)}&visual=false`, v, "audio", title, image);
  }
  const src = /^https?:\/\//.test(v) ? esc(v) : `/media/${esc(v)}`;
  return kind === "audio"
    ? `<audio class="player" controls preload="none" src="${src}"></audio>`
    : `<video class="player" controls preload="metadata" playsinline src="${src}"></video>`;
}

export default function (eleventyConfig) {
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("CLAUDE.md");
  eleventyConfig.ignores.add("docs/**");
  eleventyConfig.ignores.add("node_modules/**");

  eleventyConfig.addPassthroughCopy("media");
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2": "fonts/instrument-sans.woff2",
    "node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-italic.woff2": "fonts/instrument-sans-italic.woff2",
  });

  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));
  eleventyConfig.addGlobalData("calendar", () =>
    yaml.load(fs.readFileSync("calendar.yml", "utf8")) || []
  );
  eleventyConfig.addGlobalData("currentYear", () => new Date().getFullYear());

  eleventyConfig.addFilter("upcoming", (events) => {
    const today = todayBerlin();
    return (events || [])
      .filter((e) => ymd(e.date) >= today)
      .sort((a, b) => ymd(a.date).localeCompare(ymd(b.date)));
  });
  eleventyConfig.addFilter("past", (events) => {
    const today = todayBerlin();
    return (events || [])
      .filter((e) => ymd(e.date) < today)
      .sort((a, b) => ymd(b.date).localeCompare(ymd(a.date)));
  });
  eleventyConfig.addFilter("eventsForWork", (events, slug) =>
    (events || []).filter((e) => (e.works || []).includes(slug))
  );
  eleventyConfig.addFilter("dateFormat", (d) =>
    new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
      .format(d instanceof Date ? d : new Date(ymd(d) + "T00:00:00Z"))
  );
  eleventyConfig.addFilter("isoDate", (d) => ymd(d));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  // Resolve a slug to a work object (or undefined)
  eleventyConfig.addFilter("workBySlug", (works, slug) =>
    (works || []).find((w) => w.fileSlug === slug)
  );

  eleventyConfig.addShortcode("video", (value, title, image) => embed(value, "video", title, image));
  eleventyConfig.addShortcode("audio", (value, title, image) => embed(value, "audio", title, image));

  eleventyConfig.addCollection("works", (api) =>
    api
      .getFilteredByTag("works")
      .sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title))
  );

  return {
    dir: { input: ".", includes: "_templates", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
