/**
 * The small city that stands on the phone. Two rows of blocks along one avenue: the eight services, a clinic, and a market.
 * It is one merged model, so ten detailed places cost about as much to draw as two.
 */
import { CatmullRomCurve3, Group, TubeGeometry, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { Kit, K, windows, book, grower, pill, now, clamp, mix, ease, PI, min, max, abs, floor, atan2, hypot } from "./kit.js";
import { land, yard, set, car, awning, goods } from "./places.js";
import { SW, SH, PX, CW, CH } from "./phone.js";

/* ---------- Two more places: the clinic and the market ---------- */

export function cross(k, x, y, z, s, m = K.teal) { k.slab(s, s * 0.34, s * 0.22, m, { x, y: y - s * 0.17, z, r: s * 0.04, b: s * 0.03, back: 1 }); k.slab(s * 0.34, s, s * 0.22, m, { x, y: y - s / 2, z, r: s * 0.04, b: s * 0.03, back: 1 }); }
land.clinic = (k, o = {}) => {
  const glass = o.glass || windows({ on: 0.7 });
  k.block(1.9, 1.5, 1.3, { x: -0.55, z: -0.45, glass, cols: 5, side: 3, rows: 3, pier: 0.06, beam: 0.09, roof: { over: 0.03 } }); k.block(1.7, 0.85, 1.6, { x: 1.05, z: -0.3, glass, cols: 5, side: 4, rows: 1, pier: 0.05, beam: 0.09, roof: { over: 0.04, wall: 0.07 } });
  cross(k, -0.55, 1.95, -0.2, 0.62); k.box(0.7, 0.06, 0.12, K.steel, { x: -0.55, y: 1.6, z: -0.14, hole: 1 }); k.box(1.0, 0.06, 0.62, K.navy, { x: 0.85, y: 0.66, z: 0.78 }); [0.42, 1.28].forEach((x) => k.drum(0.025, 0.66, K.steel, { x, z: 1.03, hole: 1, b: 0 }));
  k.box(0.5, 0.05, 0.5, K.teal, { x: 1.3, y: 0.95, z: -0.35, r: 0.1, hole: 1 }); k.box(1.2, 0.02, 0.5, K.ice, { x: 0.85, y: 0, z: 1.15, hole: 1 });
  return { glass, bits: [], run() {} };
};
land.market = (k, o = {}) => {
  const glass = o.glass || windows({ on: 0.9 });
  [[-1.18, K.navy, K.teal, 1.0], [0, K.teal, K.navy, 1.2], [1.18, K.snow, K.slate, 1.05]].forEach(([x, wall, trim, h], i) => k.in(x, 0, -0.35, 0, () => {
    k.box(1.08, h, 1.25, wall, { r: 0.02 }); k.panes(0.62, 0.46, 2, 1, { x: -0.15, y: 0.1, z: 0.629, mat: glass }); k.grid(0.62, 0.46, 2, 1, { x: -0.15, y: 0.1, z: 0.625, mat: K.snow, pier: 0.035, beam: 0.035, deep: 0.035 }); k.box(0.24, 0.52, 0.03, i === 2 ? K.navy : K.snow, { x: 0.35, y: 0.02, z: 0.64, hole: 1 }); awning(k, 1.04, { y: 0.78, z: 0.625, out: 0.3, drop: 0.13, a: i === 1 ? K.navy : K.teal, n: 9 }); k.roof(1.08, 1.25, { y: h, h: 0.05, wall: 0.06, over: 0.02, mat: i === 2 ? K.snow : wall });
    k.in(0, h + 0.05, 0.1, 0.2, () => [() => goods.vase(k, K.teal, 1.5), () => goods.lamp(k, 0.55), () => goods.bag(k, K.navy, 1.7)][i]());
  }));
  [[-0.9, 0.62], [0.35, 0.58], [1.35, 0.7]].forEach(([x, z], i) => k.in(x, 0, z, i, () => goods.box(k, 0.2 + (i % 2) * 0.05, K.snow)));
  return { glass, bits: [], run() {} };
};
yard.clinic = [["tree", -1.7, 0.75, 1.1], ["person", -0.3, 0.95, { mat: K.teal, turn: 0.5 }], ["person", 0.6, 1.35, { mat: K.navy, turn: 3 }], ["spire", 1.9, 1.0, 1]];
yard.market = [["tree", -1.85, 0.75, 1], ["person", -0.35, 0.85, { mat: K.navy, turn: 2.8 }], ["person", 0.8, 0.95, { mat: K.dusk, turn: 3.4 }], ["tree", 1.95, 0.85, 1.1]];

/* ---------- The plan of the city ---------- */

// name, column (-1 left, 1 right), row from the back, size, how far forward its own middle is
const PLAN = [["web", 1, 2, 0.186, 0.3], ["apps", 1, 1, 0.18, 0.25], ["ai", -1, 0, 0.172, 0.2], ["seo", -1, 1, 0.176, 0.25], ["design", 1, 0, 0.178, 0.25], ["ads", -1, 4, 0.166, 0.1], ["social", -1, 3, 0.178, 0.1], ["content", 1, 4, 0.148, 0.3], ["clinic", -1, 2, 0.186, 0.25], ["market", 1, 3, 0.196, 0.15]];
export const ROW = (i) => -1.5 + i * 0.765, COL = (c) => c * 0.5, BW = 0.79, BD = 0.645;
const NAMES = PLAN.map((p) => p[0]);

// The streets from above, as the taxi app draws them.
export function map(k) {
  k.fillStyle = "#cbd8e1"; k.fillRect(0, 0, CW, CH); const X = (x) => (x + SW / 2) * PX, Y = (z) => (z + SH / 2) * PX;
  for (let i = 0; i < 5; i++) [-1, 1].forEach((c) => { const g = i === 3 && c < 0; pill(k, X(COL(c) - BW / 2), Y(ROW(i) - BD / 2), BW * PX, BD * PX, 0.05 * PX, "#f4f8fa"); [[0.08, 0.08, 0.3, 0.22], [0.44, 0.08, 0.27, 0.34], [0.08, 0.36, 0.3, 0.2], [0.44, 0.48, 0.27, 0.09]].forEach(([x, y, w, h], q) => pill(k, X(COL(c) - BW / 2 + x), Y(ROW(i) - BD / 2 + y), w * PX, h * PX, 10, g || (q === 3 && i % 2) ? "#cde6e2" : "#e3ebf0")); });
  k.strokeStyle = "#ffffff"; k.lineWidth = 5; k.setLineDash([22, 20]); k.beginPath(); k.moveTo(X(0), Y(-1.86)); k.lineTo(X(0), Y(1.96)); for (let i = 0; i < 4; i++) { const z = Y(ROW(i) + 0.3825); k.moveTo(X(-0.92), z); k.lineTo(X(-0.13), z); k.moveTo(X(0.13), z); k.lineTo(X(0.92), z); } k.stroke(); k.setLineDash([]);
  k.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) for (let q = 0; q < 5; q++) { k.fillRect(X(-0.088 + q * 0.038), Y(ROW(i) + 0.29), 9, 24); k.fillRect(X(-0.088 + q * 0.038), Y(ROW(i) + 0.425), 9, 24); }
}
const street = (i) => ROW(i) + 0.3825, L = 0.052, [S0, S1, S2, S3] = [0, 1, 2, 3].map(street);
// The taxi's round: past the first customer, up the avenue to the drop-off, then down to the clinic. Everybody keeps right.
const path = (list, closed) => { const c = new CatmullRomCurve3(list.map(([x, z]) => new Vector3(x, 0, z)), !!closed, "catmullrom", 0.06); c.arcLengthDivisions = 600; return c; };
const near = (c, x, z) => { let best = 0, d = 9; for (let i = 0; i <= 900; i++) { const q = c.getPointAt(i / 900), e = hypot(q.x - x, q.z - z); if (e < d) { d = e; best = i / 900; } } return best; };
const loop = path([[-0.62, S2 + L], [-0.1, S2 + L], [L, S2 - 0.04], [L, S2 - 0.2], [L, S0 + 0.16], [L + 0.05, S0 + L], [0.6, S0 + L], [0.8, S0 + L], [0.86, S0], [0.8, S0 - L], [0.1, S0 - L], [-L, S0 + 0.05], [-L, S0 + 0.2], [-L, S2 - 0.14], [-0.1, S2 - L], [-0.36, S2 - L], [-0.8, S2 - L], [-0.86, S2], [-0.8, S2 + L]], 1);
export const ways = { loop, drop: near(loop, 0.6, S0 + L), clinic: near(loop, -0.36, S2 - L), market: path([[-0.36, S2 - L], [-0.8, S2 - L], [-0.86, S2], [-0.8, S2 + L], [-0.12, S2 + L], [-L, S2 + 0.14], [-L, S3 - 0.1], [0.04, S3 + L], [0.5, S3 + L]]) };
// The drawn route of the first trip, ahead of the car.
export function route() { const m = new Mesh(new TubeGeometry(loop, 520, 0.02, 6, true), new MeshBasicMaterial({ color: 0x06b3b5, toneMapped: false })), n = m.geometry.index.count; m.scale.y = 0.3; m.show = (a, b) => { const f = (v) => floor(n * loop.getUtoTmapping(clamp(v)) / 36) * 36; m.visible = b > a; m.geometry.setDrawRange(f(a), max(0, f(b) - f(a))); }; return m; }
const seen = new Vector3(), ahead = new Vector3();
export function drive(o, way, v) {
  const round = way.closed; v = round ? ((v % 1) + 1) % 1 : clamp(v, 0, 0.999); way.getPointAt(v, seen); way.getPointAt(round ? (v + 0.008) % 1 : min(1, v + 0.012), ahead); if (!round && v > 0.985) { way.getPointAt(0.97, ahead); ahead.sub(seen).negate().add(seen); }
  o.position.set(seen.x, 0.004, seen.z); o.rotation.y = -atan2(ahead.z - seen.z, ahead.x - seen.x); return seen;
}

export async function city(breathe = () => 0) {
  const g = new Group(), up = grower(), glass = windows({ on: 0.45 }), signs = book(1024, 92), k = new Kit(5), acts = [], was = now.light; k.grow = up; now.light = true;
  for (let i = 0; i < PLAN.length; i++) {
    const [name, c, r, s, mid] = PLAN[i], q = new Kit(11 + i * 7), x = COL(c), z = ROW(r); q.book = signs; await breathe();
    q.box(BW / s, 0.1, BD / s, K.pearl, { y: -0.1, z: mid, r: 0.05 / s, b: 0.03 }); const o = { mini: 1, glass, car: 1.2 }, a = land[name](q, o); if (yard[name]) set(q, yard[name].filter(([w, px, pz]) => w !== "lampost" && abs(px) < BW / s / 2 - 0.2 && pz < mid + BD / s / 2 - 0.15));
    k.late = hypot(x, z - 1.4) / 3.6; k.who = i; k.join(q, x, 0.018, z - mid * s, 0, s);
    const h = new Group(); h.position.set(x, 0.018, z - mid * s); h.scale.setScalar(s); a.bits.forEach((b) => { h.add(b); b.traverse((m) => { if (m.isMesh) m.castShadow = false; }); }); g.add(h); acts.push({ ...a, h, s, near: 0, at: k.late, foot: new Vector3(x, 0.02, z) }); a.run(0, 0);
  }
  now.light = was; k.joined = 1; const body = k.done(); g.add(body); up.depth.side = 2;
  // Traffic: three cars on the taxi's own round, and one on each of two side streets.
  const cars = [K.snow, K.navy, K.dusk, K.snow, K.navy].map((color) => { const m = car({ taxi: 0, color }); g.add(m); return m; });
  // Where each service's name points: a spot on the building, and the end of a thin line beside or above the phone.
  g.tags = { web: [[0.8, 0.4, -0.1], [1.1, 0.4, -0.1]], apps: [[0.56, 0.5, -0.76], [1.1, 0.5, -0.76]], ai: [[-0.393, 0.68, -1.56], [-0.393, 0.84, -1.56]], seo: [[-0.82, 0.2, -0.8], [-1.1, 0.2, -0.8]], design: [[0.76, 0.42, -1.52], [1.1, 0.42, -1.52]], ads: [[-0.76, 0.14, 1.48], [-1.1, 0.14, 1.48]], social: [[-0.78, 0.12, 0.66], [-1.1, 0.12, 0.66]], content: [[0.83, 0.24, 1.46], [1.1, 0.24, 1.46]] };
  g.tags = NAMES.slice(0, 8).map((n) => g.tags[n].map((v) => new Vector3(...v))); g.spots = { clinic: acts[8].foot, market: acts[9].foot }; g.feet = acts.map((a) => a.foot); g.glass = glass;
  g.rotation.x = PI / 2;
  // rise: how far the city has come up. hits: which places are lifted, 0 to 1 each. taxi: the car the others make way for.
  g.step = (rise, hits, dt = 0.016, taxi = null) => {
    g.visible = rise > 0.004; if (!g.visible) return; up.up.value = rise; const t = now.clock;
    acts.forEach((a, i) => { const h = hits[i] || 0; a.near += (h - a.near) * (now.still ? 1 : min(1, dt * 5)); up.hit.value[i] = a.near * 0.55; const e = ease(clamp(rise * 1.75 - a.at * 0.75 - 0.35)); a.h.visible = e > 0.02; a.h.scale.set(a.s, a.s * max(0.001, e) * (1 + a.near * 0.066), a.s); if (a.h.visible) a.run(now.still ? 2.4 : t * mix(0.55, 1, a.near) + i * 1.7, max(a.near, i === 4 ? 1 : i === 6 || i === 7 || i === 2 ? 0.6 : 0)); });
    // Cars that would meet make way: the later one in the list shrinks for a moment.
    const shown = clamp((rise - 0.55) * 4), on = [taxi]; cars.forEach((m, i) => {
      let k = shown; if (i < 3) drive(m, loop, t * 0.022 + 0.25 * (i + 1)); else { const v = (t * 0.05 + i * 0.3) % 1, east = i === 3; m.position.set((east ? 1 : -1) * mix(-0.86, 0.86, v), 0.004, (east ? S1 : S3) + (east ? L : -L)); m.rotation.y = east ? 0 : PI; k *= clamp(min(v, 1 - v) * 12); }
      on.forEach((o) => { if (o) k *= clamp((hypot(o.position.x - m.position.x, o.position.z - m.position.z) - 0.17) * 9); }); on.push(m); m.visible = k > 0.02; m.scale.setScalar(0.17 * max(0.001, k));
    });
  };
  return g;
}
