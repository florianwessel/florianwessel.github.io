# Portfolio website: project brief

Decisions, structure and conventions for this site. Keep it current when anything here changes.

## Goal

Build a modern personal portfolio site (composer/artist style) for a static host.

## Site structure

Every page exists once per language under `/en/…` and `/de/…`. Templates live in `_templates/`; visual details are in `docs/design-system.md`.

- **Root `/`:** tiny page that forwards to the visitor's language (stored choice, then browser language, otherwise English); plain language links as fallback. Bilingual `404.html`.
- **Header:** site name (the largest text on every page), nav **Works · Calendar · Info**, subtle **EN · DE** switcher (links to the same page in the other language). One line from 48em; below that two designed rows (name + switcher, then nav), no automatic wrapping.
- **Info / home** (`/en/`, `/de/`, source `pages/info.md`): hero photo at container width (16:9 on desktop, from `_data/home.yml`, first entry of a list prepared for a later carousel) → page title → intro paragraph (larger) and `##` sections (currently Biography, Lessons) with the portrait beside them, top-aligned with the intro → the next three upcoming events and a link to the calendar.
- **Works** (`/xx/works/`): grid of works with `featured: true` (4:3 image, title, "year · instrumentation" below), newest first; link to the complete list.
- **Complete list of works** (`/xx/works/list/`): all works, chronological: title (linked) – instrumentation (duration) (year).
- **Work detail** (`/xx/works/<slug>/`, source `works/<slug>.md`): 16:9 hero image → title → meta sidebar (year, instrumentation, duration) beside the description (Markdown, quotations/poems as blockquotes) → credit line in italics (premiere) → video/audio (click-to-load YouTube/Vimeo/SoundCloud, or local file) → gallery → **performances** of this work (upcoming/past), filtered from `calendar.yml`, the single source of events.
- **Calendar** (`/xx/calendar/`): Upcoming and Past lists from `calendar.yml`; each row: date (+ time) · work(s) with optional note and performers · venue, city, country · optional "Details ↗" link. The split is done at build time and re-checked in the browser.
- **Imprint** (`/xx/imprint/`, source `pages/imprint.md`): currently **hidden** (`permalink: false`) until the content is complete; the footer link only appears when the page is built.
- **Footer:** nav, social links (only non-empty ones from `_data/site.json`) and e-mail on the left; EN · DE switcher, imprint link (only when the imprint is published) and copyright on the right. One line from 48em; below that three designed rows (nav / contact / switcher + legal).
- **Not built yet:** see `docs/roadmap.md` (possible features and non-blocking open content points). Check it before proposing new features, and remove items from it when they are done.

## Decisions made

1. **Hosting:** GitHub Pages, deployed by a GitHub Actions workflow on every push.
2. **No CMS for now.** Content lives in plain text files in the git repo; git handles versioning. A CMS may be added later. If so, use **Sveltia CMS** (Decap-compatible) with **GitHub personal-access-token login**, which needs no OAuth proxy and no Cloudflare account. Content files should stay compatible with that. Note: content uses single-source files with per-field translations ({en, de}) and `<!-- lang: xx -->` body sections (decided 2026-12-01, to avoid duplicating shared data). Decap/Sveltia expect their own i18n layouts (multiple_folders / multiple_files / single_file), so adopting a CMS later requires a one-off migration script (or custom CMS configuration) to convert the content files.
3. **Content format:** Markdown with YAML front matter. Keep the markup simple (bold, italic, links, paragraphs, headings).
4. **Static site generator:** **Eleventy (11ty)**, chosen for minimalism and templates close to plain HTML.
5. **Media:**
   - Images and short audio clips: in the repo (`media/`).
   - Short video excerpts (~30–90 s, 720p, ~2–3 Mbit/s H.264, ~10–30 MB each): OK in the repo.
   - Full-length videos: Vimeo or YouTube embeds. Long audio: SoundCloud/Bandcamp embeds (or object storage later).
   - Each work's `video`/`audio` field accepts **either a local file or an external URL**; the template picks the right player (HTML5 `<video>`/`<audio>` vs. Vimeo/YouTube/SoundCloud embed).
   - Nice-to-have: a small script (ffmpeg) that compresses videos to web settings before committing.
   - Images: originals go in git-ignored `import/`; `npm run images` (sharp) writes web-ready copies to `media/` (max 1600 px, JPEG ≤ ~400 KB, all metadata incl. GPS stripped, web-safe names). `npm run build` runs `scripts/check-media.mjs` first and fails on images > 600 KB, > 2400 px, with GPS data, or HEIC (`media/downloads/` excluded) — so a bad upload never deploys.

6. **Languages (decided 2026-12-01):** English + German, extensible. Every page lives under a language prefix (`/en/…`, `/de/…`); the bare root `/` detects the language (stored choice, then browser language) and forwards, falling back to **English**. A subtle "EN · DE" switcher sits in **header and footer** and links to the same page in the other language. Content is **single-source**: one file per work (`works/<slug>.md`) and per page (`pages/*`), and Eleventy pagination over the language list generates one page per language. Any front-matter field is either a plain value (same in all languages) or `{en: …, de: …}`; long text uses `<!-- lang: xx -->` sections in the body. Missing translations fall back to English with a build warning. UI strings and the language list are in `_data/i18n.yml`; shared data (`calendar.yml`, `_data/home.yml`) accepts `{en: …, de: …}` for text fields. No i18n plugin: small filters in `eleventy.config.js`. See README, "Languages".
7. **SEO (decided 2026-12-02):** site URL in `_data/site.json` (`https://florianwessel.eu`). Every page has canonical, absolute hreflang, a meta description (front-matter `description`, else generated: works = title, instrumentation, year + first sentence; other pages via `descKey` UI strings), Open Graph/Twitter card (work image, else first home hero) and JSON-LD (Person on home, MusicComposition on works, MusicEvent for all events on the calendar). `sitemap.xml` and `robots.txt` are generated; 404 is `noindex`. Favicon "FW" (Instrument Sans 500) is generated by `scripts/build-favicon.mjs` into `assets/icons/` and copied to the site root. Google Search Console is set up by the owner (user guide, section 15.5). See README, "SEO".

## GitHub Pages limits to respect

- Published site ≤ **1 GB**; source repo recommended ≤ 1 GB
- Individual files < **100 MB** (Git hard limit)
- Soft bandwidth limit **100 GB/month**
- Deployments time out after 10 minutes
- Binary files stay in git history forever, so avoid replacing large media often

## Documentation (keep up to date)

Every change that affects how the site works or is edited must update the docs in the same change:

- `README.md` (public, technical overview: commands, content model, languages, events, images, deploy)
- `docs/design-system.md` (tokens and components)
- `docs/roadmap.md` (ideas for later; remove items once built)
- `docs/user-guide.md` (editor guide, details below)

### User guide

`docs/user-guide.md` is the editor-facing guide to adding and changing content (works, calendar, info page, media, video/audio embeds, translations), with examples of every feature. **Whenever a change affects content fields, file locations, editing workflow, supported embeds or translations, update `docs/user-guide.md` in the same change and run `npm run docs`** to regenerate `docs/user-guide.html` and `docs/user-guide.pdf` (needs Edge or Chrome). Commit all three together. Verify that new examples actually build.

## Private docs

Docs that must not go into the public repo live in `docs/private/` (git-ignored, also excluded from the site build via `docs/**`). Other files in `docs/` are committed.

## Repo layout

```
works/          one .md file per work (works/<slug>.md, translations inline)
calendar.yml    all events in one list
pages/          info.md, imprint.md and small templates (works, works-list, calendar); one source per page, translations inline
_data/          site.json (name, url, e-mail, social links), i18n.yml (languages, UI strings), home.yml (hero, portrait)
media/          web-ready images, audio, short videos (checked on every build; media/downloads/ excluded)
import/         original photos for `npm run images` (git-ignored, never published)
_templates/     Eleventy layouts/partials (rarely edited by the user)
css/, js/       style.css, site.js (embeds, language choice, upcoming/past re-check)
assets/icons/   favicon files (generated by scripts/build-favicon.mjs, copied to the site root)
scripts/        prepare-images, check-media, build-docs, build-favicon
docs/           design-system.md, user-guide.md (+ .html/.pdf), roadmap.md; docs/private/ is git-ignored
index.njk, 404.njk, sitemap.njk, robots.txt.njk   root pages
.github/workflows/deploy.yml   build + deploy on push, nightly fallback rebuild
```

### Example work file: `works/night-machine.md`

Single source: shared facts once, translated fields as `{en, de}`, long text in `<!-- lang: xx -->` sections.

```markdown
---
title: Night Machine            # plain value = same in every language
year: 2024
duration: 18'
featured: true                  # tile on the works grid (false = complete list only)
image: night-machine.jpg        # file in media/
gallery: [night-machine-1.jpg, night-machine-2.jpg]
video: https://vimeo.com/123456789   # or a local file in media/
audio: night-machine-excerpt.mp3     # or a SoundCloud URL
instrumentation:
  en: ensemble of 6 and electronics
  de: Ensemble (6 Spieler) und Elektronik
credit:
  en: Commissioned by Example Festival
  de: Auftragswerk des Example Festivals
---
<!-- lang: en -->
A piece for six players and **motorized objects**.

<!-- lang: de -->
Ein Stück für sechs Spieler und **motorisierte Objekte**.
```

### Example calendar: `calendar.yml`

```yaml
- date: 2026-03-14
  time: "20:00"                 # optional
  works: [night-machine]        # work file names, or free text like TBA
  note:                         # optional; any text field may be {en, de}
    en: version for ensemble and tape
    de: Fassung für Ensemble und Zuspiel
  performers: Ensemble X
  venue: Radialsystem
  city: Berlin
  country: { en: Germany, de: Deutschland }
  link: https://example.com     # optional
```

The site splits events into **upcoming** and **past** automatically by date (Europe/Berlin): at build time, and again in the visitor's browser on every page load (`js/site.js`), so the split stays correct without rebuilds. The nightly rebuild is only a fallback for visitors without JavaScript.

## Design direction

**The design system is documented in `docs/design-system.md`.** Keep it in sync with `css/style.css` whenever tokens or components change.

- Modernize: clean typography, generous whitespace, strong media presentation (images, video, audio players)
- User feedback on the reference: text is **too large** and **too cramped**, with no room to breathe. Use smaller, restrained type and much more whitespace (short line lengths, generous line height, large gaps between sections).
- Create a small **design system** first: color tokens (light/dark if wanted), type scale and font pairing, spacing scale, radius, and components (nav, work card, work detail, event row, audio player, video embed, footer)
- Implement it as CSS custom properties in the Eleventy templates
- Font (decided 2026-12-01): **Instrument Sans** (SIL OFL), self-hosted from @fontsource-variable/instrument-sans (normal + italic, latin subset). Chosen over Geist, Hanken Grotesk, Inter, Manrope, Schibsted Grotesk and Switzer after a side-by-side comparison.
- Type scale (decided 2026-11-30): fluid modular scale, base 16→17px, ratio 1.2→1.25 between 360 and 1240px viewports (Utopia method). Role tokens map to steps: brand=step 3 (site name is the largest text on every page), title=step 2, lead=step 1, body=nav=step 0, meta=step -1, label=step -2. User feedback: header name must be larger than page titles; nav never smaller than body text.
- Spacing (decided 2026-12-01): fluid Utopia space scale from type step 0 (16→17px), multipliers 3xs .25 … 4xl 8, plus one-up pairs for layout gaps. Components use semantic tokens: related, label, stack, heading, component, subsection, columns, gutter, section, page-top, page-bottom. Proximity rule: space before a heading ≥ 2× space after. User feedback: hero → page title needed more space (now --space-section).

## User context

- Wants things kept **simple**
- Timezone: Europe/Berlin
