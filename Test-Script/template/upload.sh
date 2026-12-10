#!/usr/bin/env bash
# Scan the section folders, update index.html, commit, and push.
# Day-to-day use: paste files into a subfolder, then run ./upload.sh

set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

say() { printf '\033[1;34m%s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m%s\033[0m\n' "$*" >&2; }
fail() { printf '\033[1;31m%s\033[0m\n' "$*" >&2; exit 1; }

if command -v python3 >/dev/null 2>&1; then
  PYTHON=python3
elif command -v python >/dev/null 2>&1; then
  PYTHON=python
else
  fail "Python 3 is required. Install it from https://www.python.org/downloads/ and try again."
fi

if [ ! -f site.conf ]; then
  fail "site.conf is missing. Run this script from inside the generated project folder."
fi

if [ ! -f tools/build_site.py ]; then
  fail "tools/build_site.py is missing. Re-copy the project template."
fi

if [ -f Routine/routine.md ] && ! grep -q '^|' Routine/routine.md; then
  warn "Routine/routine.md does not contain a Markdown table."
  warn "The routine section will show an error until the table is restored."
fi

say "Scanning section folders..."
"$PYTHON" -B tools/build_site.py

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  warn "This folder is not a git repository yet."
  warn "The website was updated locally, but nothing can be committed or pushed."
  warn "Run: git init -b main && git add -A && git commit -m \"Initial site\""
  exit 0
fi

# GitHub rejects files larger than 100 MB. Warn before the push fails.
large_files="$(find . -path ./.git -prune -o -type f -size +95M -print 2>/dev/null || true)"
if [ -n "$large_files" ]; then
  warn "These files are close to GitHub's 100 MB limit:"
  printf '%s\n' "$large_files" | sed 's/^/  /' >&2
  warn "The push may fail. Consider Git LFS or another host for very large files."
fi

git add -A

if git diff --cached --quiet; then
  say "No changes to upload. Everything is already up to date."
  exit 0
fi

commit_message="Add study files - $(date '+%Y-%m-%d %H:%M')"
if ! git commit -m "$commit_message" >/dev/null; then
  fail "Could not create the git commit. Check your git user name and email."
fi
say "Committed: $commit_message"

if ! git remote get-url origin >/dev/null 2>&1; then
  warn "No GitHub remote is configured, so the commit is saved only on this computer."
  warn "Add one with:"
  warn "  git remote add origin <your-repository-url>"
  warn "  git push -u origin main"
  exit 0
fi

branch="$(git symbolic-ref --short HEAD 2>/dev/null || echo main)"
say "Pushing to GitHub ($branch)..."

if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  push_command=(git push)
else
  push_command=(git push -u origin "$branch")
fi

if "${push_command[@]}"; then
  say "Done. GitHub now has the new files and the updated index.html."
  say "If Pages or Vercel is connected, the site will update in a minute or two."
else
  fail "Push failed. Check your internet connection and GitHub login, then run ./upload.sh again."
fi
