/**
 * A service page's own place in the city: its landmark, alone on a round table with a little road around it.
 * One model serves the whole page. data-moment says what it shows where:
 *   open   the place at work
 *   steps  the place is put together, one part for each step in the list beside it
 *   end    evening, with the lights on and the door open
 * What only one service has is in craft/. A craft gives { tops, floor, late, yard, land, build }: how high and how wide its highest parts are, the ground it
 * stands on, when its moving parts arrive (a step number; below zero: it comes down from above), trees and people, its own landmark where the city
 * has none, and its own story. at: where the landmark stands and how large, [x, z, size]. The story runs after the taxi has moved, so it may send
 * the taxi somewhere else. after(): the last word, once the landmark has moved its own parts.
 */
import { Group } from "three";
import { Kit, K, grower, book, windows, now, clamp, mix, ease, cos, sin, min, max, abs, floor, PI } from "./kit.js";
import { ground, pool } from "./light.js"; import { land, car } from "./places.js"; import { breathe } from "./core.js"; import { table, fit, reader, LANE, FOOT } from "./round.js";

const CRAFT = { web: () => import("./craft/web.js"), apps: () => import("./craft/apps.js"), ai: () => import("./craft/ai.js"), seo: () => import("./craft/seo.js"), design: () => import("./craft/design.js"),
  digital: () => import("./craft/digital.js"), social: () => import("./craft/social.js"), ads: () => import("./craft/ads.js"), content: () => import("./craft/content.js") };
const PACE = 2, STEPS = 4; // each step has room for parts that rise one after another

// A part that comes up from the ground with a small bounce, like the ones inside the kit.
const bounce = (t) => (t >= 1 ? 1 : 1 - (1 - t) ** 3 * cos(t * 5));

export default async function place(els, stage) {
  const name = els[0].dataset.place, craft = (await CRAFT[name]()).default, g = new Group(), turn = new Group(), below = ground(18, 0.24); g.add(turn); below.rotation.x = -PI / 2; below.position.y = FOOT; turn.add(below, table(craft.trees || [])); await breathe();
  const k = new Kit(23 + name.length * 7), up = grower(), glass = windows({ on: 0.5 }), step = (n, j = 0) => { k.late = (n * PACE + j) / 0.75; }; k.grow = up; k.book = book(now.light ? 1024 : 2048, now.light ? 230 : 420);
  step(0); craft.floor.forEach(([w, d, x = 0, z = 0, r = 0.12]) => k.box(w, 0.03, d, K.stone, { x, z, r, b: 0.01 })); const a = (craft.land || land[name])(k, { step, glass, car: 9 }); (craft.yard || []).forEach(([what, ...o], i) => { step(3, 0.3 + (i % 4) * 0.2); k[what](...o); }); const [ox, oz, size] = craft.at || [0, 0, 1], spot = new Group(), house = k.done({ reach: 0.7 }); spot.position.set(ox, 0, oz); spot.scale.setScalar(size); spot.add(house); turn.add(spot); await breathe();
  const bits = a.bits.map((b, i) => { const w = new Group(), at = craft.late[i] ?? 3; w.add(b); w.at = abs(at); w.drop = at < 0; spot.add(w); return w; }), cab = car(), extra = craft.build ? craft.build({ add: (...o) => spot.add(...o), bits, house, glass, cab }) : () => 1, tell = extra.tick || extra; cab.scale.setScalar(0.76); turn.add(cab); const lit = new Group(); (craft.lit || [[4.4, 2, 0, 1.3]]).forEach((o) => lit.add(pool(...o))); turn.add(lit); await breathe();
  const life = new Map(), built = reader(els, STEPS);
  return {
    group: g, size: 4.4, wide: 5.5,
    tick(dt, live) {
      const el = live.el, moment = el.dataset.moment, me = life.get(el) || { t: moment === "open" ? craft.still ?? 3 : 0 }, fixed = this.fixed, slot = live.own || live.rect; life.set(el, me); me.t += now.still ? 0 : dt; const t = now.still ? this.when ?? craft.still ?? 3 : me.t;
      const q = moment === "steps" ? (typeof fixed === "number" ? fixed : built(me, dt)) : STEPS, end = moment === "end";
      up.up.value = q * PACE / 1.75 + (q >= STEPS ? 1 : 0); bits.forEach((w) => { const v = clamp((q - w.at) / 0.42); w.visible = v > 0.01; if (w.drop) { w.position.y = (1 - ease(v)) * 1.6; w.scale.setScalar(max(0.01, ease(clamp(v * 2)))); } else w.scale.set(1, max(0.01, bounce(v)), 1); });
      lit.visible = end; glass.extra.uOn.value = end ? 1.15 : mix(0.15, 0.62, clamp(q - 3)); glass.extra.uGlow.value = end ? 1.12 : 1;
      // The taxi goes round the table and waits a moment in front of the door.
      const lap = t / 17 + 0.12, f = lap - floor(lap), way = (floor(lap) + (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2) * 0.55 + f * 0.45) * PI * 2, come = clamp((q - 3.2) / 0.5); cab.visible = come > 0.01; cab.position.set(sin(way) * LANE, -0.05, cos(way) * LANE); cab.rotation.y = way; cab.scale.setScalar(max(0.01, 0.76 * ease(come)));
      const near = tell({ q, t, dt, moment, me, end, still: now.still }) ?? 1; a.run(t, near); extra.after?.();
      const rest = craft.lean ?? 0.35, lean = moment === "steps" ? mix(max(rest, 0.4) + 0.1, rest, ease(q / STEPS)) : end ? min(rest, 0.26) : rest, yaw = (moment === "steps" ? mix(craft.from ?? -1, -0.36, ease(q / STEPS)) : end ? craft.end ?? 0.42 : craft.open ?? -0.42) + (me.turn || 0); turn.rotation.set(lean + now.py * 0.06, yaw + now.px * 0.2, 0);
      fit(this, slot, stage, lean, craft.tops, end || (moment === "steps" && stage.small()) ? 0.13 : 0.04);
      this.sun = end ? { x: 0, y: this.at[1] + 1, reach: 3.5, from: [0.72, 0.62, 0.62], day: 0.5, sky: 0.8 } : { x: 0, y: this.at[1] + 1, reach: 3.5, from: [-0.62, 0.86, 0.66] };
      return slot;
    }
  };
}
