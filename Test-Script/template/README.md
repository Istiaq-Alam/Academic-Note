# {{SITE_TITLE}}

**{{PROJECT_NAME}}** is a static academic library for **{{DEPARTMENT}}-{{BATCH}}**. It turns folders of PDFs, slides, lab reports, books, notes, images and ZIP files into a dark, folder-based website.

No backend, database, framework or build server is required. The design and file-manager features are the same as the original Academic Notes site: folder tiles, grid/list views, PDF previews, image/text/Markdown previews, a document reader, and 3-day **New** badges.

---

## 1. Add study files

Inside this project there is one folder for every section:

{{SECTION_LIST}}

1. Open the section folder you want, for example `{{FIRST_SECTION}}/`.
2. Create any subfolder you like, for example `Lecture 01`, `Books`, or `Midterm`.
3. Paste your PDFs or other files into that subfolder.
4. Run:

```bash
./upload.sh
```

`upload.sh` scans every section folder, updates `index.html`, commits the changes and pushes them to GitHub. Each subfolder becomes a folder tile on the website.

> On Windows, run this from **Git Bash** so `./upload.sh` works.

### Supported file types

PDF, HTML, Word (`.doc`, `.docx`, `.odt`, `.rtf`), PowerPoint (`.ppt`, `.pptx`), text/Markdown, LaTeX, ZIP/RAR/7Z/TAR/GZ, images (PNG, JPG, GIF, WebP, SVG, AVIF, BMP), Excel/CSV, JSON, and common code files.

### The New badge

A file added in the last **3 days** gets a yellow `New` badge in the list, on its folder tile and in the top-right corner of its file card. On the card, PDFs show an open-in-new-tab icon on hover and ZIP files show a download icon.

The daily **Auto-Index** GitHub Action removes expired badges automatically, and also rebuilds the index if you upload files through the GitHub website.

### Class routine

The **Routine** link at the top of the page reads `Routine/routine.md`. Edit that Markdown table directly:

```markdown
# Department of CSE | Batch 42

Class Routine — Spring 2026

| Time | Saturday | Sunday | Monday | Tuesday | Wednesday | Thursday |
| --- | --- | --- | --- | --- | --- | --- |
| 8.00 am - 9.20 am | CHILL | CHILL | CSE 4203 / Room no. 309 / Teacher name | CHILL | CHILL | CHILL |
| 12.10 pm - 12.25 pm | Lunch Break |  |  |  |  |  |
```

- The first line sets the blue title and the orange text after `|`.
- The next paragraph becomes the subtitle.
- Keep the `| Time | ... |` header and the `| --- | ... |` separator row.
- Separate course, room and teacher with ` / `. Each part prints on its own line. Do not use `|` inside a cell.
- `CHILL`, `No class`, `Free` and `Club Activities` display in orange. Wrap any other label in `**double asterisks**` for the same style.
- Put `Lunch Break` in the first day column and leave the other day cells empty to span the row.
- Write times as `8.00 am - 9.20 am` or `08:00 - 09:20`. Parsed times power today's column and the live countdown.
- Anything below the table is ignored by the website.

After editing the Markdown, run `./upload.sh` to publish it. File indexing does not touch the routine.

---

## 2. What the scripts do

| File | Purpose |
| --- | --- |
| `site.conf` | Project name, department, batch, website title, GitHub URL and section names. |
| `Routine/routine.md` | The editable class routine shown at the top of the page. |
| `tools/build_site.py` | Scans section folders and regenerates `index.html`. |
| `upload.sh` | Runs the builder, commits, and pushes. |
| `deploy.sh` | Pushes and enables GitHub Pages in one command. |
| `.github/workflows/auto-index.yml` | Daily badge cleanup and index rebuild on GitHub. |
| `.github/workflows/pages.yml` | Fallback deployment when `deploy.sh` cannot enable Pages. |

You normally only need `upload.sh`.

### Add or rename a section

1. Edit `site.conf` and add/rename a `section=` line.
2. Create the matching folder.
3. Run `./upload.sh`.

### Preview locally

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>. PDF previews need an internet connection because PDF.js loads from a CDN.

In GitHub Codespaces, use `python3 -m http.server 8000`, open the **Ports** tab, and click port `8000`.

---

## 3. Publish the site

### One-command GitHub Pages

After the project is on GitHub, run:

```bash
./deploy.sh
```

It uploads the latest files, enables GitHub Pages for the current branch at the repository root, and prints the public URL. It needs the **GitHub CLI** (`gh`) installed and logged in. When this project is created inside GitHub Codespaces, the setup script runs this deployment automatically after the first push.

If `gh` cannot enable Pages, use the included **Pages Fallback** workflow: open the repository's **Actions** tab, select **Pages Fallback**, and click **Run workflow**. It switches Pages to the GitHub Actions source and deploys the committed site. Later pushes to `main` then deploy automatically through the workflow.

The workflow needs Pages to exist first. If it has never been enabled, set repository **Settings → Pages → Source** to **GitHub Actions** once; the fallback can then deploy.

Without `gh`, you can also use repository **Settings → Pages → Deploy from a branch → `main` / root**.

### Other static hosts

**Netlify / Cloudflare Pages / Vercel** — connect the repository, leave the build command empty, and publish the repository root.

The generated site has no domain hard-coded, so it works on any host.

---

## 4. Customize

- **Project name / title / department / batch** — edit `site.conf`, then run `./upload.sh`.
- **Sections** — `section=` lines in `site.conf` and the matching folders.
- **Logo** — replace `Assets/logo.svg`.
- **Class routine** — edit `Routine/routine.md`.
- **Colors and layout** — edit the `<style>` block in `index.html`. Keep a backup before large edits; `build_site.py` only rewrites the areas between its markers.
- **Reader page** — `Assets/markdown.html` renders local Markdown and text files.

Do not delete the `<!-- SECTIONS-START -->`, `<!-- NAV-START -->`, `<!-- FOOTER-NAV-START -->` markers in `index.html`; the builder writes inside them.

---

## 5. Troubleshooting

**`upload.sh: Permission denied`**

```bash
chmod +x upload.sh
```

**Nothing was pushed**

Check that `origin` exists:

```bash
git remote -v
```

If it is missing, add it:

```bash
git remote add origin <your-repository-url>
git push -u origin main
```

**A file does not appear**

- Check that it sits inside a section folder (not in the project root).
- Check its extension is supported.
- Run `./upload.sh` again and read the output.

**The GitHub Action did not run**

- Repository **Settings → Actions → General** must allow workflows.
- The workflow needs **Read and write permissions** under **Workflow permissions**.

---

GitHub repository: {{GITHUB_URL}}

Made for {{DEPARTMENT}}-{{BATCH}}.
