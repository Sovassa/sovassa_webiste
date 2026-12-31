/** What every round table shares: the table itself, and how it is fitted into its place on the page. */
import { K, make, ring, now, clamp, cos, sin, min, max, PI } from "./kit.js";

export const ISLE = 2.05, LANE = 2.265, RIM = 2.66, FOOT = -0.36; // the ground, the middle of its road, the edge of the table, its foot
const DIST = 14; // how far away the camera stands (core.js)

// A pearl table with a road let into its top, a steel line, and a dark foot. list: trees and other things that stand on it, as [name, x, z, ...].
export function table(list, seed = 5) {
  return make((k) => {
    const n = now.light ? 72 : 128, up = PI / 2; k.loft(K.navy, ring(RIM - 0.2, n), [[FOOT, 0.02, -0.8], [FOOT + 0.02, 0, 0], [-0.26, 0, 0]]); k.loft(K.steel, ring(RIM - 0.07, n), [[-0.285, 0, -up, 0.94], [-0.285, 0, -up], [-0.285, 0, 0], [-0.262, 0, 0]]);
    k.loft(K.pearl, ring(RIM, n), [[-0.262, 0.03, -up, 0.9], [-0.262, 0.03, -up], [-0.235, 0, 0], [-0.14, 0, 0], [-0.034, 0, 0], [-0.016, 0.008, PI / 4], [-0.01, 0.028, up], [-0.01, 0.18, up], [-0.01, 0.18, PI], [-0.05, 0.18, PI]]);
    k.loft(K.road, ring(RIM - 0.18, n), [[-0.05, 0, up], [-0.05, 0.2, up], [-0.05, 0.45, up]]); k.loft(K.pearl, ring(ISLE, n), [[-0.05, 0, 0], [-0.014, 0, 0], [-0.004, 0.004, PI / 4], [0, 0.014, up], ...[0.05, 0.14, 0.26, 0.4, 0.56, 0.74, 0.94, 1.16, 1.4, 1.7].map((o) => [0, o, up]), [0, 0.014, up, 0]]);
    k.hoop(RIM + 0.002, 0.007, K.steel, { y: -0.2, n, m: 6 }); k.hoop(ISLE - 0.11, 0.006, K.mist, { n, m: 4 }); for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; k.in(sin(a) * LANE, -0.05, cos(a) * LANE, a, () => k.box(0.17, 0.004, 0.026, K.snow, { hole: 1, b: 0.001 })); }
    list.forEach(([what, x, z, ...o]) => { const q = min(1, 1.9 / Math.hypot(x, z)); k[what](x * q, z * q, ...o); });
  }, { seed, reach: 0.7 });
}

// Rings that hold the model: the table's edge and foot, and the top of what stands on it, [height, radius].
const RINGS = (tops) => [[-0.01, RIM], [FOOT + 0.1, RIM], ...tops].flatMap(([y, r]) => Array.from({ length: 16 }, (_, i) => [cos(i * PI / 8) * r, y, sin(i * PI / 8) * r]));

/**
 * Sets a view's size and offset so that all of it stays inside its slot. The camera sees a slot at the side of the window from an
 * angle, and near things look larger, so the edge is measured the way it will be drawn. view.shape is how wide it is for its height.
 */
export function fit(view, slot, stage, lean, tops, air = 0.04) {
  const unit = 6.981 / stage.vh(), W = slot.width * unit * (1 - air), H = slot.height * unit * (1 - air), cx = (slot.left + slot.width / 2 - stage.vw() / 2) * unit, cy = (stage.vh() / 2 - slot.top - slot.height / 2) * unit, c = cos(lean), s = sin(lean);
  // A place that is still far below or above the window is measured where it will come to rest.
  const far = 2.2, Y = max(-far, min(far, cy)), pts = view.pts || (view.pts = RINGS(tops)); let k = view.k || 1.2, x = 0, y = 0;
  for (let i = 0; i < 6; i++) {
    let l = 1e9, r = -1e9, b = 1e9, t = -1e9;
    for (const [px, py, pz] of pts) { const f = 1 / (1 - k * (py * s + pz * c) / DIST), X = (cx + k * (x + px)) * f, V = (Y + k * (y + py * c - pz * s)) * f; l = min(l, X); r = max(r, X); b = min(b, V); t = max(t, V); }
    view.shape = (r - l) / (t - b); k *= min(W / (r - l), H / (t - b)); x += (cx - (l + r) / 2) / k; y += (Y - (b + t) / 2) / k;
  }
  view.k = k; view.size = slot.height * unit / k; view.wide = slot.width * unit / k; view.at = [x, y];
}

// Tells how far a model is put together, from 0 to n, as the steps beside it are read. On wide screens it follows the page, elsewhere the step in the middle.
export function reader(els, n) {
  const wrap = els.map((e) => e.closest("[data-world]")).find(Boolean), cuts = wrap ? [0, ...wrap.dataset.world.split(",").map(Number), 1] : [0, 1];
  return (me, dt) => {
    if (!wrap) return n; const r = wrap.getBoundingClientRect(), s = wrap.dataset.step; let goal = n;
    if (wrap.classList.contains("is-live")) { const p = clamp(-r.top / (r.height - innerHeight)), i = p >= 1 ? n - 1 : cuts.findIndex((c, j) => p < cuts[j + 1]), v = i + clamp((p - cuts[i]) / (cuts[i + 1] - cuts[i]) / 0.72); goal = max(v, clamp((innerHeight * 0.7 - r.top) / innerHeight / 0.7)); }
    else if (s !== undefined) goal = +s + 1;
    return (me.q = me.q === undefined || now.still ? goal : me.q + (goal - me.q) * min(1, dt * (s === undefined ? 6 : 2.2)));
  };
}
