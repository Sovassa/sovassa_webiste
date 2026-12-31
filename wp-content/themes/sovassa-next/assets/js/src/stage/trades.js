/**
 * Nine small buildings, one for each industry, and the row they stand in on the homepage.
 * A building faces +z, stands on the ground around 0, 0, and is about 2 wide. run(t, near) moves its parts.
 */
import { Group, Vector3 } from "three";
import { Kit, make, K, windows, book, ring, pill, text, now, clamp, mix, ease, sin, min, abs, round, PI } from "./kit.js";
import { ground } from "./light.js"; import { land, car, goods, bit, at, bars, INK, TEAL } from "./places.js"; import "./city.js"; import { breathe } from "./core.js";

const legs = (k, list, h, r = 0.018, m = K.steel, y = 0) => list.forEach(([x, z]) => k.drum(r, h, m, { x, y, z, hole: 1, b: 0 }));
const van = () => bit((k) => {
  k.box(0.6, 0.42, 0.4, K.snow, { x: -0.12, y: 0.08, r: 0.04, b: 0.03 }); k.box(0.24, 0.3, 0.38, K.teal, { x: 0.28, y: 0.08, r: 0.05, b: 0.04 }); k.box(0.02, 0.12, 0.3, K.pane, { x: 0.39, y: 0.22, r: 0.02, b: 0.01, hole: 1 }); [-1, 1].forEach((s) => { k.box(0.12, 0.11, 0.012, K.pane, { x: 0.29, y: 0.22, z: s * 0.188, hole: 1, b: 0.004 }); k.box(0.6, 0.05, 0.012, K.teal, { x: -0.12, y: 0.2, z: s * 0.198, hole: 1, b: 0.004 }); });
  [-0.28, 0.24].forEach((x) => [-1, 1].forEach((s) => k.rod([x, 0.08, s * 0.13], [x, 0.08, s * 0.205], 0.08, K.dark, 16, 1)));
});

export const trade = {
  // Professional services: an office with a glass entrance, and a meeting on the roof of its low wing.
  office(k, { glass }) {
    k.block(1.22, 2.02, 1.02, { x: -0.36, z: -0.3, glass, cols: 5, side: 4, rows: 5, pier: 0.045, beam: 0.075, roof: { over: 0.03, wall: 0.05 } }); k.block(0.86, 0.82, 0.94, { x: 0.62, z: -0.22, glass, cols: 3, side: 3, rows: 2, mat: K.snow, pier: 0.05, beam: 0.08, roof: { over: 0.04, wall: 0.04 } });
    k.box(0.8, 0.05, 0.46, K.navy, { x: -0.36, y: 0.48, z: 0.4 }); legs(k, [[-0.7, 0.58], [-0.02, 0.58]], 0.48); k.drum(0.17, 0.46, K.clear, { x: -0.36, z: 0.26 }); k.box(0.34, 0.42, 0.02, K.teal, { x: -0.36, y: 0, z: 0.265, hole: 1 }); k.box(0.02, 0.44, 0.34, K.navy, { x: -0.36, z: 0.26, hole: 1 });
    k.in(0.62, 0.92, -0.2, 0, () => { k.drum(0.12, 0.02, K.snow, { y: 0.15 }); legs(k, [[0, 0]], 0.56, 0.012); k.drum(0.27, 0.1, K.teal, { y: 0.48, r2: 0.03, n: 10 }); k.person(-0.22, 0.05, { turn: 1.5, s: 0.85 }); k.person(0.22, 0.05, { turn: -1.5, s: 0.85, mat: K.dusk }); });
    k.person(0.12, 0.7, { turn: 1.4 }); k.person(0.36, 0.72, { turn: -1.5, mat: K.teal }); k.spire(0.92, 0.55, 0.85); k.spire(-0.98, 0.5, 0.95, K.moss);
  },
  // Ecommerce: a warehouse with a parcel on its roof, a belt that brings the orders out, and a van.
  depot(k, { bits }) {
    k.box(1.94, 0.96, 1.06, K.pearl, { z: -0.34, r: 0.03 }); for (let i = 0; i < 20; i++) k.box(0.026, 0.9, 0.022, K.stone, { x: -0.93 + i * 0.098, y: 0.03, z: 0.2, hole: 1, b: 0 }); k.box(2.0, 0.1, 1.12, K.navy, { y: 0.96, z: -0.34, r: 0.04 }); k.box(2.0, 0.05, 0.3, K.navy, { y: 0.68, z: 0.3, r: 0.01 });
    [-0.62, 0.02, 0.66].forEach((x, i) => { k.box(0.5, 0.6, 0.05, K.navy, { x, z: 0.2 }); if (i === 1) { k.box(0.42, 0.54, 0.02, K.dark, { x, z: 0.222, hole: 1 }); k.box(0.42, 0.03, 0.03, K.lamp, { x, y: 0.51, z: 0.23, hole: 1 }); } else for (let j = 0; j < 6; j++) k.box(0.42, 0.076, 0.02, K.snow, { x, y: 0.02 + j * 0.088, z: 0.222, hole: 1, b: 0.008 }); });
    k.in(-0.42, 1.06, -0.36, 0.35, () => goods.box(k, 0.66, K.mist)); k.in(0.24, 1.06, -0.5, -0.2, () => goods.box(k, 0.4, K.snow));
    k.box(0.32, 0.05, 0.82, K.dusk, { x: 0.02, y: 0.2, z: 0.6, r: 0.02 }); legs(k, [[-0.11, 0.3], [0.15, 0.3], [-0.11, 0.94], [0.15, 0.94]], 0.2, 0.014); k.in(-0.62, 0, 0.72, 0.2, () => { goods.box(k, 0.26, K.mist); k.in(0.03, 0.21, 0, 0.3, () => goods.box(k, 0.2, K.snow)); }); k.person(-0.3, 0.72, { turn: 1.4, mat: K.teal });
    const list = [0, 1, 2].map((i) => bit((b) => goods.box(b, 0.17, i === 1 ? K.snow : K.mist))), v = van(); bits.push(...list, at(v, 0.7, 0, 0.62, 1.35));
    return (t) => list.forEach((b, i) => { const u = (t * 0.16 + i / 3) % 1; b.position.set(0.02, 0.25, 0.28 + u * 0.68); b.scale.setScalar(clamp(u * 9) * clamp((1 - u) * 9) || 0.001); });
  },
  // Healthcare: the clinic from the city on the phone.
  clinic(k, o) { k.in(-0.12, 0, -0.06, 0, () => land.clinic(k, o), 0.64); k.tree(-1.0, 0.62, 0.95); k.person(-0.35, 0.62, { mat: K.teal, turn: 0.6 }); k.person(0.4, 0.86, { turn: 3 }); k.spire(1.05, 0.62, 0.8); },
  // Education: a school with a clock over the door.
  school(k, { glass, print }) {
    k.block(2.06, 0.84, 0.8, { z: -0.4, glass, cols: 9, side: 3, rows: 2, pier: 0.055, beam: 0.09, roof: null }); k.gable(2.06, 0.34, 0.8, K.navy, { y: 0.84, z: -0.4, over: 0.05 });
    k.box(0.64, 1.14, 0.92, K.snow, { z: -0.3, r: 0.02 }); k.gable(0.92, 0.32, 0.64, K.navy, { y: 1.14, z: -0.3, turn: PI / 2, over: 0.06, wall: K.snow }); k.box(0.36, 0.5, 0.05, K.navy, { y: 0.06, z: 0.15 }); [-0.085, 0.085].forEach((x) => { k.box(0.15, 0.42, 0.02, K.teal, { x, y: 0.08, z: 0.172, hole: 1 }); });
    k.box(0.5, 0.05, 0.3, K.navy, { y: 0.62, z: 0.26 }); legs(k, [[-0.2, 0.36], [0.2, 0.36]], 0.62, 0.022, K.snow); k.box(0.7, 0.04, 0.36, K.stone, { z: 0.32 });
    k.front(0, 0.98, 0.16, () => k.drum(0.17, 0.035, K.navy)); print(0.28, 0.28, (c, w) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill(); c.strokeStyle = INK; c.lineCap = "round"; [[0, -0.3, 0.07], [0.22, 0.08, 0.07]].forEach(([x, y, l]) => { c.lineWidth = w * l; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w * (0.5 + x), w * (0.5 + y)); c.stroke(); }); }, 0, 0.84, 0.2);
    k.in(0, 1.4, -0.44, 0, () => { k.box(0.26, 0.2, 0.26, K.snow, {}); [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].forEach(([x, z]) => k.box(0.035, 0.2, 0.035, K.snow, { x, y: 0.2, z, hole: 1, b: 0 })); k.ball(0.07, K.teal, { y: 0.29 }); k.in(0, 0.4, 0, PI / 4, () => k.drum(0.24, 0.2, K.navy, { r2: 0.01, n: 4 })); });
    [[-0.62, 0.55, K.teal, 0.8], [-0.42, 0.66, K.navy, 0.74], [0.5, 0.62, K.dusk, 0.78], [0.12, 0.78, K.teal, 0.72]].forEach(([x, z, mat, s], i) => k.person(x, z, { mat, s, turn: i * 1.3 })); k.tree(-0.98, 0.4, 0.95); k.tree(0.98, 0.42, 1.05, K.moss);
  },
  // Real estate: a house that is open for viewing.
  // late(v) says when each part goes up, where the house is built in front of you.
  house(k, { glass, print, late = () => {} }) {
    k.block(1.04, 0.66, 0.98, { x: -0.36, z: -0.26, glass, cols: 3, side: 3, rows: 1, pier: 0.1, beam: 0.13, roof: null }); late(0.3); k.block(1.04, 0.6, 0.98, { x: -0.36, y: 0.66, z: -0.26, glass, cols: 2, side: 2, rows: 1, mat: K.snow, pier: 0.14, beam: 0.15, roof: null }); late(0.6); k.gable(0.98, 0.52, 1.04, K.navy, { x: -0.36, y: 1.26, z: -0.26, turn: PI / 2, over: 0.09, wall: K.snow });
    late(0.2); k.box(0.86, 0.6, 0.86, K.snow, { x: 0.58, z: -0.26 }); k.roof(0.86, 0.86, { x: 0.58, y: 0.6, z: -0.26, over: 0.05, h: 0.06, wall: 0.03 }); k.box(0.6, 0.44, 0.03, K.navy, { x: 0.6, z: 0.17, hole: 1 }); for (let i = 0; i < 4; i++) k.box(0.54, 0.092, 0.03, K.stone, { x: 0.6, y: 0.01 + i * 0.102, z: 0.18, hole: 1, b: 0.008 }); k.box(0.16, 0.4, 0.16, K.stone, { x: -0.68, y: 1.5, z: -0.45 }); k.front(-0.36, 1.46, 0.245, () => k.drum(0.1, 0.02, K.teal));
    late(0.75); k.box(0.26, 0.5, 0.05, K.navy, { x: -0.02, z: 0.24 }); k.box(0.2, 0.45, 0.03, K.teal, { x: -0.02, y: 0.01, z: 0.26, hole: 1 }); k.ball(0.014, K.steel, { x: 0.05, y: 0.22, z: 0.28 }); k.box(0.42, 0.04, 0.24, K.navy, { x: -0.02, y: 0.56, z: 0.32 }); for (let i = 0; i < 4; i++) k.box(0.26, 0.014, 0.12, K.snow, { x: -0.02 + i * 0.02, z: 0.42 + i * 0.16, hole: 1, b: 0.004 });
    late(1); k.hedge(0.6, 0.12, -0.66, 0.5, 0.13); k.tree(-1.0, 0.62, 0.9); k.person(0.24, 0.74, { turn: -2.6 });
    legs(k, [[0.5, 0.66], [0.94, 0.66]], 0.66, 0.018, K.navy); k.box(0.54, 0.32, 0.03, K.navy, { x: 0.72, y: 0.36, z: 0.66 }); print(0.5, 0.28, (c, w, h) => { c.fillStyle = TEAL; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = h * 0.09; c.beginPath(); c.arc(w * 0.17, h * 0.4, h * 0.13, 0, 7); c.moveTo(w * 0.17, h * 0.53); c.lineTo(w * 0.17, h * 0.82); c.moveTo(w * 0.17, h * 0.72); c.lineTo(w * 0.24, h * 0.72); c.stroke(); text(c, "Open for", w * 0.33, h * 0.46, h * 0.27); text(c, "viewing", w * 0.33, h * 0.78, h * 0.27); }, 0.72, 0.38, 0.678);
  },
  // Software: a bright workshop under a saw-tooth roof.
  studio(k, { glass, print }) {
    k.block(2.02, 0.84, 1.08, { z: -0.3, glass, cols: 6, side: 4, rows: 1, pier: 0.05, beam: 0.11, roof: { h: 0.02, wall: 0.01 } }); for (let i = 0; i < 4; i++) { const x = -1.01 + i * 0.505; k.cut([[0, 0], [0.505, 0], [0, 0.42]], 1.08, K.navy, { x, y: 0.86, z: -0.84, b: 0.008 }); k.quad(K.ice, [x - 0.004, 0.9, -0.8], [x - 0.004, 0.9, 0.2], [x - 0.004, 1.24, 0.2], [x - 0.004, 1.24, -0.8], [-1, 0, 0]); }
    k.in(0.02, 1.0, 0.36, 0, () => { const r = 0.036, bar = (a, b, c, d, m) => { k.rod([a, b, 0], [c, d, 0], r, m, 10); k.ball(r, m, { x: a, y: b }); k.ball(r, m, { x: c, y: d }); }; bar(-0.24, 0.42, -0.42, 0.22, K.teal); bar(-0.42, 0.22, -0.24, 0.02, K.teal); bar(-0.07, 0, 0.07, 0.44, K.navy); bar(0.24, 0.42, 0.42, 0.22, K.teal); bar(0.42, 0.22, 0.24, 0.02, K.teal); }); [-0.3, 0.3].forEach((x) => k.rod([x, 0.84, 0.24], [x, 1.06, 0.36], 0.012, K.steel, 6)); k.box(0.9, 0.03, 0.05, K.steel, { x: 0.02, y: 0.93, z: 0.34, hole: 1 });
    legs(k, [[0.44, 0.56], [0.94, 0.56]], 0.3, 0.018, K.navy); k.box(0.72, 0.44, 0.04, K.navy, { x: 0.69, y: 0.26, z: 0.56 }); print(0.66, 0.38, (c, w, h) => { c.fillStyle = "#0f2c4c"; c.fillRect(0, 0, w, h); [[0.08, 0.4, TEAL], [0.16, 0.5, "#fff"], [0.24, 0.34, "#7fa3bd"], [0.24, 0.46, "#fff"], [0.16, 0.24, TEAL]].forEach(([x, l, s], i) => pill(c, w * x, h * (0.14 + i * 0.155), w * l, h * 0.075, h * 0.04, s)); }, 0.69, 0.29, 0.584);
    k.box(0.72, 0.04, 0.24, K.snow, { x: -0.5, y: 0.26, z: 0.56 }); legs(k, [[-0.82, 0.56], [-0.18, 0.56]], 0.26); [-0.68, -0.32].forEach((x) => { k.box(0.17, 0.12, 0.014, K.navy, { x, y: 0.33, z: 0.6, hole: 1, b: 0.004 }); k.box(0.02, 0.05, 0.02, K.steel, { x, y: 0.29, z: 0.6, hole: 1, b: 0 }); }); k.person(-0.68, 0.78, { turn: PI, mat: K.teal }); k.person(-0.32, 0.8, { turn: PI }); k.spire(1.08, 0.3, 0.7);
  },
  // SaaS: a tower whose floors light up from the ground as customers join, with a lift on its side.
  tower(k, { glass, bits, late }) {
    k.box(1.7, 0.08, 1.3, K.snow, { z: -0.18, r: 0.08 }); k.in(-0.14, 0.08, -0.22, 0, () => { k.block(1.0, 2.34, 1.0, { glass, cols: 4, side: 4, rows: 8, pier: 0.034, beam: 0.075, order: 1, roof: { over: 0.03, wall: 0.05 } }); k.box(0.36, 0.14, 0.36, K.stone, { y: 2.42 }); k.drum(0.012, 0.42, K.steel, { y: 2.5, hole: 1, b: 0 }); k.hoop(0.16, 0.014, K.teal, { y: 2.76, n: 28, m: 6 }); k.ball(0.04, K.beam, { y: 2.93 }); });
    [[0.44, -0.02], [0.68, -0.02], [0.44, 0.22], [0.68, 0.22]].forEach(([x, z]) => k.box(0.022, 2.42, 0.022, K.navy, { x, y: 0.08, z, hole: 1, b: 0 })); [0.8, 1.6, 2.44].forEach((y) => k.box(0.28, 0.03, 0.28, K.navy, { x: 0.56, y, z: 0.1, hole: 1 })); k.box(0.24, 2.36, 0.24, K.clear, { x: 0.56, y: 0.08, z: 0.1, hole: 1 });
    [[-0.5, 0.66, K.teal], [-0.22, 0.78, K.navy], [0.1, 0.68, K.dusk], [0.5, 0.74, K.navy]].forEach(([x, z, mat], i) => k.person(x, z, { mat, turn: PI + i * 0.3 - 0.4 })); k.tree(-0.94, 0.5, 0.95, K.moss);
    const cabin = bit((b) => { b.box(0.17, 0.24, 0.17, K.beam, { r: 0.02, b: 0.012 }); }); bits.push(at(cabin, 0.56, 0.1, 0.1)); late.on = (t, near) => mix(0.12, 1.05, near * ease(clamp(t / 2.2)));
    return (t) => { const u = (t * 0.17) % 2, v = ease(clamp((u < 1 ? u : 2 - u) * 1.3 - 0.15)); cabin.position.y = 0.1 + v * 2.06; };
  },
  // Startups: a rocket on its pad, ready to go.
  launch(k, { glass, bits }) {
    k.drum(0.86, 0.08, K.snow, { x: -0.12, z: -0.1 }); k.drum(0.5, 0.05, K.slate, { x: -0.12, y: 0.08, z: -0.1 }); k.hoop(0.66, 0.012, K.teal, { x: -0.12, y: 0.085, z: -0.1, m: 6 });
    const P = [[0.56, -0.4], [0.84, -0.4], [0.56, -0.12], [0.84, -0.12]], H = 2.1; P.forEach(([x, z]) => k.box(0.035, H, 0.035, K.navy, { x, z, hole: 1, b: 0 })); for (let i = 0; i < 5; i++) { const y = i * 0.42, u = y + 0.42; k.box(0.34, 0.03, 0.34, K.steel, { x: 0.7, y: u - 0.02, z: -0.26, hole: 1 }); [[0, 2], [1, 3], [2, 3]].forEach(([a, b], j) => { const [p, q] = (i + j) % 2 ? [P[a], P[b]] : [P[b], P[a]]; k.rod([p[0], y, p[1]], [q[0], u, q[1]], 0.01, K.steel, 5); }); }
    [0.78, 1.42].forEach((y) => { k.box(0.4, 0.04, 0.1, K.navy, { x: 0.36, y, z: -0.18 }); }); k.box(0.24, 0.16, 0.24, K.teal, { x: 0.7, y: H }); k.block(0.52, 0.34, 0.42, { x: -0.86, z: 0.5, turn: 0.35, glass, cols: 3, side: 2, rows: 1, mat: K.snow, pier: 0.03, beam: 0.06, roof: { over: 0.03, h: 0.04, wall: 0.03 } }); k.person(-0.42, 0.72, { turn: -2.4, mat: K.teal }); k.person(0.36, 0.72, { turn: 2.8 }); k.person(0.6, 0.62, { turn: 3.4, mat: K.dusk });
    const rocket = bit((b) => { b.loft(K.steel, ring(0.15, 24), [[-0.1, -0.01, -0.3], [0.04, 0.04, 0]]); b.loft(K.snow, ring(0.25, 32), [[0.02, 0.1, -PI / 2, 0], [0.02, 0.1, -0.5], [0.12, 0.05, -0.3], [0.4, 0.005, -0.1], [0.75, 0, 0], [1.05, 0.02, 0.12], [1.26, 0.06, 0.25]]); b.loft(K.navy, ring(0.25, 32), [[1.26, 0.06, 0.25], [1.44, 0.12, 0.42], [1.58, 0.19, 0.6], [1.68, 0.25, 0.9]]); b.loft(K.teal, ring(0.254, 32), [[0.5, 0.004, 0], [0.58, 0.002, 0]]); b.front(0, 0.95, 0.2, () => { b.drum(0.085, 0.06, K.navy); b.drum(0.06, 0.066, K.pane); }); for (let i = 0; i < 4; i++) b.in(0, 0, 0, i * PI / 2 + PI / 4, () => b.cut([[0.17, 0.12], [0.42, -0.08], [0.42, 0.12], [0.22, 0.5]], 0.035, K.teal, { z: -0.018, b: 0.008 })); });
    const glow = bit((b) => b.drum(0.13, 0.02, K.beam)); bits.push(rocket, at(glow, -0.12, 0.13, -0.1)); return (t, near) => { const up = near * ease(clamp((t - 0.3) / 2.4)); rocket.position.set(-0.12, 0.24 + up * 0.34 + near * sin(t * 1.6) * 0.012, -0.1); rocket.rotation.y = 0.35 + t * 0.12 * near; glow.scale.setScalar(0.6 + up * 0.9); };
  },
  // Fintech: a bank with columns, and the card that opens it.
  bank(k, { print, bits }) {
    [[2.0, 1.56], [1.86, 1.42], [1.72, 1.28]].forEach(([w, d], i) => k.box(w, 0.065, d, K.snow, { y: i * 0.065, z: -0.16, r: 0.015, b: 0.008 })); k.box(1.36, 0.92, 0.84, K.stone, { y: 0.195, z: -0.36 }); k.box(0.36, 0.64, 0.04, K.navy, { y: 0.195, z: 0.06 }); [-0.08, 0.08].forEach((x) => k.box(0.14, 0.56, 0.02, K.teal, { x, y: 0.2, z: 0.08, hole: 1 }));
    [-0.68, -0.4, 0.4, 0.68].forEach((x) => [0.3].forEach((z) => { k.box(0.2, 0.05, 0.2, K.snow, { x, y: 0.195, z, b: 0.01 }); k.drum(0.078, 0.8, K.pearl, { x, y: 0.245, z, r2: 0.064, n: 20 }); k.box(0.19, 0.06, 0.19, K.snow, { x, y: 1.04, z, b: 0.012 }); })); k.box(1.62, 0.14, 1.24, K.snow, { y: 1.1, z: -0.16, r: 0.015 }); k.box(1.7, 0.04, 1.32, K.navy, { y: 1.24, z: -0.16, r: 0.015 }); k.gable(1.2, 0.36, 1.56, K.navy, { y: 1.28, z: -0.16, turn: PI / 2, over: 0.06, wall: K.snow }); k.front(0, 1.44, 0.45, () => { k.drum(0.12, 0.03, K.teal); k.drum(0.08, 0.036, K.snow); });
    k.person(-0.62, 0.86, { turn: 0.5, mat: K.teal }); k.spire(-1.08, 0.5, 0.9); k.box(0.62, 0.05, 0.24, K.navy, { x: 0.62, z: 0.82, r: 0.03 });
    const card = new Kit(3); card.book = k.book; card.slab(0.72, 0.46, 0.022, K.navy, { r: 0.05, back: 1 }); print(0.7, 0.44, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#123c63"); g.addColorStop(1, INK); c.fillStyle = g; c.fillRect(0, 0, w, h); pill(c, w * 0.09, h * 0.36, w * 0.14, h * 0.18, h * 0.04, "#d9e4ea"); c.strokeStyle = TEAL; c.lineWidth = h * 0.045; c.lineCap = "round"; [0.06, 0.12, 0.18].forEach((r) => { c.beginPath(); c.arc(w * 0.3, h * 0.45, h * r + h * 0.05, -0.8, 0.8); c.stroke(); }); bars(c, w * 0.09, h * 0.74, w * 0.44, h * 0.07, 1, 0, "#8fb0c6"); c.fillStyle = TEAL; c.beginPath(); c.moveTo(w * 0.8, h * 0.68); c.lineTo(w * 0.9, h * 0.775); c.lineTo(w * 0.8, h * 0.87); c.fill(); }, 0, 0.01, 0.0235, card);
    const c = card.done({ reach: 0.4 }); bits.push(c); return (t, near) => { c.position.set(0.62, 0.05 + near * (0.05 + 0.02 * sin(t * 1.8)), 0.82); c.rotation.set(-0.1, -0.35 + near * 0.3 * sin(t * 0.9), 0); };
  }
};
export const FOR = { "professional-services": "office", ecommerce: "depot", healthcare: "clinic", education: "school", "real-estate": "house", "software-and-startups": "studio", saas: "tower", startups: "launch", fintech: "bank" };

// One finished building on its own piece of ground. signs: the shared canvas its signs are printed on.
export function build(name, signs, { base = 1, glass = windows({ on: 0.3 }) } = {}) {
  const k = new Kit(31 + name.length * 13), bits = [], late = () => {}; k.book = signs; if (base) k.box(2.3, 0.07, 2.1, K.pearl, { y: -0.07, r: 0.12, b: 0.02 });
  const run = trade[name](k, { glass, bits, late, print: (w, h, paint, x, y, z, to = k) => to.sign(w, h, paint, { x, y, z, r: 0.03 }) }), g = k.done({ reach: 0.6 }); bits.forEach((b) => g.add(b));
  return { g, glass, t: 0, near: 0, run(t, near) { glass.extra.uOn.value = late.on ? late.on(t, near) : mix(0.2, 0.92, near); if (run) run(t, near); } };
}

export default async function trades(els, stage) {
  if (stage.narrow()) return;
  const el = els[0], box = el.closest("[data-trades]"), links = [...box.querySelectorAll("li")], names = links.map((a) => FOR[a.dataset.trade] || "office"), n = names.length, P = 2.44, W = n * P, g = new Group(), row = new Group(), signs = book(1024, 220), list = [];
  g.add(row); const fine = now.light; now.light = true; for (const name of names) { const b = build(name, signs); row.add(b.g); list.push(b); await breathe(); }
  // One long street in front of them, and the taxi that drives to the building you look at.
  const L = W + 22, cab = car(), floor2 = make((k) => {
    k.box(L, 0.1, 3.7, K.stone, { y: -0.17, z: 0.42, r: 0.01, b: 0.02, step: 0.4 }); k.box(L, 0.012, 0.72, K.road, { y: -0.07, z: 1.66, r: 0.001, b: 0.002, hole: 1, seg: 9 }); for (let i = 0; i < L / P * 3; i++) k.box(0.3, 0.004, 0.03, K.snow, { x: (i + 0.5) * P / 3 - L / 2, y: -0.057, z: 1.66, hole: 1, b: 0.001 });
    [-1, 1].forEach((s) => [0.55, 1.5, 2.2].forEach((x, i) => (i % 3 === 1 ? k.spire(s * (W / 2 + x), 0.3, 1.1, K.moss, -0.07) : k.tree(s * (W / 2 + x), i % 2 ? -0.4 : 0.35, 1.25, K.leaf, -0.07))));
  }, { reach: 0.4 }), below = ground(L, 0.2); now.light = fine;
  below.rotation.x = -PI / 2; below.position.y = -0.17; cab.scale.setScalar(0.72); cab.position.set(-W / 2 + 1, -0.058, 1.72); row.add(floor2, below, cab);
  let on = -1, tour = 0, wait = 0, focus = 0, pull = 0, way = 0, shown = -1; const spot = new Vector3(0, 0, 1.2), shift = links.map(() => 0);
  const pick = (e) => { const i = links.findIndex((a) => a.contains(e.target)); if (i > -1) on = i; }; box.addEventListener("pointerover", pick); box.addEventListener("focusin", pick); ["pointerleave", "focusout"].forEach((s) => box.addEventListener(s, () => { if (on > -1) { tour = on; wait = 0; } on = -1; }));
  return {
    group: g, size: 5.5, wide: W + 0.7,
    tick(dt, { rect }) {
      const alone = typeof this.fixed === "number"; wait += dt; if (on < 0 && wait > 3 && !now.still) { wait = 0; tour = (tour + 1) % n; }
      const want = on < 0 ? tour : on; focus += (want - focus) * min(1, dt * 5.5); pull += ((now.still ? 0 : on < 0 ? 0.62 : 1) - pull) * min(1, dt * 5);
      const s = list.map((_, i) => 1 + 0.62 * pull * Math.exp(-(((i - focus) / 0.72) ** 2))), total = s.reduce((a, b) => a + b, 0); let x = -W / 2;
      list.forEach((b, i) => {
        const w = s[i] / total * W, near = alone || now.still ? 1 : clamp(1.15 - abs(i - focus) * 1.5) * pull; b.near = near; b.t = near > 0.02 ? b.t + dt : 0; b.g.visible = !alone || i === this.fixed;
        b.g.position.set(alone ? 0 : x + w / 2, near * 0.12, 0); b.g.scale.setScalar(alone ? 1 : s[i] * n / total); b.run(now.still ? 3 : b.t, near); x += w;
      });
      const goal = list[want].g.position.x - 0.1, step = goal - cab.position.x; cab.position.x += clamp(step * 2.2, -5, 5) * min(0.05, dt); way += ((step < -0.05 ? PI : step > 0.05 ? 0 : way > 1.5 ? PI : 0) - way) * min(1, dt * 7); cab.rotation.y = way;
      floor2.visible = below.visible = cab.visible = !alone; row.rotation.set(0.34 + now.py * 0.05, alone ? -0.42 : now.px * 0.05, 0);
      if (alone) { this.size = 3.55; this.wide = 3.1; this.at = [0, -1.1]; this.sun = { x: 0, y: 0, reach: 2.4 }; } else { this.size = 5.5; this.wide = W + 0.7; this.at = [0, -1.45]; this.sun = { x: 0, y: 0, reach: W / 2 + 3, from: [-0.62, 0.62, 0.95] }; }
      return rect;
    },
    // Each name stays under its own building.
    after(slot, r) {
      const want = on < 0 ? tour : on; if (want !== shown) { shown = want; links.forEach((a, i) => a.classList.toggle("is-on", i === want)); }
      list.forEach((b, i) => { const a = links[i], px = round(stage.find(b.g, spot)[0] - r.left - (a.offsetLeft + a.offsetWidth / 2)); if (px !== shift[i]) { shift[i] = px; a.style.setProperty("--x", px + "px"); } });
    }
  };
}
