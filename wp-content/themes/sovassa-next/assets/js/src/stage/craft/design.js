/**
 * UI/UX design: a house whose floors are the sketch, the parts and the finished screen. They slide apart to show what each one adds.
 * Steps: listen to people, put their way through in order, design it floor by floor, and let them try it.
 */
import { K, pill, text, clamp, ease, span, sin, max, PI } from "../kit.js";
import { bit, bars, INK, TEAL } from "../places.js"; import { bubble, coin, crowd, frame, plate, show } from "./glass.js";

const SAID = [["Where is", "the price?"], ["I got lost", "here."], ["Too many", "steps."]], AT = [[-1.18, 0.62, -1], [0.1, 0.05, -1], [1.16, 0.62, 1]], FLOW = ["Find", "Choose", "Pay"];

export default {
  at: [-0.1, -0.12, 0.97], tops: [[3.82, 1.25]], floor: [], late: [-1.2, -2.1, -2.55, -3.05, -1.6], still: 0, open: -0.36, end: 0.38, from: -0.7, lean: 0.32, lit: [[2.8, 1.6, 0, 1.2]],
  trees: [["tree", -1.75, -0.85, 1.25], ["spire", -1.3, -1.45, 1.3], ["tree", 0.2, -1.8, 1.2], ["spire", 0.9, -1.6, 1.2], ["tree", 1.75, -0.9, 1.25]],
  yard: [["hedge", 0.9, 0.16, -1.25, 1.42], ["tree", -1.85, 0.75, 1.0]],
  build({ add, bits }) {
    const says = SAID.map((l, i) => bubble(1.2, 0.62, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, i === 1 ? TEAL : "#ffffff"); text(c, l[0], 10 * u, 22 * u, 14 * u, INK, 600); text(c, l[1], 10 * u, 38.5 * u, 14 * u, INK, 600); }, { mat: i === 1 ? K.teal : K.snow, side: AT[i][2], px: 360 }));
    const talk = bit((k) => { AT.forEach(([x, z], i) => { k.person(x - 0.1, z + 0.02, { mat: [K.dusk, K.navy, K.dusk][i], turn: [1.2, 0.2, -1.2][i], s: 1.5 }); }); k.person(-0.12, 0.98, { mat: K.teal, turn: PI, s: 1.5 }); k.in(0, 0.3, 0.9, PI, () => k.box(0.15, 0.02, 0.2, K.snow, { hole: 1 })); }); talk.position.set(0, 0, 0.1);
    const flow = FLOW.map((name, i) => plate(0.72, 0.62, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); text(c, name, 9 * u, 24 * u, 15 * u, INK, 600); c.lineWidth = 2 * u; if (i === 0) { frame(c, 9 * u, 38 * u, 78 * u, 16 * u, 8 * u, "#12b4b6"); } else if (i === 1) [0, 1, 2].forEach((j) => frame(c, (9 + j * 28) * u, 38 * u, 23 * u, 34 * u, 4 * u, j === 1 ? 0 : "#12b4b6", j === 1 ? TEAL : 0)); else { bars(c, 9 * u, 38 * u, 60 * u, 4 * u, 2, 9 * u); frame(c, 9 * u, 60 * u, 50 * u, 15 * u, 7.5 * u, 0, TEAL); } }, { px: 300 })), link = bit((k) => [-0.47, 0.47].forEach((x) => { k.rod([x - 0.1, 1.72, 0.1], [x + 0.08, 1.72, 0.1], 0.02, K.navy, 8, 1); k.rod([x + 0.02, 1.78, 0.1], [x + 0.09, 1.72, 0.1], 0.018, K.navy, 8, 1); k.rod([x + 0.02, 1.66, 0.1], [x + 0.09, 1.72, 0.1], 0.018, K.navy, 8, 1); })), poles = bit((k) => [-0.94, 0, 0.94].forEach((x) => k.drum(0.016, 0.34, K.steel, { x, y: 1.08, z: 0.06, b: 0, hole: 1 }))), try3 = crowd(6), yes = [0, 1, 2].map(() => coin(0.13)); add(...says, talk, ...flow, link, poles, try3, ...yes);
    let lift = 0; return { after() { bits[3].children[0].position.y = 3.07 + lift; }, tick: ({ q, t, moment }) => {
      const steps = moment === "steps", c = t % 14, open = moment === "open" ? span(c, 1.8, 4.2) - span(c, 10.4, 12.8) : 1; lift = (1 - ease(clamp(open * 1.6 - 0.6))) * 0.62;
      const l = steps ? 1 - span(q, 1.0, 1.22) : 0; show(talk, steps ? span(q, 0.02, 0.35) * l : 0, 1); says.forEach((s, i) => { const v = steps ? span(q, 0.25 + i * 0.2, 0.5 + i * 0.2) * l : 0; show(s, ease(v)); s.position.set(AT[i][0] + AT[i][2] * -0.24, 0.66 + (i === 1 ? 0.34 : 0) + sin(t * 1.2 + i * 2) * 0.025, AT[i][1] + 0.16); s.rotation.y = 0.35; });
      flow.forEach((f, i) => { const v = steps ? span(q, 1.55 + i * 0.13, 1.8 + i * 0.13) - span(q, 2.0, 2.2) : 0; show(f, ease(max(0, v))); f.position.set(-0.94 + i * 0.94, 1.4, 0.1); }); const f = steps ? span(q, 1.85, 1.98) - span(q, 2.0, 2.12) : 0; show(link, max(0, f), 1); link.scale.y = 1; show(poles, steps ? span(q, 1.5, 1.7) - span(q, 2.02, 2.2) : 0); poles.scale.setScalar(1);
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, v = steps ? clamp((q - 3.3) / 0.5 - i * 0.04) : 1, x = s * (0.24 + (i >> 1) * 0.46), z = 1.12 + (i % 3) * 0.14; try3.set(i, x + s * (1 - ease(v)) * 0.7, z + (1 - ease(v)) * 0.25, PI - s * 0.3 + sin(t * 0.5 + i) * 0.1, v > 0 ? clamp(v * 6) : 0); if (i % 2 === 0) { const y = yes[i >> 1], w = steps ? span(q, 3.7 + i * 0.05, 3.85 + i * 0.05) : clamp(sin(t * 0.9 - i * 0.7) * 3 + 1.5); show(y, ease(clamp(w))); y.position.set(x + s * (1 - ease(v)) * 0.7, 0.62 + sin(t * 1.4 + i) * 0.02, z); } }
      return open;
    } };
  }
};
