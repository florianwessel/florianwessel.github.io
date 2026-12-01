# User guide: editing the Florian Wessel website

This guide explains how to change and add content on **florianwessel.eu**: works, calendar
dates, the info page, images, videos and translations. You don't need to know how to program.
Every change is made by editing plain text files.

> **Keep in mind:** the examples in this guide are the reference for every feature. The site
> itself may no longer contain an example of a feature (for example an embedded YouTube video),
> so copy from here.

## Table of contents

1. [How the site works](#1-how-the-site-works)
2. [Making a change: the basic workflow](#2-making-a-change-the-basic-workflow)
3. [Where everything lives](#3-where-everything-lives)
4. [Writing text: Markdown basics](#4-writing-text-markdown-basics)
5. [Front matter: the settings at the top of a file](#5-front-matter-the-settings-at-the-top-of-a-file)
6. [Translations (English and German)](#6-translations-english-and-german)
7. [Works](#7-works)
8. [Videos and audio](#8-videos-and-audio)
9. [Calendar dates](#9-calendar-dates)
10. [The info page (home page)](#10-the-info-page-home-page)
11. [Imprint and privacy policy](#11-imprint-and-privacy-policy)
12. [Contact details and social links](#12-contact-details-and-social-links)
13. [Interface texts (menus, labels, buttons)](#13-interface-texts-menus-labels-buttons)
14. [Images and media files](#14-images-and-media-files)
15. [Publishing and checking your changes](#15-publishing-and-checking-your-changes)
   - [15.5 Search engines (Google)](#155-search-engines-google)
16. [Troubleshooting](#16-troubleshooting)
17. [Templates to copy](#17-templates-to-copy)

---

## 1. How the site works

The website is built from **text files** stored in a GitHub repository
(`github.com/florianwessel/florianwessel.github.io`).

1. You edit a text file, for example to add a new work.
2. You save the change to GitHub ("commit" and "push").
3. GitHub automatically rebuilds the website and publishes it. This takes about one to two
   minutes.

There is no login area, database or admin panel. The text files *are* the website content.

The site exists in **English and German**. Every page has an English and a German version:

- `florianwessel.eu/en/…` for English
- `florianwessel.eu/de/…` for German

Visitors who open `florianwessel.eu` are sent to their browser's language automatically
(English for everyone whose browser is set to neither German nor English). The small
**EN · DE** switch in the header and footer changes the language and is remembered.

You write each piece of content **once**, with both languages in the same file
(see [Translations](#6-translations-english-and-german)).

---

## 2. Making a change: the basic workflow

You can edit the site in two ways. Both end with the same result.

### Option A: in the browser on GitHub (easiest for small changes)

1. Open the repository on github.com and sign in.
2. Navigate to the file, for example `calendar.yml`.
3. Click the **pencil icon** ("Edit this file").
4. Make your change.
5. Click **Commit changes…**, write a short description (e.g. "Add concert in Hamburg") and
   confirm.
6. Wait one to two minutes, then reload the website.

To **upload images**, open the `media` folder on GitHub and use **Add file → Upload files**.
The images must already be web-ready (see [Images and media files](#14-images-and-media-files)).
Otherwise the automatic check stops the publication. For photos straight from a phone or
camera, Option B with `npm run images` is easier.

### Option B: on your own computer (best for larger changes)

You need the project folder, [Node.js](https://nodejs.org) and git installed (one-time setup).

1. Open a terminal in the project folder.
2. Start the preview: `npm start`
3. Open **http://localhost:8080/** in your browser. The preview updates automatically every
   time you save a file.
4. Edit files in any text editor (e.g. VS Code, Notepad++).
5. When you're happy, publish:

   ```
   git add -A
   git commit -m "Short description of the change"
   git push
   ```

6. Stop the preview with **Ctrl+C**.

The preview is only visible on your computer. Nothing is public until you push.

> **Windows PowerShell:** if `npm start` fails with "running scripts is disabled on this
> system", type `npm.cmd start` instead (likewise `npm.cmd run build`). Alternatively use
> Command Prompt or Git Bash, or allow your own scripts once with
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

---

## 3. Where everything lives

| What you want to change | File or folder |
|---|---|
| A work (title, description, images, video…) | `works/<name>.md`, one file per work |
| Concert and performance dates | `calendar.yml` |
| Info page text (biography, awards, teaching…) | `pages/info.md` |
| Home page photo and portrait | `_data/home.yml` |
| Imprint (Impressum) | `pages/imprint.md` |
| E-mail address and social media links | `_data/site.json` |
| Menu names, labels, button texts, site description | `_data/i18n.yml` |
| Images, audio files, short videos (web-ready) | `media/` |
| Original photos to prepare with `npm run images` (private, never published) | `import/` |
| Page titles of "Works", "Complete list", "Calendar" | `pages/works.njk`, `pages/works-list.njk`, `pages/calendar.njk` |

Files and folders you normally **don't** need to touch: `_templates/` (page layouts),
`css/` (design), `js/`, `eleventy.config.js`, `.github/`.

---

## 4. Writing text: Markdown basics

Longer texts (work descriptions, the biography) are written in **Markdown**, a simple way to
format text:

| You type | You get |
|---|---|
| `**important**` | **important** (bold) |
| `_score_` or `*score*` | _score_ (italic) |
| `[Ensemble X](https://example.com)` | a link with the text "Ensemble X" |
| `## Biography` on its own line | a section heading |
| `- item` at the start of lines | a bulleted list |
| an empty line | a new paragraph |
| `\` at the end of a line | a line break within the paragraph (for poems, addresses) |
| `> ` at the start of lines | a quotation (indented, with a thin line on the left) |
| `<cite>Name</cite>` inside a quotation | the author, shown small and grey below the quote |
| `---` on its own line (with empty lines around it) | a short divider line |

Example:

```markdown
A piece for six players and **motorized objects**. Premiered by
[Ensemble X](https://example.com) at the _Example Festival_.

## Performances

- Berlin, 2024
- Vienna, 2025
```

Tips:

- Leave an **empty line** between paragraphs. A single line break is joined into the same
  paragraph.
- On the info page, `## Heading` creates the small uppercase section titles (like
  "BIOGRAPHY").

### 4.1 Quotations and poems

Program notes often contain a poem or quotation. Start every line with `>`, end lines that
should break with `\`, and put the author in `<cite>…</cite>`:

```markdown
> „Fänd ich den Schatten\
> Eines süßen Herzens.
>
> – Oder mir Jemand\
> Einen Stern schenkte –“
>
> <cite>Else Lasker-Schüler</cite>
```

- A line containing only `>` separates stanzas.
- A quotation in its original language that should appear in **every** language goes
  **before** the first `<!-- lang: … -->` marker (see
  [Long text: language sections](#62-long-text-language-sections)). Write it only once.

---

## 5. Front matter: the settings at the top of a file

Work files and pages start with a block between two lines of three dashes `---`. This block is
called **front matter**. It holds the settings of the page as `name: value` pairs:

```markdown
---
title: Night Machine
year: 2024
duration: 18'
---
Here starts the normal text (Markdown).
```

Rules (this format is called YAML):

- Write `name: value` with **a space after the colon**.
- **Indentation matters.** Use spaces, never tabs. Lines that belong together are indented by
  the same number of spaces (this guide uses 2).
- Put text in **quotes** if it contains a colon followed by a space, or starts with a special
  character such as `[`, `{`, `#`, `*`, `&`, `!`, `@`, `%` or a quote:
  `title: "Night Machine: Reloaded"`.
- Write times in quotes: `time: "20:00"`.
- A line starting with `#` is a comment and is ignored. Useful for notes and for
  temporarily switching something off.
- Lists can be written on one line, `gallery: [a.jpg, b.jpg]`, or one item per line:

  ```yaml
  gallery:
    - a.jpg
    - b.jpg
  ```

---

## 6. Translations (English and German)

Each piece of content lives in **one file** that contains both languages. Information that is
the same in every language (year, images, video link…) is written **once**.

### 6.1 Short fields: plain value or one value per language

Every setting in the front matter can be written in two ways:

```yaml
# Same in every language: write it once
title: Night Machine

# Different per language: one line per language
instrumentation:
  en: ensemble of 6 and electronics
  de: Ensemble (6 Spieler) und Elektronik
```

A compact one-line form is also allowed:

```yaml
country: { en: Germany, de: Deutschland }
```

This works for **any** field, including `title`, `instrumentation`, `credit`, `video` and
`audio` (for example a different video per language), and also in `calendar.yml` and
`_data/home.yml`.

### 6.2 Long text: language sections

The text below the front matter is split into language sections with marker lines:

```markdown
---
title: Night Machine
---
<!-- lang: en -->
A piece for six players and **motorized objects**.

<!-- lang: de -->
Ein Stück für sechs Spieler und **motorisierte Objekte**.
```

- Write the marker `<!-- lang: en -->` or `<!-- lang: de -->` on its own line.
- Everything after a marker belongs to that language, until the next marker.
- Text **before** the first marker appears in all languages (rarely needed).
- A file **without** any markers shows the same text in every language.

### 6.3 Missing translations

If a translation is missing (a field has `en:` but no `de:`, or the German section is
missing), the German page shows the **English text instead**. The site never breaks.

The build also prints a **warning** that tells you which file needs attention, for example:

```
[i18n] ./works/low-tide.md: missing body section for "de"
[i18n] ./works/low-tide.md: missing "de" for a translated field (has: en)
```

You see these warnings in the terminal when you run `npm start` / `npm run build`, and in the
build log on GitHub (repository → **Actions** → latest run → **build**).

### 6.4 Translating a text that is the same at first

If a field is currently the same in both languages, write it once. When you later need a
translation, turn it into the two-line form:

Before:

```yaml
title: Field Notes
```

After:

```yaml
title:
  en: Field Notes
  de: Feldnotizen
```

### 6.5 Adding another language (e.g. French)

1. In `_data/i18n.yml`, add the language to the list and copy the whole `en:` block under
   `strings:` as a new `fr:` block, then translate it:

   ```yaml
   languages:
     - { code: en, name: English, locale: en-GB }
     - { code: de, name: Deutsch, locale: de-DE }
     - { code: fr, name: Français, locale: fr-FR }
   ```

2. Add `fr:` values to the translated fields and a `<!-- lang: fr -->` section to each work
   and page file.

Until everything is translated, French pages show English text and the build lists every
missing piece as a warning. Use those warnings as your to-do list.

---

## 7. Works

Each work is one file in the `works/` folder. The **file name** is the work's ID and appears
in the web address: `works/night-machine.md` becomes `florianwessel.eu/en/works/night-machine/`.

### 7.1 Add a new work

1. Create a new file in `works/`, e.g. `works/glass-hours.md`.
   - Use lowercase letters, numbers and hyphens only. No spaces, no umlauts
     (`aehnlich` instead of `ähnlich`).
2. Copy the [work template](#171-work) into it and fill it in.
3. Put the images in `media/` (see [Images and media files](#14-images-and-media-files)).
4. Preview, then publish.

### 7.2 All work settings

| Setting | Required | Translatable | What it does |
|---|---|---|---|
| `title` | yes | yes | Name of the work |
| `year` | yes | no | Year of composition: a number (`2024`) or text in quotes (`"2014/2015"`, `"2012–2016"`, `"2012, rev. 2014"`). Works are sorted by year, newest first, using the **last** year mentioned |
| `sortYear` | no | no | Overrides the year used for sorting, e.g. `sortYear: 2012` for `"2012, rev. 2014"` to list it under 2012 |
| `instrumentation` | yes | yes | Shown under the title in the grid and next to it in the complete list |
| `duration` | no | no | E.g. `18'` or `ca. 45'` |
| `featured` | no | no | `true`: shown as a tile on the **Works** page. `false` or missing: only in the **Complete list of works** (it still gets its own page) |
| `image` | yes for featured works | no | Main image: tile on the Works page and the large image at the top of the work page. File name in `media/` |
| `gallery` | no | no | List of further images shown below the text |
| `video` | no | yes | YouTube or Vimeo link, or a video file in `media/` (see [Videos and audio](#8-videos-and-audio)) |
| `audio` | no | yes | SoundCloud link, or an audio file in `media/` |
| `credit` | no | yes | One line in italics below the text, e.g. "Commissioned by…" |
| `description` | no | yes | The text shown in search results and link previews (about 150 characters). If missing, it is made from the title, instrumentation, year and the first sentence of the note (see [Search engines](#155-search-engines-google)). Pages (info, imprint) can have the same optional `description` |

Below the front matter comes the **description** in Markdown, with language sections.

### 7.3 Featured works and the complete list

- The **Works** page shows only works with `featured: true`, as image tiles.
- The **Complete list of works** (linked at the bottom of the Works page) shows **all** works:
  title, instrumentation, duration and year.

To show an older work only in the list, leave out `featured` or set `featured: false`.

### 7.4 Gallery

```yaml
gallery: [night-machine-1.jpg, night-machine-2.jpg, night-machine-3.jpg]
```

The images appear in a grid below the description (2 columns, 3 on wide screens), cropped to
4:3.

### 7.5 Performances on a work page

You don't need to add performances to the work file. Every work page automatically lists all
dates from `calendar.yml` that mention the work (see [Calendar dates](#9-calendar-dates)),
split into upcoming and past.

### 7.6 Rename or remove a work

- **Remove:** delete the file. Also remove its name from `works:` entries in `calendar.yml`
  (otherwise the event shows the plain file name instead of a link).
- **Rename the file:** the web address changes. Update `works:` entries in `calendar.yml`
  to the new name.
- **Change only the displayed title:** edit `title:`. The address stays the same.

---

## 8. Videos and audio

Add **one** `video:` and/or **one** `audio:` line to a work. The site recognises the type from
the link.

### 8.1 Video examples

Use **one** of these per work.

**YouTube** (both link forms work):

```yaml
video: https://www.youtube.com/watch?v=AbCdEfGhIjK
```

```yaml
video: https://youtu.be/AbCdEfGhIjK
```

**Vimeo:**

```yaml
video: https://vimeo.com/76979871
```

**A short video file in `media/`** (played directly on the site):

```yaml
video: night-machine-excerpt.mp4
```

**A different video per language:**

```yaml
video:
  en: https://vimeo.com/111111111
  de: https://vimeo.com/222222222
```

Use the **normal page address** you see in the browser's address bar on YouTube or Vimeo.

- **Supported:** `youtube.com/watch?v=…`, `youtu.be/…`, `vimeo.com/<number>`.
- **Not supported:** YouTube "Shorts" links and `youtube.com/embed/…` links. Open the video
  on YouTube and use its normal `watch?v=` address instead.
- **Private or unlisted Vimeo videos** whose address contains a second code
  (`vimeo.com/123456/abcdef`) are not supported. Set the video's privacy on Vimeo to **Public**.

### 8.2 Audio examples

Use **one** of these per work.

**SoundCloud track:**

```yaml
audio: https://soundcloud.com/artist-name/track-name
```

**An audio file in `media/`:**

```yaml
audio: night-machine-excerpt.mp3
```

### 8.3 Privacy: click to load (GDPR)

YouTube, Vimeo and SoundCloud players are **not loaded until the visitor clicks** the play
button. Until then, the visitor only sees a placeholder with the work's image, a short privacy
notice and a "Watch on …" link. This means no data goes to those companies without consent.
It happens automatically; you don't need to do anything.

Video and audio **files** from `media/` play directly from the site and don't need this.

### 8.4 Size limits for files

Put only **short excerpts** in `media/` (roughly 30–90 seconds of video, 720p, about 10–30 MB).
Full-length videos belong on Vimeo or YouTube, long recordings on SoundCloud. See
[Images and media files](#14-images-and-media-files).

---

## 9. Calendar dates

All dates live in **one file**: `calendar.yml`. Each event starts with `- date:`. The order
in the file doesn't matter. The site sorts them and splits them into **upcoming** and
**past** automatically, based on today's date in Berlin. The visitor's browser re-checks this
every time a page is opened, so a concert moves to "past" the day after it took place, even if
nobody has changed the site (see [Automatic date sorting](#154-automatic-date-sorting)).

### 9.1 Add an event

Add a block like this anywhere in `calendar.yml`:

```yaml
- date: 2027-03-14
  time: "20:00"
  works: [night-machine]
  performers: Ensemble X
  venue: Radialsystem
  city: Berlin
  country: { en: Germany, de: Deutschland }
  link: https://example.com/tickets
```

Keep the **two-space indentation** for every line after `- date:`. Separate events with an
empty line for readability.

### 9.2 All event settings

| Setting | Required | Translatable | What it does |
|---|---|---|---|
| `date` | yes | no | Format **YYYY-MM-DD**, e.g. `2027-03-14` |
| `time` | no | no | In quotes: `"20:00"` |
| `works` | yes | yes (free text) | List of **work file names** (without `.md`): these become links. Free text (e.g. `TBA`) is shown as written |
| `note` | no | yes | Small italic addition after the works, e.g. "premiere" or "version for ensemble and tape" |
| `performers` | no | yes | Ensemble, soloists, conductor… |
| `venue` | no | yes | Name of the venue (or "Streaming", "Radio broadcast"…) |
| `city` | no | yes | City |
| `country` | no | yes | Country, usually translated: `{ en: Germany, de: Deutschland }` |
| `link` | no | no | Web address for tickets or more info. Shown as "Details ↗" |

### 9.3 More examples

**Several works in one concert:**

```yaml
- date: 2027-05-02
  works: [low-tide, small-weather]
  performers: Example Quartet and Example Vocal Ensemble
  venue: Example Hall
  city: Leipzig
  country: { en: Germany, de: Deutschland }
```

**Work not yet announced (free text, translated):**

```yaml
- date: 2027-06-04
  works: [{ en: TBA, de: N. N. }]
  venue: Example Theatre
  city: Zurich
  country: { en: Switzerland, de: Schweiz }
```

**Premiere with a note:**

```yaml
- date: 2027-09-18
  time: "19:30"
  works: [night-machine]
  note: { en: premiere, de: Uraufführung }
  performers: Example Ensemble
  venue: Example Festival Hall
  city: Cologne
  country: { en: Germany, de: Deutschland }
  link: https://example.com
```

**A work that has no page on the site:** just write its name as free text:
`works: [Early Piece for Piano]`.

### 9.4 Where events appear

- **Calendar** page: all events, upcoming and past.
- **Info page** (home): the next three upcoming events.
- **Each work page:** all events that list that work.

---

## 10. The info page (home page)

The info page is the start page of each language (`/en/`, `/de/`). It has four parts:

1. a large **photo** at the top
2. the **text**: intro, biography, awards… (`pages/info.md`)
3. a **portrait** next to the text
4. the next three **upcoming dates** (automatic, from `calendar.yml`)

### 10.1 Text

Edit `pages/info.md`. The **first paragraph** is shown a little larger as an introduction.
Use `## Heading` for each section. Both languages go in one file:

```markdown
---
layout: page.njk
title: Info
permalink: "/{{ language.code }}/"
isHome: true
showUpcoming: true
---
<!-- lang: en -->
Florian Wessel is a composer based in Berlin.

## Biography

Born in …

## Awards

Composition Prize, 2023. …

<!-- lang: de -->
Florian Wessel ist Komponist und lebt in Berlin.

## Biografie

Geboren in …

## Auszeichnungen

Kompositionspreis, 2023. …
```

Leave the settings in the front matter (`layout`, `permalink`, `isHome`, `showUpcoming`)
unchanged. Set `showUpcoming: false` to hide the upcoming dates.

### 10.2 Photo and portrait

Both are set in `_data/home.yml`:

```yaml
portrait: portrait.jpg
hero:
  - src: title.jpg
    alt:
      en: Concert stage with two racks of suspended metal plates and a loudspeaker
      de: Konzertbühne mit zwei Gestellen aufgehängter Metallplatten und einem Lautsprecher
    caption:
      en: "Photo: Jane Doe"
      de: "Foto: Jane Doe"
```

- `src`: image file in `media/`.
- `alt`: a short description of the image for blind visitors and search engines. **Always
  fill it in.**
- `caption`: optional small text below the photo (e.g. photo credit). Remove the lines if not
  needed.
- **Only the first** photo in the `hero` list is shown at the moment. The list is prepared for
  a slideshow later.
- The photo is cropped to a wide format (16:9) on computers and 4:3 on phones. Keep the
  important part near the **centre**.
- The portrait is shown 240 px wide in portrait format (4:5).
- To remove the portrait, delete the `portrait:` line. To remove the photo, delete the
  `hero:` block.

### 10.3 Adding more sections (awards, publisher, press photos…)

The info page can have any number of sections. Each `## Heading` starts a new one, shown as a
small uppercase title. Add them inside **both** language sections of `pages/info.md`, in the
order you want them to appear. Ready-to-copy examples:

**Awards:**

```markdown
<!-- lang: en -->
## Awards

Composition Prize of the City of Example, 2025. Scholarship of the Example Foundation, 2023.

<!-- lang: de -->
## Auszeichnungen

Kompositionspreis der Stadt Beispiel, 2025. Stipendium der Beispiel-Stiftung, 2023.
```

**Publisher** (with a link to the publisher's catalogue):

```markdown
<!-- lang: en -->
## Publisher

Scores are published by [Example Edition](https://example.com/composer-page). For scores and
rental material, please contact the publisher.

<!-- lang: de -->
## Verlag

Die Noten erscheinen bei der [Beispiel-Edition](https://example.com/composer-page). Noten und
Leihmaterial bitte über den Verlag anfragen.
```

**Press photos** (download link): put the file in `media/downloads/` (skipped by the size check), e.g. a ZIP of high-resolution
photos, and link to it with `/media/…`:

```markdown
<!-- lang: en -->
[Download press photos](/media/downloads/florian-wessel-press-photos.zip) (ZIP, 12 MB). Photo: Jane Doe

<!-- lang: de -->
[Pressefotos herunterladen](/media/downloads/florian-wessel-press-photos.zip) (ZIP, 12 MB). Foto: Jane Doe
```

- Keep download files **well under 100 MB** (see [Limits](#143-limits)). For large photo
  collections, a link to a cloud folder (e.g. Dropbox, Nextcloud) is better than a file in the
  repository.
- Press photos are deliberately large, so they are an exception to the size guidelines in
  [Images and media files](#14-images-and-media-files). Like all photos, re-save them first so
  they contain no GPS location data.
- The same works for a PDF, for example a longer biography:
  `[Biography (PDF)](/media/florian-wessel-bio.pdf)`.

**Other sections:** use the same pattern for education, memberships, recordings and so on.
Only the heading text and the content change.

---

## 11. Imprint and privacy policy

`pages/imprint.md` contains the **Impressum** (imprint), required by German law. It must state
the full name, a postal address where official documents can be delivered (no P.O. box), an
e-mail address and a second way to get in touch (usually a phone number). When it is published,
it's linked in the footer of every page.

**Showing and hiding the Impressum:** while its content is incomplete, the page is switched off.
In `pages/imprint.md` the line reads:

```yaml
permalink: false
```

To publish it, replace that line with:

```yaml
permalink: "/{{ language.code }}/imprint/"
```

The page then appears at `/en/imprint/` and `/de/imprint/`, and the footer link appears
automatically. Switching back to `permalink: false` removes both again.

Use the same language sections as everywhere else:

```markdown
---
layout: page.njk
title:
  en: Imprint
  de: Impressum
permalink: "/{{ language.code }}/imprint/"
---
<!-- lang: en -->
Florian Wessel\
Example Street 1\
10115 Berlin, Germany

<!-- lang: de -->
Florian Wessel\
Beispielstraße 1\
10115 Berlin
```

A **backslash `\` at the end of a line** keeps the line break (otherwise Markdown joins the
lines into one).

A **privacy policy** (Datenschutzerklärung) is also required. It should mention the hosting on
GitHub Pages (GitHub stores visitors' IP addresses in its logs) and the click-to-load
YouTube/Vimeo/SoundCloud players. It can be added as a section in the imprint, or as its own
page (ask the developer to add a new page).

---

## 12. Contact details and social links

Edit `_data/site.json`:

```json
{
  "name": "Florian Wessel",
  "email": "mail@example.com",
  "instagram": "https://www.instagram.com/your-account",
  "facebook": "",
  "youtube": "https://www.youtube.com/@your-channel",
  "vimeo": "",
  "soundcloud": "https://soundcloud.com/your-account"
}
```

- Links appear in the footer. **Empty quotes `""` hide** a link.
- Keep the quotes and commas exactly as shown (this file uses JSON format; every line except
  the last ends with a comma).
- `name` appears in the header, the browser tab and the footer.

---

## 13. Interface texts (menus, labels, buttons)

All fixed texts of the site (menu items, "Upcoming", "Details", the video privacy notice, the
site description for search engines…) are in `_data/i18n.yml`, once per language:

```yaml
strings:
  en:
    works: Works
    upcoming: Upcoming
    siteDescription: Florian Wessel is a composer based in Berlin. …
  de:
    works: Werke
    upcoming: Demnächst
    siteDescription: Florian Wessel ist Komponist und lebt in Berlin. …
```

- Change only the text **after** the colon. The names before the colon are used by the site.
- Texts in quotes with `{provider}` or `{policy}` contain placeholders. Keep them; the site
  fills them in (e.g. "YouTube").
- `siteDescription` is the short description shown by Google and other search engines.

The page titles of the Works, Complete list and Calendar pages are in
`pages/works.njk`, `pages/works-list.njk` and `pages/calendar.njk`:

```yaml
title:
  en: Works
  de: Werke
```

---

## 14. Images and media files

All images, audio files and short videos go into the `media/` folder. In the text files, you
refer to them by file name only: `image: night-machine.jpg` (not `media/night-machine.jpg`).

### Adding new photos: `npm run images`

Photos straight from a phone or camera are too big for the web and usually contain hidden
location data. One command prepares them for you:

1. Copy the original photos into the **`import/`** folder of the project. This folder is
   private: it is never published or committed.
2. In a terminal in the project folder, run:

   ```
   npm run images
   ```

   (Windows PowerShell: `npm.cmd run images`)

3. The command writes web-ready copies into `media/` and prints the new file names, e.g.:

   ```
   import/Foto Konzert 2025.jpg (5197×3712, 5.0 MB) → media/foto-konzert-2025.jpg (1600×1143, 312 KB)
   ```

4. Use the **new file name** in your content (`image:`, `gallery:`, `_data/home.yml`).
5. Preview, then commit and push as usual.

What the command does:

- shrinks the image to at most **1600 px** on its longest side (smaller images stay as they
  are),
- compresses photos to JPEG of **at most ~400 KB** (PNG graphics stay PNG; a PNG that would be
  too large, such as a photo or scan saved as PNG, is saved as JPEG instead),
- turns the image upright if the camera stored it sideways,
- removes **all hidden data**: GPS location, camera model, date taken,
- makes the file name web-safe: lowercase, umlauts written out (`ä` → `ae`), spaces become
  hyphens.

Existing files in `media/` are not overwritten. Add `--force` to replace them:
`npm run images -- --force`. You can rename the new file afterwards, e.g. to start with the
work's file name.

**iPhone photos (HEIC)** can't be converted by the command. Export them as JPEG first (on the
iPhone: share via Mail or AirDrop, or set **Settings → Camera → Formats → Most Compatible**).

### Automatic check before publishing

Every time the site is built (on every push to GitHub, and when you start the preview), all
images in `media/` are checked. The check fails if an image:

- is larger than **600 KB**,
- is wider or taller than **2400 px**,
- contains **GPS location data**, or
- is a **HEIC** file.

**On GitHub**, a failed check stops the publication: the **Actions** run shows a red cross and
the live site stays on the previous version. GitHub also e-mails a notification. Open the
failed run → **build** to see which file is affected and what to do:

```
✖ Media check failed: 1 file(s) in media/ are not web-ready.

  media/big-photo.jpg  4.9 MB (max 600 KB) · 4032×3024 px (max 2400) · contains GPS location

To fix:
  1. Move the original file(s) from media/ into import/
  2. Run:  npm run images      (Windows PowerShell: npm.cmd run images)
  3. Use the new file name(s) it prints in your content, then commit and push again.
```

**In the local preview**, the same message appears as a warning, and the preview still starts.

Files that are deliberately large (for example a ZIP of high-resolution press photos) go into
**`media/downloads/`**, which the check skips.

### 14.1 File names

- Lowercase letters, numbers and hyphens: `night-machine-2.jpg`.
- No spaces, no umlauts or ß, no special characters.
- Start with the work's file name so images are easy to find.
- File names are case-sensitive on the website: `Photo.JPG` and `photo.jpg` are different
  files.

### 14.2 Recommended sizes

| Use | Format | Size |
|---|---|---|
| Home page photo | JPEG | 1600 px wide, under ~400 KB, subject near the centre |
| Work main image and gallery | JPEG (PNG only for graphics) | 1600 px wide, under ~400 KB |
| Portrait | JPEG | about 800 × 1000 px (portrait format) |
| Audio excerpt | MP3 | a few MB |
| Video excerpt | MP4 (H.264), 720p | 30–90 seconds, about 10–30 MB |

`npm run images` produces these sizes automatically (see
[Adding new photos](#adding-new-photos-npm-run-images)). If you prepare images some other way,
for example to upload them directly on github.com, keep to these sizes yourself: large files
make the site slow, stay in the repository history forever, and fail the
[automatic check](#automatic-check-before-publishing).

**Location data (privacy):** phone photos usually contain the **GPS position** where they were
taken, hidden inside the file. `npm run images` removes it. If you upload photos any other
way, remove it **before** uploading, because everything in the repository is public and stays
in its history forever:

- Windows: right-click the file → **Properties** → **Details** → **Remove Properties and
  Personal Information** → "Create a copy with all possible properties removed".
- iPhone: when sharing, tap **Options** and switch off **Location**.
- Mac: in Preview, **Tools → Show Inspector → GPS tab → Remove Location Info**.

### 14.3 Limits

- Each file must be **under 100 MB** (a hard limit of GitHub).
- The whole site should stay **under 1 GB**.
- Avoid replacing large files often: every version stays in the history.

### 14.4 Accessibility

Images of works get their description automatically from the work's title. For the home page
photo, always write a meaningful `alt` text in `_data/home.yml`.

---

## 15. Publishing and checking your changes

### 15.1 Before publishing

- Check the change in the local preview (`npm start` → http://localhost:8080/), in **both
  languages** (use the EN · DE switch).
- Look at the terminal for **warnings** (`[i18n] …`) or errors.

### 15.2 Publishing

Save the change to GitHub (commit and push, or "Commit changes" on github.com). GitHub then
builds and publishes the site automatically.

### 15.3 Checking that it worked

1. On GitHub, open the repository → **Actions**. The latest run shows a **green tick** when
   the site was published, or a **red cross** if something went wrong.
2. Open the website and reload. If you still see the old version, force a reload with
   **Ctrl+F5** (Mac: Cmd+Shift+R).

### 15.4 Automatic date sorting

You never need to move events from "upcoming" to "past" yourself:

- **In the browser:** every time someone opens a page, the site compares each event with
  today's date and sorts it into "upcoming" or "past". This always works, even if the site
  hasn't been changed for months.
- **Nightly rebuild (backup):** GitHub also rebuilds the site every night, so the sorting is
  correct even for the rare visitor whose browser has JavaScript turned off.

GitHub pauses scheduled nightly rebuilds after **60 days without any change** to the
repository, and sends an e-mail warning first. That's harmless, because the browser still
sorts the dates correctly. To switch the nightly rebuild back on, make any change, or open
**Actions** → **Deploy to GitHub Pages** and click **Enable workflow** / **Run workflow**.

**To test** how the dates will look on another day, add `?today=YYYY-MM-DD` to a page address,
e.g. `florianwessel.eu/en/calendar/?today=2027-06-01`.

### 15.5 Search engines (Google)

**What the site does automatically.** You don't have to do anything for these:

- A **sitemap** (`florianwessel.eu/sitemap.xml`) lists every page in both languages, so search engines find them all.
- Every page gets a **description** for the search results and link previews. For a work it is made from the title, instrumentation, year and the first sentence of the text (poems and quotations are skipped). You can write your own with the `description` setting (see [All work settings](#72-all-work-settings)).
- When a link to the site is shared (chat, social media), a **preview** with a picture appears: the work's main image, or the home page photo.
- The **dates** in the calendar are published in a form Google understands, so concerts can appear in search results.
- A small **"FW" icon** appears in the browser tab.

To check a link preview, paste a page link (for example a work page) into a chat app such as WhatsApp or Signal and look at the preview. Previews are cached, so a changed image may show up later.

**One-time setup: Google Search Console.** This tells Google that the site is yours and shows how people find it. It is free.

1. Go to **search.google.com/search-console** and sign in with a Google account.
2. Click **Add property** → choose **Domain** → enter `florianwessel.eu` → **Continue**.
3. Google shows a **TXT record** (a line of text starting with `google-site-verification=`). Copy it.
4. Log in at **Netim** (the domain provider) and open the **DNS zone** of florianwessel.eu. Add a new record next to the existing ones: type **TXT**, name **@** (or leave it empty), value: the copied text. Save.
5. Back in Search Console click **Verify**. If it doesn't work right away, wait a few minutes (sometimes hours) and try again.
6. In the left menu open **Sitemaps**, enter `sitemap.xml` and click **Submit**.

It can take **days to a few weeks** until the pages show up on Google. That is normal.

**Optional: Bing.** In **Bing Webmaster Tools** (bing.com/webmasters) you can import the site directly from Search Console with one click.

---

## 16. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Red cross in **Actions** with "Media check failed" | An image in `media/` is too large, contains GPS data or is HEIC. Follow the steps printed in the log (see [Automatic check before publishing](#automatic-check-before-publishing)) |
| Red cross in **Actions**, site not updated | Usually a typo in a front matter or `.yml` file. Open the failed run → **build** to see the file and line. Check indentation, colons and quotes (see [Front matter](#5-front-matter-the-settings-at-the-top-of-a-file)) |
| Text with a colon breaks the build | Put the value in quotes: `title: "Part 1: Night"` |
| German page shows English text | The German translation is missing. Look for an `[i18n]` warning naming the file (see [Missing translations](#63-missing-translations)) |
| Image doesn't appear | File name doesn't match exactly (check upper/lower case and the extension `.jpg` vs `.jpeg`), or the file isn't in `media/` |
| Work doesn't appear on the Works page | It needs `featured: true`. It's always in the Complete list |
| Event shows a plain name instead of a link | The entry in `works:` doesn't match a work's file name exactly (without `.md`) |
| Event is listed as past/upcoming incorrectly | Check the date format `YYYY-MM-DD`. Make sure the visitor's computer clock is correct (the browser uses it) |
| Video shows no player | Use a supported link (see [Video examples](#81-video-examples)) |
| Old version still visible | Wait two minutes after the green tick, then Ctrl+F5 |

---

## 17. Templates to copy

### 17.1 Work

```markdown
---
title: Title of the Work
year: 2027
duration: 15'
featured: true
image: title-of-the-work.jpg
gallery: [title-of-the-work-1.jpg, title-of-the-work-2.jpg]
video: https://vimeo.com/123456789
# audio: https://soundcloud.com/artist/track
instrumentation:
  en: for string quartet and electronics
  de: für Streichquartett und Elektronik
credit:
  en: Commissioned by …
  de: Auftragswerk von …
---
<!-- lang: en -->
English description. First paragraph…

Second paragraph…

<!-- lang: de -->
Deutsche Beschreibung. Erster Absatz…

Zweiter Absatz…
```

### 17.2 Minimal work (complete list only)

```markdown
---
title: Early Piece
year: 2015
duration: 8'
instrumentation:
  en: for piano
  de: für Klavier
---
```

### 17.3 Calendar event

```yaml
- date: 2027-03-14
  time: "20:00"
  works: [title-of-the-work]
  note: { en: premiere, de: Uraufführung }
  performers: Ensemble X
  venue: Example Hall
  city: Berlin
  country: { en: Germany, de: Deutschland }
  link: https://example.com
```

### 17.4 Home page photo

```yaml
hero:
  - src: new-photo.jpg
    alt:
      en: Short description of the photo
      de: Kurze Beschreibung des Fotos
```
