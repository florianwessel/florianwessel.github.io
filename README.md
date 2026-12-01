# Florian Wessel – portfolio site

Static site built with [Eleventy](https://www.11ty.dev/). Content is plain text in this repo.

## Run locally

```
npm install
npm start        # dev server with live reload
npm run build    # writes the site to _site/
```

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

Example `works/night-machine.md`:

```markdown
---
title: Night Machine            # plain value = same in all languages
year: 2024
duration: 18'
featured: true
image: night-machine.svg
instrumentation:                # translated field = one value per language
  en: ensemble of 6 and electronics
  de: Ensemble (6 Spieler) und Elektronik
credit:
  en: Commissioned by Example Festival
  de: Auftragswerk des Example Festivals
---
<!-- lang: en -->
English description (Markdown).

<!-- lang: de -->
Deutsche Beschreibung (Markdown).
```

**Add a language**: add an entry under `languages` and a block under `strings` in `_data/i18n.yml`, then add the new language key to the translated fields and a new `<!-- lang: xx -->` section to each content file (and to `pages/*.md` / `pages/*.njk` titles). Until then the new language shows English with build warnings.


## Add an event

Append an entry to `calendar.yml`. `works` is a list of work slugs (linked automatically) or free text such as `TBA`. Events are split into upcoming and past by date (Europe/Berlin) at build time; a nightly rebuild keeps this current.

## Edit info, imprint, contact

- `pages/info.md` – home/info page (both languages, `<!-- lang: xx -->` sections)
- Home page images: the `portrait` and `hero` list in `_data/home.yml` (`src` = file in `media/`, `alt` text required, `caption` optional). Currently only the first entry is shown. Recommended: JPEG, 1600px wide, under ~400 KB, subject near the centre because it is cropped to 16:9 on desktop.
- `pages/imprint.md` – Impressum; must be filled in before launch
- `_data/site.json` – name, email, social links (empty string hides a link)

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages (enable Pages with source "GitHub Actions" in the repository settings). It also runs nightly.

Stylesheet and script are linked with a content fingerprint (`/css/style.css?v=<hash>`, via the `asset` filter in `eleventy.config.js`), so browsers load a fresh copy whenever the file changes and never combine a new page with an old cached script. Use `{{ "/path/file" | asset }}` for any new CSS/JS file.

## Design system

Colours, font, type scale, spacing, layout and components are documented in [docs/design-system.md](docs/design-system.md).

## Privacy: click-to-load embeds (GDPR)

YouTube, Vimeo and SoundCloud embeds do not load anything from those providers until the visitor clicks. The page ships a placeholder (play button, privacy note, plain "Watch on ..." link); `js/site.js` swaps it for the iframe on click and starts playback. No cookies or stored choices; every visit asks again. Local files in `media/` are unaffected. You still need a privacy policy (see `pages/imprint.md`).
