/**
 * The city's places: one landmark for each service, the car, and everything that stands on a street.
 * Each landmark builds into a kit and returns its moving parts, so the same place can stand small on a phone and large on a street.
 * run(t, near): t is the time, near goes from 0 to 1 as the visitor arrives.
 */
import { Group } from "three";
import { make, K, windows, plan, ring, shape as shape2, HEART, ARROW, pill, text, tick, now, clamp, mix, ease, span, sin, cos, PI, min, max, abs, floor, round } from "./kit.js";

const INK = "#0a1a30", TEAL = "#1fd6d6", PALE = "#dcf0f2", SOFT = "#8296a8", LINE = "#d3dee6";
const bit = (fn, seed) => make(fn, { seed, reach: 0.5 });
// In the small city, parts too small to notice are left out.
const parts = (o, bits) => (fn, always) => { const b = o.mini && !always ? new Group() : bit(fn); if (!(o.mini && !always)) bits.push(b); return b; };
// On a service's own page a place is put together in steps: S(step, how late in that step) comes before the parts it belongs to.
const nil = () => {};
const at = (g, x, y, z, turn = 0, size = 1) => { g.position.set(x, y, z); g.rotation.y = turn; g.scale.setScalar(size); return g; };

/* ---------- Drawings on signs ---------- */

const bars = (k, x, y, w, h, n, gap, color = LINE) => { for (let i = 0; i < n; i++) pill(k, x, y + i * gap, w * [1, 0.86, 0.94, 0.6][i % 4], h, h / 2, color); };
const arrow = (k, x, y, s, color) => { k.strokeStyle = color; k.lineWidth = s * 0.2; k.lineCap = k.lineJoin = "round"; k.beginPath(); k.moveTo(x - s / 2, y); k.lineTo(x + s / 2, y); k.moveTo(x + s * 0.1, y - s * 0.4); k.lineTo(x + s / 2, y); k.lineTo(x + s * 0.1, y + s * 0.4); k.stroke(); };
const heart = (k, x, y, s, color) => { k.fillStyle = color; k.beginPath(); HEART.forEach(([a, b], i) => k[i ? "lineTo" : "moveTo"](x + a * s, y - b * s)); k.fill(); };
const person = (k, x, y, r, a, b) => { k.fillStyle = a; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); k.save(); k.clip(); k.fillStyle = b; k.beginPath(); k.arc(x, y - r * 0.15, r * 0.4, 0, 7); k.arc(x, y + r * 0.95, r * 0.72, 0, 7); k.fill(); k.restore(); };

// The street has one quiet story: every service helps the same small chair shop.
const chair = (k, x, y, s, a = INK, b = TEAL) => { k.strokeStyle = SOFT; k.lineWidth = s * 0.035; k.lineCap = "round"; k.beginPath(); [-1, 1].forEach((i) => { k.moveTo(x + i * s * 0.36, y - s * 0.16); k.lineTo(x + i * s * 0.4, y); }); k.stroke(); pill(k, x - s * 0.4, y - s, s * 0.8, s * 0.78, s * 0.16, a); pill(k, x - s * 0.32, y - s * 0.5, s * 0.64, s * 0.2, s * 0.08, b); pill(k, x - s * 0.4, y - s * 0.36, s * 0.8, s * 0.22, s * 0.07, a); [-1, 1].forEach((i) => pill(k, x + i * s * 0.44 - s * 0.1, y - s * 0.62, s * 0.2, s * 0.48, s * 0.09, a)); };
const glassy = (k, x, y, r, color) => { k.strokeStyle = color; k.lineWidth = r * 0.36; k.lineCap = "round"; k.beginPath(); k.arc(x, y, r, 0, 7); k.moveTo(x + r * 0.75, y + r * 0.75); k.lineTo(x + r * 1.6, y + r * 1.6); k.stroke(); };

/* ---------- Things on a street ---------- */

export function car({ taxi = 1, color = K.teal } = {}) {
  return bit((k) => {
    k.loft(color, plan(1.02, 0.42, 0.13), [[0.075, 0.03, -0.6], [0.105, 0, 0], [0.2, 0, 0.05], [0.236, 0.016, 0.7], [0.25, 0.05, 1.3], [0.252, 0.06, PI / 2], [0.252, 0.06, PI / 2, 0]]);
    k.in(-0.05, 0, 0, 0, () => { k.loft(K.pane, plan(0.62, 0.36, 0.1), [[0.25, 0, 0.5], [0.345, 0.06, 0.6]]); k.loft(color, plan(0.62, 0.36, 0.1), [[0.342, 0.054, 0.6], [0.362, 0.07, 1], [0.37, 0.1, PI / 2], [0.37, 0.1, PI / 2, 0]]); });
    [-0.31, 0.31].forEach((x) => [-1, 1].forEach((s) => { k.rod([x, 0.088, s * 0.14], [x, 0.088, s * 0.218], 0.088, K.dark, 20, 1); k.rod([x, 0.088, s * 0.2], [x, 0.088, s * 0.224], 0.05, K.steel, 14, 1); }));
    [-1, 1].forEach((s) => { k.box(0.02, 0.035, 0.09, K.lamp, { x: 0.503, y: 0.155, z: s * 0.13, b: 0.004, hole: 1 }); k.box(0.02, 0.03, 0.08, K.beam, { x: -0.503, y: 0.165, z: s * 0.13, b: 0.004, hole: 1 }); });
    k.box(0.9, 0.03, 0.43, K.dark, { y: 0.075, r: 0.12, b: 0.004, hole: 1 });
    if (taxi) { k.box(0.17, 0.065, 0.08, K.lamp, { x: -0.05, y: 0.37, r: 0.02, b: 0.012 }); }
    k.solid(0, 0.02, 0, 0.98, 0.3, 0.38);
  });
}
const goods = {
  chair(k, a = K.navy, b = K.teal) { k.box(0.36, 0.1, 0.34, a, { y: 0.075, r: 0.05, b: 0.02 }); k.box(0.36, 0.33, 0.09, a, { y: 0.09, z: -0.14, r: 0.04, b: 0.03 }); [-1, 1].forEach((s) => k.box(0.08, 0.19, 0.34, a, { x: s * 0.17, y: 0.075, r: 0.035, b: 0.025 })); k.box(0.24, 0.05, 0.24, b, { y: 0.17, z: 0.02, r: 0.04, b: 0.02 }); [-1, 1].forEach((s) => [-1, 1].forEach((q) => k.rod([s * 0.14, 0, q * 0.13], [s * 0.13, 0.08, q * 0.12], 0.012, K.steel, 6))); },
  lamp(k, h = 0.5) { k.drum(0.075, 0.015, K.steel, { hole: 1 }); k.drum(0.009, h, K.steel, { b: 0, hole: 1, n: 6 }); k.drum(0.1, 0.13, K.lamp, { y: h - 0.03, r2: 0.065, b: 0.004, hole: 1 }); },
  vase(k, m = K.teal, s = 1) { k.in(0, 0, 0, 0, () => k.loft(m, ring(0.1, 20), [[0, 0.05, 0], [0.07, 0.004, -0.2], [0.13, 0.012, 0.4], [0.2, 0.06, 0.6], [0.24, 0.062, -0.2], [0.26, 0.052, 0.2], [0.26, 0.06, PI / 2], [0.26, 0.06, PI / 2, 0]]), s); },
  bag(k, m = K.snow, s = 1) { k.in(0, 0, 0, 0, () => { k.box(0.2, 0.22, 0.09, m, { r: 0.01, b: 0.006 }); k.rod([-0.05, 0.22, 0.02], [-0.03, 0.3, 0.02], 0.006, K.navy, 6); k.rod([0.05, 0.22, 0.02], [0.03, 0.3, 0.02], 0.006, K.navy, 6); k.rod([-0.03, 0.3, 0.02], [0.03, 0.3, 0.02], 0.006, K.navy, 6); }, s); },
  box(k, s = 0.22, m = K.mist) { k.box(s, s * 0.8, s, m, { r: 0.01, b: 0.008 }); k.box(s * 1.01, s * 0.81, s * 0.2, K.teal, { r: 0.004, b: 0.004, hole: 1 }); }
};
// A sloping cloth roof with stripes, above a shop window. Its back edge is at z = 0.
function awning(k, w, { x = 0, y = 0, z = 0, out = 0.36, drop = 0.16, a = K.teal, b = K.snow, n = round9(w) } = {}) {
  const l = Math.hypot(out, drop), ny = out / l, nz = drop / l, W = w / n;
  k.in(x, y, z, 0, () => { k.solid(0, -drop * 0.6, out / 2, w, 0.04, out); for (let i = 0; i < n; i++) { const m = i % 2 ? b : a, L = -w / 2 + i * W, R = L + W; k.quad(m, [L, -drop, out], [R, -drop, out], [R, 0, 0], [L, 0, 0], [0, ny, nz]); k.quad(m, [L, -drop - 0.075, out], [R, -drop - 0.075, out], [R, -drop, out], [L, -drop, out], [0, 0, 1]); k.quad(K.dusk, [R, -drop, out], [L, -drop, out], [L, -0.02, 0], [R, -0.02, 0], [0, -ny, -nz]); } });
}
const round9 = (w) => max(5, floor(w / 0.2) | 1);
// A door that slides aside. Returns the moving leaf.
function door(k, { x = 0, y = 0, z = 0, w = 0.4, h = 0.72, frame = K.navy } = {}) {
  k.box(w + 0.1, 0.05, 0.08, frame, { x, y: y + h, z }); [-1, 1].forEach((s) => k.box(0.05, h, 0.08, frame, { x: x + s * (w / 2 + 0.025), y, z }));
  const leaf = bit((d) => { d.slab(w, h, 0.02, K.clear, { r: 0.01, b: 0.004 }); d.box(0.02, h * 0.3, 0.02, K.steel, { x: w * 0.36, y: h * 0.34, z: 0.03, hole: 1 }); [[0, 0.02, w, 0.03], [0, h - 0.04, w, 0.03]].forEach(([a, b, c, e]) => d.box(c, e, 0.03, frame, { x: a, y: b, hole: 1 })); });
  leaf.home = [x, y, z - 0.02]; leaf.open = (v) => leaf.position.set(x - w * 0.88 * v, y, z - 0.045); leaf.open(0); return leaf;
}
const things = (k, list) => list.forEach(([what, x, z, ...rest]) => k[what](x, z, ...rest));

/* ---------- The eight services ---------- */

export const land = {
  // Web development: a shop whose front is a website. The picture on the page is a real room, and the products are real.
  web(k, o = {}) {
    const glass = o.glass || windows({ on: 0.3 }), Z = 0.86, bits = [], piece = parts(o, bits), S = o.step || nil;
    S(2); k.block(3, 2.52, 1.34, { z: -0.28, glass, cols: 6, side: 3, rows: 3, plain: [0], pier: 0.06, beam: 0.1, roof: { wall: 0.08, over: 0.02 } });
    // The room behind the page
    S(2, 0.3); k.box(2.86, 0.06, 0.38, K.snow, { z: 0.58, hole: 1 }); k.quad(K.ice, [-1.46, 0.06, 0.4], [1.46, 0.06, 0.4], [1.46, 0.98, 0.4], [-1.46, 0.98, 0.4], [0, 0, 1]); k.box(2.96, 0.08, 0.46, K.snow, { y: 0.98, z: 0.63 });
    [-1, 1].forEach((s) => k.box(0.1, 2.5, 0.52, K.navy, { x: s * 1.45, z: 0.62, r: 0.02 }));
    k.box(2.7, 0.02, 0.05, K.lamp, { y: 0.955, z: 0.66, hole: 1 });
    // Shop windows with products
    S(2, 0.5); [-0.6, 0.27, 0.8].forEach((x) => k.box(0.06, 0.94, 0.08, K.navy, { x, y: 0.05, z: Z - 0.04, hole: 1 })); k.box(2.86, 0.075, 0.1, K.navy, { z: Z - 0.035, hole: 1 });
    [[-1.0, 0.76], [-0.165, 0.8], [1.115, 0.56]].forEach(([x, w]) => k.slab(w, 0.9, 0.012, K.clear, { x, y: 0.07, z: Z - 0.05, r: 0.004, b: 0.002 }));
    S(3); [[-1.18, 0.2], [-0.84, 0.32], [-0.34, 0.16], [0.02, 0.3], [1.12, 0.24]].forEach(([x, h]) => k.drum(0.13, h, K.snow, { x, y: 0.06, z: 0.62 }));
    k.in(-1.18, 0.26, 0.62, 0.3, () => goods.vase(k, K.teal, 0.95)); k.in(-0.84, 0.38, 0.62, 0, () => goods.lamp(k, 0.36)); k.in(-0.34, 0.22, 0.62, 0.3, () => goods.chair(k, K.teal, K.snow), 0.75); k.in(0.02, 0.36, 0.62, 0, () => goods.vase(k, K.navy, 0.8)); k.in(1.12, 0.3, 0.62, -0.3, () => goods.bag(k, K.navy, 1.1));
    S(2, 0.6); const leaf = door(k, { x: 0.535, y: 0.05, z: Z - 0.04, w: 0.42, h: 0.8 }); if (!o.mini) bits.push(leaf);
    S(3, 0.2); awning(k, 2.86, { y: 1.13, z: Z + 0.01, out: 0.34, drop: 0.15, n: 19 });
    // The page: words on the left, a real little room as its picture
    S(2, 0.7); k.sign(1.66, 1.16, (c, w, h) => {
      pill(c, 0, 0, w, h, 0, "#ffffff"); const u = w / 100; c.fillStyle = TEAL; c.beginPath(); c.arc(7 * u, 7 * u, 2.4 * u, 0, 7); c.fill(); [30, 45, 60].forEach((x) => pill(c, x * u, 6 * u, 10 * u, 2 * u, u, "#c3d0da")); pill(c, 82 * u, 4 * u, 13 * u, 6 * u, 3 * u, INK);
      text(c, "Chairs made", 5 * u, 25 * u, 13 * u, INK, 600); text(c, "to last.", 5 * u, 37.5 * u, 13 * u, INK, 600); bars(c, 5 * u, 43 * u, 46 * u, 1.8 * u, 2, 4 * u); pill(c, 5 * u, 52 * u, 32 * u, 10.4 * u, 5.2 * u, TEAL); text(c, "Shop now", 21 * u, 59 * u, 5.2 * u, INK, 600, "center");
    }, { x: -0.55, y: 1.13, z: Z - 0.008, px: 420 });
    k.box(2.86, 0.03, 0.44, K.snow, { y: 1.1, z: 0.62, hole: 1 }); [[1.4, 0.05], [0.31, 0.05]].forEach(([x, w]) => k.box(w, 1.16, 0.44, K.snow, { x, y: 1.13, z: 0.64, hole: 1 })); k.quad(K.ice, [0.33, 1.13, 0.405], [1.38, 1.13, 0.405], [1.38, 2.3, 0.405], [0.33, 2.3, 0.405], [0, 0, 1]); k.box(1.1, 0.05, 0.44, K.snow, { x: 0.86, y: 2.25, z: 0.64, hole: 1 }); k.box(0.7, 0.02, 0.05, K.lamp, { x: 0.86, y: 2.235, z: 0.68, hole: 1 });
    S(3, 0.1); k.drum(0.36, 0.05, K.teal, { x: 0.84, y: 1.13, z: 0.62 }); k.in(0.8, 1.18, 0.62, 0.42, () => goods.chair(k), 1.35); k.in(1.2, 1.13, 0.58, 0, () => goods.lamp(k, 0.86));
    // The browser's bar is the shop's sign
    S(2, 1); k.box(3.04, 0.3, 0.6, K.navy, { y: 2.29, z: 0.62, r: 0.03, b: 0.02 }); [0, 1, 2].forEach((i) => k.ball(0.038, [K.teal, K.snow, K.steel][i], { x: -1.36 + i * 0.13, y: 2.44, z: 0.925, n: 14 }));
    k.slab(1.7, 0.17, 0.03, K.snow, { x: 0.08, y: 2.355, z: 0.918, r: 0.084 }); k.sign(1.2, 0.12, (c, w, h) => { c.strokeStyle = "#5c7086"; c.lineWidth = h * 0.09; c.strokeRect(h * 0.3, h * 0.46, h * 0.36, h * 0.3); c.beginPath(); c.arc(h * 0.48, h * 0.44, h * 0.14, PI, 0); c.stroke(); text(c, "your shop, open day and night", h, h * 0.74, h * 0.62, "#40546a", 500); }, { x: 0.02, y: 2.38, z: 0.951, px: 420 });
    // On the roof
    k.box(0.9, 0.16, 0.5, K.steel, { x: -0.6, y: 2.6, z: -0.4, r: 0.03 }); k.box(0.82, 0.02, 0.42, K.pane, { x: -0.6, y: 2.755, z: -0.4, hole: 1 }); k.box(0.34, 0.22, 0.3, K.mist, { x: 0.75, y: 2.6, z: -0.55 }); k.drum(0.1, 0.03, K.slate, { x: 0.75, y: 2.82, z: -0.55 });
    // The visitor's pointer
    const hand = piece((c) => { c.cut(ARROW, 0.06, K.navy, { size: 0.3, wide: 0.028, b: 0.012 }); c.cut(ARROW, 0.05, K.snow, { size: 0.3, z: 0.03, b: 0.01 }); }, 1);
    // A parcel on its way
    const fly = piece((c) => { c.box(0.24, 0.07, 0.18, K.navy, { r: 0.06, b: 0.02 }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { c.rod([a * 0.08, 0.04, b * 0.06], [a * 0.25, 0.07, b * 0.2], 0.012, K.steel, 6); c.drum(0.02, 0.05, K.navy, { x: a * 0.25, y: 0.05, z: b * 0.2, hole: 1 }); c.drum(0.13, 0.006, K.clear, { x: a * 0.25, y: 0.105, z: b * 0.2, b: 0.001, hole: 1 }); }); c.in(0, -0.23, 0, 0, () => goods.box(c, 0.24, K.snow)); c.rod([0, -0.04, 0], [0, 0.01, 0], 0.01, K.steel, 6); }, 1);
    return { glass, bits, run(t, near = 1) {
      const press = max(0, 1 - abs((t % 5) - 2.2) * 5); leaf.open(ease(clamp(near * 2 - 1)) * (0.5 + 0.5 * span(t % 5, 2.2, 3) - 0.5 * span(t % 5, 4.2, 5)));
      const go = span(t % 5, 0.8, 2) - span(t % 5, 3.4, 4.8); hand.position.set(mix(-0.2, -0.86, go), mix(1.62, 1.19, go), Z + 0.17 - press * 0.09); hand.rotation.set(-0.1, -0.2, 0);
      at(fly, 1.5 + sin(t * 0.5) * 0.14, 3.05 + sin(t * 1.3) * 0.05, 0.75 + cos(t * 0.4) * 0.12, 0.4 + sin(t * 0.3) * 0.2); fly.rotation.z = sin(t * 0.9) * 0.04;
    } };
  },
  // Mobile apps: a phone as tall as a house. Its street carries on into ours.
  apps(k, o = {}) {
    const X = -0.42, W = 1.66, H = 3.1, Y = 0.13, F = -0.02, bits = [], glass = o.glass || windows({ on: 0.5 }), piece = parts(o, bits);
    k.box(2.5, 0.07, 1.5, K.stone, { x: X, z: -0.02, r: 0.4, b: 0.02 }); k.box(2.1, 0.07, 1.1, K.snow, { x: X, y: 0.065, z: -0.12, r: 0.34, b: 0.02 });
    k.slab(W, H, 0.28, K.navy, { x: X, y: Y, z: F - 0.29, r: 0.29, b: 0.05, back: 1 }); k.slab(W + 0.03, H + 0.03, 0.08, K.steel, { x: X, y: Y - 0.015, z: F - 0.19, r: 0.3, b: 0.018 });
    [[2.05, 0.34], [1.6, 0.2]].forEach(([y, h]) => k.box(0.035, h, 0.07, K.steel, { x: X + W / 2 + 0.024, y: Y + y, z: F - 0.15, r: 0.01, b: 0.01, hole: 1 }));
    k.sign(W - 0.13, H - 0.13, (c, w, h) => {
      const u = w / 100; pill(c, 0, 0, w, h, 0, "#e6eef2"); c.lineCap = "round"; c.strokeStyle = "#ffffff"; [[9, 0, 30, 200], [70, 0, 58, 200], [-5, 48, 105, 34], [-5, 92, 105, 78], [-5, 128, 105, 132]].forEach(([a, b, d, e]) => { c.lineWidth = 6 * u; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(d * u, e * u); c.stroke(); });
      c.fillStyle = "#cfe6e4"; c.beginPath(); c.roundRect(73 * u, 48 * u, 40 * u, 26 * u, 6 * u); c.fill(); c.fillStyle = "#d3e3ee"; c.beginPath(); c.moveTo(0, 140 * u); c.quadraticCurveTo(30 * u, 120 * u, 100 * u, 146 * u); c.lineTo(100 * u, 210 * u); c.lineTo(0, 210 * u); c.fill();
      text(c, "9:41", 11 * u, 11.5 * u, 5.4 * u); pill(c, 36 * u, 4.6 * u, 28 * u, 8.6 * u, 4.3 * u, "#071426"); pill(c, 82 * u, 7 * u, 9 * u, 4.6 * u, 1.6 * u, INK);
    }, { x: X, y: Y + 0.065, z: F + 0.002, r: 0.23, px: 360 });
    // What the app shows stands out from the glass
    const road = [[-0.5, 2.42], [-0.18, 2.28], [0.18, 2.2], [0.2, 1.86], [0.12, 1.62], [-0.28, 1.5]]; road.slice(1).forEach(([x, y], i) => k.rod([X + road[i][0], Y + road[i][1], F + 0.02], [X + x, Y + y, F + 0.02], 0.026, K.teal, 10, 1));
    k.slab(1.34, 0.23, 0.05, K.snow, { x: X, y: Y + 2.62, z: F, r: 0.1 }); k.sign(1.24, 0.17, (c, w, h) => { glassy(c, h * 0.42, h * 0.44, h * 0.19, "#5c7086"); text(c, "Where to?", h * 1.05, h * 0.68, h * 0.62, "#40546a", 500); }, { x: X, y: Y + 2.65, z: F + 0.054, px: 380 });
    k.in(X - 0.5, 0, 0, 0, () => k.front(0, Y + 2.42, F, () => { k.drum(0.075, 0.05, K.navy, { hole: 1 }); k.drum(0.034, 0.055, K.snow, { hole: 1 }); }));
    k.slab(1.4, 0.98, 0.07, K.snow, { x: X, y: Y + 0.12, z: F, r: 0.13, b: 0.02 }); k.sign(1.3, 0.56, (c, w, h) => { text(c, "Your ride is", w * 0.05, h * 0.3, h * 0.235, INK, 600); text(c, "2 minutes away", w * 0.05, h * 0.57, h * 0.235, INK, 600); person(c, w * 0.88, h * 0.32, h * 0.21, PALE, INK); bars(c, w * 0.05, h * 0.78, w * 0.46, h * 0.075, 1, 0); }, { x: X, y: Y + 0.5, z: F + 0.074, px: 380 });
    const go = piece((c) => { c.slab(1.2, 0.27, 0.06, K.teal, { r: 0.13, b: 0.02 }); c.sign(1, 0.2, (d, w, h) => text(d, "Confirm ride", w / 2, h * 0.72, h * 0.68, INK, 600, "center"), { y: 0.035, z: 0.064, px: 380 }); }, 1);
    const pin = (c, s) => c.front(0, 0, 0, () => { const a = [[0, -0.2]]; for (let i = 0; i <= 18; i++) { const q = -0.62 + i / 18 * (PI + 1.24); a.push([cos(q) * 0.13, sin(q) * 0.13 + 0.06]); } c.t[5] = s; c.loft(K.navy, shape2(a), [[-0.03, 0.012, -PI / 2, 0], [-0.03, 0.012, -PI / 2], [-0.018, 0, 0], [0.018, 0, 0], [0.03, 0.012, PI / 2], [0.03, 0.012, PI / 2, 0]]); c.in(0, -0.034, -0.06, 0, () => c.drum(0.055, 0.068, K.teal, { hole: 1 })); });
    const spot = piece((c) => pin(c, 1), 1), mark = piece((c) => pin(c, 1.25));
    const ride = at(car(), 0, 0, 0, 0, 0.3); bits.push(ride);
    // The other apps, as small kiosks
    const tile = (x, y, m, fn) => { k.slab(0.5, 0.5, 0.2, m, { x, y, z: -0.1, r: 0.14, b: 0.03, back: 1 }); k.front(x, y + 0.25, 0.1, () => fn()); }; k.box(1.3, 0.09, 0.62, K.stone, { x: 1.42, z: 0.02, r: 0.12, b: 0.02 });
    tile(1.14, 0.09, K.snow, () => k.loft(K.teal, shape2(HEART.map(([a, b]) => [a * 0.14, b * 0.14])), [[0, 0, 0], [0.03, 0, 0], [0.045, 0.015, PI / 2], [0.045, 0.015, PI / 2, 0]]));
    tile(1.7, 0.09, K.navy, () => { k.box(0.24, 0.04, 0.16, K.snow, { z: -0.015, r: 0.06, b: 0.012, hole: 1 }); [-0.06, 0, 0.06].forEach((x) => k.drum(0.016, 0.05, K.teal, { x, z: -0.015, hole: 1 })); });
    tile(1.14, 0.62, K.teal, () => { k.box(0.17, 0.04, 0.15, K.snow, { z: 0.035, r: 0.02, b: 0.012, hole: 1 }); k.hoop(0.05, 0.012, K.snow, { y: 0.02, z: -0.04, n: 24 }); });
    const top = piece((c) => { c.slab(0.5, 0.5, 0.2, K.snow, { r: 0.14, b: 0.03, back: 1 }); c.front(0, 0.25, 0.2, () => { c.tilt(-0.045, 0.02, 0.03, 0, -0.78, 0, () => c.box(0.11, 0.03, 0.04, K.teal, { r: 0.018, b: 0.008, hole: 1 })); c.tilt(0.04, 0.02, -0.005, 0, 0.9, 0, () => c.box(0.22, 0.03, 0.04, K.teal, { r: 0.018, b: 0.008, hole: 1 })); }); }, 1);
    return { glass, bits, run(t, near = 1) {
      const c = t % 7, v = ease(clamp((c - 0.6) / 4)), n = road.length - 1, i = min(n - 1, floor(v * n)), f = v * n - i, [a, b] = road[i], [d, e] = road[i + 1], x = mix(a, d, f), y = mix(b, e, f), push = max(0, 1 - abs(c - 5.4) * 4);
      ride.position.set(X + x, Y + y, F + 0.045); ride.rotation.set(PI / 2, -Math.atan2(-(e - b), d - a), 0, "XYZ"); spot.position.set(X - 0.28, Y + 1.72 + abs(sin(t * 1.6)) * 0.03, F + 0.09);
      go.position.set(X, Y + 0.19, F + 0.066 - push * 0.03); mark.position.set((o.car || 1.25) - 0.05, 0.72 + abs(sin(t * 1.6)) * 0.05, 2.05); mark.scale.setScalar(max(0.001, near)); mark.rotation.y = sin(t * 0.6) * 0.5; top.position.set(1.7, 0.63 + (0.12 + sin(t * 1.1) * 0.05) * near, -0.1);
    } };
  },
  // AI and automation: a signal tower. Questions come in, answers are written, and a person says yes before they go out.
  ai(k, o = {}) {
    const glass = o.glass || windows({ on: 0.6 }), X = 0.62, Z = -0.35, bits = [], piece = parts(o, bits), S = o.step || nil;
    S(2); k.drum(0.8, 0.06, K.stone, { x: X, z: Z }); k.drum(0.62, 0.06, K.snow, { x: X, y: 0.055, z: Z });
    k.in(X, 0.11, Z, 0, () => { k.loft(K.pearl, ring(0.32, 44), [[0, -0.12, 0.5], [0.1, -0.03, 0.4], [0.3, 0.03, 0.12], [0.8, 0.075, 0.07], [1.4, 0.11, 0.05], [1.95, 0.13, 0.03], [2.12, 0.08, -0.5], [2.22, -0.08, -0.7]]); k.solid(0, 0, 0, 0.44, 2.1, 0.44);
      for (let i = 0; i < 12; i++) k.in(0, 0, 0, i * PI / 6 + 0.26, () => { k.quad(K.pane, [-0.022, 0.42, 0.281], [0.022, 0.42, 0.281], [0.018, 1.9, 0.198], [-0.018, 1.9, 0.198], [0, 0.05, 1]); });
      k.drum(0.52, 0.05, K.navy, { y: 2.2, b: 0.02 }); const n = 18, r = 0.44; for (let i = 0; i < n; i++) k.in(0, 2.25, 0, i / n * PI * 2, () => { k.panes(2 * r * Math.tan(PI / n), 0.32, 1, 1, { z: r * cos(PI / n) + 0.004, mat: glass, deep: 0.4 }); k.box(0.02, 0.32, 0.02, K.steel, { x: r * Math.tan(PI / n), z: r, hole: 1, b: 0 }); }); k.solid(0, 2.25, 0, 0.7, 0.32, 0.7);
      k.drum(0.53, 0.06, K.navy, { y: 2.57, b: 0.02 }); k.in(0, 2.62, 0, 0, () => k.loft(K.pearl, ring(0.42, 40), [[0, 0, 0.6], [0.06, 0.05, 0.8], [0.12, 0.14, 1], [0.16, 0.26, 1.2], [0.18, 0.36, 1.3], [0.18, 0.36, PI / 2, 0]])); k.drum(0.03, 0.62, K.steel, { y: 2.78, r2: 0.012, b: 0, hole: 1 }); k.hoop(0.12, 0.01, K.steel, { y: 3.0 }); k.hoop(0.08, 0.008, K.steel, { y: 3.16 }); });
    const ball = piece((c) => c.ball(0.085, K.beam, { n: 24 }), 1); at(ball, X, 3.56, Z);
    const waves = [0, 1, 2].map(() => piece((c) => c.hoop(0.5, o.mini ? 0.016 : 0.009, K.beam, { n: 64, m: 6 }), 1)); waves.forEach((w) => w.children.forEach((m) => { m.castShadow = false; }));
    // The desk where a person decides
    S(0); k.box(1.9, 0.07, 1.3, K.stone, { x: -1.02, z: 0.1, r: 0.12, b: 0.02 }); [[-1.02, 0.7, 1.86, 0.07], [-1.02, -0.5, 1.86, 0.07], [-1.92, 0.1, 0.07, 1.27], [-0.12, 0.1, 0.07, 1.27], [-1.02, 0.1, 0.045, 1.2]].forEach(([x, z, w, d]) => k.box(w, 0.07, d, K.navy, { x, y: 1.0, z, r: 0.01 })); k.box(1.76, 0.02, 1.16, K.clear, { x: -1.02, y: 1.03, z: 0.1, hole: 1 });
    k.box(1.7, 0.94, 0.05, K.snow, { x: -1.02, y: 0.065, z: -0.44 }); [[-1.86, 0.62], [-0.18, 0.62], [-1.86, -0.38], [-0.18, -0.38]].forEach(([x, z]) => k.drum(0.024, 0.94, K.steel, { x, y: 0.065, z, hole: 1, b: 0 }));
    k.slab(1.62, 0.92, 0.012, K.clear, { x: -1.02, y: 0.07, z: 0.62, r: 0.004, b: 0.002 }); S(2, 0.8); k.sign(0.98, 0.56, (c, w, h) => {
      pill(c, 0, 0, w, h, h * 0.08, INK); const u = h / 100; pill(c, 6 * u, 10 * u, 92 * u, 22 * u, 11 * u, "#22405f"); text(c, "Where is my chair?", 15 * u, 25 * u, 10 * u, "#ffffff", 500); pill(c, 48 * u, 40 * u, 118 * u, 22 * u, 11 * u, TEAL); text(c, "It arrives today, by 6 pm.", 57 * u, 55 * u, 10 * u, INK, 500);
      pill(c, 96 * u, 72 * u, 70 * u, 20 * u, 10 * u, "#ffffff"); text(c, "Approve", 118 * u, 86 * u, 10.5 * u, INK, 600); tick(c, 107 * u, 82 * u, 6 * u);
    }, { x: -0.84, y: 0.36, z: -0.41, px: 420 });
    S(0, 0.3); k.box(0.72, 0.03, 0.34, K.snow, { x: -0.92, y: 0.3, z: 0.02, r: 0.03 }); [-1.22, -0.62].forEach((x) => k.box(0.03, 0.24, 0.3, K.steel, { x, y: 0.065, z: 0.02, hole: 1 })); k.person(-1.45, 0.12, { mat: K.teal, turn: 1.9, y: 0.065 }); k.box(0.2, 0.012, 0.14, K.navy, { x: -0.92, y: 0.33, z: 0.04, hole: 1 }); k.tilt(-0.92, 0.335, -0.03, -0.25, 0, 0, () => k.box(0.2, 0.13, 0.012, K.navy, { hole: 1 }));
    // Where the answers go: a letter, a calendar, a chat
    const post = (x, z, h, fn) => { k.drum(0.09, 0.03, K.stone, { x, z }); k.drum(0.016, h, K.steel, { x, z, b: 0, hole: 1 }); k.in(x, h, z, 0.15, fn); };
    S(3); post(1.72, 0.62, 0.72, () => { k.slab(0.46, 0.3, 0.06, K.snow, { r: 0.03, z: -0.03, back: 1 }); k.rod([-0.2, 0.27, 0.036], [0, 0.13, 0.036], 0.008, K.slate, 6); k.rod([0.2, 0.27, 0.036], [0, 0.13, 0.036], 0.008, K.slate, 6); });
    S(3, 0.2); post(1.12, 1.05, 0.5, () => { k.slab(0.36, 0.34, 0.06, K.snow, { r: 0.04, z: -0.03, back: 1 }); k.box(0.36, 0.09, 0.07, K.teal, { y: 0.27, r: 0.03, hole: 1 }); for (let i = 0; i < 6; i++) k.box(0.055, 0.045, 0.02, i === 4 ? K.navy : K.mist, { x: -0.1 + (i % 3) * 0.1, y: 0.15 - floor(i / 3) * 0.08, z: 0.032, hole: 1, b: 0.004 }); });
    S(3, 0.1); post(2.0, -0.35, 1.02, () => { k.slab(0.44, 0.28, 0.07, K.navy, { r: 0.12, z: -0.035, back: 1 }); [-0.1, 0, 0.1].forEach((x) => k.ball(0.026, K.snow, { x, y: 0.14, z: 0.04, n: 12 })); });
    const ends = [[1.72, 0.92, 0.62], [1.12, 0.74, 1.05], [2.0, 1.22, -0.35], [-0.5, 0.95, 0.1]], from = [X, 2.5, Z], line = ([x, y, z], v) => [mix(from[0], x, v), mix(from[1], y, v) + sin(v * PI) * 0.42, mix(from[2], z, v)];
    ends.forEach((e, j) => { S(j === 3 ? 2 : 3, 0.7); for (let i = 2; i < 24; i++) k.rod(line(e, i / 24), line(e, (i + 1) / 24), 0.006, K.slate, 5); });
    const notes = ends.map((e, i) => piece((c) => { c.slab(0.27, 0.17, 0.05, i === 3 ? K.snow : K.teal, { y: -0.085, z: -0.025, r: 0.08, b: 0.015, back: 1 }); [-0.065, 0, 0.065].forEach((x) => c.ball(0.018, i === 3 ? K.navy : K.snow, { x, z: 0.028, n: 10 })); }));
    return { glass, bits, run(t, near = 1) {
      ball.scale.setScalar(1 + sin(t * 2.4) * 0.1); waves.forEach((w, i) => { const v = (t * 0.34 + i / 3) % 1, s = mix(0.5, 1.75, v); at(w, X, 3.56 - v * 0.1, Z, 0, s); w.visible = v < 0.97 && near > 0.05; w.scale.y = max(0.05, (1 - v) * 1.4); });
      // In from the desk line first, then out along the other three
      notes.forEach((n, i) => { const v = i === 3 ? 1 - ease(clamp((t % 6) / 1.8)) : ease(clamp((t % 6 - 2.6 - i * 0.45) / 1.7)), [x, y, z] = line(ends[i], v); n.position.set(x, y, z); n.visible = v > 0.01 && v < 0.99; n.rotation.y = 0.2; });
    } };
  },
  // SEO: a row of shops. A search picks yours, and it moves to the front.
  seo(k, o = {}) {
    const glass = o.glass || windows({ on: 0.35 }), bits = [], piece = parts(o, bits), S = o.step || nil;
    const shop = (c, w, h, d, wall, trim, roofs, lit, flat) => {
      c.box(w, h, d, wall, { r: 0.015, seg: 0.3 }); c.panes(w * 0.66, 0.3, 2, 1, { y: h * 0.62, z: d / 2 + 0.004, mat: lit }); c.grid(w * 0.66, 0.3, 2, 1, { y: h * 0.62, z: d / 2, mat: trim, pier: 0.03, beam: 0.03, deep: 0.03 });
      c.panes(w * 0.46, 0.42, 1, 1, { x: -w * 0.17, y: 0.1, z: d / 2 + 0.004, mat: lit }); c.grid(w * 0.46, 0.42, 1, 1, { x: -w * 0.17, y: 0.1, z: d / 2, mat: trim, pier: 0.035, beam: 0.035, deep: 0.035 }); c.box(w * 0.24, 0.48, 0.03, trim, { x: w * 0.27, y: 0.02, z: d / 2 + 0.01, hole: 1 }); awning(c, w * 0.94, { y: 0.68, z: d / 2, out: 0.2, drop: 0.09, a: trim, n: 7 });
      if (flat) c.roof(w, d, { y: h, h: 0.05, wall: 0.05, over: 0.02 }); else c.gable(d, 0.32, w, roofs, { y: h, turn: PI / 2, over: 0.04, wall, thick: 0.04 });
    };
    [[-1.62, 1.12, 1, K.pearl, K.slate], [-0.88, 1.38, 0, K.snow, K.mist], [0.9, 1.22, 1, K.pearl, K.slate], [1.64, 1.34, 0, K.snow, K.mist]].forEach(([x, h, f, w, tr], i) => { S(0, i * 0.12); k.in(x, 0, -0.35, 0, () => shop(k, 0.7, h, 1.05, w, tr, K.mist, glass, f)); }); S(0);
    k.box(o.step ? 3.9 : 4.1, 0.03, o.step ? 1.5 : 2, K.stone, { z: 0.05, r: 0.1, b: 0.008, hole: 1 });
    const own = windows({ on: 1 }), mine = piece((c) => { shop(c, 0.86, 1.5, 1.05, K.teal, K.navy, K.snow, own, 0); c.box(1.06, 0.05, 1.3, K.snow, { y: -0.02, z: 0.08, r: 0.06 }); }, 1);
    const lens = piece((c) => { c.front(0, 0, 0, () => { c.hoop(0.78, 0.055, K.steel, { n: 72, m: 12 }); c.hoop(0.78, 0.03, K.navy, { y: 0.045, n: 72 }); c.drum(0.77, 0.02, K.clear, { y: -0.01, hole: 1, n: 60 }); }); c.rod([0.58, -0.58, 0], [0.7, -0.7, 0], 0.05, K.steel, 16); c.rod([0.68, -0.68, 0], [1.22, -1.22, 0], 0.085, K.navy, 18, 1); }, 1);
    // The search itself, above the roofs
    [-1.25, 1.25].forEach((x) => k.drum(0.022, 2.55, K.steel, { x, z: -0.55, b: 0, hole: 1, seg: 9 })); k.slab(3.1, 0.46, 0.12, K.snow, { y: 2.45, z: -0.58, r: 0.22, b: 0.025, back: 1 });
    k.front(1.27, 2.68, -0.46, () => k.drum(0.17, 0.03, K.teal, { hole: 1 })); let bar; const typed = (q) => bar = q.sign(2.94, 0.36, (c, w, h, s) => { const q = "chairs near me"; text(c, q.slice(0, s), h * 0.4, h * 0.68, h * 0.56, INK, 500); const x = h * 0.4 + c.measureText(q.slice(0, s)).width + h * 0.08; if (s < 14) pill(c, x, h * 0.2, h * 0.05, h * 0.6, 0, TEAL); glassy(c, w - h * 0.47, h * 0.46, h * 0.13, INK); }, { y: 2.5, z: -0.455, px: 380 }); if (o.step) piece(typed, 1); else typed(k);
    return { glass, bits, run(t, near = 1) {
      const c = t % 9, v = o.mini ? near : (near < 0.9 ? 0 : span(c, 2.2, 3.8) * (1 - span(c, 8.3, 9))); if (bar) bar.paint(o.mini ? 14 : round(clamp((c - 0.4) / 1.5) * 14)); mine.position.set(mix(0.02, 0.02, v), 0, mix(-0.35, 0.62, v)); own.extra.uOn.value = mix(0.4, 1.1, v);
      lens.position.set(mix(1.5, 0.12, v) + sin(t * 0.5) * 0.03, mix(1.25, 0.98, v) + sin(t * 0.8) * 0.02, mix(1.3, 1.52, v)); lens.rotation.set(0, mix(-0.5, 0.05, v), mix(0.3, 0, v));
    } };
  },
  // UI/UX design: a house on three floors. Sketch, then parts, then the finished screen.
  design(k, o = {}) {
    const bits = [], W = 2.7, D = 1.06, H = 1.0, glass = null, piece = parts(o, bits), S = o.step || nil;
    const tray = (fn) => piece((c) => { c.box(W, 0.09, D, K.navy, { r: 0.04 }); c.box(W - 0.06, 0.02, D - 0.06, K.snow, { y: 0.085, hole: 1 }); c.box(W - 0.02, H - 0.1, 0.07, K.pearl, { y: 0.09, z: -D / 2 + 0.045 }); c.box(0.07, H - 0.1, D - 0.1, K.pearl, { x: -W / 2 + 0.045, y: 0.09, z: -0.02 }); c.slab(0.012, H - 0.12, D - 0.2, K.clear, { x: W / 2 - 0.05, y: 0.1, z: -D / 2 + 0.1, r: 0.004, b: 0.002 }); fn(c); }, 1), B = -D / 2 + 0.085;
    S(1); k.box(W + 0.5, 0.08, D + 0.5, K.stone, { z: 0.02, r: 0.14, b: 0.02 });
    const floors = [
      // Sketch
      tray((c) => { c.sign(1.95, 0.76, (d, w, h) => { pill(d, 0, 0, w, h, h * 0.03, "#fbfdfe"); d.strokeStyle = "#5d7489"; d.lineWidth = h * 0.012; d.lineJoin = "round"; const box = (x, y, a, b, cross) => { d.beginPath(); d.moveTo(x * h - 2, y * h); d.lineTo((x + a) * h + 3, y * h + 2); d.lineTo((x + a) * h, (y + b) * h + 2); d.lineTo(x * h, (y + b) * h); d.lineTo(x * h + 1, y * h - 3); if (cross) { d.moveTo(x * h, y * h); d.lineTo((x + a) * h, (y + b) * h); d.moveTo((x + a) * h, y * h); d.lineTo(x * h, (y + b) * h); } d.stroke(); }, wave = (x, y, a) => { d.beginPath(); for (let i = 0; i <= 20; i++) d.lineTo((x + a * i / 20) * h, (y + sin(i * 1.7) * 0.008) * h); d.stroke(); };
        box(0.08, 0.1, 1.34, 0.8); wave(0.16, 0.19, 0.1); [0.8, 0.98, 1.16].forEach((x) => wave(x, 0.19, 0.12)); d.beginPath(); d.moveTo(0.08 * h, 0.27 * h); d.lineTo(1.42 * h, 0.275 * h); d.stroke(); wave(0.18, 0.42, 0.48); wave(0.18, 0.52, 0.4); box(0.18, 0.64, 0.3, 0.13); box(0.82, 0.36, 0.5, 0.45, 1); box(1.66, 0.1, 0.4, 0.8); box(1.74, 0.2, 0.24, 0.24, 1); wave(1.74, 0.54, 0.24); wave(1.74, 0.62, 0.18); box(1.74, 0.72, 0.24, 0.09); d.strokeStyle = "#12b4b6"; d.lineWidth = h * 0.016; d.beginPath(); d.ellipse(0.33 * h, 0.705 * h, 0.23 * h, 0.12 * h, -0.05, 0, 6.6); d.stroke(); }, { x: 0.1, y: 0.15, z: B, px: 400 });
        c.box(0.7, 0.03, 0.32, K.snow, { x: 0.86, y: 0.34, z: 0.16 }); [0.55, 1.17].forEach((x) => c.box(0.03, 0.24, 0.28, K.steel, { x, y: 0.1, z: 0.16, hole: 1 })); c.box(0.28, 0.008, 0.18, K.ice, { x: 0.76, y: 0.372, z: 0.16, turn: 0.2, hole: 1 }); c.rod([0.96, 0.38, 0.09], [1.1, 0.38, 0.22], 0.012, K.teal, 6, 1); c.person(0.4, 0.26, { mat: K.teal, turn: 1.9, y: 0.1 }); c.person(-1.0, 0.2, { mat: K.dusk, turn: 2.4, y: 0.1 }); }),
      // Parts
      tray((c) => { const P = (w, h, m, x, y, r = 0.04, d = 0.05) => c.slab(w, h, d, m, { x, y, z: B, r, b: 0.012 }); P(0.62, 0.17, K.teal, -0.85, 0.72, 0.08); P(0.62, 0.17, K.navy, -0.85, 0.48, 0.08); P(0.62, 0.17, K.snow, -0.85, 0.24, 0.08); P(0.3, 0.15, K.teal, -0.24, 0.73, 0.075); c.ball(0.062, K.snow, { x: -0.17, y: 0.805, z: B + 0.06, n: 16 }); P(0.3, 0.15, K.mist, -0.24, 0.49, 0.075); c.ball(0.062, K.snow, { x: -0.31, y: 0.565, z: B + 0.06, n: 16 }); P(0.3, 0.02, K.slate, -0.24, 0.32, 0.01, 0.03); c.ball(0.042, K.teal, { x: -0.18, y: 0.33, z: B + 0.04, n: 14 });
        P(0.62, 0.66, K.snow, 0.36, 0.23, 0.06); P(0.52, 0.3, K.ice, 0.36, 0.54, 0.04, 0.065); P(0.4, 0.045, K.slate, 0.3, 0.44, 0.02, 0.062); P(0.28, 0.035, K.mist, 0.24, 0.36, 0.015, 0.062); [[K.teal, 0.86, 0.76], [K.navy, 1.06, 0.76], [K.mist, 0.86, 0.56], [K.ice, 1.06, 0.56]].forEach(([m, x, y]) => c.front(x, y, B, () => c.drum(0.075, 0.04, m, { hole: 1 }))); P(0.36, 0.15, K.navy, 0.96, 0.27, 0.03); c.person(1.05, 0.2, { mat: K.navy, turn: 2.7, y: 0.1 }); c.in(-1.02, 0.1, 0.2, 0.4, () => { c.box(0.26, 0.26, 0.26, K.teal, { r: 0.05, b: 0.03 }); c.box(0.2, 0.16, 0.2, K.snow, { x: 0.04, y: 0.26, r: 0.04, b: 0.02, turn: 0.5 }); }); }),
      // Finished
      tray((c) => { c.sign(2.3, 0.78, (d, w, h) => { const g = d.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#e2f6f6"); g.addColorStop(1, "#ffffff"); d.fillStyle = g; d.fillRect(0, 0, w, h); const u = h / 100; d.fillStyle = TEAL; d.beginPath(); d.arc(12 * u, 11 * u, 4 * u, 0, 7); d.fill(); [150, 178, 206].forEach((x) => pill(d, x * u, 9.4 * u, 18 * u, 3.6 * u, 1.8 * u, "#a9bac7")); text(d, "Chairs made", 10 * u, 45 * u, 20 * u, INK, 600); text(d, "to last.", 10 * u, 65 * u, 20 * u, INK, 600); pill(d, 10 * u, 76 * u, 50 * u, 15 * u, 7.5 * u, INK); text(d, "Shop now", 35 * u, 86 * u, 8 * u, "#ffffff", 600, "center"); d.fillStyle = "#bfeeee"; d.beginPath(); d.arc(210 * u, 56 * u, 38 * u, 0, 7); d.fill(); chair(d, 210 * u, 94 * u, 62 * u); }, { x: 0.05, y: 0.14, z: B, px: 400 }); c.person(0.1, 0.3, { mat: K.navy, turn: 3, y: 0.1 }); c.person(0.32, 0.34, { mat: K.teal, turn: 3.4, y: 0.1 }); c.in(-1.12, 0.1, 0.28, 0, () => { c.drum(0.1, 0.14, K.snow, { r2: 0.12 }); c.tree(0, 0, 0.62, K.leaf, 0.1); }); })
    ];
    const lid = piece((c) => { c.roof(W + 0.06, D + 0.06, { h: 0.07, wall: 0.06, mat: K.navy }); c.hedge(0.8, 0.2, -0.75, -0.28, 0.14, 0.07); c.bench(0.3, -0.2, 0, 0.07); }, 1);
    const pen = piece((c) => { const six = ring(0.13, 6).flatMap(([x, z], i, a) => { const [u, v] = a[(i + 1) % 6], m = (i + 0.5) / 6 * PI * 2; return [[x, z, cos(m), sin(m)], [u, v, cos(m), sin(m)]]; }); c.loft(K.teal, six, [[0.36, 0, 0], [2.3, 0, 0]]); c.loft(K.ice, ring(0.13, 24), [[0.12, 0.092, -0.35], [0.36, 0.004, -0.35]]); c.loft(K.navy, ring(0.13, 24), [[0, 0.126, -0.35], [0.125, 0.09, -0.35]]); c.drum(0.132, 0.2, K.steel, { y: 2.29, hole: 1 }); c.drum(0.125, 0.2, K.snow, { y: 2.48, b: 0.04, hole: 1 }); c.solid(0, 0.1, 0, 0.2, 2.4, 0.2); }, 1);
    return { glass, bits, run(t, near = 1) {
      floors.forEach((f, i) => { const v = ease(clamp(near * 1.6 - i * 0.2)); f.position.set((1 - v) * [0.5, -0.45, 0.4][i], 0.07 + i * H + (1 - v) * i * 0.22, (1 - v) * [0.1, 0.25, 0][i]); }); lid.position.set(0, 0.07 + 3 * H + (1 - ease(clamp(near * 1.6 - 0.6))) * 0.9, 0);
      pen.position.set(1.86, 0.02, 0.62); pen.rotation.set(-0.14, 0.2, 0.13 + sin(t * 0.7) * 0.012);
    } };
  },
  // Google Ads: a board people see, a lit path, and an open door.
  ads(k, o = {}) {
    const glass = o.glass || windows({ on: 1 }), bits = [], piece = parts(o, bits), S = o.step || nil;
    S(0); k.block(1.9, 1.16, 1.2, { x: -0.9, z: -0.3, glass, cols: 4, side: 3, rows: 1, plain: [0], mat: K.pearl, roof: { over: 0.04, wall: 0.07 } });
    k.panes(0.72, 0.62, 2, 1, { x: -1.38, y: 0.16, z: 0.304, mat: glass, deep: 0.5 }); k.grid(0.72, 0.62, 2, 1, { x: -1.38, y: 0.16, z: 0.3, mat: K.navy, pier: 0.035, beam: 0.04, deep: 0.04 }); awning(k, 0.92, { x: -1.38, y: 0.98, z: 0.3, out: 0.28, drop: 0.12, n: 7 });
    k.quad(K.lamp, [-0.68, 0.02, 0.305], [-0.22, 0.02, 0.305], [-0.22, 0.78, 0.305], [-0.68, 0.78, 0.305], [0, 0, 1]); const leaf = door(k, { x: -0.45, y: 0.02, z: 0.34, w: 0.44, h: 0.76 }); if (!o.mini) bits.push(leaf); k.box(0.72, 0.05, 0.3, K.navy, { x: -0.45, y: 0.9, z: 0.42 });
    // The board
    S(2); [0.35, 1.75].forEach((x) => { k.box(0.1, 1.62, 0.1, K.navy, { x, z: -0.72, r: 0.02, seg: 9 }); k.rod([x, 0.1, -1.12], [x, 1.2, -0.76], 0.025, K.navy, 8); k.box(0.26, 0.05, 0.3, K.stone, { x, z: -0.72 }); });
    k.slab(2.5, 1.34, 0.14, K.navy, { x: 1.05, y: 1.5, z: -0.76, r: 0.08, b: 0.025, back: 1 }); k.box(2.3, 0.03, 0.2, K.steel, { x: 1.05, y: 1.44, z: -0.56 });
    k.sign(2.36, 1.2, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#22dada"); g.addColorStop(1, "#7eecec"); c.fillStyle = g; c.fillRect(0, 0, w, h); const u = h / 100; c.fillStyle = "#c4f7f7"; c.beginPath(); c.arc(152 * u, 58 * u, 34 * u, 0, 7); c.fill(); chair(c, 152 * u, 92 * u, 58 * u, INK, "#ffffff"); pill(c, 10 * u, 11 * u, 17 * u, 11 * u, 3 * u, INK); text(c, "Ad", 18.5 * u, 19.2 * u, 7.6 * u, "#ffffff", 600, "center"); text(c, "Your offer,", 10 * u, 44 * u, 18 * u, INK, 600); text(c, "seen today.", 10 * u, 62 * u, 18 * u, INK, 600); pill(c, 10 * u, 73 * u, 56 * u, 16 * u, 8 * u, "#ffffff"); text(c, "Visit shop", 17 * u, 83.6 * u, 8 * u, INK, 600); arrow(c, 57 * u, 81 * u, 6 * u, INK); }, { x: 1.05, y: 1.57, z: -0.612, r: 0.04, px: 400 });
    [0.4, 1.05, 1.7].forEach((x) => { k.rod([x, 2.84, -0.68], [x, 2.98, -0.36], 0.012, K.navy, 6); k.box(0.18, 0.05, 0.09, K.navy, { x, y: 2.94, z: -0.33, r: 0.02 }); k.box(0.15, 0.012, 0.07, K.lamp, { x, y: 2.93, z: -0.33, hole: 1 }); });
    // The path from the board to the door
    const way = (v) => { const a = clamp(v * 2), b = clamp(v * 2 - 1); return [mix(mix(1.9, 0.45, a), -0.45, b * b * (3 - 2 * b)), mix(mix(1.5, 1.05, a), 0.62, b)]; }, tiles = [];
    for (let i = 0; i < 12; i++) { const [x, z] = way(i / 11); if (o.mini) { k.box(0.2, 0.025, 0.2, K.beam, { x, z, r: 0.05, b: 0.008, hole: 1 }); continue; } const n = piece((c) => c.box(0.17, 0.02, 0.17, K.beam, { r: 0.05, b: 0.008 })); at(n, x, 0.002, z, i * 0.13); tiles.push(n); }
    const walk = [K.navy, K.teal, K.dusk].map((mat, i) => piece((c) => c.person(0, 0, { mat }), i < 2));
    return { glass, bits, run(t, near = 1) {
      leaf.open(ease(clamp(near * 2 - 1))); tiles.forEach((n, i) => { n.scale.setScalar(0.72 + 0.34 * max(0, sin(t * 2.2 - i * 0.62)) * near + 0.02); });
      walk.forEach((p, i) => { const v = (t * 0.075 + i / 3) % 1, [x, z] = way(v), [x2, z2] = way(min(1, v + 0.02)); p.position.set(x, 0.02 + abs(sin(t * 5 + i)) * 0.018, z); p.rotation.y = Math.atan2(x2 - x, z2 - z); p.scale.setScalar(clamp(v * 12) * clamp((1 - v) * 12) + 0.001); });
    } };
  },
  // Social media: a square with post boards, and people who answer.
  social(k, o = {}) {
    const glass = o.glass || windows({ on: 1 }), bits = [], piece = parts(o, bits), S = o.step || nil;
    if (o.step) { S(0); k.drum(1.86, 0.05, K.stone, { z: 0.02, n: 72 }); } else k.drum(1.95, 0.05, K.stone, { z: 0.35, n: 72 }); k.hoop(1.5, 0.012, K.mist, { y: 0.05, z: 0.35, n: 80, m: 4 });
    k.block(3.1, 0.8, 0.8, { x: 0.05, z: -1.25, glass, cols: 6, side: 2, rows: 1, mat: K.pearl, pier: 0.05, beam: 0.08, roof: { over: 0.04, wall: 0.06 } }); awning(k, 3.0, { x: 0.05, y: 0.8, z: -0.85, out: 0.28, drop: 0.12, n: 17 });
    let nth = 0; const post = (x, z, turn, w, h, draw) => k.in(x, 0.05, z, turn, () => { S(0, 0.5 + nth * 0.15); [-1, 1].forEach((s) => k.box(0.05, 0.3, 0.06, K.steel, { x: s * w * 0.32, hole: 1, b: 0.004 })); k.slab(w, h, 0.09, K.snow, { y: 0.26, z: -0.045, r: 0.07, b: 0.018, back: 1 }); S(2, nth++ * 0.25); k.sign(w - 0.08, h - 0.08, draw, { y: 0.3, z: 0.048, r: 0.04, px: 400 }); });
    const head = (c, w, who) => { const u = w / 100; pill(c, 0, 0, w, 300 * u, 0, "#ffffff"); person(c, 10 * u, 10.5 * u, 6.5 * u, who, "#ffffff"); pill(c, 20 * u, 6 * u, 34 * u, 4 * u, 2 * u, INK); pill(c, 20 * u, 12.6 * u, 22 * u, 3 * u, 1.5 * u, LINE); return u; }, foot = (c, u, y) => { heart(c, 8 * u, y + 5 * u, 5 * u, TEAL); c.strokeStyle = INK; c.lineWidth = 1.5 * u; c.beginPath(); c.roundRect(19 * u, y, 11 * u, 8.4 * u, 3.6 * u); c.stroke(); pill(c, 60 * u, y + 2.4 * u, 34 * u, 3.8 * u, 1.9 * u, LINE); };
    post(-1.05, 0.02, 0.36, 0.98, 1.36, (c, w) => { const u = head(c, w, TEAL); pill(c, 0, 21 * u, w, 92 * u, 0, "#cdf3f3"); c.fillStyle = "#e9fbfb"; c.beginPath(); c.arc(50 * u, 66 * u, 32 * u, 0, 7); c.fill(); chair(c, 50 * u, 100 * u, 56 * u); foot(c, u, 122 * u); });
    post(0.12, -0.32, 0, 1.06, 1.62, (c, w) => { const u = head(c, w, INK); pill(c, 0, 21 * u, w, 112 * u, 0, INK); text(c, "One chair.", 9 * u, 46 * u, 14.5 * u, "#ffffff", 600); text(c, "Forty years.", 9 * u, 62 * u, 14.5 * u, TEAL, 600); chair(c, 64 * u, 126 * u, 48 * u, "#ffffff", TEAL); foot(c, u, 141 * u); });
    post(1.24, 0.06, -0.4, 0.92, 1.22, (c, w) => { const u = head(c, w, "#5d7489"); pill(c, 0, 21 * u, w, 80 * u, 0, "#e4ecf1"); [[27, 70, INK], [52, 62, TEAL], [76, 72, "#5d7489"]].forEach(([x, y, m]) => { c.fillStyle = m; c.beginPath(); c.arc(x * u, y * u, 9 * u, 0, 7); c.fill(); pill(c, (x - 13) * u, (y + 11) * u, 26 * u, 60 * u, 12 * u, m); }); pill(c, 0, 101 * u, w, 60 * u, 0, "#ffffff"); foot(c, u, 109 * u); });
    // People
    S(2, 0.7); [[-0.78, 0.8, K.navy, 3.6], [-0.52, 0.92, K.teal, 3.7], [0.02, 0.78, K.dusk, 3.1], [0.3, 0.84, K.teal, 3.2], [0.58, 0.68, K.navy, 2.9], [1.3, 0.98, K.navy, 2.6], [1.06, 1.08, K.snow, 2.8]].forEach(([x, z, mat, turn]) => k.person(x, z, { mat, turn, y: 0.05, head: mat === K.snow ? K.navy : K.snow }));
    S(3); k.in(-1.32, 0.05, 1.12, 0, () => { k.drum(0.34, 0.12, K.snow, { b: 0.02 }); k.drum(0.27, 0.03, K.moss, { y: 0.11 }); k.tree(0, 0, 1, K.leaf, 0.11); });
    // Answers
    const hearts = Array.from({ length: o.mini ? 4 : 7 }, (_, i) => piece((c) => c.cut(HEART, 0.07, i % 3 === 1 ? K.navy : K.teal, { z: -0.035, b: 0.022, size: o.mini ? 0.19 : 0.11 }), 1)), says = piece((c) => { c.slab(0.62, 0.36, 0.09, K.teal, { y: -0.18, z: -0.045, r: 0.16, b: 0.025, back: 1 }); c.cut([[-0.09, 0.05], [0.09, 0.05], [-0.1, -0.13]], 0.07, K.teal, { x: -0.13, y: -0.16, z: -0.035, b: 0.012 }); [-0.13, 0, 0.13].forEach((x) => c.ball(0.036, K.snow, { x, z: 0.045, n: 14 })); });
    const homes = [[-1.05, 1.62, 0.1], [0.05, 1.92, -0.25], [-0.6, 1.7, 0.12]];
    return { glass, bits, run(t, near = 1) {
      hearts.forEach((h, i) => { const v = (t * 0.22 + i / 7) % 1, [x, y, z] = homes[i % 3]; h.position.set(x + sin(i * 2.3) * 0.22 + sin(t + i) * 0.05, y + v * 0.95, z + 0.12 + (i % 2) * 0.12); h.rotation.y = sin(t * 1.2 + i) * 0.5; h.scale.setScalar(max(0.001, clamp(v * 6) * clamp((1 - v) * 4) * near)); });
      says.position.set(1.3, 1.86 + sin(t * 1.1) * 0.04, 0.12); says.rotation.set(0, -0.2 + sin(t * 0.5) * 0.08, 0); says.scale.setScalar(max(0.001, ease(clamp(near * 2 - 1))));
    } };
  },
  // Content marketing: a printing house. One idea goes in, and finished pages come out.
  content(k, o = {}) {
    const glass = o.glass || windows({ on: 0.8 }), bits = [], W = 2.5, D = 1.3, Z = -0.45, piece = parts(o, bits), S = o.step || nil;
    S(2); k.block(W, 1.16, D, { x: -0.35, z: Z, glass, cols: 6, side: 3, rows: 1, plain: [0], mat: K.pearl, roof: null }); const F = Z + D / 2, X = -0.35;
    for (let i = 0; i < 4; i++) { const w = W / 4, x = X - W / 2 + i * w; k.solid(x + w / 2, 1.16, Z, w, 0.24, D); k.quad(K.navy, [x, 1.16, F], [x + w, 1.16, F], [x, 1.62, F], [x, 1.62, F], [0, 0, 1]); k.quad(K.navy, [x + w, 1.16, F - D], [x, 1.16, F - D], [x, 1.62, F - D], [x, 1.62, F - D], [0, 0, -1]); const l = Math.hypot(w, 0.46); k.quad(K.navy, [x, 1.62, F], [x + w, 1.16, F], [x + w, 1.16, F - D], [x, 1.62, F - D], [0.46 / l, w / l, 0]); k.in(x, 1.16, Z, -PI / 2, () => { k.panes(D, 0.46, 5, 1, { mat: glass, z: 0.004 }); k.grid(D, 0.46, 5, 1, { mat: K.snow, pier: 0.03, beam: 0.04, deep: 0.02 }); }); }
    // The front: a wide opening with rollers, and a window
    S(2, 0.4); k.box(1.36, 0.8, 0.1, K.navy, { x: X + 0.38, y: 0.16, z: F + 0.02, r: 0.05, b: 0.02 }); k.box(1.2, 0.62, 0.03, K.dark, { x: X + 0.38, y: 0.25, z: F + 0.062, hole: 1 }); [[0.72, 0.09, K.steel], [0.5, 0.11, K.teal]].forEach(([y, r, m]) => k.rod([X - 0.18, y, F + 0.13], [X + 0.94, y, F + 0.13], r, m, 26, 1));
    k.panes(0.62, 0.56, 2, 1, { x: X - 0.82, y: 0.3, z: F + 0.004, mat: glass }); k.grid(0.62, 0.56, 2, 1, { x: X - 0.82, y: 0.3, z: F, mat: K.navy, pier: 0.035, beam: 0.04, deep: 0.04 });
    // A roll of paper waits on the left; the belt carries pages to the right
    S(2, 0.6); k.in(-2.02, 0, 0.1, 0, () => { k.rod([0, 0.36, -0.42], [0, 0.36, 0.42], 0.36, K.snow, 44, 1); k.rod([0, 0.36, -0.45], [0, 0.36, 0.45], 0.1, K.teal, 20, 1); k.box(0.5, 0.06, 0.94, K.navy, {}); k.solid(0, 0.02, 0, 0.6, 0.66, 0.84); });
    k.box(2.9, 0.1, 0.74, K.snow, { x: 0.68, y: 0.22, z: 0.72, r: 0.04 }); k.box(2.86, 0.02, 0.62, K.slate, { x: 0.68, y: 0.315, z: 0.72, r: 0.02, hole: 1 }); [-0.6, 0.68, 1.96].forEach((x) => [-0.28, 0.28].forEach((z) => k.box(0.06, 0.23, 0.06, K.steel, { x, z: 0.72 + z, hole: 1 }))); k.rod([-0.77, 0.27, 0.38], [-0.77, 0.27, 1.06], 0.055, K.steel, 14, 1); k.rod([2.13, 0.27, 0.38], [2.13, 0.27, 1.06], 0.055, K.steel, 14, 1);
    const page = (c, w, h, s = 0) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); if (s === 1) { pill(c, 0, 0, w, 74 * u, 0, "#c9f3f3"); chair(c, 50 * u, 70 * u, 52 * u); text(c, "How to choose", 7 * u, 90 * u, 11 * u, INK, 600); text(c, "a chair", 7 * u, 102 * u, 11 * u, INK, 600); bars(c, 7 * u, 110 * u, 80 * u, 2.6 * u, 4, 6 * u); } else if (s === 2) { text(c, "Five woods", 7 * u, 18 * u, 12 * u, INK, 600); text(c, "that age well", 7 * u, 31 * u, 12 * u, INK, 600); bars(c, 7 * u, 40 * u, 38 * u, 2.6 * u, 14, 6.4 * u); ["#0f2949", "#1fd6d6", "#a9c3d0"].forEach((m, i) => pill(c, 54 * u, (40 + i * 30) * u, 39 * u, 25 * u, 4 * u, m)); } else { pill(c, 0, 0, w, 48 * u, 0, INK); text(c, "Care guide", 7 * u, 28 * u, 13 * u, "#ffffff", 600); bars(c, 7 * u, 58 * u, 84 * u, 2.8 * u, 5, 6.6 * u); pill(c, 7 * u, 94 * u, 40 * u, 32 * u, 5 * u, "#dcf0f2"); pill(c, 53 * u, 94 * u, 40 * u, 32 * u, 5 * u, "#1fd6d6"); } };
    const sheet = (s, i) => piece((c) => { c.box(0.52, 0.012, 0.56, K.snow, { b: 0.003, r: 0.006 }); c.tilt(0, 0.014, 0, -PI / 2, 0, 0, () => c.sign(0.5, 0.54, (d, w, h) => page(d, w, h, s), { y: -0.27, px: 300, glow: 0 })); }, i < 3), run = [1, 2, 3, 1, 2].map(sheet);
    // Finished stacks, and one page held up for all to read
    S(3, 0.2); [[1.82, 1.32, 0.24, 0.1], [2.3, 1.12, 0.14, -0.2]].forEach(([x, z, h, a]) => k.in(x, 0, z, a, () => { k.box(0.6, 0.05, 0.62, K.mist, {}); for (let i = 0; i < h / 0.028; i++) k.box(0.5, 0.024, 0.54, i % 4 === 3 ? K.teal : K.snow, { x: (k.rnd() - 0.5) * 0.02, y: 0.05 + i * 0.028, z: (k.rnd() - 0.5) * 0.02, b: 0.004, hole: i > 0 }); }));
    S(3, 0.4); k.in(1.72, 0, -0.62, -0.16, () => { [-0.42, 0.42].forEach((x) => k.box(0.06, 0.5, 0.06, K.navy, { x })); k.slab(1.26, 1.72, 0.1, K.navy, { y: 0.44, z: -0.05, r: 0.05, b: 0.02, back: 1 }); k.sign(1.14, 1.6, (c, w, h) => page(c, w, h, 1), { y: 0.5, z: 0.054, px: 400, r: 0.02 }); });
    S(2, 0.9); k.person(1.0, 1.42, { mat: K.navy, turn: 3.3 }); k.person(-0.95, 0.7, { mat: K.teal, turn: 1.2 });
    return { glass, bits, run(t, near = 1) { run.forEach((g, i) => { const v = (t * 0.085 + i / (o.mini ? 3 : 5)) % 1, x = mix(-0.6, 1.98, clamp(v * 1.1 - 0.06)), out = clamp(v * 9); g.position.set(x, 0.338 + (1 - out) * 0.14, 0.72 - (1 - out) * 0.4); g.rotation.set((1 - out) * 0.5, 0, 0); g.scale.setScalar(max(0.001, clamp(v * 14) * clamp((1 - v) * 14))); }); } };
  }
};
export const yard = {
  web: [["tree", -1.95, 1.35, 1.25], ["hedge", 0.7, 0.2, -1.05, 1.32], ["person", -0.15, 1.62, { turn: 2.9 }], ["person", -0.4, 1.7, { mat: K.teal, turn: 3.3 }], ["person", 1.35, 1.75, { mat: K.dusk, turn: 1 }], ["tree", 1.9, 1.2, 1.05], ["lampost", 2.1, 1.75, PI]],
  apps: [["tree", -1.95, 0.75, 1.2], ["tree", 2.15, 0.9, 1], ["person", 0.55, 1.5, { mat: K.navy, turn: 0.8 }], ["person", -1.35, 1.35, { mat: K.teal, turn: 2.6 }], ["lampost", -2.1, 1.75], ["hedge", 0.9, 0.2, 1.45, 0.85]],
  ai: [["tree", -2.25, 0.95, 1.1], ["spire", 2.35, 0.5, 1], ["hedge", 1, 0.18, -1, 1.02], ["person", 0.25, 1.35, { mat: K.navy, turn: -1.2 }], ["lampost", -2.1, 1.75]],
  seo: [["tree", -2.3, 1.1, 1.1], ["tree", 2.3, 1.0, 1.2], ["person", -1.1, 1.1, { mat: K.navy, turn: 1.4 }], ["person", -0.86, 1.22, { mat: K.dusk, turn: 1.2 }], ["lampost", -2.1, 1.75], ["bench", -1.7, 1.32, 0]],
  design: [["tree", -1.95, 1.05, 1.2], ["hedge", 1.1, 0.18, -0.7, 1.3], ["person", 0.75, 1.5, { mat: K.navy, turn: 3 }], ["lampost", -2.1, 1.75], ["tree", 2.25, -0.2, 1]],
  ads: [["tree", -2.2, 0.75, 1.15], ["hedge", 0.8, 0.18, -1.45, 0.92], ["tree", 2.45, 0.3, 1.05], ["lampost", -2.1, 1.75]],
  social: [["tree", -2.25, 0.5, 1.1], ["tree", 2.2, 0.4, 1.15], ["bench", 1.0, 1.72, 0], ["lampost", -2.1, 1.75]],
  content: [["tree", -2.3, 1.15, 1.1], ["lampost", -1.6, 1.75], ["spire", 2.5, 0.2, 1]]
};
export function set(k, list) { list.forEach(([what, ...a]) => k[what](...a)); }
export { bit, at, goods, awning, door, bars, arrow, heart, person as face2, INK, TEAL, PALE, SOFT, LINE };
