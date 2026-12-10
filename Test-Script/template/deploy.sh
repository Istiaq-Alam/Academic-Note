#!/usr/bin/env bash
# One command: upload the latest files and enable GitHub Pages for this repo.
#
# Requirements:
#   - the project has an origin remote on github.com
#   - the GitHub CLI (gh) is installed and logged in
#     (in Codespaces, GITHUB_TOKEN is used automatically when gh has no login)
#
# Run: ./deploy.sh
# Used by create-project.sh as: ./deploy.sh --skip-upload

set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

say() { printf '\033[1;34m%s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m%s\033[0m\n' "$*" >&2; }
fail() { printf '\033[1;31m%s\033[0m\n' "$*" >&2; exit 1; }

SKIP_UPLOAD=0
for argument in "$@"; do
  case "$argument" in
    --skip-upload) SKIP_UPLOAD=1 ;;
    *) fail "Unknown option: $argument" ;;
  esac
done

command -v git >/dev/null 2>&1 || fail "Git is required."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 ||
  fail "This folder is not a git repository yet. Run create-project.sh first."

if ! git remote get-url origin >/dev/null 2>&1; then
  fail "No origin remote. Add one with: git remote add origin <github-repository-url>"
fi

if ! command -v gh >/dev/null 2>&1; then
  warn "GitHub CLI (gh) is not installed, so Pages cannot be enabled automatically."
  warn "Install it from https://cli.github.com/ and run ./deploy.sh again."
  warn ""
  warn "Manual alternative:"
  warn "  1. Push this project to GitHub."
  warn "  2. Repository Settings -> Pages -> Deploy from a branch."
  warn "  3. Choose the main branch and the / (root) folder."
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  if [ -n "${GITHUB_TOKEN:-}" ] && [ -z "${GH_TOKEN:-}" ]; then
    export GH_TOKEN="$GITHUB_TOKEN"
    say "Using the Codespaces GITHUB_TOKEN for GitHub CLI authentication."
  fi
fi

if ! gh auth status >/dev/null 2>&1; then
  warn "GitHub CLI is not logged in. Opening gh auth login ..."
  gh auth login || fail "GitHub login was not completed."
fi

origin="$(git remote get-url origin)"
repo=""
case "$origin" in
  git@github.com:*) repo="${origin#git@github.com:}" ;;
  ssh://git@github.com/*) repo="${origin#ssh://git@github.com/}" ;;
  https://github.com/*) repo="${origin#https://github.com/}" ;;
  http://github.com/*) repo="${origin#http://github.com/}" ;;
esac
repo="${repo%.git}"
repo="${repo%/}"

if [ -z "$repo" ] || [ "${repo#*/}" = "$repo" ]; then
  fail "The origin remote is not a github.com repository: $origin
Add a GitHub remote with: git remote set-url origin <github-repository-url>"
fi

branch="$(git symbolic-ref --short HEAD 2>/dev/null || echo main)"

if [ "$SKIP_UPLOAD" -eq 0 ]; then
  say "Uploading the latest files ..."
  if [ -x ./upload.sh ]; then
    ./upload.sh
  else
    fail "upload.sh is missing or not executable."
  fi
else
  say "Skipping upload; the site was just pushed."
fi

say "Enabling GitHub Pages for $repo ($branch, root folder) ..."
err_file="$(mktemp)"
trap 'rm -f "$err_file"' EXIT

if gh api "repos/$repo/pages" >/dev/null 2>&1; then
  if ! gh api --method PUT "repos/$repo/pages" \
      -f "build_type=legacy" \
      -f "source[branch]=$branch" -f "source[path]=/" >/dev/null 2>"$err_file"; then
    fail "Could not update GitHub Pages:
$(cat "$err_file")
Check that you have admin permission on the repository."
  fi
else
  if ! gh api --method POST "repos/$repo/pages" \
      -f "build_type=legacy" \
      -f "source[branch]=$branch" -f "source[path]=/" >/dev/null 2>"$err_file"; then
    fail "Could not enable GitHub Pages:
$(cat "$err_file")
The repository may be private on a plan without Pages support."
  fi
fi

url="$(gh api "repos/$repo/pages" --jq '.html_url // empty' 2>/dev/null || true)"
if [ -z "$url" ]; then
  owner="${repo%%/*}"
  name="${repo##*/}"
  url="https://${owner}.github.io/${name}/"
fi

printf '\n'
say "GitHub Pages is enabled."
say "Site: $url"
say "The first deployment can take a minute or two. Reload if it shows 404."
