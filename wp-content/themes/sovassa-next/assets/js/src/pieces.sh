#!/bin/sh
# Builds pieces.js into the file named by the first argument, for making pictures only. Needs Node.
set -e
OUT=${1:?Give a file to write, outside the theme}
cd "$(dirname "$0")"
WORK=$(mktemp -d)
cp pieces.js "$WORK"
cd "$WORK"
npm init -y >/dev/null
npm install --silent three@0.188.0 esbuild@0.28.2
./node_modules/.bin/esbuild pieces.js --bundle --minify --format=iife --target=es2020 --log-level=warning --outfile="$OUT"
