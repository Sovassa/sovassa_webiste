/**
 * All services: the whole city on a round table. Nine places, each with its name, and each one leads to its own page.
 * data-moment says what it shows where:
 *   open   the city at work, with its names
 *   steps  first what we build, then what we market, then the round trip that keeps both going
 *   end    evening, with the lights on
 */
import { Group, Mesh, MeshBasicMaterial, TorusGeometry, Vector3 } from "three";
import { Kit, K, grower, book, windows, now, clamp, mix, ease, span, sin, cos, min, max, abs, floor, PI } from "./kit.js";
import { ground, pool } from "./light.js"; import { land, yard, set, car } from "./places.js"; import { land as digital } from "./craft/digital.js"; import { breathe } from "./core.js"; import { table, fit, reader, LANE, FOOT } from "./round.js";

// In the order of the names on the page: place, x, z, size, how far forward its own middle is, how high its name stands (0: at the kerb in front), and when it is built: step, moment
const PLAN = [
  ["web", -1.36, -0.55, 0.236, 0.3, 3.0, 0, 0.1], ["apps", 0.55, -1.37, 0.23, 0.25, 3.5, 0, 0.35], ["ai", -0.01, 0, 0.27, 0.15, 0, 0, 0.6], ["design", -0.55, -1.37, 0.226, 0.25, 3.55, 0, 0],
  ["seo", 1.36, -0.55, 0.21, 0.25, 3.3, 1, 0], ["digital", -1.36, 0.55, 0.25, 0.15, 0, 1, 0.2], ["social", -0.55, 1.37, 0.218, 0.1, 0, 1, 0.4], ["ads", 1.36, 0.55, 0.206, 0.1, 0, 1, 0.6], ["content", 0.55, 1.37, 0.188, 0.3, 0, 1, 0.8]
];
const W = 0.98, D = 0.8, STEPS = 3, TOP = 0.045, START = 2.4; // START: the moment on the still picture, where the opening begins
const GREEN = [["tree", -1.02, -1.72], ["tree", 1.06, -1.7], ["spire", -1.86, -0.98], ["spire", 1.86, -0.96], ["tree", -1.98, 0.0], ["tree", 1.98, 0.02], ["spire", -1.88, 1.0], ["tree", 1.1, 1.72], ["tree", -1.1, 1.7], ["spire", 1.9, 0.98], ["spire", 0, -1.98], ["tree", 0.72, 0.02], ["tree", -0.74, 0.04]];

export default async function city(els, stage) {
  const g = new Group(), turn = new Group(), below = ground(18, 0.24); g.add(turn); below.rotation.x = -PI / 2; below.position.y = FOOT; turn.add(below, table([], 9)); await breathe();
  const k = new Kit(7), up = grower(), glass = windows({ on: 0.5 }), signs = book(now.light ? 1024 : 2048, now.light ? 100 : 170), acts = [], was = now.light, late = (n, j) => { k.late = (n * 2 + j) / 0.75; }; k.grow = up; now.light = true;
  late(0, 0); k.who = 11; k.drum(1.96, 0.012, K.road, { n: 96, b: 0.004, hole: 1 });
  for (let i = 0; i < PLAN.length; i++) {
    const [name, x, z, s, mid, tall, n, j] = PLAN[i], q = new Kit(11 + i * 7), w = name === "ai" ? 1.16 : W; q.book = signs; await breathe(); late(n, j); k.who = i; k.box(w, TOP, D, K.pearl, { x, z, r: 0.09, b: 0.012 });
    const a = (name === "digital" ? digital : land[name])(q, { mini: 1, glass, car: 1.2 }); set(q, (yard[name] || []).filter(([what, px, pz]) => what !== "lampost" && abs(px) < w / s / 2 - 0.2 && pz < mid + D / s / 2 - 0.15)); k.join(q, x, TOP, z - mid * s, 0, s);
    const h = new Group(); h.position.set(x, TOP, z - mid * s); h.scale.setScalar(s); a.bits.forEach((b) => { h.add(b); b.traverse((m) => { if (m.isMesh) m.castShadow = false; }); }); turn.add(h); acts.push({ ...a, h, s, near: 0, born: n + j / 2, mark: tall ? new Vector3(x, TOP + tall * s, z - mid * s) : new Vector3(x, 0, z + D / 2 + 0.05) });
  }
  late(2, 0); k.who = 11; GREEN.forEach(([what, x, z], i) => { late(2, (i % 5) * 0.1); k[what](x, z, 0.5 + (i % 3) * 0.07, i % 2 ? K.moss : K.leaf, 0.012); }); now.light = was; turn.add(k.done()); up.depth.side = 2; await breathe();
  // The round trip: a line of light on the road, and the cars
  const loop = new Mesh(new TorusGeometry(LANE - 0.16, 0.014, 6, 160), new MeshBasicMaterial({ color: 0x1fd6d6, toneMapped: false })), all = loop.geometry.index.count, cars = [1, 0, 0, 0].map((taxi, i) => { const c = car({ taxi, color: [K.teal, K.snow, K.navy, K.dusk][i] }); turn.add(c); return c; }), lit = pool(3.4, 3.4, 0, 0.1); loop.rotation.set(-PI / 2, 0, -PI / 2); loop.position.y = -0.036; turn.add(loop, lit);
  // The names on the page follow their places. Pointing at one lifts its place.
  const layer = document.querySelector("[data-names]"), names = layer ? [...layer.children] : [], built = reader(els, STEPS), life = new Map(); let over = -1;
  names.forEach((a, i) => { ["pointerenter", "focus"].forEach((e) => a.addEventListener(e, () => { over = i; })); ["pointerleave", "blur"].forEach((e) => a.addEventListener(e, () => { if (over === i) over = -1; })); });
  // On small screens there is no pointer and no room for nine names: the places step forward one by one, once around the table and then the tower.
  const WALK = [0, 3, 1, 4, 7, 8, 6, 5, 2], REST = 2.6; const spots = () => acts.map((a) => stage.find(turn, a.mark)), guide = (t) => (stage.small() && !now.still && t > 1 ? WALK[floor((t - 1) / REST) % 9] : -1);
  return {
    group: g, size: 4.4, wide: 5.5,
    tick(dt, live) {
      const el = live.el, moment = el.dataset.moment, me = life.get(el) || { t: START }, fixed = this.fixed, slot = live.own || live.rect; life.set(el, me); me.t += now.still ? 0 : dt; const t = now.still ? START : me.t, end = moment === "end", steps = moment === "steps", q = steps ? (typeof fixed === "number" ? fixed : built(me, dt)) : STEPS; if (moment === "open" && stage.small()) over = guide(t - START);
      up.up.value = q * 2 / 1.75 + (q >= STEPS ? 1 : 0); lit.visible = end; glass.extra.uOn.value = end ? 1.15 : mix(0.2, 0.62, clamp(q - 2)); glass.extra.uGlow.value = end ? 1.12 : 1;
      acts.forEach((a, i) => { const want = moment === "open" && over === i ? 1 : 0, shown = clamp((q - a.born) / 0.5); a.near += (want - a.near) * (now.still ? 1 : min(1, dt * 7)); up.hit.value[i] = a.near * 0.8; a.h.visible = shown > 0.02; a.h.scale.set(a.s, a.s * max(0.001, ease(shown)) * (1 + a.near * 0.096), a.s); if (a.h.visible) a.run(START + (t - START) * mix(0.55, 1, a.near), max(a.near, 0.92)); });
      const go = steps ? span(q, 2.05, 2.85) : 1; loop.visible = steps && go > 0.01; loop.geometry.setDrawRange(0, floor(all * go / 36) * 36);
      cars.forEach((c, i) => { const v = t / 34 + 0.1 + i * 0.27, w = v * PI * 2, on = steps ? span(q, 2.3 + i * 0.1, 2.6 + i * 0.1) : 1; c.visible = on > 0.01; c.position.set(sin(w) * LANE, -0.05, cos(w) * LANE); c.rotation.y = w; c.scale.setScalar(max(0.01, 0.42 * on)); });
      const lean = end ? 0.36 : 0.62, yaw = steps ? mix(-0.5, 0.1, ease(q / STEPS)) : end ? 0.3 : -0.16 + sin((t - START) * 0.16) * 0.14; turn.rotation.set(lean + now.py * 0.05, yaw + now.px * 0.16, 0); fit(this, slot, stage, lean, [[1.24, 1.5]], end || (steps && stage.small()) ? 0.12 : 0.03);
      this.sun = end ? { x: 0, y: this.at[1] + 1, reach: 3.5, from: [0.72, 0.62, 0.62], day: 0.5, sky: 0.8 } : { x: 0, y: this.at[1] + 1, reach: 3.5, from: [-0.62, 0.86, 0.66] };
      if (moment === "open" && layer) this.after = () => { const r = live.rect; spots().forEach(([x, y], i) => { names[i].style.transform = "translate(" + (x - r.left).toFixed(1) + "px," + (y - r.top).toFixed(1) + "px)"; names[i].classList.toggle("is-on", over === i); }); }; else this.after = null;
      return slot;
    },
    // Where the names stand on the still picture, as shares of its place
    marks: (r) => spots().map(([x, y]) => [(x - r.left) / r.width, (y - r.top) / r.height].map((v) => +v.toFixed(3)))
  };
}
