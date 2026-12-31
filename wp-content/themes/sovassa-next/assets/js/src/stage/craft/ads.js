/**
 * Google Ads: a board people see, a lit path, and an open door.
 * Steps: agree what counts, give each kind of search its own lane, switch on one board and one path, then move the light to what works.
 */
import { K, pill, text, tick, clamp, ease, span, sin, max } from "../kit.js";
import { bit, INK, TEAL } from "../places.js"; import { coin, plate, show } from "./glass.js";

const LANE = [["Ready to buy", K.teal, 0.62], ["Comparing", K.dusk, 1.0], ["Just looking", K.mist, 1.38]];

export default {
  at: [-0.1, 0.02, 0.85], tops: [[2.62, 1.55], [1.3, 1.95]], floor: [], late: [0.25, ...Array.from({ length: 12 }, (_, i) => 2.35 + (11 - i) * 0.03), 2.85, 3.3, 3.45], still: 3, open: -0.32, end: 0.34, from: -0.62, lit: [[1.6, 1.4, -0.4, 0.95], [1.7, 1.3, 0.9, 0.9]],
  trees: [["tree", -1.8, -0.75, 1.2], ["spire", -1.3, -1.55, 1.25], ["tree", -0.35, -1.85, 1.2], ["spire", 0.6, -1.78, 1.2], ["tree", 1.45, -1.4, 1.2], ["tree", 1.95, -0.3, 1.05]],
  yard: [["hedge", 0.8, 0.16, -1.45, 0.86], ["person", 1.86, 0.4, { mat: K.dusk, turn: 3.6 }], ["person", 2.0, 0.62, { mat: K.navy, turn: 3.4 }], ["lampost", -1.75, 1.25, 0]],
  build({ add }) {
    // What counts: a real enquiry
    const goal = bit((k) => { [0.42, 0.28, 0.14].forEach((r, i) => k.drum(r, 0.012 + i * 0.006, [K.beam, K.snow, K.beam][i], { x: -0.45, z: 0.86, n: 48, b: 0.002, hole: 1 })); }), card = plate(1.34, 1.26, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); text(c, "A useful enquiry", 7 * u, 15 * u, 9.4 * u, INK, 600); ["Has a name", "Wants a price", "Can buy soon"].forEach((n, i) => { const y = (24 + i * 21) * u; pill(c, 6 * u, y, 88 * u, 17 * u, 8.5 * u, i ? "#e8f7f8" : "#d3f6f5"); tick(c, 15 * u, y + 8.5 * u, 5 * u, TEAL, INK); text(c, n, 25 * u, y + 11.4 * u, 8 * u, INK, 500); }); }, { px: 320 }), feet = bit((k) => [-0.4, 0.4].forEach((x) => { k.box(0.05, 0.24, 0.05, K.steel, { x }); k.box(0.1, 0.03, 0.32, K.stone, { x }); }));
    // One lane for each kind of search
    const lanes = LANE.map(([, m, z]) => bit((k) => { k.box(2.0, 0.016, 0.26, m, { x: 0.72, z, r: 0.12, b: 0.004, hole: 1 }); })), tags = LANE.map(([name], i) => plate(0.98, 0.32, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, i ? "#ffffff" : INK); text(c, name, 9 * u, 20 * u, 12.6 * u, i ? INK : "#ffffff", 600); }, { mat: i ? K.snow : K.navy, px: 330 })), won = coin(0.23); add(goal, card, feet, ...lanes, ...tags, won);
    return ({ q, t, moment }) => {
      const steps = moment === "steps", g = steps ? span(q, 0.35, 0.7) - span(q, 2.3, 2.5) : 0; show(goal, max(0, g)); goal.scale.set(1, max(0.01, g), 1); const j = steps ? span(q, 0.4, 0.75) - span(q, 1.1, 1.35) : 0; show(card, ease(max(0, j))); show(feet, max(0, j), 1); card.position.set(1.05, 0.18, 0.32); feet.position.set(1.05, 0, 0.3); card.rotation.y = feet.rotation.y = 0.26;
      LANE.forEach(([, , z], i) => { const v = steps ? span(q, 1.25 + i * 0.12, 1.55 + i * 0.12) - span(q, 2.15 - i * 0.05, 2.35 - i * 0.05) : 0; show(lanes[i], max(0, v)); lanes[i].scale.set(max(0.01, ease(max(0, v))), 1, 1); show(tags[i], ease(max(0, v))); tags[i].position.set([1.62, 0.78, 0.02][i], 0.05, z); tags[i].rotation.y = 0.24; });
      // A tick each time someone reaches the door
      const w = (t * 0.075 * 3) % 1, pop = steps ? span(q, 3.4, 3.6) : 1; show(won, ease(pop) * (0.7 + 0.3 * clamp(1 - Math.abs(w - 0.94) * 14))); won.position.set(-0.45, 1.56 + sin(t * 1.3) * 0.025, 0.42); won.rotation.y = sin(t * 0.7) * 0.25;
      return steps ? span(q, 2.9, 3.3) * 0.999 : 1;
    };
  }
};
