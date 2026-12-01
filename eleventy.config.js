import fs from "node:fs";
import { createHash } from "node:crypto";
import yaml from "js-yaml";

const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const todayBerlin = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

const ymd = (d) => {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
};

const I18N = yaml.load(fs.readFileSync("_data/i18n.yml", "utf8"));

const warned = new Set();
// UI string lookup. Falls back to the default language and warns once about missing keys.
function tr(lang, key, vars) {
  let str = I18N.strings?.[lang]?.[key];
  if (str === undefined) {
    str = I18N.strings?.[I18N.default]?.[key];
    const id = lang + ":" + key;
    if (!warned.has(id)) {
      warned.add(id);
      console.warn(`[i18n] Missing string "${key}" for language "${lang}"${str === undefined ? " (and no default)" : ""}`);
    }
  }
  str = String(str ?? key);
  for (const [k, v] of Object.entries(vars || {})) str = str.split("{" + k + "}").join(v);
  return str;
}

// Current language of the template that calls a filter/shortcode.
const langOf = (self) => self?.ctx?.lang || self?.ctx?.language?.code || self?.page?.lang || I18N.default;

// Plain value, or an object keyed by language code. Falls back to the default
// language (with a build warning) when the current language is missing.
function localize(value, lang, where) {
  if (value && typeof value === "object" && !(value instanceof Date) && !Array.isArray(value)) {
    if (value[lang] !== undefined) return value[lang];
    const keys = Object.keys(value).join(", ");
    const id = "field:" + (where || "") + ":" + keys + ":" + lang;
    if (!warned.has(id)) {
      warned.add(id);
      console.warn(`[i18n] ${where || "?"}: missing "${lang}" for a translated field (has: ${keys})`);
    }
    return value[I18N.default] ?? "";
  }
  return value;
}

// Split rendered content on <!-- lang: xx --> markers. Returns the shared part before
// the first marker plus the section for `lang` (default-language section as fallback).
function langSection(content, lang, where) {
  const str = String(content ?? "");
  const re = /<!--\s*lang:\s*([\w-]+)\s*-->/g;
  const marks = [...str.matchAll(re)];
  if (!marks.length) return str;
  const sections = {};
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : str.length;
    sections[m[1]] = str.slice(m.index + m[0].length, end);
  });
  let body = sections[lang];
  if (body === undefined) {
    body = sections[I18N.default] ?? "";
    const id = "body:" + where + ":" + lang;
    if (!warned.has(id)) {
      warned.add(id);
      console.warn(`[i18n] ${where}: missing body section for "${lang}"`);
    }
  }
  return str.slice(0, marks[0].index) + body;
}

const PRIVACY = {
  YouTube: "https://policies.google.com/privacy",
  Vimeo: "https://vimeo.com/privacy",
  SoundCloud: "https://soundcloud.com/pages/privacy",
};

// External embeds render as a click-to-load facade (no third-party requests until click).
function facade(lang, provider, src, orig, kind, title, image) {
  const t = esc(title || tr(lang, "media"));
  const noun = tr(lang, kind === "audio" ? "audio" : "video");
  const audioCls = provider === "SoundCloud" ? " embed--audio" : "";
  const bg = image ? ` style="--embed-bg: url('/media/${esc(image)}')"` : "";
  const policy = `<a href="${PRIVACY[provider]}" rel="noopener">${esc(tr(lang, "privacyPolicy"))}</a>`;
  // esc() the template text, then insert the (already safe) link HTML
  const note = esc(tr(lang, "embedNote", { provider, policy: "@@POLICY@@" })).replace("@@POLICY@@", policy);
  return `<div class="embed facade${audioCls}${image ? " facade--image" : ""}"${bg} data-embed-src="${esc(src)}" data-embed-title="${t} (${noun}, ${provider})">
<div class="facade__inner">
<button type="button" class="facade__play" aria-label="${esc(tr(lang, kind === "audio" ? "loadAudio" : "loadVideo", { provider }))}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>
<p class="facade__note">${note}</p>
<p class="facade__note"><a href="${esc(orig)}" rel="noopener">${esc(tr(lang, kind === "audio" ? "listenOn" : "watchOn", { provider }))} ↗</a></p>
</div></div>`;
}

function embed(lang, value, kind, title, image) {
  if (!value) return "";
  const v = String(value).trim();
  let m;
  if ((m = v.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{6,})/))) {
    return facade(lang, "YouTube", `https://www.youtube-nocookie.com/embed/${m[1]}`, v, kind, title, image);
  }
  if ((m = v.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
    return facade(lang, "Vimeo", `https://player.vimeo.com/video/${m[1]}?dnt=1`, v, kind, title, image);
  }
  if (/soundcloud\.com\//.test(v)) {
    return facade(lang, "SoundCloud", `https://w.soundcloud.com/player/?url=${encodeURIComponent(v)}&visual=false`, v, "audio", title, image);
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
  eleventyConfig.addFilter("dateFormat", function (d) {
    const lang = langOf(this);
    const locale = I18N.languages.find((l) => l.code === lang)?.locale || "en-GB";
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
      .format(d instanceof Date ? d : new Date(ymd(d) + "T00:00:00Z"));
  });

  // i18n
  eleventyConfig.addFilter("t", function (key) {
    return tr(langOf(this), key);
  });
  eleventyConfig.addFilter("localize", function (value) {
    return localize(value, langOf(this), this.page?.inputPath);
  });
  eleventyConfig.addFilter("langSection", function (content) {
    return langSection(content, langOf(this), this.page?.inputPath);
  });
  eleventyConfig.addFilter("byLang", (works, lang) => (works || []).filter((w) => w.data.lang === lang));
  // [{code, name, url, current, missing}] for every configured language. Every source
  // file produces a page per language, so the alternate is the same source in language X.
  eleventyConfig.addFilter("alternates", (page, all) => {
    const items = all || [];
    const self = items.find((i) => i.url === page.url);
    return I18N.languages.map((l) => {
      const match = self && items.find((i) => i.inputPath === self.inputPath && i.data?.lang === l.code);
      return {
        code: l.code,
        name: l.name,
        url: match ? match.url : "/" + l.code + "/",
        current: self?.data?.lang === l.code,
        missing: !match,
      };
    });
  });
  eleventyConfig.addFilter("isoDate", (d) => ymd(d));
  // Cache busting: "/css/style.css" | asset -> "/css/style.css?v=<content hash>".
  // The tag changes only when the file's content changes, so browsers never pair a new page
  // with an old cached stylesheet/script.
  eleventyConfig.addFilter("asset", (url) => {
    const hash = createHash("md5").update(fs.readFileSync("." + url)).digest("hex").slice(0, 8);
    return `${url}?v=${hash}`;
  });
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  // Resolve a slug to a work object (or undefined)
  eleventyConfig.addFilter("workBySlug", (works, slug) =>
    (works || []).find((w) => w.fileSlug === slug)
  );

  eleventyConfig.addShortcode("video", function (value, title, image) {
    return embed(langOf(this), value, "video", title, image);
  });
  eleventyConfig.addShortcode("audio", function (value, title, image) {
    return embed(langOf(this), value, "audio", title, image);
  });

  // All works, all languages (filter per language with the byLang filter).
  eleventyConfig.addCollection("works", (api) => {
    // `year` may be a number or text like "2014/2015" or "2012–2016": sort by the last 4-digit year.
    // An optional `sortYear` overrides this (e.g. "2012, rev. 2014" listed under 2012).
    const sortYear = (w) => Number(w.data.sortYear ?? (String(w.data.year ?? "").match(/\d{4}/g) || ["0"]).pop());
    const works = api
      .getFilteredByTag("works")
      .sort((a, b) => sortYear(b) - sortYear(a) || String(localize(a.data.title, I18N.default)).localeCompare(String(localize(b.data.title, I18N.default))));
    return works;
  });

  return {
    dir: { input: ".", includes: "_templates", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
