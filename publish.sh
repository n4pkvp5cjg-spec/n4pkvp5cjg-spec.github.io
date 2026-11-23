#!/bin/sh
# Publish personal-site/ to GitHub Pages at https://n4pkvp5cjg-spec.github.io/
# Requires: the repo n4pkvp5cjg-spec/n4pkvp5cjg-spec.github.io to exist and to be
# granted to the Pickle GitHub App. Repo creation by the App token is refused
# ("Resource not accessible by integration"), so the repo is created by the user.
set -e
REPO="n4pkvp5cjg-spec/n4pkvp5cjg-spec.github.io"
cd "$(dirname "$0")"

if [ ! -d .git ]; then
  git init -q -b main
  git config user.name "JoonYoung Shon"
  git config user.email "n4pkvp5cjg-spec@users.noreply.github.com"
fi
git add -A
git -c user.name="JoonYoung Shon" -c user.email="n4pkvp5cjg-spec@users.noreply.github.com" \
  commit -qm "Publish personal archive: 국어 37지문 문제집 PDF" || echo "nothing to commit"
git branch -M main

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/${REPO}.git"
fi

git push -u origin main

# Enable GitHub Pages (main / root) if it is not already on.
gh api "repos/${REPO}/pages" >/dev/null 2>&1 || \
  gh api -X POST "repos/${REPO}/pages" -f "source[branch]=main" -f "source[path]=/" || true

echo "Pushed. Pages status:"
gh api "repos/${REPO}/pages" --jq '{status: .status, url: .html_url, branch: .source.branch, path: .source.path}' || true
