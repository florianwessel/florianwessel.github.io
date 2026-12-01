# Roadmap

Ideas and non-blocking open points for later. Nothing here is scheduled. When an item is done,
remove it from this file (and update `README.md`, `docs/design-system.md` and
`docs/user-guide.md` as usual).

## Possible features

### Calendar filters

Filter the calendar by **work, city and country** (the original reference site had this).

- Can be done with a small script in `js/site.js` on the existing event rows; no build changes.
- Only worth it once the calendar has many entries.

### Pagination of long performance lists

Work pages list every performance of a work. A frequently performed work could get a long
list.

- Option: show the newest ~10 and a "show all" toggle (client-side, no extra pages).

### Home page photo carousel

Show several photos at the top of the info page instead of one.

- The data is already prepared: `hero` in `_data/home.yml` is a list; only the first entry is
  shown today.
- Should stay calm: slow cross-fade or manual arrows, no autoplay jumps; respect
  `prefers-reduced-motion`; keyboard accessible.

### Sveltia CMS (browser-based editing)

A web editing interface instead of editing files directly. Planned option: Sveltia CMS
(Decap-compatible) with GitHub personal-access-token login, so no OAuth proxy or extra account
is needed.

- **Catch:** content uses single-source files with per-field translations (`{en, de}`) and
  `<!-- lang: xx -->` body sections. Sveltia/Decap expect their own i18n layouts, so adopting
  a CMS needs a **one-off migration script** (or custom CMS configuration). See `CLAUDE.md`,
  decision 2.

### Video compression script

A command like `npm run images`, but for short video excerpts: compress to web settings (720p,
H.264, ~2–3 Mbit/s, 30–90 s) before committing.

- Needs `ffmpeg` installed locally.
- Could also check video sizes in the build (`scripts/check-media.mjs`), like it already does
  for images.

## Open content points (non-blocking)

Waiting for input from Florian; the site works without them.

- **Higher-resolution images** for *absinthe* (`media/absinthe.png`, source 740 px wide) and
  *Sieben Improvisationen mit Disklavier* (`media/sieben-improvisationen.jpg`, source 1024 px
  wide). Both look slightly soft at full width on the work pages.
- **English title** for *Sieben Improvisationen mit Disklavier*: currently the German title is
  used in both languages, like all other works (except "Diverse Chorbearbeitungen" → "Various
  choral arrangements").
- **Order within the same year** in the complete list of works is alphabetical, not Florian's
  own order (e.g. 2017, 2013, 2012). If it matters, add an optional order field (e.g.
  `order: 1`) next to `sortYear` and use it as the tie-breaker in the `works` collection
  (`eleventy.config.js`).
