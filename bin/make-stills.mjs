#!/usr/bin/env node
/**
 * Makes the still pictures of the 3D scenes. A page shows them while its 3D loads, and where 3D cannot run. Cards, menus and articles use them too.
 * They are photographed from the scenes themselves, so run this again after changing a model:
 *
 *   1. node bin/make-stills.mjs
 *   2. Open the local page whose model changed in a window of about 1440 by 796, open the browser's console, and paste the line this prints.
 *      The homepage makes its own pictures, /services/ those of the city on its table, and a service page those of its own place.
 *   3. Do the same in a window of about 375 by 812, for the pictures phones and tablets get.
 *   4. The homepage also prints numbers for inc/home.php ('city'): the first four from the wide window, the last four from the small one.
 *      /services/ prints numbers for sovassa_next_names() in inc/place.php.
 *
 * Needs cwebp (brew install webp). Listens on this computer only.
 */
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const PORT = 8124, OUT = fileURLToPath(new URL("../wp-content/themes/sovassa-next/assets/images/stage/", import.meta.url)), run = promisify(execFile);

/**
 * Four close-ups of every service's place, one for each thing it delivers, in that order (parent theme, inc/content/services.php).
 * Each one: how far the place is put together (0 to 4) or settings for the view, then where the camera looks. n: 0 at work, 1 with the steps.
 * crop: [left, top, width, height] as shares of the place, in the shape 4 by 3. mx, my: seen more from the side or from above.
 */
const LOOKS = {
  web: [[4, { n: 0, mx: 0.6, crop: [0.1, 0.14, 0.48, 0.36] }], [1.95, { n: 1, crop: [0.13, 0.16, 0.76, 0.57] }], [0.95, { n: 1, crop: [0.18, 0.3, 0.6, 0.45] }], [4, { n: 0, mx: 1.2, crop: [0.36, 0.37, 0.52, 0.39] }]],
  apps: [[0.95, { n: 1, crop: [0.16, 0.27, 0.6, 0.45] }], [1.95, { n: 1, crop: [0.18, 0.16, 0.66, 0.495] }], [{ fixed: 4, when: 0 }, { n: 0, crop: [0.2, 0.1, 0.6, 0.45] }], [{ fixed: 4, when: 9 }, { n: 0, crop: [0.18, 0.4, 0.6, 0.45] }]],
  ai: [[{ fixed: 4, when: 3 }, { n: 0, crop: [0.3, 0.08, 0.56, 0.42] }], [{ fixed: 4, when: 1.1 }, { n: 0, mx: 0.8, crop: [0.06, 0.34, 0.56, 0.42] }], [1.92, { n: 1, crop: [0.32, 0.37, 0.6, 0.45] }], [0.95, { n: 1, crop: [0.3, 0.42, 0.46, 0.345] }]],
  design: [[0.92, { n: 1, crop: [0.14, 0.27, 0.62, 0.465] }], [1.9, { n: 1, crop: [0.18, 0.2, 0.62, 0.465] }], [{ fixed: 4, when: 7 }, { n: 0, crop: [0.18, 0.16, 0.6, 0.45] }], [{ fixed: 4, when: 0 }, { n: 0, crop: [0.1, 0.06, 0.7, 0.525] }]],
  seo: [[0.75, { n: 1, crop: [0.14, 0.24, 0.64, 0.48] }], [1.92, { n: 1, crop: [0.16, 0.3, 0.64, 0.48] }], [2.95, { n: 1, crop: [0.16, 0.24, 0.62, 0.465] }], [{ fixed: 4, when: 5.2 }, { n: 0, crop: [0.2, 0.24, 0.6, 0.45] }]],
  digital: [[0.95, { n: 1, crop: [0.18, 0.22, 0.6, 0.45] }], [2.95, { n: 1, crop: [0.1, 0.3, 0.7, 0.525] }], [{ fixed: 4, when: 12 }, { n: 0, mx: 0.6, crop: [0.2, 0.14, 0.6, 0.45] }], [{ fixed: 4, when: 12 }, { n: 0, mx: -0.6, crop: [0.1, 0.34, 0.56, 0.42] }]],
  social: [[0.95, { n: 1, crop: [0.195, 0.455, 0.42, 0.315] }], [1.95, { n: 1, crop: [0.18, 0.34, 0.6, 0.45] }], [{ fixed: 4, when: 2.4 }, { n: 0, crop: [0.18, 0.2, 0.64, 0.48] }], [{ fixed: 4, when: 2.4 }, { n: 0, mx: 1, crop: [0.36, 0.22, 0.52, 0.39] }]],
  ads: [[1.95, { n: 1, crop: [0.2, 0.34, 0.6, 0.45] }], [0.95, { n: 1, crop: [0.26, 0.26, 0.6, 0.45] }], [{ fixed: 4, when: 3 }, { n: 0, crop: [0.32, 0.1, 0.6, 0.45] }], [{ fixed: 4, when: 3 }, { n: 0, crop: [0.14, 0.36, 0.56, 0.42] }]],
  content: [[0.95, { n: 1, crop: [0.16, 0.24, 0.6, 0.45] }], [1.7, { n: 1, crop: [0.14, 0.24, 0.64, 0.48] }], [{ fixed: 4, when: 3 }, { n: 0, crop: [0.4, 0.2, 0.5, 0.375] }], [{ fixed: 4, when: 3 }, { n: 0, crop: [0.22, 0.38, 0.6, 0.45] }]]
};

/**
 * One cover for every article, by the address of the article: a moment that belongs to what it is about. An article without a cover
 * borrows a close-up of its service (sovassa_next_cover() in inc/place.php). Written like the close-ups above; n: 2 is the evening.
 */
const COVERS = {
  web: {
    "how-to-brief-a-website-project": [0.9, { n: 1, mx: -0.5, crop: [0.08, 0.2, 0.8, 0.6] }], "how-much-does-a-business-website-cost": [{ fixed: 4, when: 0.4 }, { n: 0, mx: -0.8, crop: [0.06, 0.26, 0.7, 0.525] }],
    "website-redesign-checklist": [2.5, { n: 1, crop: [0.1, 0.1, 0.8, 0.6] }], "landing-page-vs-website": [{ fixed: 4, when: 2 }, { n: 0, mx: -0.4, crop: [0.12, 0.18, 0.46, 0.345] }],
    "website-speed-and-conversion": [{ fixed: 4, when: 6 }, { n: 0, mx: 0.9, crop: [0.12, 0.38, 0.74, 0.555] }], "how-to-build-a-b2b-website": [1.6, { n: 1, mx: 0.7, crop: [0.1, 0.12, 0.8, 0.6] }],
    "cms-comparison": [2.9, { n: 1, mx: -0.6, crop: [0.12, 0.06, 0.74, 0.555] }], "website-launch-checklist": [{ fixed: 4 }, { n: 2, crop: [0.08, 0.1, 0.8, 0.6] }]
  },
  apps: {
    "how-much-does-it-cost-to-build-an-app": [{ fixed: 4, when: 0 }, { n: 0, crop: [0.04, 0.06, 0.92, 0.69] }], "how-long-does-app-development-take": [2.6, { n: 1, crop: [0.1, 0.1, 0.8, 0.6] }],
    "mvp-vs-full-product": [0.92, { n: 1, mx: -0.5, crop: [0.18, 0.3, 0.5, 0.375] }], "native-vs-cross-platform": [{ fixed: 4, when: 0 }, { n: 0, mx: 1, crop: [0.36, 0.06, 0.56, 0.42] }],
    "flutter-vs-react-native": [{ fixed: 4, when: 0 }, { n: 0, mx: -1, crop: [0.38, 0.06, 0.56, 0.42] }], "signs-your-business-needs-an-app": [{ fixed: 4, when: 5 }, { n: 0, mx: -0.6, crop: [0.04, 0.42, 0.62, 0.465] }],
    "how-to-validate-an-app-idea": [1.9, { n: 1, mx: -0.6, crop: [0.1, 0.18, 0.8, 0.6] }], "common-app-development-mistakes": [2.2, { n: 1, mx: 0.9, crop: [0.12, 0.08, 0.8, 0.6] }],
    "how-to-choose-an-app-development-company": [{ fixed: 4 }, { n: 2, crop: [0.12, 0.12, 0.8, 0.6] }]
  },
  seo: { "a-practical-seo-starting-point": [0.72, { n: 1, mx: 0.6, crop: [0.2, 0.2, 0.7, 0.525] }], "seo-vs-paid-advertising": [{ fixed: 4, when: 5.2 }, { n: 0, mx: 0.4, crop: [0.06, 0.04, 0.88, 0.66] }], "how-long-seo-takes": [2.4, { n: 1, mx: -0.5, crop: [0.08, 0.24, 0.76, 0.57] }] },
  digital: { "marketing-metrics-businesses-should-track": [0.95, { n: 1, mx: -0.6, crop: [0.1, 0.28, 0.56, 0.42] }], "b2b-lead-generation": [{ fixed: 4, when: 12 }, { n: 0, mx: 0.5, crop: [0.4, 0.36, 0.52, 0.39] }], "why-websites-do-not-generate-leads": [1.9, { n: 1, crop: [0.1, 0.16, 0.8, 0.6] }] },
  social: { "linkedin-for-b2b-companies": [{ fixed: 4 }, { n: 2, crop: [0.1, 0.18, 0.8, 0.6] }] },
  content: { "content-marketing-strategy": [{ fixed: 4 }, { n: 2, crop: [0.1, 0.2, 0.8, 0.6] }] },
  ai: { "where-automation-should-wait": [{ fixed: 4 }, { n: 2, crop: [0.08, 0.14, 0.8, 0.6] }] }
};

// Runs inside the page.
async function photograph(PORT, LOOKS, COVERS) {
  const stage = window.SovassaStage, small = innerWidth < 1001, say = (...a) => console.log("[stills]", ...a);
  for (let i = 0; i < 120 && !stage.ready; i++) await new Promise((r) => setTimeout(r, 250));
  // The shadow of a tall house reaches further than its picture. It fades out in the empty room around the model instead of ending at a hard edge.
  const soft = async (url, room) => {
    const img = await createImageBitmap(await (await fetch(url)).blob()), c = new OffscreenCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0); x.globalCompositeOperation = "destination-in";
    if (room) for (const [w, h] of [[c.width, 0], [0, c.height]]) { const g = x.createLinearGradient(0, 0, w, h); [[0, 0], [0.25, 0.16], [0.5, 0.5], [0.75, 0.84], [1, 1]].forEach(([at, v]) => { g.addColorStop(at * room, `rgba(0,0,0,${v})`); g.addColorStop(1 - at * room, `rgba(0,0,0,${v})`); }); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
    return new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer());
  };
  const done = [], home = document.querySelector("[data-show]"), cuts = home ? home.dataset.show.split(",").map(Number) : [], part = (a, b, t) => a + (b - a) * t;
  // name, scene, moment, settings (off: where the scene stands in a window of 1440 by 796, or 375 by 812, so the angle is the same), quality
  const wide = !home ? [] : [
    ["home-flat", "show", { fixed: 0, flat: true }, { h: 1100, pad: 0.08, off: [0.43, 0.046] }, 82], ["home-open", "show", 0, { h: 1200, pad: 0.08, off: [0.43, 0.046] }, 82],
    ["home-taxi", "show", part(cuts[1], cuts[2], 0.8), { h: 1000, pad: 0.08, off: [0.44, 0.05] }, 80], ["home-health", "show", part(cuts[3], cuts[4], 0.8), { h: 1000, pad: 0.08, off: [-0.46, 0.05] }, 80], ["home-market", "show", part(cuts[5], 1, 0.8), { h: 1000, pad: 0.08, off: [0.44, 0.05] }, 80],
    ...[["how-to-build-a-taxi-booking-app", 1, [0.02, 0.1, 0.96, 0.72]], ["telemedicine-app-development-guide", 3, [0.02, 0.06, 0.96, 0.72]], ["multi-vendor-marketplace-development-guide", 5, [0.02, 0.06, 0.96, 0.72]]].map(([post, i, crop]) => ["cover-" + post, "show", part(cuts[i], cuts[i + 1] || 1, 0.8), { w: 1200, h: 1200, off: [i === 3 ? -0.46 : 0.44, 0.05], crop }, 80]),
    ["home-make", "make", 1, { h: 1000, pad: 0.08, win: 1.08, off: [0.43, 0] }, 80], ["home-desk", "desk", 0.5, { h: 900, w: 1064, win: 1.7 }, 80],
    ...["web", "app", "ai", "seo", "ux", "ads", "social", "content"].map((name, i) => ["street-" + name, "street", i, { h: 640, pad: 0.08, win: 2.6 }, 80]),
    // Cards and menus get the large one, the row of nine on the homepage the small one. A tower with rings of light on top needs more room.
    ...[...document.querySelectorAll("[data-trade]")].flatMap((e, i) => { const name = "trade-" + e.dataset.trade, pad = e.dataset.trade === "saas" ? 0.1 : 0.04; return [[name, "trades", i, { h: 760, pad, win: 1.8 }, 80], [name + "-small", "trades", i, { h: 420, pad, win: 1.8 }, 80]]; })
  ];
  const phone = [
    ["home-flat-small", "show", { flat: true }, { h: 900, pad: 0.08, win: 1.88, off: [0, 0.46] }, 80], ["home-open-small", "show", {}, { h: 900, pad: 0.08, win: 1.88, off: [0, 0.46] }, 80],
    ...["taxi", "health", "market"].map((name, i) => ["home-" + name + "-small", "show", { share: 0.8 }, { n: i + 1, h: 800, pad: 0.08, win: 2.4 }, 78]), ["home-make-small", "make", 1, { h: 800, pad: 0.08, win: 2.5, off: [0, -0.5] }, 78]
  ];
  // A place of its own: the opening, the steps when they are done, and the evening, seen from where they stand on the page. Then four close-ups.
  const slots = [...document.querySelectorAll('[data-stage="place"], [data-stage="table"]')], kind = slots.length && slots[0].dataset.stage, name = kind === "table" ? "city" : slots.length && slots[0].dataset.place;
  const place = () => slots.map((el, n) => {
    const v = stage.views.find((o) => o.kind === kind), moment = el.dataset.moment, set = { fixed: 4 }; if (small && n) return null; el.scrollIntoView({ block: moment === "open" ? "end" : "center", behavior: "instant" }); if (moment === "open") scrollTo({ top: 0, behavior: "instant" });
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight; stage.still(kind, set, { n, h: 200 }); const h = Math.min(r.height, r.width / v.shape); // the height of the model itself
    return ["place-" + name + (n ? "-" + moment : "") + (small ? "-small" : ""), kind, set, { n, h: small ? 760 : n ? 860 : 1000, pad: 0.08, win: H / h, off: el.hasAttribute("data-own") ? [0, 0] : [(r.left + r.width / 2 - W / 2) / h, moment === "open" ? (r.top + r.height / 2 - H / 2) / h : 0] }, small ? 78 : 82];
  }).filter(Boolean).concat(small ? [] : [...(LOOKS[name] || []).map((l, i) => ["look-" + name + "-" + (i + 1), ...l]), ...Object.entries(COVERS[name] || {}).map(([post, l]) => ["cover-" + post, ...l])].map(([file, at, settings]) => [file, kind, at, Object.assign({ w: 1600, h: 1600 }, settings), 80]));
  for (const [name, kind, at, settings, quality] of home ? (small ? phone : wide) : place()) {
    if (!stage.views.some((v) => v.kind === kind)) { say("no scene", kind); continue; }
    const { pad = 0 } = settings, png = await soft(stage.still(kind, at, settings), pad / (1 + pad * 2)), marks = /^(home-open|place-city)(-small)?$/.test(name) ? stage.marks : null;
    // The phone menu and the search window show a tiny one beside every name.
    const tiny = /^((trade|place)-[a-z-]+|home-(taxi|health|market))$/.test(name) && !/-(small|steps|end)$/.test(name) ? "&tiny=1" : "";
    done.push(await (await fetch(`http://127.0.0.1:${PORT}/save?name=${name}&quality=${quality}${tiny}`, { method: "POST", body: png })).text()); if (marks) say(name, "shape", stage.shape.toFixed(3), "numbers", JSON.stringify(marks));
    await new Promise((r) => setTimeout(r));
  }
  say(done.length + " pictures saved. Reload the page."); return done;
}

createServer(async (ask, reply) => {
  reply.setHeader("Access-Control-Allow-Origin", "*"); const url = new URL(ask.url, "http://x");
  if (url.pathname === "/run.js") { reply.setHeader("Content-Type", "text/javascript"); return reply.end(`export default await (${photograph})(${PORT}, ${JSON.stringify(LOOKS)}, ${JSON.stringify(COVERS)});`); }
  const name = url.searchParams.get("name") || ""; if (ask.method !== "POST" || !/^[a-z0-9-]+$/.test(name)) { reply.statusCode = 404; return reply.end(); }
  const parts = []; for await (const c of ask) parts.push(c);
  const room = await mkdtemp(join(tmpdir(), "stills-"));
  try {
    const png = join(room, "a.png"), webp = join(OUT, name + ".webp"); await writeFile(png, Buffer.concat(parts));
    await run("cwebp", ["-quiet", "-q", String(Math.min(100, Math.max(1, +url.searchParams.get("quality") || 80))), "-alpha_q", "90", "-m", "6", png, "-o", webp]);
    if (url.searchParams.has("tiny")) await run("cwebp", ["-quiet", "-q", "78", "-alpha_q", "90", "-m", "6", "-resize", "0", "168", png, "-o", join(OUT, name + "-tiny.webp")]);
    const line = `${name}.webp ${Math.round((await stat(webp)).size / 1024)} KB`; console.log(line); reply.end(line);
  } catch (e) { console.error(name, e.message); reply.statusCode = 500; reply.end(name + " failed: " + e.message); } finally { await rm(room, { recursive: true, force: true }); }
}).listen(PORT, "127.0.0.1", () => console.log(`Ready. In the homepage's console, paste:\n\n  await import("http://127.0.0.1:${PORT}/run.js?" + Date.now())\n`));
