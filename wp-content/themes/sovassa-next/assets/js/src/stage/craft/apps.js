/**
 * Mobile apps: a phone that opens, with the taxi street rising out of its display. The ride drives down the screen and out onto the table.
 * Steps: one task for the first release, the path through its screens, the phone layer by layer, and the first ride.
 */
import { Group } from "three";
import { make, K, HEART, shape, pill, text, tick, clamp, mix, ease, span, sin, cos, max, min, PI } from "../kit.js";
import { bit, car, face2, INK, TEAL, PALE } from "../places.js"; import { phone, screen, panel, SW, SH } from "../phone.js"; import { pane, plate, frame } from "./glass.js"; import { LANE } from "../round.js";

const S = 0.72, FOOT = 0.115, Y = FOOT + 2.075 * S, Z = -0.3, ROAD = 0.14, LOOP = 17;
// The ride's way down the display, in the phone's own measure
const WAY = [[-0.66, 1.02], [ROAD, 1.02], [ROAD, -2.05]], LONG = [0.8, 3.07];
const along = (v) => { const d = v * (LONG[0] + LONG[1]); return d < LONG[0] ? [mix(WAY[0][0], WAY[1][0], d / LONG[0]), WAY[0][1], 0] : [ROAD, mix(WAY[1][1], WAY[2][1], (d - LONG[0]) / LONG[1]), -PI / 2 * min(1, (d - LONG[0]) * 9)]; };

function handset(glass) {
  const g = phone(), u = 480, town = new Group();
  const map = screen((c, s, w, h) => {
    const X = (x) => w / 2 + x * u, V = (y) => h / 2 - y * u; c.fillStyle = "#e4edf2"; c.fillRect(0, 0, w, h); c.fillStyle = "#cfe6e4"; c.beginPath(); c.roundRect(X(-0.86), V(-0.62), 0.8 * u, 0.5 * u, 40); c.fill(); c.fillStyle = "#cfe0ec"; c.beginPath(); c.moveTo(0, V(1.62)); c.quadraticCurveTo(X(0), V(1.86), w, V(1.5)); c.lineTo(w, 0); c.lineTo(0, 0); c.fill();
    c.strokeStyle = "#ffffff"; c.lineCap = "butt"; [[-1, 1.02, 1, 1.02], [ROAD, 1.02, ROAD, -2.1], [-1, -0.02, 1, -0.02], [-0.42, 1.02, -0.42, 1.72], [-1, -1.02, 1, -1.02]].forEach(([a, b, d, e]) => { c.lineWidth = 0.17 * u; c.beginPath(); c.moveTo(X(a), V(b)); c.lineTo(X(d), V(e)); c.stroke(); });
    text(c, "9:41", 84, 86, 38); pill(c, w / 2 - 105, 38, 210, 60, 30, "#05090f"); pill(c, w - 142, 54, 58, 30, 9, INK);
  }); map.paint(0); g.skin("ride", map, null);
  // The street stands on the display
  town.add(make((k) => k.front(0, 0, 0.03, () => {
    [[-0.68, 0.66, 0.36, 0.34, 0.34, K.pearl, 3], [-0.24, 0.6, 0.3, 0.52, 0.3, K.snow, 4], [0.58, 0.66, 0.46, 0.7, 0.4, K.pearl, 5], [0.6, 0.22, 0.42, 0.3, 0.26, K.navy, 2], [-0.62, 0.2, 0.44, 0.22, 0.26, K.teal, 1], [-0.72, 1.4, 0.3, 0.24, 0.42, K.snow, 2], [0.06, 1.36, 0.5, 0.36, 0.4, K.navy, 3], [0.64, 1.36, 0.34, 0.5, 0.38, K.pearl, 4], [0.6, -0.44, 0.44, 0.56, 0.42, K.snow, 4]].forEach(([x, y, w, h, d, mat, rows]) => k.block(w, h, d, { x, z: -y, glass, cols: max(2, Math.round(w / 0.1)), side: max(2, Math.round(d / 0.11)), rows, mat, pier: 0.02, beam: 0.03, deep: 0.02, roof: { wall: 0.03, over: 0.008, h: 0.03 } }));
    [[-0.74, 0.3], [-0.5, 0.42], [-0.26, 0.26], [-0.62, 0.56]].forEach(([x, z], i) => k.tree(x, z, 0.62 + (i % 2) * 0.12));
  }), { reach: 0.3 })); g.under.add(town); g.town = town;
  // The road the ride takes
  const line = bit((k) => WAY.slice(1).forEach(([x, y], i) => k.rod([WAY[i][0], WAY[i][1], 0.034], [x, max(y, -1.96), 0.034], 0.03, K.teal, 10, 1)));
  const pin = bit((k) => k.front(WAY[0][0], WAY[0][1], 0.03, () => { k.drum(0.085, 0.05, K.navy, { hole: 1 }); k.drum(0.038, 0.056, K.snow, { hole: 1 }); })); g.under.add(line, pin); g.line = line;
  const find = panel(SW - 0.16, 0.27, (c, s, w, h) => { pill(c, 0, 0, w, h, 0, "#ffffff"); c.strokeStyle = "#5c7086"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.arc(66, h / 2 - 4, 22, 0, 7); c.moveTo(83, h / 2 + 13); c.lineTo(100, h / 2 + 30); c.stroke(); text(c, "Airport, terminal 2", 134, h / 2 + 17, 50, "#40546a", 500); }, { r: 0.13 }); find.position.y = 1.62; g.over.add(find);
  const low = panel(SW - 0.08, 1.02, (c, s, w, h) => {
    const [a, b, d] = [["Pick your ride", "Three taxis close by", "Confirm ride"], ["2 minutes away", "Teal taxi, KLY 7840", "Contact driver"], ["Your taxi is outside", "Look for KLY 7840", "I am in the car"]][s]; pill(c, 0, 0, w, h, 0, "#ffffff"); text(c, a, 54, 112, 70, INK); text(c, b, 54, 176, 44, "#526479", 500); face2(c, w - 112, 118, 58, PALE, INK);
    pill(c, 54, 218, w - 108, 14, 7, "#dfe7eb"); pill(c, 54, 218, (w - 108) * [0.06, 0.55, 1][s], 14, 7, "#12aeb4"); pill(c, 54, h - 196, w - 108, 136, 68, s ? INK : TEAL); text(c, d, w / 2, h - 111, 54, s ? "#ffffff" : INK, 600, "center");
  }, { r: 0.24 }); low.position.y = -SH / 2 + 0.05 + 0.51; g.over.add(low); g.low = low.face; g.show("ride"); return g;
}

const app = (k, x, z, turn, mat, fn) => k.in(x, 0, z, turn, () => { k.box(0.6, 0.05, 0.36, K.stone, { r: 0.08 }); k.slab(0.5, 0.5, 0.18, mat, { y: 0.05, z: -0.09, r: 0.14, b: 0.03, back: 1 }); k.front(0, 0.3, 0.09, fn); });

export default {
  tops: [[3.12, 1.12]], floor: [], late: [], still: 0, open: -0.42, end: 0.46, from: -0.78, lean: 0.27, lit: [[2.6, 2.4, 0.1, 1.25]],
  trees: [["tree", -1.5, -1.15, 1.3], ["spire", -1.15, -1.55, 1.25], ["tree", 1.55, -1.1, 1.25], ["spire", 1.15, -1.55, 1.1], ["hedge", 0.8, 0.16, -1.15, 1.5]],
  yard: [["person", -0.72, 1.52, { mat: K.navy, turn: 1.7 }], ["person", 1.62, 0.86, { mat: K.dusk, turn: 3.7 }], ["person", 0.84, 1.42, { mat: K.teal, turn: 3.9 }], ["person", 0.98, 1.3, { mat: K.navy, turn: 3.6 }]],
  land(k, { step }) {
    step(2); k.box(1.9, 0.06, 0.96, K.stone, { z: Z, r: 0.26, b: 0.018 }); k.box(1.64, 0.06, 0.66, K.snow, { y: 0.055, z: Z, r: 0.22, b: 0.018 });
    // The road leaves the phone's foot
    step(3); const x = ROAD * S, w = 0.17; k.quad(K.road, [x - w, 0.012, 0.78], [x + w, 0.012, 0.78], [x + w, 0.122, 0.0], [x - w, 0.122, 0.0], [0, 0.99, 0.14]); k.box(w * 2, 0.012, 1.26, K.road, { x, z: 1.4, b: 0.002, hole: 1 }); for (let i = 0; i < 5; i++) k.box(0.022, 0.004, 0.13, K.snow, { x, y: 0.012, z: 0.92 + i * 0.25, hole: 1, b: 0.001 });
    step(3, 0.3); app(k, -1.5, 0.42, 0.6, K.snow, () => k.loft(K.teal, shape(HEART.map(([a, b]) => [a * 0.14, b * 0.14])), [[0, 0, 0], [0.03, 0, 0], [0.045, 0.015, PI / 2], [0.045, 0.015, PI / 2, 0]]));
    step(3, 0.5); app(k, -1.42, -0.42, 0.7, K.teal, () => { k.box(0.17, 0.04, 0.15, K.snow, { z: 0.035, r: 0.02, b: 0.012, hole: 1 }); k.hoop(0.05, 0.012, K.snow, { y: 0.02, z: -0.04, n: 24 }); });
    step(3, 0.7); app(k, 1.42, 0.5, -0.4, K.navy, () => { k.box(0.24, 0.04, 0.16, K.snow, { z: -0.015, r: 0.06, b: 0.012, hole: 1 }); [-0.06, 0, 0.06].forEach((a) => k.drum(0.016, 0.05, K.teal, { x: a, z: -0.015, hole: 1 })); });
    return { bits: [], run() {} };
  },
  build({ add, glass, cab }) {
    const p = handset(glass), all = [p.shell, p.board, p.under, p.over, p.glass], ride = car(), hold = new Group(); ride.scale.setScalar(0.36); p.under.add(ride); hold.add(p); hold.scale.setScalar(S); hold.position.set(0, Y, Z); add(hold);
    const mark = bit((k) => { k.front(0, 0, 0, () => { const a = [[0, -0.2]]; for (let i = 0; i <= 18; i++) { const q = -0.62 + i / 18 * (PI + 1.24); a.push([cos(q) * 0.13, sin(q) * 0.13 + 0.06]); } k.loft(K.navy, shape(a), [[-0.03, 0.012, -PI / 2, 0], [-0.03, 0.012, -PI / 2], [-0.018, 0, 0], [0.018, 0, 0], [0.03, 0.012, PI / 2], [0.03, 0.012, PI / 2, 0]]); k.in(0, -0.034, -0.06, 0, () => k.drum(0.055, 0.068, K.teal, { hole: 1 })); }); });
    // Step one: what the first release must do
    const job = plate(1.62, 1.5, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "#ffffff"); text(c, "First release", 8 * u, 16 * u, 9.6 * u, INK, 600); [["Book a ride", 1], ["Order food", 0], ["Send a parcel", 0]].forEach(([t, on], i) => { const y = (25 + i * 21.5) * u; pill(c, 6 * u, y, 88 * u, 18 * u, 9 * u, on ? TEAL : "#edf2f5"); if (on) tick(c, 16 * u, y + 9 * u, 5.4 * u, INK, "#ffffff"); else { c.strokeStyle = "#a9bac7"; c.lineWidth = 0.9 * u; c.beginPath(); c.arc(16 * u, y + 9 * u, 4.6 * u, 0, 7); c.stroke(); } text(c, t, 26 * u, y + 11.8 * u, 7.8 * u, on ? INK : "#8296a8", on ? 600 : 500); if (!on) text(c, "Later", 89 * u, y + 11.4 * u, 6 * u, "#8296a8", 500, "right"); }); });
    const feet = bit((k) => [-0.5, 0.5].forEach((x) => { k.box(0.06, 0.26, 0.06, K.steel, { x }); k.box(0.12, 0.03, 0.36, K.stone, { x }); })), talk = bit((k) => [[-1.12, 0.92, K.teal, 1.9], [-0.92, 1.12, K.navy, 2.4], [1.16, 0.86, K.dusk, 4.2]].forEach(([x, z, mat, turn]) => k.person(x, z, { mat, turn }))); add(job, feet, talk);
    // Step two: the path through three screens
    const L = "#12b4b6", draw = [(c, u) => { frame(c, 8 * u, 24 * u, 84 * u, 17 * u, 8 * u, L); text(c, "Where to?", 18 * u, 35.6 * u, 9.4 * u, INK, 600); frame(c, 8 * u, 50 * u, 84 * u, 92 * u, 6 * u, L); c.beginPath(); c.moveTo(8 * u, 92 * u); c.lineTo(92 * u, 74 * u); c.moveTo(44 * u, 50 * u); c.lineTo(58 * u, 142 * u); c.stroke(); frame(c, 8 * u, 154 * u, 84 * u, 22 * u, 11 * u, 0, TEAL); }, (c, u) => { text(c, "Choose", 8 * u, 36 * u, 11 * u, INK, 600); [0, 1, 2].forEach((i) => { frame(c, 8 * u, (48 + i * 33) * u, 84 * u, 27 * u, 6 * u, L, i === 1 ? "rgba(31,214,214,.24)" : 0); pill(c, 15 * u, (56 + i * 33) * u, 34 * u, 4.4 * u, 2 * u, INK); pill(c, 15 * u, (65 + i * 33) * u, 22 * u, 3.4 * u, 1.7 * u, "#8fb9c6"); }); frame(c, 8 * u, 154 * u, 84 * u, 22 * u, 11 * u, 0, TEAL); }, (c, u) => { frame(c, 8 * u, 24 * u, 84 * u, 100 * u, 6 * u, L); c.lineWidth = 3 * u; c.beginPath(); c.moveTo(22 * u, 40 * u); c.lineTo(54 * u, 40 * u); c.lineTo(54 * u, 100 * u); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(54 * u, 102 * u, 6 * u, 0, 7); c.fill(); c.lineWidth = 1.4 * u; text(c, "On its way", 8 * u, 144 * u, 11 * u, INK, 600); pill(c, 8 * u, 153 * u, 62 * u, 4.4 * u, 2 * u, "#8fb9c6"); pill(c, 8 * u, 163 * u, 44 * u, 4.4 * u, 2 * u, "#8fb9c6"); }];
    const three = draw.map((fn) => pane(0.92, 1.78, (c, w, h) => { const u = w / 100; pill(c, 0, 0, w, h, 0, "rgba(255,255,255,.62)"); c.lineWidth = 1.4 * u; pill(c, 38 * u, 7 * u, 24 * u, 6.4 * u, 3.2 * u, INK); fn(c, u); }, { px: 300 })), path = bit((k) => { [[-0.86, 0.37, 0.84, -0.12, 1.18, 0.6], [0.16, 0.55, 0.5, 1.03, 1.3, 0.24]].forEach(([a, b, f, d, e, g]) => { const n = 14, P = (i) => { const v = i / n; return [mix(a, d, v), mix(b, e, v) + sin(v * PI) * 0.12, mix(f, g, v) + sin(v * PI) * 0.22]; }; for (let i = 0; i < n; i++) k.rod(P(i), P(i + 1), 0.018, K.beam, 8, 1); [P(0), P(n)].forEach(([x, y, z]) => k.ball(0.045, K.navy, { x, y, z, n: 14 })); }); }); add(...three, path); add(mark);

    return ({ q, t, moment, me }) => {
      const steps = moment === "steps", c = t % LOOP;
      // How far the layers stand apart, and how far the street has risen
      const e = moment === "open" ? 1 - span(c, 3.2, 5.4) + span(c, 14.2, 16.6) : steps ? 1 - span(q, 3.0, 3.45) : 0, rise = moment === "open" ? mix(0.4, 1, e) : steps ? span(q, 2.7, 3.2) : 1;
      p.open(e * 0.92); p.board.position.x = 0.5 * e; p.shell.position.x = 0.96 * e; p.over.position.x = -0.1 * e; me.turn = moment === "open" ? -0.5 * ease(e) : steps ? -0.42 * e * span(q, 2, 2.4) : 0; p.ring.visible = q > 2; p.town.scale.z = max(0.02, rise); p.glass.visible = p.glass.visible && !(moment === "end");
      if (steps) { all.forEach((l, i) => { const v = span(q, 1.96 + i * 0.15, 2.24 + i * 0.15), b = ease(v); l.visible = l.visible && v > 0.01; l.position.y = (1 - b) * 1.5; l.scale.setScalar(max(0.01, mix(0.7, 1, b))); }); const v = span(q, 1.9, 2.2); p.ring.scale.setScalar(max(0.01, v)); hold.visible = v > 0.01; } else { hold.visible = true; p.ring.scale.setScalar(1); all.forEach((l) => { l.position.y = 0; }); }
      p.low.paint(steps && q < 3.3 ? 0 : c < 4.6 ? 1 : c < 13.8 ? 2 : c < 16.6 ? 0 : 1);
      // The ride: down the display, out over the ramp, and round the table
      const v = clamp((c - 0.2) / 5), [x, y, a] = along(v), on = q >= 3.4 || !steps; ride.visible = on && c < 5.25; ride.position.set(x, y, 0.036); ride.rotation.set(PI / 2, a, 0, "XYZ");
      const out = clamp((c - 5) / 1.9), round = clamp((c - 6.9) / 7.6); cab.visible = on && c > 5 && c < 14.4; const w = out < 1 ? 0 : (round * round * 0.3 + round * 0.7) * PI * 1.02 + 0.1, turnIn = ease(clamp(out * 3 - 2)), X = ROAD * S;
      if (out < 1) { const z = mix(-0.05, LANE, out); cab.position.set(mix(X, sin(0.1) * LANE, turnIn), z < 0.78 ? mix(0.122, 0.012, clamp(z / 0.78)) : mix(0.012, -0.05, clamp((z - 1.8) / 0.3)), z); cab.rotation.y = mix(-PI / 2, 0.1, turnIn); cab.scale.setScalar(mix(0.27, 0.76, ease(clamp(out * 1.3)))); }
      else { cab.position.set(sin(w) * LANE, -0.05, cos(w) * LANE); cab.rotation.y = w; cab.scale.setScalar(0.76 * clamp((1 - round) * 30)); }
      const wait = q > 3.6 || !steps ? 1 : 0; mark.visible = wait > 0; mark.position.set(-0.72, 0.78 + Math.abs(sin(t * 1.6)) * 0.05, 1.52); mark.rotation.y = sin(t * 0.6) * 0.5;
      const j = steps ? span(q, 0.08, 0.5) - span(q, 1.05, 1.4) : 0; [job, feet, talk].forEach((o) => { o.visible = j > 0.01; }); job.position.set(0.05, 0.2 - (1 - j) * 0.1, 0.42); job.rotation.y = feet.rotation.y = 0.42; job.scale.setScalar(max(0.01, j)); feet.position.set(0.05, 0, 0.4); feet.scale.set(1, max(0.01, j), 1); talk.scale.set(1, max(0.01, j), 1);
      three.forEach((s, i) => { const a = steps ? span(q, 1.15 + i * 0.12, 1.5 + i * 0.12) : 0, b = span(q, 2.1, 2.5); s.visible = a > 0.01 && b < 0.99; s.position.set(mix((i - 1) * 1.02, 0, b), 0.1 + (1 - b) * i * 0.18, mix(0.5 - (i - 1) * 0.32, 0, b)); s.rotation.y = 0.3 * (1 - b); s.scale.set(1, max(0.01, a), 1); s.ink.opacity = 1 - b; });
      const r = steps ? span(q, 1.55, 1.85) - span(q, 2.02, 2.2) : 0; path.visible = r > 0.01; path.scale.setScalar(max(0.01, r)); 
    };
  }
};
