/**
 * Digital marketing: one shop and four ways to it. Every sign on the street makes the same offer, and the street fills with people as it grows.
 * Steps: see where people come from today, choose a few ways, put the signs up, and give more to what works.
 */
import { K, pill, text, clamp, mix, ease, span, sin, max, min, abs, PI } from "../kit.js";
import { awning, bit, door, heart, INK, TEAL, PALE, SOFT } from "../places.js"; import { coin, crowd, plate, show } from "./glass.js";

const Z = -0.74, F = Z + 0.42;
// Where each sign stands, and how the way from it bends to the door
const WAYS = [[-1.42, 0.52, 0.62], [-0.62, 1.3, 0.5], [0.66, 1.3, -0.5], [1.46, 0.5, -0.62]];
const way = (i, v) => { const [x, z, b] = WAYS[i], a = 1 - v; return [x * a + sin(v * PI) * b * 0.22, mix(z, F + 0.1, v)]; };
const seat = (c, x, y, s, a = INK, b = TEAL) => { [-1, 1].forEach((i) => pill(c, x + i * s * 0.36 - s * 0.02, y - s * 0.16, s * 0.04, s * 0.16, 1, SOFT)); pill(c, x - s * 0.4, y - s, s * 0.8, s * 0.78, s * 0.16, a); pill(c, x - s * 0.32, y - s * 0.5, s * 0.64, s * 0.2, s * 0.08, b); pill(c, x - s * 0.4, y - s * 0.36, s * 0.8, s * 0.22, s * 0.07, a); [-1, 1].forEach((i) => pill(c, x + i * s * 0.44 - s * 0.1, y - s * 0.62, s * 0.2, s * 0.48, s * 0.09, a)); };
const offer = (c, u, x, y, s) => { text(c, "Chairs made", x * u, y * u, s * u, INK, 600); text(c, "to last.", x * u, (y + s * 1.12) * u, s * u, INK, 600); };

export function land(k, { step = () => {}, glass, mini, bits = [] }) {
  step(0); k.box(3.5, 0.03, 1.1, K.stone, { z: -0.62, r: 0.12, b: 0.01 }); k.block(1.5, 1.24, 0.84, { z: Z, glass, cols: 5, side: 3, rows: 2, plain: [0], mat: K.pearl, roof: { over: 0.04, wall: 0.07 } });
  [-0.46, 0.46].forEach((x) => { k.panes(0.46, 0.52, 1, 1, { x, y: 0.1, z: F + 0.004, mat: glass, deep: 0.5 }); k.grid(0.46, 0.52, 1, 1, { x, y: 0.1, z: F, mat: K.navy, pier: 0.035, beam: 0.04, deep: 0.04 }); }); k.panes(1.24, 0.3, 4, 1, { y: 0.92, z: F + 0.004, mat: glass }); k.grid(1.24, 0.3, 4, 1, { y: 0.92, z: F, mat: K.navy, pier: 0.03, beam: 0.03, deep: 0.03 });
  k.quad(K.lamp, [-0.16, 0.02, F + 0.005], [0.16, 0.02, F + 0.005], [0.16, 0.64, F + 0.005], [-0.16, 0.64, F + 0.005], [0, 0, 1]); const leaf = door(k, { x: 0, y: 0.02, z: F + 0.035, w: 0.32, h: 0.62 }); leaf.open(1); if (!mini) bits.push(leaf); awning(k, 1.5, { y: 0.86, z: F, out: 0.26, drop: 0.12, n: 11 });
  // The neighbours come as the street does better
  step(2, 0.2); k.block(0.84, 0.94, 0.78, { x: -1.22, z: -0.72, glass, cols: 3, side: 3, rows: 2, mat: K.snow, pier: 0.05, beam: 0.09, roof: { over: 0.03, wall: 0.05 } }); awning(k, 0.84, { x: -1.22, y: 0.5, z: -0.33, out: 0.18, drop: 0.08, n: 7, a: K.navy });
  step(2, 0.4); k.block(0.84, 0.86, 0.78, { x: 1.22, z: -0.72, glass, cols: 3, side: 3, rows: 2, mat: K.snow, pier: 0.05, beam: 0.09, roof: null }); k.gable(0.78, 0.34, 0.84, K.navy, { x: 1.22, y: 0.86, z: -0.72, turn: PI / 2, over: 0.05, wall: K.snow }); awning(k, 0.84, { x: 1.22, y: 0.46, z: -0.33, out: 0.18, drop: 0.08, n: 7, a: K.dusk });
  // The same words above the roof
  step(2, 0.7); [-0.5, 0.5].forEach((x) => k.box(0.05, 0.26, 0.05, K.navy, { x, y: 1.28, z: Z - 0.1, hole: 1 })); k.slab(1.62, 0.78, 0.08, K.navy, { y: 1.46, z: Z - 0.12, r: 0.06, b: 0.02, back: 1 });
  k.sign(1.52, 0.68, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#22dada"); g.addColorStop(1, "#8cf0f0"); c.fillStyle = g; c.fillRect(0, 0, w, h); const u = w / 100; c.fillStyle = "#c9f8f8"; c.beginPath(); c.arc(76 * u, 24 * u, 17 * u, 0, 7); c.fill(); seat(c, 76 * u, 40 * u, 29 * u, INK, "#ffffff"); offer(c, u, 6, 20, 9.6); }, { y: 1.51, z: Z - 0.034, r: 0.03, px: 400 });
  if (mini) [1, 3].forEach((i) => k.in(WAYS[i][0] * (i > 1 ? 0.8 : 1.4), 0, WAYS[i][1] * (i > 1 ? 1.5 : 0.62), i > 1 ? -0.3 : 0.3, () => SIGNS[i](k)));
  return { bits, run() {} };
}
// The four signs: a search, a post, a letter and an advert. All of them show the same chair and the same words.
const SIGNS = [
  (k) => { k.box(0.34, 0.04, 0.24, K.stone, {}); k.drum(0.02, 0.5, K.steel, { b: 0, hole: 1 }); k.front(0, 0.74, 0, () => { k.hoop(0.25, 0.026, K.navy, { n: 56, m: 10 }); k.drum(0.245, 0.012, K.clear, { y: -0.006, hole: 1, n: 48 }); }); k.rod([0.17, 0.56, 0], [0.32, 0.4, 0], 0.03, K.navy, 12, 1); k.slab(0.92, 0.2, 0.05, K.snow, { x: 0.02, y: 1.06, z: -0.02, r: 0.095, back: 1 }); k.sign(0.8, 0.13, (c, w, h) => { text(c, "chairs near me", 0, h * 0.76, h * 0.82, INK, 500); }, { x: 0.04, y: 1.095, z: 0.034, px: 420 }); },
  (k) => { [-0.16, 0.16].forEach((x) => k.box(0.035, 0.22, 0.04, K.steel, { x, hole: 1 })); k.slab(0.66, 0.92, 0.06, K.snow, { y: 0.18, z: -0.03, r: 0.07, back: 1 }); k.sign(0.6, 0.86, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); c.fillStyle = INK; c.beginPath(); c.arc(12 * u, 12 * u, 7 * u, 0, 7); c.fill(); pill(c, 24 * u, 6 * u, 36 * u, 5 * u, 2 * u, INK); pill(c, 24 * u, 14 * u, 24 * u, 4 * u, 2 * u, "#d3dee6"); pill(c, 0, 25 * u, w, 62 * u, 0, PALE); seat(c, 50 * u, 80 * u, 46 * u); offer(c, u, 8, 101, 11.5); heart(c, 11 * u, 132 * u, 7 * u, TEAL); pill(c, 24 * u, 129 * u, 34 * u, 5 * u, 2.5 * u, "#d3dee6"); }, { y: 0.21, z: 0.034, r: 0.04, px: 420 }); },
  (k) => { [-0.16, 0.16].forEach((x) => k.box(0.035, 0.22, 0.04, K.steel, { x, hole: 1 })); k.slab(0.76, 0.56, 0.06, K.snow, { y: 0.2, z: -0.03, r: 0.05, back: 1 }); k.tilt(0, 0.5, -0.05, -0.12, 0, 0, () => { k.slab(0.62, 0.5, 0.012, K.snow, { r: 0.02, b: 0.003, back: 1 }); }); k.sign(0.58, 0.44, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); offer(c, u, 8, 18, 12.6); seat(c, 80 * u, 46 * u, 30 * u); }, { y: 0.55, z: -0.026, px: 420 }); k.quad(K.mist, [-0.36, 0.735, 0.034], [0, 0.44, 0.036], [0.36, 0.735, 0.034], [0, 0.745, 0.034], [0, 0, 1]); k.front(0, 0.47, 0.03, () => k.drum(0.06, 0.02, K.teal, { hole: 1 })); },
  (k) => { k.box(0.3, 0.04, 0.24, K.stone, {}); k.box(0.07, 0.5, 0.07, K.navy, { r: 0.02 }); k.slab(1.0, 0.62, 0.08, K.navy, { y: 0.46, z: -0.04, r: 0.05, back: 1 }); k.sign(0.93, 0.55, (c, w, h) => { pill(c, 0, 0, w, h, 0, TEAL); const u = w / 100; pill(c, 6 * u, 6 * u, 15 * u, 9 * u, 2.4 * u, INK); text(c, "Ad", 13.5 * u, 12.8 * u, 6.6 * u, "#ffffff", 600, "center"); offer(c, u, 6, 29, 9.6); seat(c, 80 * u, 50 * u, 28 * u, INK, "#ffffff"); pill(c, 6 * u, 46 * u, 26 * u, 8 * u, 4 * u, "#ffffff"); }, { y: 0.495, z: 0.044, r: 0.03, px: 420 }); }
];
// Where people stop and look, besides the ones who walk
const STAND = [[-1.2, 0.98], [-0.98, 0.86], [0.24, 1.42], [1.1, 0.98], [1.3, 0.9], [-0.2, 1.62], [0.46, 0.62], [-0.5, 0.52], [1.02, 0.36], [-1.06, 0.3], [0.06, 0.98], [-0.32, 1.06]];

export default {
  tops: [[2.26, 0.95], [1.3, 1.95]], floor: [], late: [0.2], still: 12, open: -0.3, end: 0.32, from: -0.62, lit: [[3.2, 2.0, 0, 0.85]], land(k, o) { return land(k, o); },
  trees: [["tree", -1.45, -1.32, 1.25], ["spire", -0.62, -1.72, 1.25], ["tree", 0.55, -1.72, 1.2], ["spire", 1.2, -1.52, 1.25], ["tree", 1.85, -0.72, 1.05], ["tree", -1.88, -0.62, 1.05]],
  yard: [["hedge", 0.6, 0.15, -1.62, 0.02], ["hedge", 0.6, 0.15, 1.66, -0.02]],
  build({ add }) {
    const signs = SIGNS.map((f) => bit(f)), dots = WAYS.map((_, i) => bit((k) => { for (let j = 1; j < 9; j++) { const [x, z] = way(i, j / 9.4); k.drum(0.034, 0.012, K.beam, { x, z, n: 14, b: 0.002, hole: 1 }); } })), rings = WAYS.map(([x, z]) => bit((k) => k.hoop(0.4, 0.014, K.beam, { x, z, y: 0.014, n: 60, m: 6 }))), pale = WAYS.map(([x, z]) => bit((k) => k.hoop(0.4, 0.014, K.slate, { x, z, y: 0.014, n: 60, m: 6 })));
    const card = plate(1.5, 1.12, (c, w, h, s) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); text(c, "Where buyers come from", 7 * u, 13 * u, 7 * u, INK, 600); [["Search", 0.82], ["Social", 0.5], ["Email", 0.24], ["Ads", 0.62]].forEach(([n, v], i) => { const y = (20 + i * 13) * u; text(c, n, 7 * u, y + 6.4 * u, 6 * u, INK, 500); pill(c, 32 * u, y, 58 * u, 8 * u, 4 * u, "#edf2f5"); if (s) pill(c, 32 * u, y, 58 * u * v * min(1, s / 8), 8 * u, 4 * u, i === 2 ? "#a9bac7" : TEAL); }); }, { px: 300 }), feet = bit((k) => [-0.45, 0.45].forEach((x) => { k.box(0.05, 0.26, 0.05, K.steel, { x }); k.box(0.1, 0.03, 0.32, K.stone, { x }); }));
    const people = crowd(24), best = coin(0.17); add(...signs, ...dots, ...rings, ...pale, card, feet, people, best); signs.forEach((s, i) => { s.position.set(WAYS[i][0], 0, WAYS[i][1]); s.rotation.y = [0.5, 0.2, -0.2, -0.5][i]; });
    return ({ q, t, moment }) => {
      const steps = moment === "steps", c = t % 20;
      // How busy the street is, from 0 to 1
      const busy = steps ? 0.1 * span(q, 0.1, 0.4) + 0.3 * span(q, 2.6, 3) + 0.6 * span(q, 3.15, 3.9) : moment === "end" ? 1 : mix(0.3, 1, span(c, 1.5, 11) - span(c, 17.5, 20));
      const j = steps ? span(q, 0.15, 0.5) - span(q, 1.5, 1.75) : 0; show(card, ease(max(0, j))); show(feet, max(0, j), 1); card.position.set(0.02, 0.2, 0.78); feet.position.set(0.02, 0, 0.76); card.rotation.y = feet.rotation.y = 0.3; card.face.paint(steps ? Math.round(span(q, 0.4, 0.85) * 8) : 0);
      WAYS.forEach((_, i) => { const pick = [0, 1, 3, 2].indexOf(i), later = i === 2, a = steps ? span(q, 1.62 + pick * 0.05, 1.8 + pick * 0.05) : 1, up = steps ? (later ? span(q, 3.45, 3.75) : span(q, 2.1 + pick * 0.16, 2.4 + pick * 0.16)) : 1, grow = i === 1 && steps ? 1 + 0.24 * ease(span(q, 3.3, 3.7)) : i === 1 && moment === "open" ? 1 + 0.24 * (span(c, 6, 8) - span(c, 17.5, 19.5)) : i === 1 ? 1.24 : 1;
        show(pale[i], steps ? a * (1 - (later ? span(q, 3.4, 3.6) : span(q, 1.8 + pick * 0.05, 1.86 + pick * 0.05))) : 0); pale[i].scale.setScalar(1); show(rings[i], later ? span(q, 3.4, 3.6) : steps ? span(q, 1.8 + pick * 0.05, 1.86 + pick * 0.05) : 1); rings[i].scale.setScalar(1); show(dots[i], steps ? (later ? span(q, 3.5, 3.7) : span(q, 1.86, 2.0)) : 1, 1); show(signs[i], up, 1); signs[i].scale.set(grow, max(0.01, up) * grow, grow); });
      const w = steps ? span(q, 3.6, 3.8) : moment === "open" ? span(c, 7.6, 8.4) - span(c, 17.4, 18) : 1; show(best, ease(max(0, w))); best.position.set(WAYS[1][0] + 0.02, 1.62 + sin(t * 1.3) * 0.025, WAYS[1][1]); best.rotation.y = 0.2 + sin(t * 0.7) * 0.2;
      for (let i = 0; i < 24; i++) {
        const here = clamp(busy * 25 - i * 1.0); if (i % 2 === 0) { const n = (i / 2) % 4, r = (steps && q < 3.5 && n === 2) || (steps && q < 1.9 && n > 1) ? 0 : 1, v = (t * 0.062 + i * 0.137) % 1, [x, z] = way(n, v), [x2, z2] = way(n, min(1, v + 0.02)), side = ((i % 6) - 2) * 0.05; people.set(i, x + side, z + side * 0.5, Math.atan2(x2 - x, z2 - z), here * r * clamp(v * 9) * clamp((1 - v) * 9), abs(sin(t * 6 + i)) * 0.015); }
        else { const [x, z] = STAND[(i - 1) / 2], [sx, sz] = WAYS.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a)); people.set(i, x, z, Math.atan2(sx - x, sz - z) + sin(t * 0.4 + i) * 0.15, (steps && q < 2.4 ? 0 : 1) * ease(here)); }
      }
      return 1;
    };
  }
};
