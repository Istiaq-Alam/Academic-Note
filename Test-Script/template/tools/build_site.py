#!/usr/bin/env python3
"""Regenerate index.html from site.conf and the section folders.

The site itself is static. This script is the only build step:

  1. reads department, batch, GitHub URL and section names from site.conf,
  2. scans each section folder for supported files,
  3. writes the header nav and one info-card section per section,
  4. writes <details> folder lists with "New" badges for files first added
     in the last NEW_BADGE_DAYS days,
  5. replaces the {{TOKENS}} in index.html, Assets/markdown.html and README.md.

Run from the project root:

    python3 tools/build_site.py
"""

from __future__ import annotations

import datetime as dt
import html
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_FILE = ROOT / "site.conf"
INDEX_FILE = ROOT / "index.html"
MARKDOWN_FILE = ROOT / "Assets" / "markdown.html"
README_FILE = ROOT / "README.md"

NEW_BADGE_DAYS = 3
NEW_BADGE = (
    ' <span class="new-badge" title="Added in the last 3 days">New</span>'
)

SUPPORTED_EXTENSIONS = {
    ".pdf",
    ".html",
    ".htm",
    ".doc",
    ".docx",
    ".odt",
    ".rtf",
    ".ppt",
    ".pptx",
    ".txt",
    ".md",
    ".markdown",
    ".tex",
    ".zip",
    ".rar",
    ".7z",
    ".tar",
    ".gz",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".svg",
    ".avif",
    ".bmp",
    ".xls",
    ".xlsx",
    ".csv",
    ".json",
    ".css",
    ".js",
    ".py",
    ".c",
    ".cpp",
    ".java",
}
ARCHIVE_EXTENSIONS = {".zip", ".rar", ".7z", ".tar", ".gz"}

IGNORED_NAMES = {
    ".git",
    ".github",
    ".agents",
    ".claude",
    ".freebuff",
    "node_modules",
    "__pycache__",
    ".ipynb_checkpoints",
    "venv",
    ".venv",
    ".DS_Store",
    "Thumbs.db",
    "tools",
    "Assets",
}

SECTIONS_START = "<!-- SECTIONS-START -->"
SECTIONS_END = "<!-- SECTIONS-END -->"
NAV_START = "<!-- NAV-START -->"
NAV_END = "<!-- NAV-END -->"
FOOTER_NAV_START = "<!-- FOOTER-NAV-START -->"
FOOTER_NAV_END = "<!-- FOOTER-NAV-END -->"


def fail(message: str) -> None:
    print(f"error: {message}", file=sys.stderr)
    raise SystemExit(1)


def read_config() -> dict[str, object]:
    if not CONFIG_FILE.exists():
        fail(f"site.conf not found at {CONFIG_FILE}")

    values: dict[str, str] = {}
    sections: list[str] = []
    for raw in CONFIG_FILE.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip().lower()
        value = value.strip()
        if key == "section":
            if value:
                sections.append(value)
        else:
            values[key] = value

    if not sections:
        fail("site.conf does not list any sections.")

    return {
        "project_name": values.get("project_name", "StudyShelf"),
        "department": values.get("department", "Department"),
        "batch": values.get("batch", "Batch"),
        "site_title": values.get("site_title", "Academic Notes"),
        "description": values.get(
            "description", "Lecture PDFs, notes, books and study files."
        ),
        "github_url": values.get("github_url", ""),
        "sections": sections,
    }


def natural_key(value: str) -> tuple[object, ...]:
    """Sort Lecture-2 before Lecture-10 and keep case-insensitive order."""
    parts = re.split(r"(\d+)", value.lower())
    return tuple(int(part) if part.isdigit() else part for part in parts)


def is_ignored(name: str) -> bool:
    return name.startswith(".") or name in IGNORED_NAMES


def is_supported(name: str) -> bool:
    return Path(name).suffix.lower() in SUPPORTED_EXTENSIONS


def rel_posix(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def encode_path(relative: str) -> str:
    return "/".join(
        urllib.parse.quote(segment, safe="") for segment in relative.split("/")
    )


def walk_files(directory: Path) -> list[Path]:
    files: list[Path] = []
    try:
        entries = sorted(directory.iterdir(), key=lambda item: natural_key(item.name))
    except OSError:
        return files

    for entry in entries:
        if is_ignored(entry.name):
            continue
        if entry.is_dir():
            files.extend(walk_files(entry))
        elif entry.is_file() and is_supported(entry.name):
            files.append(entry)

    return files


def added_times() -> dict[str, int]:
    """Map every file git has ever added to its newest add timestamp."""
    dates: dict[str, int] = {}
    try:
        output = subprocess.run(
            [
                "git",
                "-c",
                "core.quotepath=false",
                "log",
                "--diff-filter=A",
                "--format=@@%ct",
                "--name-only",
                "-z",
            ],
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            check=False,
        ).stdout
    except OSError:
        return dates

    committed_at: int | None = None
    for raw in output.decode("utf-8", "replace").split("\0"):
        entry = raw.strip("\n").strip()
        if not entry:
            continue
        if entry.startswith("@@"):
            try:
                committed_at = int(entry[2:])
            except ValueError:
                committed_at = None
        elif committed_at is not None and entry not in dates:
            # git log walks newest first, so the first add is the latest one.
            dates[entry] = committed_at

    return dates


def file_timestamp(relative: str, dates: dict[str, int]) -> int:
    if relative in dates:
        return dates[relative]
    try:
        return int((ROOT / relative).stat().st_mtime)
    except OSError:
        return 0


def collect_sections(section_names: list[str]) -> list[dict[str, object]]:
    dates = added_times()
    now = int(dt.datetime.now().timestamp())
    cutoff = now - NEW_BADGE_DAYS * 24 * 60 * 60

    sections: list[dict[str, object]] = []
    for name in section_names:
        directory = ROOT / name
        folders: list[dict[str, object]] = []

        if not directory.exists():
            print(f'warning: section folder "{name}" is missing', file=sys.stderr)
            sections.append({"name": name, "folders": folders})
            continue

        try:
            children = sorted(
                (entry for entry in directory.iterdir() if not is_ignored(entry.name)),
                key=lambda item: natural_key(item.name),
            )
        except OSError:
            children = []

        for child in children:
            if not child.is_dir():
                continue
            files = walk_files(child)
            if not files:
                continue
            folder_files = []
            for file in files:
                relative = rel_posix(file)
                timestamp = file_timestamp(relative, dates)
                folder_files.append(
                    {
                        "name": file.name,
                        "relative": relative,
                        "href": encode_path(relative),
                        "is_new": timestamp >= cutoff,
                    }
                )
            folders.append(
                {
                    "title": child.name,
                    "files": folder_files,
                    "is_new": any(item["is_new"] for item in folder_files),
                }
            )

        loose = [
            child
            for child in children
            if child.is_file() and is_supported(child.name)
        ]
        if loose:
            loose_files = []
            for file in sorted(loose, key=lambda item: natural_key(item.name)):
                relative = rel_posix(file)
                timestamp = file_timestamp(relative, dates)
                loose_files.append(
                    {
                        "name": file.name,
                        "relative": relative,
                        "href": encode_path(relative),
                        "is_new": timestamp >= cutoff,
                    }
                )
            folders.append(
                {
                    "title": "Loose Files",
                    "files": loose_files,
                    "is_new": any(item["is_new"] for item in loose_files),
                }
            )

        sections.append({"name": name, "folders": folders})

    return sections


def render_file(file: dict[str, object]) -> str:
    suffix = Path(str(file["relative"])).suffix.lower()
    if suffix in ARCHIVE_EXTENSIONS:
        attribute = 'download=""'
    else:
        attribute = 'target="_blank"'
    badge = NEW_BADGE if file["is_new"] else ""
    return (
        f'            <li><a href="{html.escape(str(file["href"]), quote=True)}" '
        f'{attribute}>{html.escape(str(file["name"]))}</a>{badge}</li>'
    )


def render_section(section: dict[str, object], number: int) -> str:
    section_id = f"section-{number}"
    name = html.escape(str(section["name"]))
    folders = section["folders"]
    lines = [
        '      <div class="section-row">',
        f'        <section id="{section_id}" class="info-card">',
        f"          <h2>📁 {name}</h2>",
        f"          <p>Browse the folders in {name}.</p>",
    ]

    if not folders:
        lines.append(
            '          <p class="empty-state">No folders yet. '
            "Create a subfolder here and run <code>upload.sh</code>.</p>"
        )
    else:
        lines.append('          <ul style="list-style: none; padding: 0">')
        for folder in folders:
            badge = NEW_BADGE if folder["is_new"] else ""
            lines.append("            <details>")
            lines.append(
                f'              <summary>{html.escape(str(folder["title"]))}{badge}</summary>'
            )
            lines.append("              <ol>")
            for file in folder["files"]:
                lines.append(render_file(file))
            lines.append("              </ol>")
            lines.append("            </details>")
        lines.append("          </ul>")

    lines.extend(["        </section>", "      </div>"])
    return "\n".join(lines)


def render_nav(sections: list[dict[str, object]]) -> str:
    return "\n".join(
        f'            <li><a href="#section-{index}">'
        f'{html.escape(str(section["name"]))}</a></li>'
        for index, section in enumerate(sections, start=1)
    )


def render_footer_nav(sections: list[dict[str, object]], github_url: str) -> str:
    lines = [
        f'          <li><a href="#section-{index}">'
        f'{html.escape(str(section["name"]))}</a></li>'
        for index, section in enumerate(sections, start=1)
    ]
    if github_url:
        lines.append(
            f'          <li><a href="{html.escape(github_url, quote=True)}" '
            'target="_blank" rel="noopener">GitHub</a></li>'
        )
    return "\n".join(lines)


def replace_block(text: str, start: str, end: str, replacement: str) -> str:
    pattern = re.compile(
        re.escape(start) + r".*?" + re.escape(end), re.DOTALL
    )
    if not pattern.search(text):
        fail(f"marker {start} ... {end} not found")
    return pattern.sub(lambda _match: f"{start}\n{replacement}\n{end}", text)


def write_atomic(path: Path, content: str) -> None:
    handle, temp_name = tempfile.mkstemp(
        dir=path.parent, prefix=f".{path.name}.", suffix=".tmp"
    )
    try:
        with os.fdopen(handle, "w", encoding="utf-8") as stream:
            stream.write(content)
        if path.exists():
            os.chmod(temp_name, path.stat().st_mode)
        else:
            os.chmod(temp_name, 0o644)
        os.replace(temp_name, path)
    finally:
        if os.path.exists(temp_name):
            os.unlink(temp_name)


def apply_tokens(
    text: str,
    config: dict[str, object],
    sections: list[dict[str, object]],
    *,
    html_safe: bool,
) -> str:
    year = dt.date.today().year
    section_list = "\n".join(
        f"{index}. **{section['name']}** — put its folders inside `{section['name']}/`."
        for index, section in enumerate(sections, start=1)
    )
    tokens = {
        "PROJECT_NAME": str(config["project_name"]),
        "SITE_TITLE": str(config["site_title"]),
        "DEPARTMENT": str(config["department"]),
        "BATCH": str(config["batch"]),
        "DESCRIPTION": str(config["description"]),
        "GITHUB_URL": str(config["github_url"]),
        "YEAR": str(year),
        "SECTION_LIST": section_list,
        "FIRST_SECTION": str(sections[0]["name"] if sections else "Section"),
    }
    for key, value in tokens.items():
        if html_safe and key in {
            "PROJECT_NAME",
            "SITE_TITLE",
            "DEPARTMENT",
            "BATCH",
            "DESCRIPTION",
            "FIRST_SECTION",
        }:
            value = html.escape(value)
        text = text.replace("{{" + key + "}}", value)
    return text


def main() -> None:
    if not INDEX_FILE.exists():
        fail(f"index.html not found at {INDEX_FILE}")

    config = read_config()
    sections = collect_sections(config["sections"])

    page = INDEX_FILE.read_text(encoding="utf-8")
    section_markup = "\n".join(
        render_section(section, index)
        for index, section in enumerate(sections, start=1)
    )
    nav_markup = render_nav(sections)
    footer_markup = render_footer_nav(sections, str(config["github_url"]))

    page = replace_block(page, SECTIONS_START, SECTIONS_END, section_markup)
    page = replace_block(page, NAV_START, NAV_END, nav_markup)
    page = replace_block(page, FOOTER_NAV_START, FOOTER_NAV_END, footer_markup)
    page = apply_tokens(page, config, sections, html_safe=True)
    write_atomic(INDEX_FILE, page)

    if MARKDOWN_FILE.exists():
        reader = MARKDOWN_FILE.read_text(encoding="utf-8")
        reader = apply_tokens(reader, config, sections, html_safe=True)
        write_atomic(MARKDOWN_FILE, reader)

    if README_FILE.exists():
        readme = README_FILE.read_text(encoding="utf-8")
        readme = apply_tokens(readme, config, sections, html_safe=False)
        write_atomic(README_FILE, readme)

    file_count = sum(
        len(folder["files"]) for section in sections for folder in section["folders"]
    )
    folder_count = sum(len(section["folders"]) for section in sections)
    print(
        f"Site updated: {len(sections)} section(s), {folder_count} folder(s), "
        f"{file_count} file(s)."
    )


if __name__ == "__main__":
    main()
