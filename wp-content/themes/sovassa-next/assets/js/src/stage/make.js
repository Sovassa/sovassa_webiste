/**
 * How we work: one idea, a house you can visit from an app, is planned, drawn, built, and opened on the same phone.
 * The phone starts in layers. They close as the house goes up, and at the end the first visitor arrives.
 */
import { Group } from "three";
import { Kit, make, K, grower, windows, book, pill, text, tick, now, clamp, mix, ease, span, sin, abs, min, max, PI } from "./kit.js";
import { ground } from "./light.js"; import { phone, screen, card, bar, CW, CH } from "./phone.js"; import { trade } from "./trades.js"; import { car } from "./places.js"; import { breathe } from "./core.js";

const INK = "#0a1a30", TEAL = "#1fd6d6", HALF = CH * 0.52;

export default async function process(els, stage) {
  const g = new Group(), body = new Group(), p = phone(), wrap = els[0].closest("[data-world]"), table = ground(20, 0.2); g.add(body); body.add(p, table); await breathe();
  // The plan and the drawing: the same rooms and buttons, first as an idea, then to size.
  const lines = screen((k, s) => {
    k.fillStyle = s ? "#f3f8fa" : "#0f2c4c"; k.fillRect(0, 0, CW, CH); k.strokeStyle = s ? "rgba(10,26,48,.07)" : "rgba(31,214,214,.16)"; k.lineWidth = 2; for (let i = 0; i < CH; i += 62) { k.beginPath(); k.moveTo(0, i); k.lineTo(CW, i); if (i < CW) { k.moveTo(i, 0); k.lineTo(i, CH); } k.stroke(); }
    const ink = s ? INK : "#fff"; k.strokeStyle = s ? "#12aeb4" : TEAL; k.lineWidth = 7; k.lineJoin = "round"; k.beginPath(); k.rect(150, 330, 330, 420); k.rect(480, 470, 260, 280); k.moveTo(150, 540); k.lineTo(330, 540); k.moveTo(330, 330); k.lineTo(330, 460); k.moveTo(480, 610); k.lineTo(600, 610); k.stroke(); k.lineWidth = 4; k.setLineDash([16, 14]); k.strokeRect(90, 250, CW - 180, 580); k.setLineDash([]);
    if (s) { k.lineWidth = 5; k.setLineDash([18, 14]); [[60, HALF + 40, CW - 120, 90], [60, HALF + 180, CW - 120, 130], [60, HALF + 340, CW - 120, 130], [60, CH - 210, CW - 120, 140]].forEach(([x, y, w, h]) => { k.beginPath(); k.roundRect(x, y, w, h, 40); k.stroke(); }); k.setLineDash([]); text(k, "Choose a time", 100, HALF + 104, 52, ink); text(k, "Book this viewing", CW / 2, CH - 122, 46, ink, 600, "center"); }
    else { text(k, "The idea", 70, HALF + 110, 92, ink); text(k, "Book a viewing in two taps", 70, HALF + 180, 46, "#b9c8d8", 500); ["Choose a time", "See it on the map", "Get a reminder"].forEach((t, i) => { tick(k, 108, HALF + 300 + i * 130, 36); text(k, t, 176, HALF + 316 + i * 130, 48, ink, 500); }); }
  });
  const app = screen((k, s) => {
    k.fillStyle = "#e3ecf0"; k.fillRect(0, 0, CW, CH); bar(k); pill(k, 0, HALF - 60, CW, CH, 60, "#fff"); text(k, "Choose a time", 70, HALF + 80, 74, INK);
    ["10:00", "11:30"].forEach((t, i) => { pill(k, 60, HALF + 130 + i * 168, CW - 120, 144, 42, i && s ? TEAL : "#eef3f5"); text(k, t, 108, HALF + 220 + i * 168, 52, INK); if (i && s) tick(k, CW - 140, HALF + 370, 34, INK, TEAL); }); pill(k, 60, CH - 210, CW - 120, 140, 70, INK); text(k, s ? "Viewing booked" : "Book this viewing", CW / 2, CH - 122, 48, "#fff", 600, "center");
  });
  lines.paint(0); app.paint(0); p.skin("lines", lines); p.skin("app", app); await breathe();
  // The house grows out of the plan. The frame of teal lines stands where it will be.
  const plot = new Group(), up = grower(), glass = windows({ on: 0.4 }), k = new Kit(41); k.grow = up; k.late = 0; k.book = book(512, 220); k.box(2.3, 0.05, 2.06, K.pearl, { y: -0.03, r: 0.1, b: 0.015 });
  trade.house(k, { glass, late: (v) => { k.late = v; }, print: (w, h, paint, x, y, z) => k.sign(w, h, paint, { x, y, z, r: 0.03 }) }); const house = k.done({ reach: 0.6 }); await breathe();
  const frame = make((f) => {
    const a = [[-0.88, 0.23], [0.16, 0.23], [0.16, -0.75], [-0.88, -0.75]], bars = (list, y, h) => list.forEach(([x, z], i) => { const [u, w] = list[(i + 1) % list.length]; f.rod([x, y, z], [x, y + h, z], 0.014, K.beam, 6); f.rod([x, y + h, z], [u, y + h, w], 0.014, K.beam, 6); f.rod([x, y, z], [u, y, w], 0.014, K.beam, 6); });
    bars(a, 0, 0.66); bars(a, 0.66, 0.6); bars([[0.16, 0.17], [1.0, 0.17], [1.0, -0.69], [0.16, -0.69]], 0, 0.6); [0.23, -0.75].forEach((z) => [-0.88, 0.16].forEach((x) => f.rod([x, 1.26, z], [-0.36, 1.78, z], 0.014, K.beam, 6))); f.rod([-0.36, 1.78, 0.23], [-0.36, 1.78, -0.75], 0.014, K.beam, 6);
  }, { soft: false }), cab = car(); frame.children.forEach((m) => { m.castShadow = false; });
  plot.rotation.x = PI / 2; plot.position.set(0, 0.88, 0.035); plot.scale.setScalar(0.72); cab.scale.setScalar(0.62); plot.add(house, frame, cab); p.under.add(plot);
  // What the visitor gets at the end of each step.
  const note = (a, b, dark, w) => card(w, 0.56, (c) => { text(c, a, 56, 104, 47, dark ? "#b9c8d8" : "#526479", 500); text(c, b, 56, 194, 76, dark ? "#fff" : INK); }, dark);
  const notes = [note("Before you share anything", "NDA signed", 0, 1.52), note("Prototype", "Approved by you", 1, 1.44), note("Week 4", "Test version ready", 0, 1.56), note("Live now", "First viewing booked", 1, 1.76)]; [[-1.25, 1.72], [1.45, 1.62], [-1.72, -1.02], [1.42, 1.5]].forEach(([x, y], i) => { notes[i].position.set(x, y, 0.5); notes[i].rotation.y = x > 0 ? -0.1 : 0.1; notes[i].traverse((o) => { o.castShadow = false; }); g.add(notes[i]); });
  let at = null;
  return {
    group: g, size: 5.3, wide: 5.5,
    tick(dt, live) {
      const box = wrap.getBoundingClientRect(), fixed = typeof this.fixed === "number" ? this.fixed : null, step = wrap.dataset.step, goal = fixed ?? (wrap.classList.contains("is-live") ? clamp(-box.top / (box.height - innerHeight)) : step !== undefined ? [0.07, 0.42, 0.72, 1][step] : 1);
      const q = at = at === null || now.still || fixed !== null ? goal : at + (goal - at) * min(1, dt * (step === undefined ? 5 : 2.4));
      // Plan: the layers stand apart. Design: the frame goes up. Build: the house fills it and the phone closes. Launch: open.
      const e = mix(0.86, 0, span(q, 0.3, 0.74)), drawn = span(q, 0.24, 0.4), built = span(q, 0.46, 0.76), open = span(q, 0.78, 0.92), s = q < 0.24 ? 0 : 1;
      p.open(e, 1); p.show(q < 0.52 ? "lines" : "app"); if (q < 0.52) lines.paint(s); else app.paint(q > 0.84 ? 1 : 0);
      frame.visible = drawn > 0.01 && built < 0.98; frame.scale.set(1, max(0.001, drawn), 1); house.visible = built > 0.005; up.up.value = built; glass.extra.uOn.value = mix(0.1, 0.95, open);
      cab.visible = open > 0.01; cab.position.set(mix(1.5, -0.3, ease(open)), 0, 1.2); cab.rotation.y = PI; cab.scale.setScalar(0.62 * clamp(open * 6) + 0.001);
      notes.forEach((c, i) => { c.pop(clamp(1.7 - abs(q - [0.1, 0.38, 0.64, 1][i]) * 11)); c.position.z = 0.5 + 0.05 * sin(now.clock * 0.9 + i); });
      body.rotation.set(mix(-0.98, -0.86, q) + now.py * 0.12, now.px * 0.12, mix(0.86, 0.34, ease(q)) + now.px * 0.16); body.scale.setScalar(mix(0.88, 1.04, ease(q))); body.position.y = mix(0.1, -0.16, span(q, 0.3, 0.8)); table.position.z = -0.2 - 1.35 * e;
      // Small screens: a larger phone without the notes, whose words would be too small to read. The step below says the same.
      const small = stage.small(); notes.forEach((c) => { if (small) c.visible = false; }); this.size = small ? 4.35 : 5.3; this.wide = small ? 4.1 : 5.5; this.at = small ? [0, -0.05] : null;
      this.sun = { x: 0, y: 0, reach: 3.2, from: [-0.62, 0.86, 0.66] };
      return live.own || live.rect;
    }
  };
}
