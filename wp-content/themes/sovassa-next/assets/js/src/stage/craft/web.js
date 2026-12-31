/**
 * Web development: a shop whose front is the website. The plan and the structure are two sheets of glass that slide into the finished page.
 * Steps: the site's plan on the ground, the page's structure, the shop, and the first visitors.
 */
import { make, K, pill, text, clamp, mix, ease, span, sin, max, PI } from "../kit.js";
import { bit, bars, arrow, face2, INK, TEAL } from "../places.js"; import { pane, frame as box } from "./glass.js";

const W = 2.86, H = 2.44, Z = 0.9;
// A sheet of glass as large as the front.
const sheet = (paint, edge) => pane(W, H, paint, { edge });

export default {
  tops: [[2.72, 1.78], [3.12, 1.2]], floor: [[3.2, 2.2, 0, 0.02]], late: [2.8, -3.05, -3.4], still: 0.4,
  trees: [["tree", -1.55, -1.15, 1.35], ["spire", -1.2, -1.55, 1.3], ["tree", 1.45, -1.3, 1.2], ["spire", 1.75, -0.85, 1.15], ["lampost", -1.9, 0.35, PI], ["hedge", 0.7, 0.16, -1.0, 1.42]],
  yard: [["person", 1.72, 0.72, { mat: K.dusk, turn: 3.9 }], ["person", -1.72, 0.86, { mat: K.navy, turn: 2.3 }], ["person", -1.56, 1.02, { mat: K.teal, turn: 2.6 }]],
  build({ add, bits }) {
    const plan = sheet((c, w, h) => {
      const u = w / 100, name = (t, x, y, on) => { box(c, x * u, y * u, 26 * u, 11 * u, 2.4 * u, on ? 0 : INK, on ? TEAL : "rgba(255,255,255,.86)"); text(c, t, (x + 13) * u, (y + 7.4) * u, 5.2 * u, INK, 600, "center"); };
      pill(c, 0, 0, w, h, 0, "rgba(222,243,245,.62)"); c.lineWidth = 0.5 * u; c.strokeStyle = "rgba(10,26,48,.09)"; c.beginPath(); for (let i = 5; i < 100; i += 5) { c.moveTo(i * u, 0); c.lineTo(i * u, h); c.moveTo(0, i * u); c.lineTo(w, i * u); } c.stroke();
      c.lineWidth = 0.7 * u; c.strokeStyle = INK; c.lineJoin = "round"; c.beginPath(); c.moveTo(50 * u, 21 * u); c.lineTo(50 * u, 42 * u); c.moveTo(18 * u, 42 * u); c.lineTo(18 * u, 31 * u); c.lineTo(82 * u, 31 * u); c.lineTo(82 * u, 42 * u); c.stroke();
      c.lineWidth = 1.5 * u; c.strokeStyle = "#12b4b6"; c.setLineDash([2.4 * u, 1.9 * u]); c.beginPath(); c.moveTo(14 * u, 16 * u); c.lineTo(36 * u, 16 * u); c.moveTo(13 * u, 54 * u); c.lineTo(13 * u, 65 * u); c.stroke(); c.setLineDash([]); face2(c, 9 * u, 15.5 * u, 4.6 * u, INK, "#ffffff");
      name("Home", 37, 10); name("Chairs", 5, 42); name("Our story", 37, 42); name("Contact", 69, 42); name("Order", 5, 65, 1); bars(c, 37 * u, 58 * u, 26 * u, 1.6 * u, 3, 4 * u, "#a9bdca"); bars(c, 69 * u, 58 * u, 26 * u, 1.6 * u, 3, 4 * u, "#a9bdca");
    }, K.steel), frame = sheet((c, w, h) => {
      const u = w / 100, L = "#12b4b6"; pill(c, 0, 0, w, h, 0, "rgba(255,255,255,.5)"); c.lineWidth = 0.8 * u; c.lineJoin = "round"; box(c, 3 * u, 3 * u, 94 * u, 9 * u, 4.5 * u, L); [9, 14, 19].forEach((x) => box(c, x * u, 6.2 * u, 2.6 * u, 2.6 * u, 1.3 * u, 0, L));
      box(c, 4 * u, 17 * u, 48 * u, 30 * u, 2 * u, L); pill(c, 8 * u, 21.5 * u, 34 * u, 4.4 * u, 1 * u, INK); pill(c, 8 * u, 28.4 * u, 24 * u, 4.4 * u, 1 * u, INK); box(c, 8 * u, 37 * u, 18 * u, 6.4 * u, 3.2 * u, L); box(c, 58 * u, 17 * u, 38 * u, 30 * u, 2 * u, L); c.beginPath(); c.moveTo(58 * u, 17 * u); c.lineTo(96 * u, 47 * u); c.moveTo(96 * u, 17 * u); c.lineTo(58 * u, 47 * u); c.stroke();
      [4, 34, 64].forEach((x) => { box(c, x * u, 54 * u, (x === 64 ? 32 : 26) * u, 27 * u, 2 * u, L); bars(c, (x + 3) * u, 71 * u, 18 * u, 1.6 * u, 2, 4 * u, "#8fb9c6"); }); arrow(c, 21 * u, 40.2 * u, 3 * u, INK);
    }, K.teal);
    // The house in lines, before it is built
    const lines = make((k) => { const X = 1.5, Y = 2.6, a = [[-X, 0.86], [X, 0.86], [X, -0.94], [-X, -0.94]]; [0, 1.06, Y].forEach((y) => a.forEach(([x, z], i) => { const [u, v] = a[(i + 1) % 4]; k.rod([x, y, z], [u, y, v], 0.014, K.beam, 6); })); a.forEach(([x, z]) => k.rod([x, 0, z], [x, Y, z], 0.014, K.beam, 6)); }, { soft: false }); lines.children.forEach((m) => { m.castShadow = false; });
    const team = bit((k) => [[-1.5, 1.2, K.navy, 2.5], [-1.3, 1.36, K.teal, 2.9], [1.62, 1.0, K.dusk, 3.9], [1.78, 0.1, K.navy, 4.6]].forEach(([x, z, mat, turn]) => k.person(x, z, { mat, turn }))), walk = [K.navy, K.teal, K.dusk].map((mat) => bit((k) => k.person(0, 0, { mat }))); add(plan, frame, lines, team, ...walk);
    // The sheets come out of the shop front, wait, and slide back in.
    return ({ q, t, moment, still }) => {
      const steps = moment === "steps", c = t % 17, out = moment === "open" && !still ? span(c, 1.6, 4.2) - span(c, 7, 9.6) : 0, far = moment === "open" && !still ? span(c, 2.2, 4.8) - span(c, 6.2, 8.8) : 0;
      if (steps) {
        const lie = 1 - span(q, 1.05, 1.5), a = span(q, 0.05, 0.6), into = span(q, 2.3, 2.9); plan.visible = a > 0.01 && q < 1.52; plan.rotation.x = -PI / 2; plan.position.set(0, 0.045, 1.12); plan.scale.set(0.98 * a, 0.88 * a * lie + 0.001, 1); plan.ink.opacity = 1;
        const b = span(q, 1.1, 1.6); frame.visible = b > 0.01 && q < 2.9; frame.scale.set(1, b + 0.001, 1); frame.rotation.x = 0; frame.position.set(0, 0.05, mix(1.12, Z, into)); frame.ink.opacity = 1 - span(q, 2.6, 2.9); lines.visible = q > 1.2 && q < 2.9; lines.scale.set(1, max(0.001, span(q, 1.2, 1.8)), 1); const w = span(q, 0.4, 0.8) - span(q, 2.1, 2.4); team.visible = w > 0.01; team.scale.set(1, w + 0.001, 1);
      } else {
        lines.visible = team.visible = false; [[frame, out, 0.82], [plan, far, 1.62]].forEach(([s, v, z], i) => { s.visible = v > 0.004; s.rotation.x = 0; s.scale.setScalar(1); s.position.set(0, 0.05 + v * (0.06 + i * 0.06) + sin(t * 0.9 + i) * 0.012 * v, Z + v * z); s.ink.opacity = clamp(v * 5); });
      }
      const free = steps ? clamp(q - 3) : 1 - clamp(out * 6 + (c > 1.2 && c < 1.7 && moment === "open" && !still ? 1 : 0)); bits[1].visible = bits[1].visible && free > 0.5;
      // Visitors walk to the door once the page is whole
      walk.forEach((p, i) => { const start = moment === "open" ? 10 + i * 1.7 : i * 2.1, v = moment === "open" ? clamp((c - start) / 3.4) : ((t - start) / 3.4) % 2.4, on = !still && v > 0 && v < 1 && (!steps || q > 3.6), a = clamp(v * 1.3), b = clamp(v * 1.3 - 1) / 0.3; p.visible = on; if (!on) return; const x = mix(mix(1.6 - i * 0.35, 0.56, ease(a)), 0.535, b), z = mix(mix(1.92, 1.05, ease(a)), 0.55, b); p.position.set(x, 0.03 + Math.abs(sin(t * 6 + i)) * 0.016, z); p.rotation.y = PI - 0.5 * (1 - a); p.scale.set(1, clamp(v * 8) * clamp((1 - v) * 9) + 0.001, 1); });
      return free;
    };
  }
};
