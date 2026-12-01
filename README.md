# Florian Wessel – portfolio site

Static site built with [Eleventy](https://www.11ty.dev/). Content is plain text in this repo.

## Run locally

```
npm install
npm start        # dev server with live reload
npm run build    # writes the site to _site/
```

## Add a work

Create `works/<slug>.md` (the filename is the slug and URL). Copy an existing file. Fields: `title`, `year`, `instrumentation`, `duration`, `featured` (true = tile on /works/, false = only in the complete list), `image` (file in `media/`), optional `gallery`, `video`, `audio`, `credit`. The text below the front matter is the description (Markdown).

`video` / `audio` accept a YouTube, Vimeo or SoundCloud URL, or a file name in `media/`. Put images and short clips into `media/`; use embeds for long videos.

## Add an event

Append an entry to `calendar.yml`. `works` is a list of work slugs (linked automatically) or free text such as `TBA`. Events are split into upcoming and past by date (Europe/Berlin) at build time; a nightly rebuild keeps this current.

## Edit info, imprint, contact

- `info.md` – home/info page (set `portrait:` in the front matter to an image in `media/`)
- Home page images: the `hero` list in `info.md` (`src` = file in `media/`, `alt` text required, `caption` optional). Currently only the first entry is shown. Recommended: JPEG, 1600px wide, under ~400 KB, subject near the centre because it is cropped to 16:9 on desktop.
- `imprint.md` – Impressum; must be filled in before launch
- `_data/site.json` – name, description, email, social links (empty string hides a link)

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes to GitHub Pages (enable Pages with source "GitHub Actions" in the repository settings). It also runs nightly.

## Design system

Colours, font, type scale, spacing, layout and components are documented in [docs/design-system.md](docs/design-system.md).

## Privacy: click-to-load embeds (GDPR)

YouTube, Vimeo and SoundCloud embeds do not load anything from those providers until the visitor clicks. The page ships a placeholder (play button, privacy note, plain "Watch on ..." link); `js/embeds.js` swaps it for the iframe on click and starts playback. No cookies or stored choices; every visit asks again. Local files in `media/` are unaffected. You still need a privacy policy (see `imprint.md`).
