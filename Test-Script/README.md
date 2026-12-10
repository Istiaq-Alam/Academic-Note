# StudyShelf — Academic Notes Generator

`create-project.sh` builds a complete, customised copy of this academic-notes website for another department, batch or group. The generated site keeps the same dark design, folder tiles, file dialog, previews, document reader, hover actions and 3-day **New** badges. It also includes an editable class routine written as a Markdown table in `Routine/routine.md`, rendered in the same table design.

## What is in this folder

| Path | Purpose |
| --- | --- |
| `create-project.sh` | Interactive generator. This is the master script. |
| `template/` | Source files copied into every generated project. **Keep this folder next to the script.** |

Share the whole `Test-Script` folder (or a ZIP of it), not just `create-project.sh`.

## Requirements

- **Bash** — Linux, macOS, WSL, or **Git Bash** on Windows.
- **Git** — <https://git-scm.com/downloads>
- **Python 3** — <https://www.python.org/downloads/>
- Optional: **GitHub CLI** (`gh`) to create the GitHub repository automatically.

## Step-by-step setup

### Step 1 — Install the required tools

Install these before running the generator:

- **Git** — <https://git-scm.com/downloads>
- **Python 3** — <https://www.python.org/downloads/>
- Optional: **GitHub CLI** (`gh`) — <https://cli.github.com/>

On Windows, install **Git for Windows** (it includes Git Bash) and tick **Add python.exe to PATH** during the Python install.

Check that they work:

```bash
git --version
python3 --version
```

If `python3` is not found on Windows, use `python --version` instead.

### Step 2 — Copy the whole folder

Copy or unzip the **entire `Test-Script` folder** to the computer. It must contain both:

```text
Test-Script/
├── create-project.sh
└── template/
```

Do not move `create-project.sh` away from `template/`; the script copies that folder into the new project.

### Step 3 — Open a terminal in the folder

- **Windows:** open the `Test-Script` folder in File Explorer, right-click inside it, and choose **Open Git Bash here**.
- **macOS / Linux:** open Terminal and run `cd path/to/Test-Script`.

Confirm you are in the right place:

```bash
ls create-project.sh template
```

### Step 4 — Run the generator

```bash
bash create-project.sh
```

On macOS or Linux you can also use `./create-project.sh`.

### Step 5 — Answer the questions

| Question | Example | What it does |
| --- | --- | --- |
| Department | `CSE` | Shown in the website header and routine. |
| Batch | `20` | Shown in the website header and routine. |
| Project name | `StudyShelf` | Used in the title and default folder name. |
| Website title | `StudyShelf — CSE-20 Notes` | Press Enter to accept the suggested title. |
| Number of sections | `4` | How many container folders the site will have. |
| Container names | `Class Notes`, `Lab Reports`, `Books`, `Resources` | One prompt per section. Each becomes a top-level folder and header link. |
| Project folder | `/home/you/cse-20-notes` | Where the new project is created. The default is a folder inside the current directory. |
| Your name / email | `Your Name`, `you@example.com` | Used for git commits. |
| GitHub repository URL | `https://github.com/you/cse-20-notes.git` | Leave blank to stay local or let `gh` create a repo. |

Container names become the folders that hold study files. For example, `Class Notes/` will contain your course subfolders.

### Step 6 — Set up GitHub

You have three choices:

**A. Let the script create the repository (easiest, needs `gh`)**

1. Install the GitHub CLI from <https://cli.github.com/>.
2. Leave the repository URL blank at the prompt.
3. Answer `y` to **Create a new GitHub repository automatically**.
4. If asked, log in with `gh auth login`.
5. Accept the suggested repository name and choose `private` or `public`.

The script creates the repo, connects it as `origin`, and pushes the first commit.

**B. Use a repository you create on github.com**

1. Go to <https://github.com/new>.
2. Create an **empty** repository. Do not add a README, `.gitignore` or licence.
3. Copy its HTTPS URL.
4. Paste that URL at the **GitHub repository URL** prompt.

**C. Stay local for now**

Leave the URL blank and answer `n`. The project is still fully created and committed on the computer. You can connect GitHub later:

```bash
git remote add origin <your-repository-url>
git push -u origin main
```

> If the repository already contains files, the first push can be rejected. Use an empty repository for the first setup.

### Step 7 — Wait for the build

The script will:

1. create the project folder and section folders,
2. fill the routine with your department and batch,
3. generate `index.html`,
4. make the first git commit,
5. push to GitHub when a remote is configured.

When it finishes, it prints the project path. Move into it:

```bash
cd path/to/your-project
```

### Step 8 — Preview the site locally

Do not double-click `index.html`; use a small local server so the routine and Markdown reader can load their files:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>. Press `Ctrl+C` when done.

On Windows, use `python -m http.server 8080` if `python3` is not available.

### Step 9 — Add study files

The generated project has one folder per section, for example:

```text
Class Notes/
Lab Reports/
Books/
Resources/
```

1. Open a section folder.
2. Create a subfolder, for example `Class Notes/Algorithms/`.
3. Paste PDFs, slides, notes, images or ZIP files into it.
4. Run:

```bash
./upload.sh
```

Every subfolder becomes a folder tile on the site. Files added in the last 3 days get a **New** badge.

### Step 10 — Publish with GitHub Pages

Run this once:

```bash
./deploy.sh
```

It uploads the latest files, enables GitHub Pages for the current branch at the repository root, and prints the public URL. It needs the GitHub CLI (`gh`) logged in.

Without `gh`, enable Pages manually: repository **Settings → Pages → Deploy from a branch → `main` / root**.

Netlify, Vercel and Cloudflare Pages also work — connect the repository, leave the build command empty, and publish the repository root.

### Step 11 — Edit the class routine

Open `Routine/routine.md`. It is a normal Markdown table; edit the title, days and rows directly. Then run:

```bash
./upload.sh
```

See `Routine/routine.md` for the short editing guide. No code changes are needed.

### Common first-time issues

**`bash: create-project.sh: No such file or directory`**

You are not inside the `Test-Script` folder. Run `cd` to the folder that contains `create-project.sh`.

**`python3: command not found`**

Install Python 3 and reopen the terminal. On Windows, use `python` instead of `python3`.

**`Permission denied` when running `./upload.sh`**

Use `bash upload.sh`, or run `chmod +x upload.sh` once.

**GitHub push is rejected**

Use an empty repository, or connect the existing repository exactly as instructed in Step 6. Do not initialise it with a README on GitHub.

**GitHub Pages shows 404 at first**

Wait one or two minutes and reload. The first deployment is not instant.

## After generation

The generated project is self-contained. Your friends only need to:

```bash
cd their-project
# put PDFs into subfolders of a section folder
./upload.sh
```

`upload.sh` scans the folders, adds/removes links in `index.html`, commits, and pushes. The included GitHub Action also runs daily to expire old `New` badges. To change the class routine, edit `Routine/routine.md` and run `./upload.sh`; the file itself includes a short editing guide. To publish on GitHub Pages, run `./deploy.sh` once.

## Generated project layout

```text
their-project/
├── index.html                 # complete website
├── site.conf                  # project name, department, batch, sections
├── upload.sh                  # scan + commit + push
├── deploy.sh                  # one-command GitHub Pages deploy
├── README.md                  # instructions for the project owner
├── Routine/
│   └── routine.md             # editable Markdown routine table
├── Assets/
│   ├── logo.svg               # replace to customise the logo
│   └── markdown.html          # Markdown/text reader
├── tools/build_site.py        # folder scanner and index generator
├── .github/workflows/
│   └── auto-index.yml         # daily badge cleanup + web-upload indexing
├── Class Notes/               # one folder per chosen section
├── Lab Reports/
└── Books/
```

The generated site needs no build command. Publish it with `./deploy.sh` (GitHub Pages via the GitHub CLI), or connect the repository root to Netlify, Vercel or Cloudflare Pages.

## Customising the generator

- Website design: `template/index.html` (the `<style>` block and the file-manager script).
- Reader design: `template/Assets/markdown.html`.
- Indexing rules and supported file types: `template/tools/build_site.py`.
- Upload behaviour: `template/upload.sh`.
- Generated README: `template/README.md`.

Markers such as `<!-- SECTIONS-START -->` in `template/index.html` must stay; the builder writes the generated content between them.
