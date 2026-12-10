#!/usr/bin/env bash
# Create a complete Academic Notes website from the template in ./template.
#
# The script asks for the same information a friend needs to customise the
# site: department, batch, section containers, and GitHub details. It then
# creates the folders, builds index.html, and makes the first git commit.

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
TEMPLATE_DIR="$SCRIPT_DIR/template"

if [ -t 1 ]; then
  BOLD="$(printf '\033[1m')"
  BLUE="$(printf '\033[1;34m')"
  GREEN="$(printf '\033[1;32m')"
  YELLOW="$(printf '\033[1;33m')"
  RED="$(printf '\033[1;31m')"
  RESET="$(printf '\033[0m')"
else
  BOLD="" BLUE="" GREEN="" YELLOW="" RED="" RESET=""
fi

say() { printf '%s%s%s\n' "$BLUE" "$*" "$RESET"; }
ok() { printf '%s%s%s\n' "$GREEN" "$*" "$RESET"; }
warn() { printf '%s%s%s\n' "$YELLOW" "$*" "$RESET" >&2; }
fail() { printf '%s%s%s\n' "$RED" "$*" "$RESET" >&2; exit 1; }

trim() {
  printf '%s' "$1" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//'
}

lower() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]'
}

prompt() {
  # prompt <label> [default]
  local label="$1" default="${2:-}" answer=""
  if [ -n "$default" ]; then
    printf '%s%s%s [%s]: ' "$BOLD" "$label" "$RESET" "$default" >&2
  else
    printf '%s%s%s: ' "$BOLD" "$label" "$RESET" >&2
  fi
  if ! IFS= read -r answer; then
    fail "Input ended unexpectedly."
  fi
  answer="$(trim "$answer")"
  if [ -z "$answer" ]; then
    answer="$default"
  fi
  printf '%s' "$answer"
}

require_value() {
  # require_value <value> <message>
  if [ -z "$1" ]; then
    fail "$2"
  fi
}

command -v git >/dev/null 2>&1 || fail "Git is required. Install it from https://git-scm.com/downloads"
if command -v python3 >/dev/null 2>&1; then
  PYTHON=python3
elif command -v python >/dev/null 2>&1; then
  PYTHON=python
else
  fail "Python 3 is required. Install it from https://www.python.org/downloads/"
fi
[ -f "$TEMPLATE_DIR/index.html" ] || fail "Template missing: $TEMPLATE_DIR/index.html"
[ -f "$TEMPLATE_DIR/tools/build_site.py" ] || fail "Template missing: $TEMPLATE_DIR/tools/build_site.py"

printf '\n%s╔══════════════════════════════════════════════════════╗%s\n' "$BOLD" "$RESET"
printf '%s║        StudyShelf — Academic Notes Generator         ║%s\n' "$BOLD" "$RESET"
printf '%s╚══════════════════════════════════════════════════════╝%s\n\n' "$BOLD" "$RESET"

DEPARTMENT="$(prompt "Department (for example CSE)")"
require_value "$DEPARTMENT" "Department cannot be empty."
BATCH="$(prompt "Batch (for example 20)")"
require_value "$BATCH" "Batch cannot be empty."

PROJECT_NAME="$(prompt "Project name" "StudyShelf")"
require_value "$PROJECT_NAME" "Project name cannot be empty."

DEFAULT_TITLE="$PROJECT_NAME — $DEPARTMENT-$BATCH Notes"
SITE_TITLE="$(prompt "Website title" "$DEFAULT_TITLE")"
require_value "$SITE_TITLE" "Website title cannot be empty."

DEFAULT_SLUG="$(printf '%s-%s-%s' "$PROJECT_NAME" "$DEPARTMENT" "$BATCH" \
  | tr '[:upper:]' '[:lower:]' \
  | sed -e 's/[^a-z0-9]\+/-/g' -e 's/^-//' -e 's/-$//')"
[ -n "$DEFAULT_SLUG" ] || DEFAULT_SLUG="study-shelf"

printf '\n%sSections%s are the containers that hold folders on the website.\n' "$BOLD" "$RESET"
printf 'Example: Class Notes, Lab Reports, Books.\n\n'

SECTION_COUNT=""
while true; do
  SECTION_COUNT="$(prompt "How many sections?" "4")"
  case "$SECTION_COUNT" in
    ''|*[!0-9]*) warn "Enter a whole number, for example 4." ;;
    *)
      if [ "$SECTION_COUNT" -ge 1 ] && [ "$SECTION_COUNT" -le 20 ]; then
        break
      fi
      warn "Choose between 1 and 20 sections."
      ;;
  esac
done

SECTIONS=()
SECTION_KEYS=$'\n'
RESERVED_KEYS=$'\nassets\ntools\nroutine\n.github\n.git\nnode_modules\nindex.html\nreadme.md\nsite.conf\nupload.sh\n'
index=1
while [ "$index" -le "$SECTION_COUNT" ]; do
  name="$(prompt "Container $index name")"
  name="$(trim "$name")"

  if [ -z "$name" ]; then
    warn "Container name cannot be empty."
    continue
  fi
  if printf '%s' "$name" | grep -Eq '[\/\\:*?"<>|]'; then
    warn 'Use a name without / \ : * ? " < > | characters.'
    continue
  fi
  case "$name" in
    .*|-*) warn "A container name cannot start with a dot or a dash."; continue ;;
    .) warn "Invalid container name."; continue ;;
  esac

  key="$(lower "$name")"
  case "$SECTION_KEYS" in
    *$'\n'"$key"$'\n'*) warn "That container name is already used."; continue ;;
  esac
  case "$RESERVED_KEYS" in
    *$'\n'"$key"$'\n'*) warn "That name is reserved by the project. Choose another."; continue ;;
  esac

  SECTIONS+=("$name")
  SECTION_KEYS="${SECTION_KEYS}${key}"$'\n'
  index=$((index + 1))
done

printf '\n'
OUTPUT="$(prompt "Project folder" "./$DEFAULT_SLUG")"
require_value "$OUTPUT" "Project folder cannot be empty."

case "$OUTPUT" in
  /*) OUTPUT_DIR="$OUTPUT" ;;
  *) OUTPUT_DIR="$PWD/$OUTPUT" ;;
esac
OUTPUT_DIR="${OUTPUT_DIR%/}"

if [ -d "$OUTPUT_DIR" ] && [ -n "$(ls -A "$OUTPUT_DIR" 2>/dev/null || true)" ]; then
  fail "The folder already exists and is not empty: $OUTPUT_DIR
Choose another folder or remove that folder first."
fi

DEFAULT_AUTHOR="$(git config --global user.name 2>/dev/null || true)"
[ -n "$DEFAULT_AUTHOR" ] || DEFAULT_AUTHOR="${USER:-}"
AUTHOR="$(prompt "Your name for git commits" "$DEFAULT_AUTHOR")"
require_value "$AUTHOR" "Git author name cannot be empty."

DEFAULT_EMAIL="$(git config --global user.email 2>/dev/null || true)"
AUTHOR_EMAIL="$(prompt "Your email for git commits" "$DEFAULT_EMAIL")"
require_value "$AUTHOR_EMAIL" "Git author email cannot be empty."

printf '\n%sGitHub%s\n' "$BOLD" "$RESET"
printf 'Create an empty repository on github.com first, or use the GitHub CLI.\n'
REPO_URL="$(prompt "GitHub repository URL (leave blank to stay local)")"

USE_GH=0
GH_REPO_NAME=""
GH_VISIBILITY="private"
if [ -z "$REPO_URL" ] && command -v gh >/dev/null 2>&1; then
  CREATE_GH="$(prompt "Create a new GitHub repository automatically with gh? (y/N)" "N")"
  case "$(lower "$CREATE_GH")" in
    y|yes)
      USE_GH=1
      GH_REPO_NAME="$(prompt "GitHub repository name" "$DEFAULT_SLUG")"
      require_value "$GH_REPO_NAME" "Repository name cannot be empty."
      GH_VISIBILITY="$(prompt "Visibility (private/public)" "private")"
      [ "$(lower "$GH_VISIBILITY")" = "public" ] || GH_VISIBILITY="private"
      ;;
  esac
elif [ -z "$REPO_URL" ]; then
  warn "GitHub CLI (gh) not found. The project will be created locally;"
  warn "you can add a remote later with: git remote add origin <url>"
fi

printf '\nCreating %s ...\n' "$OUTPUT_DIR"
mkdir -p -- "$OUTPUT_DIR"
cp -R "$TEMPLATE_DIR/." "$OUTPUT_DIR/"

for name in "${SECTIONS[@]}"; do
  mkdir -p -- "$OUTPUT_DIR/$name"
done

# Fill the starter routine with this project's department and batch.
ROUTINE_FILE="$OUTPUT_DIR/Routine/routine.md"
if [ -f "$ROUTINE_FILE" ]; then
  "$PYTHON" - "$ROUTINE_FILE" "$DEPARTMENT" "$BATCH" <<'PY'
import sys
from pathlib import Path

path, department, batch = sys.argv[1:4]
file = Path(path)
text = file.read_text(encoding="utf-8")
text = text.replace("{{DEPARTMENT}}", department.replace("|", "/"))
text = text.replace("{{BATCH}}", batch.replace("|", "/"))
file.write_text(text, encoding="utf-8")
PY
fi

DESCRIPTION="$PROJECT_NAME: PDFs, notes, slides, books and study files for $DEPARTMENT-$BATCH."

{
  printf 'project_name=%s\n' "$PROJECT_NAME"
  printf 'department=%s\n' "$DEPARTMENT"
  printf 'batch=%s\n' "$BATCH"
  printf 'site_title=%s\n' "$SITE_TITLE"
  printf 'description=%s\n' "$DESCRIPTION"
  printf 'github_url=%s\n' "$REPO_URL"
  for name in "${SECTIONS[@]}"; do
    printf 'section=%s\n' "$name"
  done
} > "$OUTPUT_DIR/site.conf"

chmod +x "$OUTPUT_DIR/upload.sh" "$OUTPUT_DIR/deploy.sh" "$OUTPUT_DIR/tools/build_site.py"

printf 'Building the website ...\n'
if ! (cd "$OUTPUT_DIR" && "$PYTHON" -B tools/build_site.py); then
  fail "The website could not be built. The generated folder is at $OUTPUT_DIR"
fi

if [ ! -d "$OUTPUT_DIR/.git" ]; then
  if ! (cd "$OUTPUT_DIR" && git init -b main >/dev/null 2>&1); then
    (cd "$OUTPUT_DIR" && git init >/dev/null)
    (cd "$OUTPUT_DIR" && git symbolic-ref HEAD refs/heads/main)
  fi
fi

git -C "$OUTPUT_DIR" config user.name "$AUTHOR"
git -C "$OUTPUT_DIR" config user.email "$AUTHOR_EMAIL"
git -C "$OUTPUT_DIR" add -A
git -C "$OUTPUT_DIR" commit -m "Initial academic notes site" >/dev/null

PUSH_STATUS="not pushed"
if [ -n "$REPO_URL" ]; then
  git -C "$OUTPUT_DIR" remote add origin "$REPO_URL"
  say "Pushing the first commit to GitHub ..."
  if git -C "$OUTPUT_DIR" push -u origin main; then
    PUSH_STATUS="pushed to $REPO_URL"
  else
    PUSH_STATUS="commit created, but the first push failed"
    warn "The first push failed. Check the repository URL and your GitHub login."
    warn "Then run: cd \"$OUTPUT_DIR\" && git push -u origin main"
  fi
elif [ "$USE_GH" -eq 1 ]; then
  if ! gh auth status >/dev/null 2>&1; then
    warn "GitHub CLI is not logged in. Starting gh auth login ..."
    gh auth login || warn "GitHub login was not completed."
  fi
  say "Creating GitHub repository $GH_REPO_NAME ($GH_VISIBILITY) ..."
  if gh repo create "$GH_REPO_NAME" "--$GH_VISIBILITY" \
      --source "$OUTPUT_DIR" --remote origin --push; then
    PUSH_STATUS="pushed to GitHub repository $GH_REPO_NAME"
  else
    PUSH_STATUS="created locally; GitHub repository setup did not finish"
    warn "GitHub repository creation failed. The local project is still ready."
    warn "You can add a remote later with: git remote add origin <url>"
  fi
fi

printf '\n%sDone!%s\n' "$GREEN$BOLD" "$RESET"
printf '  Project:  %s (%s)\n' "$OUTPUT_DIR" "$PROJECT_NAME"
printf '  Sections: %s\n' "$SECTION_COUNT"
printf '  Git:      %s\n' "$PUSH_STATUS"
printf '\n%sNext steps%s\n' "$BOLD" "$RESET"
printf '  1. Open the section folders, create subfolders, and paste your files.\n'
printf '  2. Run:  cd "%s" && ./upload.sh\n' "$OUTPUT_DIR"
printf '  3. Publish with GitHub Pages: cd "%s" && ./deploy.sh\n' "$OUTPUT_DIR"
printf '     (or connect the repository to Netlify, Vercel or Cloudflare Pages).\n'
printf '\nThe daily GitHub Action removes expired New badges automatically.\n'
