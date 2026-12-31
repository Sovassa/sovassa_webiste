/**
 * AI and automation: a signal tower beside the desk of the person who decides. An approved answer travels out to the letter, the calendar and the chat.
 * Steps: the same letter again and again, a line around what may be read, one tower with one message, and then a person's yes.
 */
import { K, pill, text, tick, clamp, ease, span, sin, max, PI } from "../kit.js";
import { bit, bars, INK, TEAL } from "../places.js"; import { plate, coin, show } from "./glass.js";

const X = 0.62, Z = -0.35;
const folder = (name, no) => plate(0.52, 0.62, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, no ? INK : "#ffffff"); text(c, name[0], 10 * u, 24 * u, 14.5 * u, no ? "#ffffff" : INK, 600); if (name[1]) text(c, name[1], 10 * u, 40 * u, 14.5 * u, no ? "#ffffff" : INK, 600); if (no) { c.strokeStyle = "#8fa8bd"; c.lineWidth = 5 * u; c.beginPath(); c.arc(78 * u, 88 * u, 8 * u, PI, 0); c.stroke(); pill(c, 65 * u, 88 * u, 26 * u, 20 * u, 4 * u, "#8fa8bd"); } else { bars(c, 10 * u, 56 * u, 62 * u, 4 * u, 3, 10 * u); tick(c, 80 * u, 100 * u, 11 * u, TEAL, INK); } }, { mat: no ? K.navy : K.snow, r: 0.05 });

export default {
  at: [0, -0.06, 0.94], tops: [[3.42, 0.85], [2.9, 1.3], [1.4, 1.9]], floor: [], late: [2.75, 2.8, 2.9, 3, 3.5, 3.55, 3.6, 2.85], still: 1.1, open: -0.3, end: 0.34, from: -0.72, lit: [[2.2, 1.5, -0.9, 1.0], [1.8, 1.8, 0.9, 0.9]],
  trees: [["tree", -1.5, -1.2, 1.3], ["spire", -1.05, -1.6, 1.25], ["tree", 1.6, -1.05, 1.2], ["spire", 1.2, -1.5, 1.2], ["tree", 0.05, -1.85, 1.1], ["hedge", 1.0, 0.16, -0.95, 1.5]],
  yard: [["person", 1.95, 0.86, { mat: K.navy, turn: 4 }], ["person", 0.86, 1.36, { mat: K.teal, turn: 1.6 }], ["person", 1.42, 1.32, { mat: K.dusk, turn: 4.4 }]],
  build({ add }) {
    // One question arrives again and again, and the pile grows.
    const pile = Array.from({ length: 9 }, (_, i) => bit((k) => { k.box(0.74, 0.055, 0.5, i % 4 === 3 ? K.ice : K.snow, { r: 0.02, b: 0.008 }); k.tilt(0, 0.0575, 0, -PI / 2, 0, 0, () => k.sign(0.7, 0.46, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, i % 4 === 3 ? "#dcf0f2" : "#ffffff"); text(c, "Where is my", 8 * u, 22 * u, 11.5 * u, INK, 600); text(c, "order?", 8 * u, 36 * u, 11.5 * u, INK, 600); bars(c, 8 * u, 46 * u, 48 * u, 3 * u, 2, 7 * u); pill(c, 80 * u, 8 * u, 13 * u, 16 * u, 2 * u, TEAL); }, { y: -0.23, px: 260 })); }, i + 3));
    // What the system may read stands inside the line. The rest stays outside.
    const may = [folder(["Orders"]), folder(["Delivery", "times"])], not = folder(["Card", "details"], 1), line = bit((k) => { k.hoop(0.86, 0.02, K.beam, { y: 0.022, n: 90 }); k.drum(0.86, 0.008, K.ice, { n: 80, hole: 1 }); }), wall = bit((k) => { k.drum(0.86, 0.94, K.clear, { n: 64, hole: 1, b: 0.004 }); k.hoop(0.86, 0.012, K.beam, { y: 0.94, n: 80, m: 6 }); });
    line.children.forEach((m) => { m.castShadow = false; }); add(...pile, ...may, not, line, wall); const yes = coin(0.2); add(yes);
    return ({ q, t, moment }) => {
      const steps = moment === "steps", c = t % 6;
      pile.forEach((p, i) => { const v = steps ? span(q, 0.28 + i * 0.075, 0.44 + i * 0.075) : 0, away = span(q, 1.0 + (8 - i) * 0.02, 1.25 + (8 - i) * 0.02); show(p, v * (1 - away)); p.position.set(0.62 + sin(i * 2.7) * 0.03, 0.01 + i * 0.058 + (1 - ease(v)) * 1.3, 0.28 + sin(i * 4.1) * 0.03); p.rotation.y = 0.42 + sin(i * 1.9) * 0.12; });
      show(line, steps ? span(q, 1.12, 1.45) - span(q, 2.95, 3.15) : 0); line.position.set(X, 0.002, Z);
      const w = steps ? span(q, 1.55, 1.9) - span(q, 2.02, 2.2) : 0; show(wall, w, 1); wall.position.set(X, 0.01, Z);
      may.forEach((f, i) => { const v = steps ? span(q, 1.25 + i * 0.12, 1.55 + i * 0.12) - span(q, 2.05, 2.25) : 0; show(f, v); f.position.set(X - 0.3 + i * 0.6, 0.02 + (1 - v) * 0.2, Z + 0.12 + i * 0.06); f.rotation.y = 0.28; }); const n = steps ? span(q, 1.5, 1.8) - span(q, 2.95, 3.2) : 0; show(not, n); not.position.set(1.36, 0.02, 1.02); not.rotation.y = 0.28;
      // A person says yes, and only then the message leaves the desk.
      const pop = steps ? span(q, 3.05, 3.35) : 1, beat = clamp((c > 4.9 ? c - 4.9 : c + 1.1) / 0.5) * clamp((3.1 - (c > 4.9 ? c - 4.9 : c + 1.1)) / 0.5); show(yes, ease(pop) * (q >= 3.9 || !steps ? 0.72 + 0.28 * ease(max(0, beat)) : 1)); yes.position.set(-1.02, 1.42 + sin(t * 1.3) * 0.03, 0.1); yes.rotation.y = sin(t * 0.7) * 0.25; return pop;
    };
  }
};
