/**
 * The phone: a navy metal frame with one teal length, as in the logo, and real parts inside that show when it opens.
 */
import { Group } from "three";
import { make, K, M, face, pill, text, now, clamp, mix, ease, sin, cos, PI, min, max } from "./kit.js";

export const W = 2, H = 4.12, R = 0.36, SW = 1.86, SH = 3.98, PX = 480, CW = SW * PX, CH = SH * PX;
export const screen = (paint, w = SW, h = SH, r = 0.29) => face(w, h, PX, (k, s) => { k.beginPath(); k.roundRect(0, 0, w * PX, h * PX, r * PX); k.clip(); paint(k, s, w * PX, h * PX); });
export const hour = () => (now.keep ? "9:41" : new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, ""));
export function bar(k, dark, w = CW) { text(k, hour(), 86, 84, 36, dark ? "#fff" : "#0a1a30"); pill(k, w / 2 - 105, 38, 210, 60, 30, "#05090f"); k.strokeStyle = dark ? "#fff" : "#0a1a30"; k.lineWidth = 4; k.beginPath(); k.roundRect(w - 140, 56, 52, 26, 8); k.stroke(); pill(k, w - 135, 61, 34, 16, 4, k.strokeStyle); }

// A point on the phone's outline, measured clockwise in length from the top centre: x, y, direction.
function outline(s) {
  const a = W / 2 - R, b = H - 2 * R, q = PI * R / 2, total = 4 * a + 2 * b + 4 * q; s = ((s % total) + total) % total;
  const list = [[a, 0, H / 2, 0], [q, a, H / 2 - R, PI / 2], [b, W / 2, b / 2, -PI / 2], [q, a, -b / 2, 0], [2 * a, a, -H / 2, PI], [q, -a, -b / 2, -PI / 2], [b, -W / 2, -b / 2, PI / 2], [q, -a, b / 2, PI], [a, -a, H / 2, 0]];
  for (let i = 0; i < 9; i++) { const [len, x, y, d] = list[i]; if (s <= len || i === 8) { if (i % 2) { const t = d - s / R; return [x + cos(t) * R, y + sin(t) * R, t - PI / 2]; } return [x + cos(d) * s, y + sin(d) * s, d]; } s -= len; }
}
const AROUND = 4 * (W / 2 - R) + 2 * (H - 2 * R) + 2 * PI * R;
// One length of the frame. Its cross-section has a flat side and soft shoulders, so light runs along it.
function rail(k, mat, from, to, grow = 0) {
  const p = k.part(mat), n = max(2, Math.ceil((to - from) / 0.045)), side = [], D = 0.158 + grow * 0.4, T = 0.062, c = 0.046, first = p.pos.length / 3;
  side.push([-T, -D, 0, -1]); for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i / 5 * PI / 2; side.push([-c + cos(a) * c + grow, -D + c + sin(a) * c, cos(a), sin(a)]); } for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; side.push([-c + cos(a) * c + grow, D - c + sin(a) * c, cos(a), sin(a)]); } side.push([-T, D, 0, 1], [-T, D, -1, 0], [-T, -D, -1, 0]);
  const m = side.length; for (let i = 0; i <= n; i++) { const [x, y, d] = outline(mix(from, to, i / n)), nx = -sin(d), ny = cos(d); side.forEach(([o, z, a, b]) => k.point(p, x + nx * o, y + ny * o, z, nx * a, ny * a, b)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const A = first + i * m + j, B = A + m; p.idx.push(A, A + 1, B, B, A + 1, B + 1); }
}
const screw = (k, x, y, z) => k.front(x, y, z, () => { k.drum(0.026, 0.014, K.steel, { hole: 1, n: 14, b: 0.004 }); k.box(0.034, 0.002, 0.007, K.dark, { y: 0.0135, hole: 1, b: 0 }); });

export function phone() {
  const g = new Group(), z = [-0.105, -0.05, 0.06, 0.1, 0.13], far = [-1.35, -0.7, 0.02, 0.62, 1.2];
  g.ring = make((k) => {
    const a = AROUND * 0.0655, b = AROUND * 0.2275; rail(k, M.navy, b + 0.02, AROUND + a - 0.02); rail(k, M.teal, a + 0.008, b - 0.008); [a, b].forEach((s) => rail(k, K.snow, s - (s === b ? -0.006 : 0.022), s + (s === b ? 0.022 : -0.006)));
    const key = (x, y, h, m) => k.box(0.05, h, 0.085, m, { x, y: y - h / 2, r: 0.024, b: 0.012, hole: 1 }); key(-1.0, 1.22, 0.16, M.navy); key(-1.0, 0.86, 0.3, M.navy); key(-1.0, 0.48, 0.3, M.navy); key(1.0, 0.72, 0.46, M.teal);
  }, { soft: false });
  // Back: glass, camera, and the charging coil inside
  g.shell = make((k) => {
    k.slab(1.9, 4.02, 0.06, M.shell, { y: -2.01, z: -0.03, r: 0.32, b: 0.02, back: 1 }); k.slab(0.86, 0.86, 0.07, M.dark, { x: 0.44, y: 1.05, z: -0.1, r: 0.22, b: 0.02, back: 1 });
    [[0.25, 1.67], [0.25, 1.29], [0.63, 1.48]].forEach(([x, y]) => k.tilt(x, y, -0.1, -PI / 2, 0, 0, () => { k.drum(0.16, 0.05, K.steel, { hole: 1, b: 0.012, n: 40 }); k.drum(0.125, 0.056, K.pane, { hole: 1, b: 0.006, n: 40 }); })); k.tilt(0.68, 1.78, -0.1, -PI / 2, 0, 0, () => k.drum(0.05, 0.02, K.lamp, { hole: 1 }));
    k.front(0, -0.1, 0.03, () => { k.drum(0.66, 0.012, K.dusk, { hole: 1, n: 60 }); for (let i = 0; i < 9; i++) k.hoop(0.3 + i * 0.033, 0.0115, i % 3 ? K.steel : K.teal, { y: 0.018, n: 64, m: 6 }); for (let i = 0; i < 18; i++) k.in(0, 0.01, 0, i / 18 * PI * 2, () => k.box(0.05, 0.02, 0.13, K.steel, { x: 0.74, hole: 1, b: 0.004 })); });
  }, { reach: 0.4 });
  // Inside: battery, main board, cameras, speaker
  g.board = make((k) => {
    k.slab(1.84, 3.94, 0.035, K.dark, { y: -1.97, z: -0.02, r: 0.29, back: 1 });
    k.slab(0.9, 2.02, 0.09, K.navy, { x: -0.36, y: -1.3, z: 0.015, r: 0.07, b: 0.02 }); k.slab(0.5, 1.3, 0.09, K.navy, { x: 0.52, y: -1.3, z: 0.015, r: 0.07, b: 0.02 }); k.slab(0.62, 0.05, 0.01, K.teal, { x: -0.36, y: 0.52, z: 0.106, r: 0.01, b: 0.002 });
    k.sign(0.72, 0.5, (c, w, h) => { text(c, "Battery", 0, h * 0.26, h * 0.24, "#ffffff", 600); pill(c, 0, h * 0.42, w * 0.86, h * 0.07, 9, "#4d6c8c"); pill(c, 0, h * 0.58, w * 0.64, h * 0.07, 9, "#4d6c8c"); pill(c, 0, h * 0.8, w * 0.3, h * 0.16, 9, "#1fd6d6"); }, { x: -0.36, y: -0.98, z: 0.107, px: 260 });
    k.slab(0.52, 1.98, 0.03, K.dusk, { x: 0.52, y: 0.1, z: 0.012, r: 0.06 }); k.slab(1.0, 0.5, 0.03, K.dusk, { x: -0.02, y: 1.42, z: 0.012, r: 0.06 });
    [[0.52, 1.5, 0.38, 0.4, K.steel], [0.45, 1.04, 0.3, 0.32, K.navy], [0.52, 0.62, 0.4, 0.26, K.steel], [0.44, 0.27, 0.26, 0.2, K.teal], [0.02, 1.58, 0.36, 0.22, K.steel]].forEach(([x, y, w, h, m]) => k.slab(w, h, 0.05, m, { x, y: y - h / 2 + 0.05, z: 0.04, r: 0.025, b: 0.008 }));
    for (let i = 0; i < 26; i++) k.slab(0.03 + k.rnd() * 0.03, 0.022, 0.018, i % 4 ? K.steel : K.teal, { x: 0.3 + k.rnd() * 0.42, y: 0.16 + k.rnd() * 1.7, z: 0.04, r: 0.004, b: 0.002 });
    [[-0.62, 1.62], [-0.62, 1.18], [-0.2, 1.3]].forEach(([x, y]) => { k.slab(0.36, 0.36, 0.07, K.steel, { x, y: y - 0.18, z: 0.015, r: 0.05 }); k.front(x, y, 0.08, () => { k.drum(0.14, 0.05, K.dark, { hole: 1, n: 32 }); k.drum(0.09, 0.054, K.pane, { hole: 1, n: 28 }); }); });
    [[-0.42, 0.66, 0.1, 0.36], [0.16, 0.3, 0.09, 0.8], [0.1, -1.55, 0.1, 0.3]].forEach(([x, y, w, h]) => k.slab(w, h, 0.012, K.teal, { x, y, z: 0.05, r: 0.03, b: 0.004 }));
    k.slab(0.66, 0.36, 0.09, K.steel, { x: -0.42, y: -1.8, z: 0.015, r: 0.05 }); k.slab(0.56, 0.36, 0.08, K.dark, { x: 0.52, y: -1.8, z: 0.015, r: 0.05 }); for (let i = 0; i < 8; i++) k.slab(0.022, 0.18, 0.01, K.slate, { x: 0.33 + i * 0.054, y: -1.71, z: 0.095, r: 0.01, b: 0.002 }); k.slab(0.3, 0.2, 0.05, K.steel, { x: 0.03, y: -1.86, z: 0.015, r: 0.03 });
    [[-0.84, 1.82], [0.84, 1.82], [-0.84, 0.72], [0.84, 0.02], [-0.84, -1.42], [0.84, -1.42], [0.12, -1.42], [-0.06, 1.0]].forEach(([x, y]) => screw(k, x, y, 0.03));
  }, { reach: 0.3 });
  // The display, what is on it, and the glass
  g.under = new Group(); g.under.add(make((k) => k.slab(1.9, 4.02, 0.03, K.dark, { y: -2.01, z: -0.018, r: 0.31, b: 0.008, back: 1 }), { soft: false }));
  g.over = new Group();
  g.glass = make((k) => k.slab(1.9, 4.02, 0.018, M.glass, { y: -2.01, r: 0.31, b: 0.006 }), { soft: false }); g.glass.children.forEach((m) => { m.renderOrder = 5; m.castShadow = false; });
  const all = [g.shell, g.board, g.under, g.over, g.glass]; g.add(g.ring, ...all);
  // e: how far the layers stand apart. on: whether the inside is there yet.
  g.open = (e, on = 1) => { all.forEach((l, i) => { l.visible = on > 0.01; l.position.z = mix(z[i], far[i], e) * mix(3, 1, on) + (1 - on) * (i - 2) * 0.5; l.scale.setScalar(mix(0.9, 1, on)); }); g.board.visible = on > 0.01 && e > 0.02; g.glass.children.forEach((m) => { m.material.opacity = 0.03; }); };
  g.skins = {};
  // under: the picture on the display. over: the panel that lies on it, at its own height (home).
  g.skin = (name, under, over) => { g.skins[name] = [under, over]; if (under) { under.renderOrder = -0.4; g.under.add(under); } if (over) g.over.add(over); };
  // a: how far the app has opened. It grows out of the place at x, y, as an app grows out of its icon.
  g.show = (name, a = 1, x = 0, y = 0) => Object.keys(g.skins).forEach((n) => {
    const [u, o] = g.skins[n], v = n === name ? a : 0, e = ease(clamp(v)), s = mix(0.16, 1, e);
    if (u) { u.visible = v > 0.01; u.position.set(mix(x, 0, e), mix(y, 0, e), 0.024 + (1 - e) * 0.05); u.scale.setScalar(s); u.material.opacity = clamp(v * 4); }
    if (o) { const q = ease(clamp(u ? v * 2 - 1 : v)); o.visible = q > 0.01; o.position.y = (o.home || 0) - (1 - q) * 0.5; o.scale.setScalar(mix(0.86, 1, q)); }
  });
  g.open(0); return g;
}
// A panel with real thickness that carries part of the app.
export function panel(w, h, paint, { r = 0.2, mat = K.snow, d = 0.03, px = 420 } = {}) {
  const g = make((k) => k.slab(w, h, d, mat, { y: -h / 2, r, b: 0.01, back: 1 }), { soft: false }), f = face(w, h, px, (k, s, cw, ch) => { k.beginPath(); k.roundRect(0, 0, cw, ch, r * px); k.clip(); k.scale(px / 480, px / 480); paint(k, s, w * 480, h * 480); });
  f.position.z = d + 0.002; f.paint(0); g.add(f); g.face = f; return g;
}
// A small card in the air.
export function card(w, h, paint, dark) {
  const g = panel(w, h, paint, { r: min(0.2, h / 2), mat: dark ? K.navy : K.snow, d: 0.055, px: 360 });
  g.pop = (t) => { g.visible = t > 0.01; g.scale.setScalar(mix(0.6, 1, ease(clamp(t)))); }; return g;
}
