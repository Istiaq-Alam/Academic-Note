# Design System — NDUB CSE-20 Academic Notes

This document describes the visual and interaction system already used by the site. It is a reference for future changes, not a redesign brief. The guiding rule is **preserve the archive**: new features should inherit these tokens and patterns instead of introducing a second visual language.

---

## 1. Design direction

**A dark academic archive built around folders.**

- The page should feel like a well-kept study drive: dense, scannable, and familiar to students.
- The folder metaphor is the main interaction. Tiles open a focused file dialog; the page itself stays calm behind it.
- Surfaces are dark and layered. Accent colour is reserved for navigation, focus, and the things a student is looking for.
- Content is the decoration. There are no marketing illustrations, oversized hero images, or ornamental gradients in the content area.
- Motion is short and functional: lift on hover, unfold on open, fade on state changes.

---

## 2. Colour

### Core palette

| Token           | Value                       | Use                                                         |
| --------------- | --------------------------- | ----------------------------------------------------------- |
| `--bg-dark`     | `#1e1e2e`                   | Page background, header, dialog backdrop base               |
| `--bg-card`     | `#2a2a3d`                   | Info cards, routine wrapper                                 |
| `--bg-section`  | `#22223a`                   | Section background token                                    |
| `--accent`      | `#ffd369`                   | Primary headings, logo title, focus highlights              |
| `--blue`        | `#4b8bff`                   | Links, nav hover, folder arrows, primary interactive accent |
| `--blue-dark`   | `#3a74d8`                   | Hover/pressed blue where a deeper tone is needed            |
| `--text-light`  | `#eee`                      | Primary text                                                |
| `--text-muted`  | `#aaa`                      | Secondary text, metadata, descriptions                      |
| `--border`      | `rgba(255, 255, 255, 0.07)` | Card dividers, subtle outlines                              |
| `--folder`      | `#7cc4f2`                   | Folder illustration, folder labels, active view icon        |
| `--folder-deep` | `#4f9bd6`                   | Folder back panel                                           |
| `--folder-pale` | `#d7ecff`                   | Folder paper                                                |
| `--folder-ink`  | `#16202e`                   | Text on light file cards                                    |

### Routine palette

The timetable intentionally keeps its original light-paper look inside the dark page.

| Token     | Value        | Use                                        |
| --------- | ------------ | ------------------------------------------ |
| `#ffffff` | White        | Routine wrapper, table cells, header block |
| `#1f4fff` | Strong blue  | Routine borders, headings, countdown       |
| `#f2a400` | Amber        | University name highlight                  |
| `#c65a12` | Burnt orange | Lunch break, “CHILL” cells                 |
| `#d5fbff` | Pale cyan    | Today column                               |
| `#eaf0ff` | Pale blue    | Active class cell                          |

### File-type colours

File cards carry a type accent on the top border and icon.

| Type          | Accent    | Tint      |
| ------------- | --------- | --------- |
| PDF           | `#c0392b` | `#fdeeee` |
| Image         | `#7c3aed` | `#f3ecff` |
| Markdown      | `#1d4ed8` | `#e9efff` |
| Archive       | `#9a5b00` | `#fff3e0` |
| Word/document | `#2b579a` | `#e8f0fb` |
| External link | `#0b7285` | `#e6f6f9` |
| YouTube       | `#c1121f` | `#ffecee` |
| Code          | `#157347` | `#e9f7ef` |

### Folder dialog surfaces

| Surface             | Value                                    |
| ------------------- | ---------------------------------------- |
| Dialog panel / body | `#23233a`                                |
| Dialog border       | `rgba(124, 196, 242, 0.28)`              |
| Backdrop            | `rgba(8, 10, 18, 0.76)` with `blur(6px)` |
| Dialog shadow       | `0 28px 80px rgba(0, 0, 0, 0.62)`        |

Do not introduce purple gradients, glassy blobs, or a new accent hue. Blue and warm yellow already carry the identity.

---

## 3. Typography

| Role      | Family                                                        | Notes                                                 |
| --------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| Page body | `"Times New Roman", serif`                                    | Academic, document-like default for running text      |
| UI        | `"Segoe UI", "Manrope", system-ui, -apple-system, sans-serif` | Headers, folder names, file metadata, badges, buttons |
| Code      | `"SFMono-Regular", Consolas, "Liberation Mono", monospace`    | Previews, code blocks, raw source                     |

### Scale in use

- Site title: `1.5em`, bold, yellow.
- Section heading (`h2`): browser default size inside the page; yellow `#ffd369`.
- Info-card heading: `1.2rem`, weight `800`, yellow, bottom border.
- Folder name: `0.82rem`, weight `600`, line-height `1.3`.
- Folder metadata: `0.68rem`, weight `500`, muted.
- File name: `0.8rem`, weight `600`, clamped to two lines.
- File metadata: `0.66rem`, muted, single line with ellipsis.
- Type badge: `0.58rem`, weight `700`, uppercase, white on the type accent.
- Routine table: `18px`; headers `22px`.

Long names must wrap with `overflow-wrap: anywhere`, not clip or overflow.

---

## 4. Spacing, radius, elevation

The site uses a small, practical spacing set: `4`, `6`, `8`, `10`, `14`, `20`, `24`, `28`, `32`, `40`, `60` pixels.

| Token               | Value              | Use                                |
| ------------------- | ------------------ | ---------------------------------- |
| `--radius`          | `10px`             | Info cards, sections               |
| Folder tile         | `12px`             | Tile hover surface                 |
| Folder dialog panel | `0 18px 18px 18px` | Folder tab shape                   |
| File card           | `10px`             | File surface                       |
| Small controls      | `6px–8px`          | Nav links, summaries, view buttons |

Shadows are dark and soft. Cards lift by `translateY(-2px)` to `-3px`; they do not glow.

---

## 5. Layout

### Main page

- **Desktop-first**: `body` has `min-width: 1024px` and allows horizontal scrolling. This is intentional; the timetable and folder grid are designed for a wide study screen.
- Header is sticky, full-width, with a centered `header-container` and horizontally scrollable navigation.
- Content column: `max-width: 1290px`, `margin: 0 auto`, `padding: 20px 20px 60px`.
- Section rows use flexbox with `gap: 10px`, centered, `30px` side margins.
- Info cards: `flex: 1`, `min-width: 300px`, `28px 26px` padding.

### Routine

- The timetable sits in a white `.wrapper1` inside the dark page.
- `.table-container` owns horizontal scrolling.
- Table uses `table-layout: fixed`, `border-collapse: collapse`, and blue `2px` borders.
- Today’s column gets `.today`; the current class gets `.active-class` plus a live countdown.

### Folder grid

- CSS grid: `repeat(auto-fill, minmax(122px, 1fr))`.
- Gap: `8px 4px`.
- Each tile is a real `<button>` with `aria-haspopup="dialog"`.

### Folder dialog

- Width: `min(1040px, calc(100vw - 32px))`.
- Max height: `calc(100dvh - 32px)`.
- Head is sticky; body scrolls independently with `overscroll-behavior: contain`.
- File grid: `repeat(auto-fill, minmax(168px, 1fr))`, `16px` gap, `22px 24px 26px` padding.
- List view is a single column with a compact horizontal card layout.

---

## 6. Components

### Header

- Logo `50×50`, site title in yellow, nav links muted with a blue hover pill.
- Nav is a set of anchor links: Routine, Lectures, Lab Reports, Books, Archive.

### Welcome banner

- Dark radial gradient with two very subtle colour pools.
- Centered muted text; the italic aside is slightly yellow-tinted.
- No call-to-action button.

### Section label

- Small blue pill, uppercase, wide tracking.
- Used sparingly for section context, not for every heading.

### Info card

- `--bg-card` surface, `--border` outline, `--radius`.
- Heading is yellow with a divider underneath.
- Description is muted and slightly smaller than body text.

### Details / summary

- The semantic source of truth for every folder list.
- Summary is a flex row with a small blue triangle that rotates 90° when open.
- Open state gets a blue tint and bottom corners collapse into the list.
- Lists inside details use a darker inset surface and compact rows.
- JavaScript hides these lists and mirrors them as folder tiles; they remain the no-JS fallback.

### Folder tile

Anatomy, top to bottom:

1. Folder SVG art: back panel, paper, front panel, shadow.
2. Folder name.
3. Metadata: course code and file count, or just file count.

Hover behaviour:

- Tile lifts `2px`.
- Paper slides up and fades in.
- Front panel compresses vertically (`scaleY(0.9)`).
- Shadow widens slightly and fades.
- Border becomes folder-blue at low opacity.

Focus uses a visible yellow outline. There is no colour-only state.

### File card

- Entire card is an `<a>` opening in a new tab.
- Top border and tint are driven by `data-type`.
- Thumbnail area is `4 / 3` with a generated preview:
  - PDF: first-page canvas via PDF.js.
  - Image: the image itself.
  - Text/Markdown: fetched text preview.
  - YouTube: thumbnail plus play badge.
  - Link: miniature browser chrome.
  - Fallback: paper sheet with file icon and extension.
- File name clamps to two lines; metadata is a type badge plus “Local file” or “External link”.
- Markdown and `.txt` cards route to `Assets/markdown.html`; every other card opens the file directly.

### Folder dialog

- Tab-shaped label above the panel reads “Folder”.
- Eyebrow kicker shows course code or section context.
- Title is the folder name; meta shows the file count.
- Grid/list toggle uses pressed state (`aria-pressed`).
- Close button is a 44×44 target with a clear focus ring.
- Empty state is a single centered message.

### Document reader (`Assets/markdown.html`)

A separate reading surface that inherits the same palette.

- Top bar: logo, site name, “Document Reader” subtitle, “Back to notes”.
- Document meta: decoded file path, “Open raw file”, and a “Copy Markdown” / “Copy Text” button.
- Copy button copies the raw source. It switches to a green “Copied” state for 1.8 seconds; a denied clipboard permission shows “Copy failed” instead.
- A leading YAML front-matter block (`--- … ---`) is stripped before Markdown rendering.
- Plain `.txt` files bypass Markdown parsing and are shown in a `pre` panel with `white-space: pre-wrap`, `overflow-wrap: anywhere`, and a four-space tab width. The panel uses a near-black background, a 10px radius, and 1.72 line height.
- Reading card: `max-width: 1020px` shell, `#23233a` document surface, `44px 52px` padding.
- Body uses Times New Roman for reading; headings use the UI font.
- `h1` is yellow with a divider; `h2` is white with a divider; `h3` is white.
- Links use `#7db3ff`; inline code is warm yellow on a subtle raised surface.
- Code blocks are `#161622` with a 10px radius and horizontal scrolling.
- Tables use blue-tinted headers and visible row separators.
- Blockquotes use a 3px blue left border and a blue-tinted background.
- Images are centered, fluid, and rounded.
- Loading and error states use a dashed blue or red panel with plain-language text.
- Mobile breakpoint at `720px`: reduced padding, smaller `h1`, horizontally scrollable tables.
- The copy button stays in the meta row and wraps below the file path on narrow screens.

---

## 7. Motion

| Interaction     | Motion                                 |
| --------------- | -------------------------------------- |
| Tile hover      | `transform` and background, `0.24s`    |
| Folder paper    | opacity/translate, `0.28s–0.32s`       |
| Folder open     | `folderUnfold` `0.34s`                 |
| Folder close    | `folderFold` `0.16s`                   |
| File card hover | lift `3px`, `0.3s`                     |
| Thumbnail zoom  | `scale(1.025)`, `0.5s`                 |
| Dialog backdrop | fade in `0.24s`                        |
| Active class    | `pulse` 2s infinite (routine only)     |
| Lunch break     | `lunchGlow` 3s infinite (routine only) |

Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for most UI motion.

`prefers-reduced-motion: reduce` collapses all animation and transition durations to `0.01ms`. Do not remove this block.

---

## 8. Accessibility

- Every folder tile and view toggle is a real button with an accessible name.
- The dialog uses `showModal()`, `aria-labelledby`, `aria-describedby`, Escape handling, backdrop click, and focus restoration to the tile that opened it.
- File cards include an `aria-label` naming the file, its type, and that it opens in a new tab.
- Focus-visible outlines are yellow (`--accent`) with a 2–3px offset.
- Folder tiles and close controls meet the 44px touch target guidance.
- The page must keep browser zoom enabled; do not reintroduce `user-scalable=no` or `maximum-scale=1`.
- Decorative SVG and preview art use `aria-hidden="true"`.
- The document reader has a skip link, a live loading/error region, and semantic headings. Plain text is exposed as preformatted content.
- Text is never communicated by colour alone; icons and labels accompany file types and states.

---

## 9. Responsive behaviour

- The archive is desktop-first by design (`min-width: 1024px` on `body`).
- Header and routine table scroll horizontally on narrow screens instead of crushing columns.
- Folder dialog width and height are viewport-clamped so it never overflows.
- Folder grid and file grid reflow with `auto-fill`.
- The document reader is fully responsive down to phone widths; its top bar, document padding, and tables adapt at `720px`.
- Do not replace the desktop-first archive with a generic mobile card stack without an explicit redesign request.

---

## 10. Content and naming conventions

- Use the course code plus title in hand-written summaries: `CSE4203 : Computer Graphics`.
- Keep file labels readable. The auto-indexer uses the exact filename; hand-written entries may use a friendlier label.
- Folder names come from directory names. Preserve existing spelling, including `Alogithm Analysis Design` and `Architechture`, because links and scanner mappings depend on them.
- Use sentence case for UI copy. Avoid exclamation marks and marketing language.
- Empty states explain what to do next in one sentence.

---

## 11. Do / do not

**Do**

- Reuse the existing CSS variables and component classes.
- Keep `<details><summary><ol><li><a>` as the no-JS source of truth.
- Add new file types through the existing `data-type` and icon system.
- Test generated links with spaces, `&`, `#`, and apostrophes in filenames.
- Keep the document reader on the same dark palette and typographic hierarchy.

**Do not**

- Add a second accent colour, gradient headline, or glossy card style.
- Rewrite hand-written labels or external links during auto-indexing.
- Remove the routine’s light-paper treatment.
- Replace the folder dialog with a generic modal without the folder-tab silhouette.
- Add a heavy framework or build step to a static site that currently has none.

---

## 12. Implementation map

| Concern                         | Location                                            |
| ------------------------------- | --------------------------------------------------- |
| Page tokens, layout, components | `index.html` `<style>` block                        |
| Timeline/countdown              | `index.html` inline script                          |
| Folder tiles, dialog, previews  | `index.html` inline FILE MANAGER script             |
| Auto-indexing                   | `.github/scripts/update-files.js`                   |
| CI indexing workflow            | `.github/workflows/auto-index.yml`                  |
| Document reading experience     | `Assets/markdown.html`                              |
| Legacy/experimental assets      | `Assets/`, `old.html` (not loaded by the live page) |

When a future change needs a new token, add it to `:root` and to this document in the same change.
