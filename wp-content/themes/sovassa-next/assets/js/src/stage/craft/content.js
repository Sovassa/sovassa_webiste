/**
 * Content marketing: a printing house. One good question goes in, and finished pages come out.
 * Steps: the questions people really ask, one form chosen from three, the press with a person who checks, and the readers.
 */
import { K, pill, text, clamp, ease, mix, span, sin, max, PI } from "../kit.js";
import { bars, bit, INK, TEAL } from "../places.js"; import { coin, crowd, frame, pane, plate, show } from "./glass.js";

const ASK = [["Which wood", "lasts longest?"], ["How do I", "clean it?"], ["Will it fit", "my door?"], ["Can I see", "it first?"]], AT = [[-0.86, 0.56, 0.16, -0.08], [0.42, 0.66, -0.2, 0.06], [-0.62, 0.0, 0.98, -0.04], [0.66, 0.0, 0.72, 0.1]];

export default {
  at: [-0.02, 0.0, 0.83], tops: [[2.0, 1.95], [1.5, 1.9]], floor: [], late: [2.85, 2.9, 2.95, 3.0, 3.05], still: 3, open: -0.3, end: 0.34, from: -0.6, lit: [[3.0, 1.7, 0.1, 1.05]],
  trees: [["tree", -1.85, -0.72, 1.2], ["spire", -1.35, -1.5, 1.25], ["tree", -0.3, -1.85, 1.2], ["spire", 0.55, -1.8, 1.2], ["tree", 1.35, -1.5, 1.2]],
  yard: [["hedge", 0.8, 0.16, -1.3, 1.5], ["bench", 0.35, 1.72, 0], ["spire", 2.02, 0.5, 0.85]],
  build({ add }) {
    const asks = ASK.map((l, i) => plate(1.06, 0.72, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, i === 2 ? TEAL : "#ffffff"); text(c, l[0], 9 * u, 24 * u, 12.8 * u, INK, 600); text(c, l[1], 9 * u, 39 * u, 12.8 * u, INK, 600); pill(c, 9 * u, 49 * u, 34 * u, 4 * u, 2 * u, i === 2 ? "#0fa9ac" : "#d3dee6"); }, { mat: i === 2 ? K.teal : K.snow, px: 330 })), foot = AT.map(([, y]) => bit((k) => { k.box(0.5, 0.05, 0.2, K.navy, { r: 0.04 }); if (y) k.drum(0.022, y + 0.05, K.steel, { b: 0, hole: 1 }); }));
    // Three possible forms: a page section, an article, a short series
    const L = "#12b4b6", head = (c, u, t) => text(c, t, 8 * u, 18 * u, 11 * u, INK, 600), forms = [
      pane(1.0, 0.86, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "rgba(255,255,255,.6)"); c.lineWidth = 1.3 * u; head(c, u, "Page section"); frame(c, 8 * u, 28 * u, 44 * u, 44 * u, 3 * u, L); bars(c, 58 * u, 34 * u, 32 * u, 3 * u, 4, 9 * u, "#8fb9c6"); }, {}),
      pane(0.94, 1.5, (c, w, h, s) => { const u = w / 100; pill(c, 0, 0, w, h, 0, s ? "#ffffff" : "rgba(255,255,255,.6)"); c.lineWidth = 1.3 * u; head(c, u, "Article"); if (s) pill(c, 8 * u, 28 * u, 84 * u, 46 * u, 3 * u, "#bfeeee"); else frame(c, 8 * u, 28 * u, 84 * u, 46 * u, 3 * u, L); bars(c, 8 * u, 84 * u, 82 * u, 3.4 * u, s ? 7 : 5, 9.4 * u, s ? "#5d7489" : "#8fb9c6"); }, {}),
      pane(1.0, 0.86, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "rgba(255,255,255,.6)"); c.lineWidth = 1.3 * u; head(c, u, "Short series"); [0, 1, 2].forEach((i) => { frame(c, (8 + i * 29) * u, 28 * u, 25 * u, 30 * u, 3 * u, L); bars(c, (8 + i * 29) * u, 64 * u, 22 * u, 3 * u, 2, 7 * u, "#8fb9c6"); }); }, {})];
    const good = coin(0.17), readers = crowd(7), spot = [[1.32, 0.12], [1.6, 0.2], [1.88, 0.06], [2.0, 1.62], [2.36, 1.42], [1.5, 1.66], [2.5, 0.9]]; add(...asks, ...foot, ...forms, good, readers);
    return ({ q, t, moment }) => {
      const steps = moment === "steps";
      asks.forEach((a, i) => { const v = steps ? span(q, 0.12 + i * 0.17, 0.38 + i * 0.17) - span(q, 1.0 + i * 0.03, 1.2 + i * 0.03) : 0, [x, y, z, r] = AT[i]; show(a, ease(max(0, v))); a.position.set(x, 0.05 + y + (1 - ease(max(0, v))) * 1.1, z); a.rotation.set(-0.16, 0.26 + r, 0); show(foot[i], max(0, v), 1); foot[i].position.set(x, 0, z + 0.04); foot[i].rotation.y = 0.26 + r; });
      forms.forEach((f, i) => { const v = steps ? span(q, 1.2 + i * 0.1, 1.45 + i * 0.1) - (i === 1 ? span(q, 2.3, 2.55) : span(q, 1.72, 1.92)) : 0, pick = i === 1 && steps ? span(q, 1.7, 1.95) : 0; show(f, ease(max(0, v)), 1); f.scale.x = f.scale.z = 1 + pick * 0.12; f.scale.y *= 1 + pick * 0.12; f.position.set(-1.12 + i * 1.12, 0.04, 0.72 - (i - 1) * 0.12 + mix(0, -0.5, span(q, 2.2, 2.5))); f.rotation.y = 0.24; }); forms[1].face.paint(q > 1.72 ? 1 : 0);
      const pop = steps ? span(q, 2.9, 3.05) : 1, beat = clamp(sin(t * 0.085 * 5 * PI * 2) * 2 + 0.6); show(good, ease(pop) * (0.72 + 0.28 * beat)); good.position.set(1.0, 0.92 + sin(t * 1.2) * 0.02, 1.42); good.rotation.y = 0.1 + sin(t * 0.6) * 0.2;
      spot.forEach(([x, z], i) => { const v = steps ? span(q, 3.35 + i * 0.05, 3.6 + i * 0.05) : 1; readers.set(i, x + (1 - ease(v)) * 0.3, z + (1 - ease(v)) * 0.3, i < 3 ? PI + 0.16 : i === 6 ? -1.6 : PI + sin(t * 0.4 + i) * 0.3, clamp(v * 5)); });
      return 1;
    };
  }
};
