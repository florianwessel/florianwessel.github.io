# Design system

The visual rules of the site. All values live as CSS custom properties in `:root` of
`css/style.css`. Components use the **semantic tokens** described here, never raw
px/rem values.

## Principles

- **Calm and editorial.** Images and video carry the visual weight; text stays quiet.
- **Restrained type, generous whitespace.** Small sizes, short line lengths (`--measure: 65ch`),
  line height 1.7 for body text, large gaps between sections.
- **Proximity communicates structure.** Related things sit close together; unrelated things
  are clearly separated (see [Spacing](#spacing)).
- **Fluid, not breakpoint-driven.** Type and space scale smoothly between a 360px and a
  1240px viewport using `clamp()` (Utopia method). Breakpoints are only used to change layout
  (e.g. columns → single column).
- **Light by default, automatic dark mode** via `prefers-color-scheme`.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#fafaf8` | `#111110` | Page background |
| `--surface` | `#f0efeb` | `#1c1c1a` | Image placeholders, embed facades, video background |
| `--text` | `#161616` | `#ebebe8` | Primary text |
| `--text-muted` | `#6b6b67` | `#9b9b96` | Meta information, labels, secondary lines |
| `--border` | `#e3e2dd` | `#2d2d2a` | Hairlines, link underlines |
| `--accent` | `#3046c5` | `#9aa8ff` | Link hover, current nav item, focus outline |

Rules: one accent colour only, used sparingly. No shadows or gradients in the UI. Focus
outlines are always visible (`:focus-visible`, 2px accent).

## Typography

### Font

**Instrument Sans** (SIL Open Font License), self-hosted from
`@fontsource-variable/instrument-sans`: variable weight 400–700, normal and italic, latin
subset (covers German umlauts and ß). Files are copied to `/fonts/` at build time; the
normal style is preloaded in `<head>`. No third-party font services (GDPR).

Weights in use: 400 (body), 450–475 (labels, headings), 500 (brand, titles of items). Never
bold caps.

### Type scale

One base size and one ratio, fluid between 360px and 1240px viewports:
16px at ratio 1.2 (minor third) → 17px at ratio 1.25 (major third).
Values generated with the [Utopia type calculator](https://utopia.fyi/type/calculator).

| Step | 360px → 1240px |
|---|---|
| `--step--2` | 12 → 12.5px |
| `--step--1` | 13.3 → 13.6px |
| `--step-0` | 16 → 17px |
| `--step-1` | 19.2 → 21.3px |
| `--step-2` | 23 → 26.6px |
| `--step-3` | 27.6 → 33.2px |
| `--step-4` | 33.2 → 41.5px (reserved) |

### Type roles

Components use role tokens only:

| Role token | Step | Use |
|---|---|---|
| `--text-brand` | 3 | Site name in the header: **the largest text on every page** |
| `--text-title` | 2 | Page and work titles (h1) |
| `--text-lead` | 1 | Intro paragraph |
| `--text-body` | 0 | Running text |
| `--text-nav` | 0 | Header navigation (**never smaller than body text**) |
| `--text-meta` | −1 | Dates, performers, captions, footer |
| `--text-label` | −2 | Small uppercase section labels (letter-spacing .08em, muted) |

Supporting tokens: `--lh-body: 1.7`, `--lh-tight: 1.15` (headings), `--lh-brand: 1.1`,
`--tracking-tight: -0.015em` (titles), `--tracking-brand: -0.02em`. Dates and times use
tabular figures (`font-variant-numeric: tabular-nums`).

**To change sizing:** remap a role to another step, or regenerate the steps. Never add a raw
font size.

## Spacing

### Space scale

Fluid, derived from type step 0 (16 → 17px), generated with the
[Utopia space calculator](https://utopia.fyi/space/calculator/).

| Step | Multiplier | 360px → 1240px |
|---|---|---|
| `--space-3xs` | .25 | 4 → 4.25px |
| `--space-2xs` | .5 | 8 → 8.5px |
| `--space-xs` | .75 | 12 → 12.75px |
| `--space-s` | 1 | 16 → 17px |
| `--space-m` | 1.5 | 24 → 25.5px |
| `--space-l` | 2 | 32 → 34px |
| `--space-xl` | 3 | 48 → 51px |
| `--space-2xl` | 4 | 64 → 68px |
| `--space-3xl` | 6 | 96 → 102px |
| `--space-4xl` | 8 | 128 → 136px |

**One-up pairs** grow more strongly with viewport width, for layout-level gaps:
`--space-s-m` (16 → 25.5px), `--space-m-l` (24 → 34px), `--space-l-xl` (32 → 51px),
`--space-xl-2xl` (48 → 68px), `--space-2xl-3xl` (64 → 102px), `--space-3xl-4xl` (96 → 136px).

### Semantic spacing tokens

Named by the **relationship** between elements:

| Token | Maps to | Use |
|---|---|---|
| `--space-related` | 2xs | Lines within one item: title → meta, date → time |
| `--space-label` | xs | Small label → its content |
| `--space-stack` | s | Paragraphs, list items |
| `--space-heading` | s-m | Page/work title → the content it introduces |
| `--space-component` | l-xl | Between blocks inside a section (text → video, grid rows) |
| `--space-subsection` | xl-2xl | Before a subheading inside a page |
| `--space-columns` | xl-2xl | Gap between major columns (text/portrait, meta/content) |
| `--space-gutter` | m-l | Grid gutters (work cards) |
| `--space-section` | 2xl-3xl | Between sections; hero → page title |
| `--space-page-top` | xl-2xl | Header → first content |
| `--space-page-bottom` | 3xl-4xl | Last content → footer |

### Rules

- **Proximity rule:** the space *before* a heading is at least **2×** the space *after* it,
  so every heading clearly belongs to the content below it.
- Use a semantic token for every margin, padding and gap. Raw steps are allowed only for
  small component internals (e.g. inside the embed facade).
- Prefer space over dividers; add a hairline only where spacing alone doesn't group clearly
  (e.g. event rows).

## Layout

| Token | Value | Use |
|---|---|---|
| `--max-width` | 1200px | Content container (header, main, footer) |
| `--gutter` | `clamp(1.25rem, 5vw, 4rem)` | Container side padding |
| `--measure` | 65ch | Maximum line length of running text |
| `--radius` | 2px | Images, embeds (nearly square corners) |

- Everything, including the home page hero image, stays within the container. No full-bleed
  elements.
- `scrollbar-gutter: stable` on `html` keeps the page width identical on scrolling and
  non-scrolling pages.
- Layout breakpoints: 760px (event rows and work detail go single-column), 900px (info page
  portrait moves beside the text), 1000px (gallery 2 → 3 columns).

## Components

| Component | Notes |
|---|---|
| **Header** | Wide (≥ 48em): one line: brand left (`--text-brand`), nav and EN · DE switcher right, on one baseline. Narrow: two designed rows (CSS grid areas, no automatic wrapping): brand + switcher on row 1, nav left-aligned on row 2. Brand never breaks. Current section: accent colour + `aria-current`. |
| **Hero** (home) | First entry of the `hero` list in `_data/home.yml`. Container width, 16:9 on desktop, 4:3 on phones, `object-position: 50% 55%`, loaded with high priority. Ready to become a carousel. |
| **Info layout** | Page title above; intro + sections left, portrait (240px, 4:5) right, top-aligned with the intro text. |
| **Work card** | 4:3 image, caption *below* the image (title, then "year · instrumentation" muted). Slight zoom on hover. |
| **Work detail** | 16:9 hero image → title → meta sidebar (`<dl>`) + description column → video/audio → gallery → performances. |
| **Event row** | Date (+ time) · work(s) with optional note + performers · venue + city/country · optional "Details ↗". Hairline separators. Used on the calendar, the home page and work pages. Upcoming/past is split at build time and re-checked in the browser against today's date (Europe/Berlin), so it stays correct without rebuilds; `?today=YYYY-MM-DD` simulates a date for testing. |
| **Quotation** (prose) | `blockquote`: indented by `--space-m` with a 1px `--border` line on the left; author in `<cite>` at `--text-meta`, muted. Used for poems and quotes in program notes. A `---` divider renders as a short hairline (`--space-2xl` wide). |
| **Embed facade** | Click-to-load placeholder for YouTube/Vimeo/SoundCloud (GDPR): surface background, dimmed local work image, play button, provider privacy note and fallback link. |
| **Language switcher** | "EN · DE" in the header (after the nav, `--space-m` away) and in the footer. `--text-meta`, `--text-muted`, gap `--space-2xs`, baseline-aligned. Current language: plain `--text` span with `aria-current="true"`; others are links with `lang`/`hreflang`/`data-lang` and a `title` with the language name. |
| **Favicon** | Letters "FW" in Instrument Sans 500, `#fafaf8` on `#161616`, rounded corners (~18%), solid background so it works on light and dark tabs. Generated by `scripts/build-favicon.mjs` into `assets/icons/`. |
| **Footer** | Hairline top border. Wide (≥ 48em): one line: nav, contact (social links, only non-empty ones, and e-mail) on the left; EN · DE switcher and legal (imprint link only when published, copyright) on the right. Narrow: three designed rows: nav / contact / switcher left + legal right. |

## Motion

Only subtle transitions (link colour .2s, card image zoom 400ms). All motion is disabled
under `prefers-reduced-motion: reduce`.
