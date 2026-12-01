# Portfolio website: project brief

Handoff from a planning conversation. This file holds the decisions made so far and the next steps.

## Goal

Build a modern personal portfolio site (composer/artist style) for a static host. Use the **structure** of a reference site, but give it a fresh, modern design of our own.

- **Reference site:** https://www.simonsteenandersen.com/
- The user finds its visual design dated ("ugly") but wants its general structure.
- **Use the reference as inspiration only.** Copy its layout and information architecture, not its branding, text or assets. The new site gets its own name/branding (still to be decided; use a placeholder until then).

## Reference site structure (inspected 2026-11-30 in Chrome)

- **Header:** name + 3 nav items: **Works**, **Calendar**, **Info**
- **Info/home page:** short intro (who/what/where), link to a longer bio + press photos, awards (prose paragraph), education & teaching (prose), publisher note
- **Footer:** nav repeated + social/contact links (Facebook, Instagram, Twitter/X, email)
- **Works overview** (`/projects`): grid of square image tiles (4 columns on desktop), the title overlaid in caps on each image, ~27 featured works newest first. Last tile links to a **"Complete list of works"** page: a plain chronological text list (bold title – instrumentation (duration) (year)) covering all works, including ones without their own page, plus a link to the publisher's catalogue.
- **Work detail** (`/projects/<slug>`): two columns.
  - Left: title, then a small meta block (instrumentation/subtitle, "Duration ca. N min.", year), then description (several paragraphs), a credit line in italics (e.g. "Commissioned by …"), then one embedded YouTube/Vimeo video.
  - Right: a photo gallery (2-column grid, ~6–12 images, some with photo credits).
  - Below: a **performance list for this work**, pulled from the same event data as the calendar (newest first, paginated). So the calendar is the single source and work pages filter it.
- **Calendar** (`/agenda`): a table with **Upcoming / Past** tabs and filters by **Work, City, Country**. Row columns: date · time (optional) · work(s) (one or more, sometimes "TBA", sometimes a note such as "Version for sampler and ensemble") · performers · venue (can be "TBA", "Streaming", a broadcast) · city · country.
- Robots.txt blocks WebFetch; use a real browser if anything else needs checking. Don't mass-crawl.
- Platform/CMS of the reference: unknown.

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

6. **Languages (decided 2026-12-01):** English + German, extensible. Every page lives under a language prefix (`/en/…`, `/de/…`); the bare root `/` detects the language (stored choice, then browser language) and forwards, falling back to **English**. A subtle "EN · DE" switcher sits in **header and footer** and links to the same page in the other language. Content is **single-source**: one file per work (`works/<slug>.md`) and per page (`pages/*`), and Eleventy pagination over the language list generates one page per language. Any front-matter field is either a plain value (same in all languages) or `{en: …, de: …}`; long text uses `<!-- lang: xx -->` sections in the body. Missing translations fall back to English with a build warning. UI strings and the language list are in `_data/i18n.yml`; shared data (`calendar.yml`, `_data/home.yml`) accepts `{en: …, de: …}` for text fields. No i18n plugin: small filters in `eleventy.config.js`. See README, "Languages".

## GitHub Pages limits to respect

- Published site ≤ **1 GB**; source repo recommended ≤ 1 GB
- Individual files < **100 MB** (Git hard limit)
- Soft bandwidth limit **100 GB/month**
- Deployments time out after 10 minutes
- Binary files stay in git history forever, so avoid replacing large media often

## User guide (keep up to date)

`docs/private/user-guide.md` (**git-ignored, kept out of the public repo for now**) is the editor-facing guide to adding and changing content (works, calendar, info page, media, video/audio embeds, translations), with examples of every feature. **Whenever a change affects content fields, file locations, editing workflow, supported embeds or translations, update `docs/private/user-guide.md` in the same change and run `npm run docs`** to regenerate `docs/private/user-guide.html` and `docs/private/user-guide.pdf` (needs Edge or Chrome). Verify that new examples actually build.

## Private docs

Docs that must not go into the public repo live in `docs/private/` (git-ignored, also excluded from the site build via `docs/**`). Other files in `docs/` are committed.

## Proposed repo layout

```
works/          one .md file per work (works/<slug>.md, translations inline)
calendar.yml    all events in one list
pages/          info.md, imprint.md and small templates (works, works-list, calendar); one source per page, translations inline
media/          images, audio, short videos
_templates/     Eleventy layouts/partials (rarely edited by the user)
.github/workflows/deploy.yml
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

The site splits events into **upcoming** and **past** automatically by date (at build time; consider a scheduled nightly rebuild so the split stays current).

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

- Electrical engineer (embedded systems background), comfortable with git and the command line
- Wants things kept **simple**
- Timezone: Europe/Berlin

## Next steps

1. Inspect the reference Works + Calendar pages (browser, or user screenshots) and finalize content fields
2. Decide on a site name/branding (placeholder until then)
3. Build the design system (tokens + components)
4. Scaffold Eleventy: templates for Info, Works index, Work detail, Calendar
5. Add sample content (2–3 placeholder works, a few events)
6. Add the GitHub Actions deploy workflow for Pages
7. Optional: video compression script, nightly rebuild, Sveltia CMS later
