#!/bin/sh
# Takes the page's files out of this repository and leaves a short note in their place.
# Run from the repository's top folder, then commit and push.
set -e
git rm -q data.js app.js app.css
cp ended/boot.js boot.js
cp ended/index.html index.html
