# NDUB CSE-20 Academic Notes

A static academic library for Notre Dame University Bangladesh CSE-20 students. It collects class lectures, lab reports, assignments, cheat sheets, books, previous-course notes, and presentations in one dark, folder-based interface.

**Live site:** <https://academic-note.vercel.app>

---

## Contents

- [What the site does](#what-the-site-does)
- [Architecture](#architecture)
- [Repository map](#repository-map)
- [How notes are organised](#how-notes-are-organised)
- [File manager](#file-manager)
- [File-Indexer: automatic indexing](#file-indexer-automatic-indexing)
- [Document reader](#document-reader)
- [Running locally](#running-locally)
- [Adding or removing notes](#adding-or-removing-notes)
- [Deployment](#deployment)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Limitations](#limitations)
- [Documentation](#documentation)

---

## What the site does

- **Class routine** for CSE-20, Spring 2026, with today’s column highlighted and a live countdown for the current class.
- **Class lectures** grouped by course code, including PDFs, videos, and GitHub lab resources.
- **Lab reports** for current and previous lab courses.
- **Assignments and hand notes**.
- **Resources**: cheat sheets, notebooks, research papers, and thesis material.
- **Books** by subject, plus `NotesForProfessionals` references.
- **Archive** of previous courses and presentations.
- **Folder dialog** with grid/list views and rich previews for PDFs, images, text, Markdown, links, and YouTube.
- **Document reader** for local `.md` notes and `.txt` files.
- **No backend, no database, no build step.** Everything is static HTML, CSS, and JavaScript.

---

## Architecture

```text
GitHub repository
   ├── index.html                  # the whole academic site (markup + CSS + JS)
   ├── Assets/markdown.html        # same-origin document reader
   ├── note folders                # CSE Class Notes/, Lab Reports/, Books/, Resource/, Presentation/
   │
   ├── .github/scripts/update-files.js
   │      └── scans note folders and updates the static lists in index.html
   │
   └── .github/workflows/auto-index.yml
          └── runs File-Indexer on pushes, commits the updated index.html
```

The site is deliberately dependency-free at runtime except for CDN libraries already used for icons, PDF previews, and the document reader. There is no package manifest, bundler, or server code.

### Two layers of navigation

1. **Static HTML lists** inside each `section.info-card`:

   ```html
   <details>
     <summary>CSE4203 : Computer Graphics</summary>
     <ol>
       <li>
         <a href="CSE Class Notes/Computer Graphics/...pdf" target="_blank"
           >...</a
         >
       </li>
     </ol>
   </details>
   ```

   These are the source of truth and the no-JavaScript fallback.

2. **JavaScript file manager** that:
   - reads each `details` block,
   - creates a folder tile,
   - hides the original list,
   - opens the folder contents in a `<dialog>` with preview cards.

This means new entries only need to be added to the `<details>` lists. They automatically become folder tiles on the next page load.

---

## Repository map

| Path                               | Purpose                                                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                       | The entire academic site: markup, CSS, routine logic, and file manager.                                                    |
| `Assets/markdown.html`             | Document reading page. Loads `?file=<path>` and renders Markdown or plain text.                                            |
| `.github/scripts/update-files.js`  | Zero-dependency indexer. Scans note folders, adds missing files, removes stale links.                                      |
| `.github/workflows/auto-index.yml` | GitHub Actions workflow named **File-Indexer**.                                                                            |
| `CSE Class Notes/`                 | Course notes and slides for every semester.                                                                                |
| `Lab Reports/`                     | Lab reports, cover pages, templates, and lab task material.                                                                |
| `Assignment/`                      | Assignment PDFs collected from every course, shown in Assessment & Notes.                                                  |
| `Internship/`                      | Internship report template and its parameters, shown in Assessment & Notes.                                                |
| `Books/`                           | Subject books and reference PDFs.                                                                                          |
| `Resource/`                        | Cheat sheets, notebooks, research papers, thesis material.                                                                 |
| `Presentation/`                    | Presentation decks and project material.                                                                                   |
| `Routine/`                         | Source routine PDFs, DOCX files, and HTML schedules. The visible routine is the table in `index.html`.                     |
| `404.html`                         | Static not-found page.                                                                                                     |
| `site.webmanifest`                 | PWA manifest.                                                                                                              |
| `old.html`                         | Legacy page kept for reference; not linked from the live site.                                                             |
| `Assets/`                          | Document reader plus legacy source files and misc assets. `style.css` and `script.js` here are not loaded by `index.html`. |
| `DESIGN.md`                        | Design system and interaction reference.                                                                                   |

---

## How notes are organised

| Page section       | Source folders                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| Class Lectures     | only the current-semester folders listed in `CLASS_LECTURE_FOLDERS` (`CSE4203`–`CSE4218`)         |
| Lab Reports        | immediate subfolders of `Lab Reports/`                                                          |
| Assessment & Notes | `Assignment/` and `Internship/` (one tile each), plus the hand-written Hand notes Drawer         |
| Resource           | immediate subfolders of `Resource/`, plus loose files in its root                               |
| Books              | immediate subfolders of `Books/`, top-level books, and `CSE Class Notes/Competitive Programming/` |
| Archive            | every other `CSE Class Notes/` subfolder, plus `Presentation/`                                   |

Folder mapping lives in the `buildSections()` function in `.github/scripts/update-files.js`. A new folder in `CSE Class Notes/` appears in Archive on the next File-Indexer run; promote it to Class Lectures by adding it to `CLASS_LECTURE_FOLDERS`. Folders under `Lab Reports/`, `Resource/`, `Books/`, `Assignment/` and `Internship/` appear in their own sections. Every folder tile group is sorted alphabetically on each run, and writing `CODE : Name` into a `<summary>` sets a course code for that tile.

`Routine/` is intentionally not indexed as folder tiles because the routine is a dedicated table, not a file list. `Presentation/template/` is excluded as a working template folder.

---

## File manager

### Folder tiles

Each details block becomes a button with:

- an SVG folder illustration,
- the folder title,
- a course code when present,
- the file count.

Hovering lifts the tile and slides the paper out of the folder. Clicking opens the folder dialog.

### Folder dialog

- Modal `<dialog>` with a folder-tab silhouette.
- Grid and list views, remembered in `localStorage`.
- Sticky header with folder name, course/section kicker, and file count.
- Preview cards:
  - **PDF** — first page rendered with PDF.js, lazily and with a concurrency limit.
  - **Image** — direct image preview.
  - **Text/Markdown** — fetched text preview, truncated for the card.
  - **YouTube** — thumbnail and play badge.
  - **External link** — miniature browser chrome with favicon.
  - **Other files** — paper-sheet fallback with file icon and extension.
- Escape, backdrop click, and the close button all close the dialog and restore focus.

### Reader links

When the file manager creates a card for a local `.md`, `.markdown`, or `.txt` file, the link is routed to `Assets/markdown.html?file=<path>` instead of the raw file. External GitHub `README.md` links remain normal GitHub links because they are not local files.

---

## File-Indexer: automatic indexing

### What it does

`.github/scripts/update-files.js` runs with only Node built-ins (`fs`, `path`).

1. Removes the previous auto-generated blocks from `index.html`.
2. Removes hand-written `<li>` entries whose local files no longer exist.
3. Scans the configured note folders recursively.
4. Sorts folders and files naturally (`2. Lecture-02` before `10. Lecture-10`).
5. URL-encodes every path segment with `encodeURIComponent`, joined by `/`.
6. Appends any missing files to the matching hand-written folder, or creates a new `<details>` block for a new folder.
7. Writes the result back to `index.html`.

### Supported extensions

`.pdf`, `.html`, `.doc`, `.docx`, `.ppt`, `.pptx`, `.txt`, `.md`, `.zip`

`.zip` links get a `download` attribute so clicking saves the file instead of opening a tab. Other formats (images, `.tex`, `.pkt`, etc.) are left alone. They can still be linked by hand.

### Markers

Auto-generated entries are wrapped in:

```html
<!-- AUTO-FILES-START -->
...
<!-- AUTO-FILES-END -->
```

These markers are inserted inside existing `<ol>` lists and at the end of each indexed section. They allow the scanner to replace its own output on every run without touching hand-written entries.

### Adding a file

Drop the file into the right folder and push to `main`. File-Indexer will:

- append it to the matching folder,
- or create a new folder tile if the directory is new,
- commit the updated `index.html` automatically.

### New badges

Every file whose first commit is less than `NEW_BADGE_DAYS` (3) old keeps a yellow
`New` badge, whether its link was generated or written by hand. The badge shows
in the file list, on the folder tile in the grid, and in the top-right corner of
the file card. Badges are recomputed on every File-Indexer run, so the daily
scheduled run removes them once the window passes.

You can also run the scanner locally:

```bash
node .github/scripts/update-files.js
```

### Removing a file

Delete the file and push. On the next run:

- auto-generated links to the deleted file disappear,
- hand-written `<li>` entries pointing only at the deleted local file are removed,
- generated folder tiles that become empty are dropped.

The **Workflow is named File-Indexer** and commits as:

```text
File-Indexer: update study file index [skip ci]
```

`[skip ci]` prevents GitHub Actions from triggering itself again. Vercel still deploys the commit unless the project has an Ignored Build Step that explicitly skips it.

### Workflow triggers

`.github/workflows/auto-index.yml` runs on pushes to `main` that change:

- `CSE Class Notes/**`
- `Lab Reports/**`
- `Books/**`
- `Resource/**`
- `Presentation/**`
- `Assignment/**`
- `Internship/**`
- `.github/scripts/update-files.js`

A daily `schedule` run (00:00 UTC) expires old `New` badges even when no files
are pushed.

It uses Node 20 and `permissions: contents: write`. The scanner itself has no npm dependencies; the workflow runs Prettier after the scan so the generated markup stays consistently formatted. If another commit lands during a run, File-Indexer re-syncs to the latest `main`, regenerates, and retries the push up to three times.

### Preserving manual content

The scanner is additive for existing folders:

- hand-written labels are kept,
- external links are kept,
- folder tiles are re-sorted alphabetically, though file order inside a list is kept,
- files already linked by hand are not duplicated.

Only local links whose target no longer exists are removed.

---

## Document reader

Local Markdown and plain-text files open in `Assets/markdown.html`, a same-origin reading page. Markdown is rendered; `.txt` files are shown in a wrapped monospace panel with their spacing preserved.

### URL format

```text
/Assets/markdown.html?file=/Resource/Cheat%20sheet/SKILL.md
```

The `file` value is a site-relative path. For Markdown, the page:

1. validates that the path is same-origin,
2. fetches the file,
3. renders it with `marked`,
4. sanitises the HTML with `DOMPurify`,
5. highlights code blocks with `highlight.js`,
6. strips leading YAML front matter,
7. rewrites relative links and images against the Markdown file’s directory,
8. routes links to other local `.md` files back through the reader.

For `.txt` files it skips Markdown parsing and the CDN libraries, escaping the source into a preformatted panel. Long lines wrap, whitespace is preserved, and tabs use a four-space width.

The reader uses the same dark palette, typography, and card language as the main site. It includes loading and error states, a raw-file link, a back link, and a **Copy Markdown** / **Copy Text** button that copies the original source. A leading YAML front-matter block is stripped before Markdown rendering so skill files and documentation start at their first real heading.

### Why not Folder Lens directly?

[Folder Lens](https://folder-lens.pages.dev/) is a local-folder visualiser. It reads files through the File System Access API or drag-and-drop and does not expose a URL query, hash, or `postMessage` API for loading a remote file. Linking it to a Markdown URL would open its welcome screen, not a rendered document.

For that reason this site includes its own reader. If Folder Lens adds a remote-file loader later, the integration point is the `DOCUMENT_VIEWER` constant in the `index.html` file manager script:

```js
const DOCUMENT_VIEWER = "Assets/markdown.html";
```

Change that constant and the link format in `documentViewerHref()` to redirect local document cards to the new viewer.

### Dependencies

The reader loads these from jsDelivr:

- `marked` 12.0.2 — Markdown parsing
- `DOMPurify` 3.1.6 — HTML sanitisation
- `highlight.js` 11.9.0 — code highlighting
- GitHub Dark highlight theme

No file is uploaded. Rendering happens entirely in the browser.

---

## Running locally

No install step is required for the site itself.

```bash
# from the repository root
python3 -m http.server 8080
```

Open <http://localhost:8080/>.

Run the indexer manually:

```bash
node .github/scripts/update-files.js
```

Format the page after manual edits (optional):

```bash
npx --yes prettier@3.10.2 --write index.html Assets/markdown.html
```

Note: PDF previews require the PDF.js CDN. Markdown previews require the jsDelivr CDN. A plain static server is enough; no CORS proxy is needed for same-origin files.

---

## Adding or removing notes

### Normal workflow

1. Paste the new file into the correct folder.
2. Commit and push to `main`.
3. File-Indexer updates `index.html` and pushes the bot commit.
4. Vercel redeploys the updated site.

### Manual workflow

1. Add or remove the file.
2. Run `node .github/scripts/update-files.js`.
3. Commit both the file change and `index.html`.

### New subject folder

Create it under `CSE Class Notes/`. It appears in Archive automatically on the next run. To show it in Class Lectures instead, add its path to `CLASS_LECTURE_FOLDERS`. Add an entry to `COURSE_CODES` so the generated tile is labelled `CODE : Name`, or write your own `<details>` block (the scanner matches it by directory and appends new files there).

### New assignment or internship file

Drop it in `Assignment/` or `Internship/`. Both folders are indexed as single tiles in Assessment & Notes, so no other change is needed.

### New lab folder

Create it under `Lab Reports/`. It becomes a new folder tile in Lab Reports automatically.

### New book category

Create it under `Books/`. It becomes a new tile under Books. Top-level book files go into the **Additional Books** tile.

### Deletions

Delete the file and push. Stale local links are removed automatically. External links are never removed, because the scanner cannot verify them.

---

## Deployment

### Vercel

The canonical deployment is Vercel at <https://academic-note.vercel.app>. The project needs no build command and no output directory override beyond serving the repository root.

The File-Indexer bot commit uses `[skip ci]`, which GitHub Actions honours. Vercel deploys it unless a Vercel **Ignored Build Step** has been configured to skip `[skip ci]` messages.

### GitHub Pages / Cloudflare Pages

Any static host works:

1. Push the repository.
2. Serve the repository root.
3. Ensure the host keeps the original file paths, including spaces and `&` characters.
4. Update the canonical URL, Open Graph URLs, and Twitter image URLs in `index.html` if the domain changes.

The `Presentation/`, `Routine/`, and `Books/` files are served directly; no upload service is involved.

---

## Configuration

All scanner configuration is at the top of `.github/scripts/update-files.js`.

| Constant                | Purpose                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| `SUPPORTED_EXTENSIONS`  | File types included in automatic indexing.                              |
| `IGNORED_NAMES`         | Directories and files skipped during scans.                             |
| `CLASS_LECTURE_FOLDERS` | Course folders shown in Class Lectures; every other course goes to Archive. |
| `CERT_EXTRAS`           | Folders indexed in Books instead of their course section (Competitive Programming). |
| `COURSE_CODES`          | Course code per folder name, used for `CODE : Name` tile titles.        |
| `NEW_BADGE_DAYS`        | How long a newly added folder or file keeps its `New` badge (3 days).    |
| `ROOT_FOLDER_TITLES`    | Titles for files sitting directly in a scan root.                       |
| `FOLDER_ALIASES`        | Directory names that differ from their hand-written summary title.      |

The section-to-folder mapping itself lives in `buildSections()`. If you add a section, give it an `id` that matches a `<section id="...">` in `index.html` and specify its roots. The scanner adds marker blocks inside that section.

---

## Troubleshooting

### A file is not appearing

- Check its extension is in `SUPPORTED_EXTENSIONS`.
- Check the folder is covered by a section in `buildSections()`.
- Check the folder is not excluded (`Presentation/template`, ignored names, hidden folders).
- Run the scanner locally and look for the “Indexed …” output.
- Confirm the file path does not contain a newline or unsupported character.

### A link opens a 404

- The file was moved or deleted. Run the scanner again; stale local links are removed.
- The link may be hand-written with a different case than the filesystem. Linux hosting is case-sensitive.
- Spaces in hand-written links must still resolve in the browser; generated links are percent-encoded.

### The workflow did not commit

- Confirm the push touched a watched path on `main`.
- Check the Actions log for the File-Indexer run.
- Confirm the repository allows GitHub Actions to write (`permissions: contents: write`).
- If `index.html` did not change, there is nothing to commit.

### Markdown or text card opens the raw file

- The file may be external (GitHub). External Markdown links stay on their host.
- Confirm the card is local and ends in `.md`, `.markdown`, or `.txt`.
- Confirm `Assets/markdown.html` exists at that path.

### Document reader shows “Could not open”

- The `?file=` path is wrong or the file was deleted.
- The file is outside the deployed site.
- The CDN libraries failed to load. Check the network tab and reload.
- The reader only accepts same-origin files by design.

### PDF previews are blank

PDF.js is loaded from `cdnjs.cloudflare.com`. If the CDN is blocked, the card falls back to a file sheet. The PDF itself still opens in a new tab.

### Routine is wrong

The visible routine is the table in `index.html`, not the files in `Routine/`. Update the table cells and the `data-start` / `data-end` attributes. The countdown uses those attributes.

---

## Limitations

- `Routine/` files are not auto-indexed as folder tiles; the routine is a static table.
- `Presentation/template/` is excluded.
- Only the extensions listed above are auto-indexed.
- Hand-written labels are preserved, so the auto-indexer cannot rename a file label you wrote manually.
- The folder dialog requires JavaScript, though the `<details>` lists still work without it.
- The site is desktop-first (`min-width: 1024px`); the routine and header scroll horizontally on narrow screens.
- External links are not checked for availability.
- Folder Lens cannot load remote Markdown, so the local reader is used instead.

---

## Documentation

- [`DESIGN.md`](DESIGN.md) — colour, typography, layout, components, motion, accessibility, and the document reader design.
- [`old.html`](old.html) — legacy version kept for reference.
- [`404.html`](404.html) — not-found page.

---

Maintained by [Istiaq Alam](https://istiaq-alam.me) for NDUB CSE-20.
