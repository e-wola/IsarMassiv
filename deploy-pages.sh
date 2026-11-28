#!/usr/bin/env bash
# Publishes the static site to GitHub Pages (branch gh-pages, served at https://e-wola.github.io/IsarMassiv/).
# Usage: bash deploy-pages.sh   (run from the repo root; main branch must be committed)
set -euo pipefail
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL="*"   # keep /IsarMassiv from being turned into a Windows path under Git Bash
REPO_NAME="${REPO_NAME:-IsarMassiv}"
BASE="/${REPO_NAME}"
TMP=".pages"
rm -rf "$TMP" && mkdir "$TMP"
cp -r site/. "$TMP/"
OUT="$TMP" BASE="$BASE" node build.mjs
# root-relative paths hard-coded in JS need the project prefix too
sed -i "s#'/kontakt/#'${BASE}/kontakt/#g; s#'/danke/'#'${BASE}/danke/'#g" "$TMP/js/tools.js" "$TMP/js/forms.js"
sed -i "s#\"url\":\"/leistungen/#\"url\":\"${BASE}/leistungen/#g" "$TMP/js/site.config.js"
touch "$TMP/.nojekyll"
cd "$TMP"
rm -rf .git && git init -q -b gh-pages
git add -A
git commit -q -m "Deploy site to GitHub Pages"
git -c credential.helper=manager -c http.postBuffer=524288000 push -f "$(git -C .. remote get-url origin)" gh-pages:gh-pages
cd .. && rm -rf "$TMP"
