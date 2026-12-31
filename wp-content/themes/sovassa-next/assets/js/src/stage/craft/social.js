/**
 * Social media: a square with post boards, people who stop, and replies.
 * Steps: the boards where people already stand, three themes on three pillars, the posts and the answers, and the ones worth keeping.
 */
import { K, pill, text, clamp, ease, span, sin, max, PI } from "../kit.js";
import { bit, INK, TEAL } from "../places.js"; import { coin, crowd, plate, show } from "./glass.js";

const THEMES = [["How it", "is made"], ["In real", "homes"], ["Care", "tips"]], SPOT = [[-0.92, 1.02, 0.5], [0.06, 0.8, 0.66], [1.04, 1.06, 0.42]], CROWD = [[-1.3, 0.62], [-1.12, 0.78], [-0.86, 0.72], [-0.16, 0.3], [0.1, 0.36], [0.36, 0.28], [0.2, 0.54]];

export default {
  at: [0, 0.13, 0.86], tops: [[2.45, 1.0], [1.5, 1.7]], floor: [], late: [2.5, 2.55, 2.6, 2.65, 2.7, 2.75, 2.8, 2.95], still: 2.4, open: -0.34, end: 0.36, from: -0.62, lit: [[3.0, 2.0, 0, 0.9]],
  trees: [["tree", -1.6, -1.1, 1.25], ["spire", -0.95, -1.75, 1.1], ["tree", 0.4, -1.86, 1.1], ["spire", 1.1, -1.62, 1.15], ["tree", 1.62, -1.05, 1.25], ["hedge", 0.62, 0.15, 1.5, 1.22]],
  yard: [["bench", 0.62, 1.52, 0.1], ["lampost", -1.86, 0.5, 0], ["tree", 1.62, 0.95, 0.95]],
  build({ add }) {
    const ring = [[-1.05, 0.4, 0.62], [0.12, 0.12, 0.66]].map(([x, z, r]) => bit((k) => k.hoop(r, 0.016, K.beam, { x, z, y: 0.068, n: 80, m: 6 }))); ring.forEach((g) => g.children.forEach((m) => { m.castShadow = false; }));
    const people = crowd(7), pillars = THEMES.map((l, i) => bit((k) => { const h = SPOT[i][2]; k.drum(0.27, 0.06, K.stone, {}); k.drum(0.2, 0.05, K.snow, { y: 0.06 }); k.drum(0.155, h, K.pearl, { y: 0.1, r2: 0.135, n: 40 }); for (let j = 0; j < 14; j++) { const a = j / 14 * PI * 2; k.drum(0.012, h - 0.08, K.stone, { x: Math.sin(a) * 0.15, y: 0.14, z: Math.cos(a) * 0.15, hole: 1, n: 6, b: 0 }); } k.drum(0.2, 0.05, K.snow, { y: h + 0.1 }); })), cards = THEMES.map((l, i) => plate(0.78, 0.5, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, i === 1 ? INK : i ? "#ffffff" : TEAL); text(c, l[0], 9 * u, 27 * u, 17 * u, i === 1 ? "#ffffff" : INK, 600); text(c, l[1], 9 * u, 47 * u, 17 * u, i === 1 ? "#ffffff" : INK, 600); }, { mat: [K.teal, K.navy, K.snow][i], px: 320 })), keep = [coin(0.18), coin(0.18)]; add(...ring, people, ...pillars, ...cards, ...keep);
    return ({ q, t, moment }) => {
      const steps = moment === "steps", r = steps ? span(q, 0.55, 0.85) - span(q, 1.05, 1.25) : 0; ring.forEach((g) => { show(g, max(0, r)); g.scale.setScalar(1); });
      CROWD.forEach(([x, z], i) => { const v = steps ? span(q, 0.3 + i * 0.05, 0.5 + i * 0.05) - span(q, 1.0, 1.2) : 0; people.set(i, x, z, PI + sin(t * 0.5 + i) * 0.25 + (x < -0.5 ? 0.1 : 0), ease(max(0, v)), 0.05); });
      SPOT.forEach(([x, z, h], i) => { const v = steps ? span(q, 1.12 + i * 0.12, 1.5 + i * 0.12) - span(q, 2.05, 2.3) : 0, b = steps ? span(q, 1.4 + i * 0.12, 1.65 + i * 0.12) - span(q, 2.0, 2.2) : 0; show(pillars[i], max(0, v), 1); pillars[i].position.set(x, 0.05, z); show(cards[i], ease(max(0, b))); cards[i].position.set(x, h + 0.24, z + 0.03); cards[i].rotation.y = 0.3 + sin(t * 0.8 + i) * 0.04; });
      keep.forEach((g, i) => { const v = steps ? span(q, 3.35 + i * 0.15, 3.6 + i * 0.15) : moment === "end" ? 1 : clamp(sin(t * 0.7 - i * 0.8) * 3 + 1.6); show(g, ease(clamp(v))); g.position.set(i ? 0.62 : -1.42, (i ? 1.86 : 1.62) + sin(t * 1.2 + i) * 0.02, i ? -0.24 : 0.2); g.rotation.y = i ? 0 : 0.36; });
      return steps ? span(q, 2.5, 3) : 1;
    };
  }
};
