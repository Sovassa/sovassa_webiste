/** What several services share when their place is put together: sheets of glass with a drawing on them, cards on the ground, and many small people. */
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { K, now, max, floor } from "../kit.js"; import { bit } from "../places.js";

// A sheet of glass with a thin edge. g.ink is the drawing, so it can fade.
export function pane(w, h, paint, { edge = K.teal, px = 320, r = 0.05, back = K.clear, thin = 0.013 } = {}) {
  let ink; const g = bit((k) => { k.slab(w, h, 0.02, back, { r, b: 0.006 }); [-1, 1].forEach((s) => k.rod([s * w / 2, 0.03, 0.01], [s * w / 2, h - 0.03, 0.01], thin, edge, 8)); [0, h].forEach((y) => k.rod([-w / 2, y, 0.01], [w / 2, y, 0.01], thin, edge, 8)); ink = k.sign(w - 0.06, h - 0.06, paint, { y: 0.03, z: 0.024, r: 0.03, px: now.light ? px * 0.56 : px }); });
  g.ink = ink.material; g.face = ink; return g;
}
// A solid card with a picture on its front.
export const plate = (w, h, paint, { mat = K.snow, d = 0.06, r = 0.07, px = 340, lip = 0.05 } = {}) => { let ink; const g = bit((k) => { k.slab(w, h, d, mat, { z: -d, r, b: 0.016, back: 1 }); ink = k.sign(w - lip, h - lip, paint, { y: lip / 2, z: 0.003, r: max(0.01, r - lip / 2), px: now.light ? px * 0.6 : px }); }); g.face = ink; return g; };
export const frame = (c, x, y, w, h, r, line, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.stroke(); } };

// Up to n people, drawn together. set(i, x, z, turn, size, y): size 0 takes one away.
export function crowd(n, mats = [K.navy, K.teal, K.dusk]) {
  const g = new Group(), m = new Matrix4(), p = new Vector3(), q = new Quaternion(), s = new Vector3(), up = new Vector3(0, 1, 0);
  const sets = mats.map((mat, j) => bit((k) => k.person(0, 0, { mat })).children.map((one) => { const all = new InstancedMesh(one.geometry, one.material, Math.ceil((n - j) / mats.length)); all.castShadow = all.receiveShadow = true; all.frustumCulled = false; g.add(all); return all; }));
  g.set = (i, x, z, turn = 0, size = 1, y = 0) => { m.compose(p.set(x, y, z), q.setFromAxisAngle(up, turn), s.setScalar(max(size, 1e-4))); sets[i % mats.length].forEach((all) => { all.setMatrixAt(floor(i / mats.length), m); all.instanceMatrix.needsUpdate = true; }); };
  g.count = n; return g;
}
// A speech bubble. side: where its tail points, -1 left or 1 right.
export function bubble(w, h, paint, { mat = K.snow, side = -1, px = 340 } = {}) {
  let ink; const g = bit((k) => { k.slab(w, h, 0.07, mat, { y: 0.1, z: -0.035, r: Math.min(0.13, h * 0.42), b: 0.02, back: 1 }); k.cut([[-0.07, 0.06], [0.08, 0.06], [side * 0.1, -0.12]], 0.05, mat, { x: side * w * 0.26, y: 0.1, z: -0.025, b: 0.01 }); ink = k.sign(w - 0.04, h - 0.03, paint, { y: 0.115, z: 0.037, r: 0.08, px: now.light ? px * 0.6 : px }); });
  g.face = ink; return g;
}
// A round coin with a tick.
export const coin = (r = 0.17, mat = K.teal, line = K.navy) => bit((k) => { k.front(0, 0, -0.03, () => k.drum(r, 0.06, mat, { b: 0.015, n: 40 })); const s = r * 1.05; k.rod([-s * 0.45, -s * 0.02, 0.036], [-s * 0.12, -s * 0.34, 0.036], r * 0.13, line, 8, 1); k.rod([-s * 0.12, -s * 0.34, 0.036], [s * 0.48, s * 0.32, 0.036], r * 0.13, line, 8, 1); });
// Shows a group by a value from 0 to 1. flat: it rises from the ground, otherwise it grows from its middle.
export const show = (g, v, flat) => { g.visible = v > 0.01; if (flat) g.scale.set(1, max(0.01, v), 1); else g.scale.setScalar(max(0.01, v)); };
