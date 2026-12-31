/**
 * SEO: a row of shop fronts. Someone searches, and yours moves to the front under the lens.
 * Steps: read the row, put the work in order, do it, and show who came.
 */
import { K, pill, text, tick, clamp, mix, ease, span, sin, max, abs, PI } from "../kit.js";
import { bit, awning, INK, TEAL } from "../places.js"; import { coin, crowd, plate, show } from "./glass.js";

const WORK = ["Fix the site", "Improve pages", "Write new ones"], SPOT = [[-0.86, 0.86], [0.02, 1.0], [0.9, 0.86]];
const visit = (v, i) => { const s = i % 2 ? 1 : -1, a = clamp(v * 1.4), far = 1.75 - (i % 3) * 0.2; return [mix(s * far, s * 0.16 + (i % 3 - 1) * 0.1, ease(a)), mix(1.5 + (i % 3) * 0.14, 1.36, ease(a))]; };

export default {
  at: [0, -0.02, 0.9], tops: [[2.66, 1.4], [1.7, 1.9]], floor: [], late: [2.35, 0.2, 0.25], still: 5.2, open: -0.3, end: 0.36, from: -0.66, lit: [[2.6, 1.6, 0, 1.45]],
  trees: [["tree", -1.75, -0.95, 1.2], ["spire", -1.2, -1.6, 1.25], ["tree", -0.5, -1.8, 1.2], ["tree", 0.75, -1.75, 1.25], ["spire", 1.35, -1.45, 1.15], ["tree", 1.85, -0.8, 1.1]],
  yard: [["person", -1.72, 0.72, { mat: K.navy, turn: 1.4 }], ["person", 1.86, 0.62, { mat: K.dusk, turn: 4.6 }], ["hedge", 0.62, 0.15, -1.45, 1.22], ["hedge", 0.62, 0.15, 1.5, 1.2]],
  build({ add, bits }) {
    // The same shop before the work: pale, no awning, no light
    const old = bit((k) => k.in(0.02, 0, -0.35, 0, () => { k.box(0.84, 1.3, 1.0, K.mist, { r: 0.015 }); k.gable(1.0, 0.3, 0.84, K.slate, { y: 1.3, turn: PI / 2, over: 0.03, wall: K.mist, thick: 0.04 }); k.box(0.4, 0.42, 0.03, K.slate, { x: -0.15, y: 0.1, z: 0.5, hole: 1 }); k.box(0.2, 0.48, 0.03, K.dusk, { x: 0.23, y: 0.02, z: 0.5, hole: 1 }); k.box(0.56, 0.3, 0.03, K.slate, { y: 0.8, z: 0.5, hole: 1 }); [[-0.2, 0.32], [-0.08, 0.26]].forEach(([x, y]) => k.box(0.42, 0.05, 0.03, K.stone, { x, y, z: 0.525, hole: 1 })); }));
    const found = [-1.62, -0.88, 0.02, 0.9, 1.64].map((x, i) => { const g = coin(0.14, i === 2 ? K.navy : K.snow, i === 2 ? K.teal : K.navy); g.home = [x, [1.32, 1.92, 1.86, 1.42, 1.88][i], 0.1]; return g; });
    // The order of the work, on three signs along a path to the front
    const signs = WORK.map((name, i) => plate(0.78, 0.5, (c, w, h, s) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); if (s) tick(c, 18 * u, 21 * u, 11 * u, TEAL, INK); else { pill(c, 7 * u, 10 * u, 22 * u, 22 * u, 11 * u, INK); text(c, String(i + 1), 18 * u, 26 * u, 14 * u, "#ffffff", 600, "center"); } text(c, name, 7 * u, 53 * u, 11.6 * u, INK, 600); }, { px: 380 })), legs = SPOT.map(([x, z]) => bit((k) => { k.box(0.3, 0.03, 0.2, K.stone, { x, z }); k.drum(0.018, 0.34, K.steel, { x, z, b: 0, hole: 1 }); }));
    const way = bit((k) => { for (let i = 0; i < 9; i++) k.box(0.13, 0.014, 0.05, K.beam, { x: -1.36 + i * 0.34, z: 1.42 - abs(i - 4) * 0.045, hole: 1, b: 0.003 }); }), stand = bit((k) => { k.box(1.3, 0.05, 1.42, K.snow, { x: 0.02, z: 0.62, r: 0.08 }); });
    // Enquiries: a bar for each month, the last one in teal
    const chart = bit((k) => { k.box(0.94, 0.05, 0.3, K.snow, { r: 0.05 }); }), bar = [0.2, 0.26, 0.38, 0.52, 0.74].map((h, i) => bit((k) => k.box(0.12, h, 0.12, i === 4 ? K.teal : i === 3 ? K.dusk : K.mist, { r: 0.02 }))), crew = crowd(6); add(old, ...found, ...signs, ...legs, way, stand, chart, ...bar, crew);
    let state;
    const tickAll = ({ q, t, moment }) => {
      const steps = moment === "steps", c = t % 9; state = { steps, q, c, end: moment === "end" };
      show(old, steps ? span(q, 0.2, 0.6) * (1 - span(q, 2.1, 2.4)) : 0, 1); const p = clamp((q - 0.45) / 0.5);
      found.forEach((g, i) => { const v = steps ? span(p, i * 0.2, i * 0.2 + 0.12) - span(q, 1.05, 1.25) : 0; show(g, ease(max(0, v))); g.position.set(...g.home); });
      signs.forEach((s, i) => { const v = steps ? span(q, 1.15 + i * 0.2, 1.45 + i * 0.2) - span(q, 3.02, 3.25) : 0; show(s, ease(max(0, v))); s.face.paint(q > 2.4 + i * 0.22 ? 1 : 0); s.position.set(SPOT[i][0], 0.32, SPOT[i][1]); show(legs[i], max(0, v), 1); }); show(way, steps ? span(q, 1.1, 1.5) - span(q, 3.02, 3.25) : 0, 1); show(stand, steps ? span(q, 3.0, 3.3) : 1, 1); stand.visible = stand.visible && (q > 2.99 || !steps);
      const up = steps ? span(q, 3.5, 3.7) : 1; chart.position.set(1.36, 0, 1.0); chart.rotation.y = -0.3; show(chart, up, 1); bar.forEach((b, i) => { const v = steps ? span(q, 3.55 + i * 0.07, 3.75 + i * 0.07) : 1, a = -0.36 + i * 0.18; b.position.set(1.36 + a * 0.955, 0.05, 1.0 + a * 0.295); b.rotation.y = -0.3; show(b, v * (steps ? 1 : 0.94 + 0.06 * sin(t * 1.1 + i)), 1); });
      for (let i = 0; i < 6; i++) { const from = 3.9 + i * 0.34, last = moment === "end", v = steps ? clamp((q - 3.55) / 0.45 - i * 0.05) : last ? 1 : clamp((c - from) / 2.4), on = steps ? q > 3.55 : last || (c > from && c < 8.6), [x, z] = visit(v, i); crew.set(i, x, z, i % 2 ? -PI / 2 - 0.4 * v : PI / 2 + 0.4 * v, on ? clamp(v * 8) * clamp((8.6 - c) * 4 + (steps || last ? 9 : 0)) : 0, abs(sin(t * 6 + i)) * 0.014 * (v < 0.95 ? 1 : 0)); }
      return 1;
    };
    // The search and the lens follow the steps, where there are steps.
    return { tick: tickAll, after() {
      const { q, c } = state, [mine, lens] = bits.map((b) => b.children[0]); if (!state.steps) { const v = state.end ? 1 : span(c, 2.2, 3.8) * (1 - span(c, 8.3, 9)); mine.position.z = mix(-0.35, 0.62, v); lens.position.x = mix(1.12, 0.12, v) + sin(c * 0.7) * 0.03; lens.position.y = mix(1.2, 0.98, v); lens.position.z = mix(1.05, 1.52, v); lens.rotation.set(0, mix(-0.4, 0.05, v), mix(0.24, 0, v)); bits[1].scale.setScalar(1); return; }
      const v = span(q, 3.1, 3.55), look = clamp((q - 0.4) / 0.55); mine.position.z = mix(-0.35, 0.62, ease(v));
      const over = 1 - span(q, 1.05, 1.4), x = mix(-1.75, 1.7, ease(look)), end = ease(v); lens.position.set(mix(mix(1.75, x, over), 0.12, end), mix(mix(1.0, 0.98, over), 0.98, end), mix(mix(0.2, 0.95, over), 1.52, end)); lens.rotation.set(0, mix(mix(-0.5, 0, over), 0.05, end), mix(mix(0.3, 0.1, over), 0, end)); bits[1].visible = q < 1.25 || q > 3.05; bits[1].scale.setScalar(q < 2 ? max(0.01, span(q, 0.25, 0.5) * (1 - span(q, 1.02, 1.22))) : max(0.01, span(q, 3.05, 3.3)));
    } };
  }
};
