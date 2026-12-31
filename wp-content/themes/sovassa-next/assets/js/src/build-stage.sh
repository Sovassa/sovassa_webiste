#!/bin/sh
# Builds src/stage/ into ../stage/ as small modules, so each page downloads only its own scenes. Needs Node.
# Packages go into a folder of their own: give one as the first argument to keep it between runs.
set -e
cd "$(dirname "$0")"
HERE=$(pwd); OUT="$HERE/../stage"; WORK=${1:-$(mktemp -d)}
mkdir -p "$WORK" && cd "$WORK"
[ -d node_modules/three ] || { npm init -y >/dev/null; npm install --silent three@0.188.0 esbuild@0.28.2; }
rm -rf "$OUT" && mkdir -p "$OUT"
NODE_PATH="$WORK/node_modules" ./node_modules/.bin/esbuild "$HERE/stage/main.js" --bundle --splitting --format=esm --minify --target=es2020 --log-level=warning --outdir="$OUT" --entry-names='[name]' --chunk-names='[name]-[hash]' --metafile="$WORK/meta.json"
node - "$OUT" "$WORK/meta.json" <<'JS'
const fs = require("fs"), zlib = require("zlib"), path = require("path"), [, , out, meta] = process.argv, files = JSON.parse(fs.readFileSync(meta)).outputs, LIMIT = 200000;
const size = {}, name = (f) => path.basename(f); for (const f in files) size[name(f)] = zlib.gzipSync(fs.readFileSync(path.join(out, name(f)))).length;
// Everything a scene needs: its own file and all it imports.
const need = (f, seen = new Set()) => { if (!seen.has(f)) { seen.add(f); files[f].imports.filter((i) => i.kind === "import-statement").forEach((i) => need(i.path, seen)); } return seen; };
const main = Object.keys(files).find((f) => name(f) === "main.js"), sum = (set) => [...set].reduce((n, f) => n + size[name(f)], 0), scenes = files[main].imports.filter((i) => i.kind === "dynamic-import").map((i) => i.path); let bad = 0;
const pages = { home: /\/(show|street|trades|make|desk)-/, "all services": /\/table-/ };
// A service page needs the place, and of the crafts only its own. The largest one counts.
const craft = (f) => /\/craft\//.test(files[f].entryPoint || ""), more = scenes.flatMap((f) => files[f].imports.filter((i) => i.kind === "dynamic-import").map((i) => i.path)).filter(craft);
const report = (page, all) => { const n = sum(all); console.log(page + ": " + n + " bytes compressed"); if (n > LIMIT) bad = 1; };
for (const [page, want] of Object.entries(pages)) { const all = need(main); scenes.filter((f) => want.test("/" + name(f))).forEach((f) => need(f, all)); report(page, all); }
const place = scenes.find((f) => /\/place-/.test("/" + name(f))); if (place) { const all = more.map((f) => need(f, need(place, need(main)))).sort((a, b) => sum(b) - sum(a)); if (all.length) report("service page", all[0]); }
if (bad) { console.error("Over the limit of " + LIMIT + " bytes for one page."); process.exit(1); }
JS
