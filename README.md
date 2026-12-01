# Florian Wessel – portfolio site

Static site built with [Eleventy](https://www.11ty.dev/). Content is plain text in this repo.

## Run locally

```
npm install
npm start        # dev server with live reload (http://localhost:8080/)
npm run build    # checks media/, then writes the site to _site/
npm run images   # prepares photos from import/ for media/ (see Images)
```

Windows PowerShell blocks `npm.ps1` by default: use `npm.cmd start` etc., or Command Prompt / Git Bash.

## Languages

The site is available in English and German (more can be added). Every page lives under `/en/…` or `/de/…`; the root `/` forwards to the visitor's language (stored choice, then browser language, otherwise English). The EN/DE switcher in header and footer links to the same page in the other language.

Every piece of content has **one source file**; Eleventy generates one page per language from it.

- `works/<slug>.md`: one file per work.
- `pages/info.md`, `pages/imprint.md`: text pages. `pages/works.njk`, `pages/works-list.njk`, `pages/calendar.njk` are small templates (only the title is translated).
- `_data/i18n.yml`: the language list and all UI strings (navigation, labels, embed texts, site description).
- `calendar.yml` and `_data/home.yml` are shared. Text fields (`note`, `venue`, `performers`, `city`, `country`, `works` entries, hero `alt`/`caption`) may be a plain string or `{en: ..., de: ...}`.

Rules:

- A front-matter field is either a **plain value** (same in all languages) or an object with one value per language (`en:`, `de:`). This works for any field: `title`, `instrumentation`, `credit`, `video`, `audio`, ...
- Long text below the front matter is split into sections with `<!-- lang: en -->` and `<!-- lang: de -->`. Text before the first marker is shared by all languages. A file without markers is shown unchanged in every language.
- A missing translation falls back to English and prints a build warning (`[i18n] ...`).

Example work file (`works/<slug>.md`, see e.g. `works/sieben-improvisationen-mit-disklavier.md`):

```markdown
---
title: Night Machine            # plain value = same in all languages
year: 2024                      # or text: "2014/2015", "2012, rev. 2014"
duration: 18’
featured: true                  # tile on the works grid; otherwise complete list only
image: night-machine.jpg        # file in media/
video: https://vimeo.com/123456789   # YouTube/Vimeo URL or file in media/ (audio: SoundCloud URL or file)
instrumentation:                # translated field = one value per language
  en: ensemble of 6 and electronics
  de: Ensemble (6 Spieler) und Elektronik
credit:
  en: "Premiere: 2024, Example Ensemble"
  de: "Uraufführung: 2024, Beispiel-Ensemble"
---
> Quotation in its original language, shared by all languages.
>
> <cite>Author</cite>

<!-- lang: en -->
English description (Markdown).

<!-- lang: de -->
Deutsche Beschreibung (Markdown).
```

Works are sorted by year (newest first), using the last 4-digit year in `year`; an optional `sortYear: 2012` overrides the position.

**Add a language**: add an entry under `languages` and a block under `strings` in `_data/i18n.yml`, then add the new language key to the translated fields and a new `<!-- lang: xx -->` section to each content file (and to `pages/*.md` / `pages/*.njk` titles). Until then the new language shows English with build warnings.


## Add an event

Append an entry to `calendar.yml`: `date` (YYYY-MM-DD, required), `time` (quoted, e.g. `"20:00"`), `works` (list of work slugs, linked automatically, or free text such as `TBA`), `note`, `performers`, `venue`, `city`, `country`, `link`. Text fields may be `{en: ..., de: ...}`.

Events are split into upcoming and past by date (Europe/Berlin) at build time, and re-checked in the visitor's browser on every page load (`js/site.js`), so the split stays correct without rebuilds. The nightly rebuild is only a fallback for visitors without JavaScript (GitHub pauses scheduled runs after 60 days without commits, which is harmless). `?today=YYYY-MM-DD` simulates a date for testing.

## Edit info, imprint, contact

- `pages/info.md` – home/info page (both languages, `<!-- lang: xx -->` sections)
- Home page images: the `portrait` and `hero` list in `_data/home.yml` (`src` = file in `media/`, `alt` text required, `caption` optional). Currently only the first entry is shown. Prepare images with `npm run images` (see Images) and keep the subject near the centre, because the photo is cropped to 16:9 on desktop.
- `pages/imprint.md` – Impressum; currently hidden (`permalink: false`) until the content is complete. To publish, set `permalink: "/{{ language.code }}/imprint/"`; the footer link appears automatically (`pageUrl` filter)
- `_data/site.json` – name, site `url`, email, social links (empty string hides a link)

## SEO

Everything absolute derives from `url` in `_data/site.json` (`https://florianwessel.eu`, filter `absoluteUrl`).

- **`<head>` (`_templates/base.njk`):** `<title>` (home: "Florian Wessel – Composer/Komponist"), canonical link, absolute `hreflang` alternates plus `x-default` (root), Open Graph and `twitter:card=summary_large_image`, favicon links.
- **Meta description** (max ~155 characters, cut at a word boundary), first match wins: the optional front-matter field `description:` (works and pages; plain or `{en, de}`); for works "Title, instrumentation (year). First sentence of the description" (blockquotes are skipped, so poem-only texts give just the first part); the page's `descKey` (UI string in `_data/i18n.yml`: `descCalendar`, `descWorks`, `descWorksList`, `descImprint`); otherwise `siteDescription`. Implemented by the `metaDescription` filter in `eleventy.config.js`.
- **Open Graph image:** a work's `image`, otherwise the first `hero` image of `_data/home.yml` (SVG is never used). `og:locale` comes from the language's `locale` in `i18n.yml`, the other languages are `og:locale:alternate`.
- **JSON-LD** (filters `personLd`, `workLd`, `calendarLd`): `Person` on the home pages (with non-empty social links as `sameAs`), `MusicComposition` on work pages, `MusicEvent` for every event of `calendar.yml` on the calendar pages (times with the correct Europe/Berlin offset).
- **`/sitemap.xml`** (`sitemap.njk`): every language page with `xhtml:link` alternates; no `lastmod`. **`/robots.txt`** (`robots.txt.njk`) allows everything and points to the sitemap. The 404 page is `noindex`.
- **Favicon:** typographic "FW" generated by `node scripts/build-favicon.mjs` (needs Edge or Chrome, `BROWSER_PATH` overrides) into `assets/icons/`, which is copied to the site root (`/favicon.ico`, `/icon-192.png`, `/icon-512.png`, `/apple-touch-icon.png`). Re-run only when the design changes.
- Google Search Console (and optionally Bing Webmaster Tools) is set up by the site owner; see the user guide, section 15.5.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages (enable Pages with source "GitHub Actions" in the repository settings). It also runs nightly.

Stylesheet and script are linked with a content fingerprint (`/css/style.css?v=<hash>`, via the `asset` filter in `eleventy.config.js`), so browsers load a fresh copy whenever the file changes and never combine a new page with an old cached script. Use `{{ "/path/file" | asset }}` for any new CSS/JS file.

## Images

Put original photos in `import/` (git-ignored, never published) and run `npm run images` (Windows PowerShell: `npm.cmd run images`). It writes web-ready copies to `media/`: max 1600 px, JPEG of about 400 KB or less (PNG stays PNG unless it would exceed 400 KB without transparency, then it becomes JPEG), all metadata including GPS location removed, web-safe file names. Use the file names it prints in your content (`image:`, `gallery:`, `_data/home.yml`). Options: `--force` overwrites existing files, `--jpeg` converts PNGs to JPEG, `--out <dir>` changes the target. HEIC files cannot be converted; export them as JPEG first.

Every build (`npm run build`, also on GitHub) first checks `media/` and fails with instructions if an image is larger than 600 KB, wider or taller than 2400 px, contains GPS data, or is HEIC. A failed check stops the deploy; the live site stays unchanged. `npm start` only warns. `media/downloads/` is excluded from the check, for deliberately large downloads such as press photo ZIPs (files must stay under 100 MB).

## User guide

Step-by-step guide for editing content, with examples of every feature (works, calendar, info page, images, video/audio, translations): [docs/user-guide.md](docs/user-guide.md), also as [HTML](docs/user-guide.html) and [PDF](docs/user-guide.pdf). After editing the Markdown, regenerate the other two with `npm run docs` (needs Edge or Chrome).

## Roadmap

Ideas for later (calendar filters, home page carousel, CMS, video compression…) and non-blocking open points are collected in [docs/roadmap.md](docs/roadmap.md).

## Design system

Colours, font, type scale, spacing, layout and components are documented in [docs/design-system.md](docs/design-system.md).

## Privacy: click-to-load embeds (GDPR)

YouTube, Vimeo and SoundCloud embeds do not load anything from those providers until the visitor clicks. The page ships a placeholder (play button, privacy note, plain "Watch on ..." link); `js/site.js` swaps it for the iframe on click and starts playback. No cookies or stored choices; every visit asks again. Local files in `media/` are unaffected. You still need a privacy policy (see `pages/imprint.md`).
