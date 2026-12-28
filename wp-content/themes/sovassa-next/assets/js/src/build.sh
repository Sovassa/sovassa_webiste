#!/bin/sh
# Builds stage.js into ../stage.min.js. Needs Node. Packages go into a temporary folder.
set -e
cd "$(dirname "$0")"
HERE=$(pwd)
WORK=$(mktemp -d)
cp stage.js ribbons.json "$WORK"
cd "$WORK"
npm init -y >/dev/null
npm install --silent three@0.188.0 esbuild@0.28.2
./node_modules/.bin/esbuild stage.js --bundle --minify --format=iife --target=es2020 --log-level=warning --outfile="$HERE/../stage.min.js"
echo "Built $(gzip -c "$HERE/../stage.min.js" | wc -c) bytes compressed. Keep it under 200000."
