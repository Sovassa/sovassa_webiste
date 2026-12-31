/**
 * The contact card: an office at the end of the day. Dusk falls and one floor lights up for each part of the form
 * that is filled in. When everything is there, the taxi arrives at the door.
 */
import { Group } from "three";
import { make, K, windows, now, clamp, mix, ease, abs, PI } from "./kit.js";
import { car } from "./places.js";

export default async function desk(els) {
  const sun = { x: 0.2, y: -0.2, reach: 3.6, from: [-0.8, 0.52, 0.86], day: 1 };
  const card = els[0].closest(".nx-desk"), form = card.querySelector("form"), parts = [...form.querySelectorAll("[required]")], g = new Group(), glass = windows({ on: 0 }), far = windows({ on: 0.5 }), cab = car();
  const street = make((k) => {
    k.box(16, 0.1, 4.2, K.snow, { y: -0.1, z: -0.6, r: 0.01, b: 0.01, step: 0.3 }); k.box(16, 0.06, 1.1, K.road, { y: -0.1, z: 2.02, r: 0.01, b: 0.006, step: 0.4 }); k.box(16, 0.1, 4, K.pearl, { y: -0.1, z: 4.56, r: 0.01, b: 0.01, step: 0.8 }); for (let i = 0; i < 14; i++) k.box(0.34, 0.004, 0.035, K.snow, { x: i * 1.1 - 7.15, y: -0.038, z: 2.02, hole: 1, b: 0.001 });
    k.block(2.7, 2.16, 1.3, { x: 0.5, z: -0.1, glass, cols: 8, side: 4, rows: 4, pier: 0.06, beam: 0.1, order: 1, roof: { over: 0.04, wall: 0.07 } }); k.box(0.7, 0.22, 0.5, K.stone, { x: 0.9, y: 2.24, z: -0.2 }); k.box(0.3, 0.16, 0.3, K.mist, { x: 0, y: 2.24, z: -0.3 });
    k.box(0.86, 0.06, 0.56, K.navy, { x: 0.5, y: 0.6, z: 0.76 }); [0.14, 0.86].forEach((x) => k.drum(0.02, 0.6, K.steel, { x, z: 0.98, hole: 1, b: 0 })); k.box(0.5, 0.52, 0.06, K.navy, { x: 0.5, z: 0.55 }); [-0.11, 0.11].forEach((x) => k.box(0.2, 0.46, 0.02, K.lamp, { x: 0.5 + x, y: 0.01, z: 0.582, hole: 1 })); k.box(0.7, 0.03, 0.5, K.stone, { x: 0.5, z: 0.82 });
    [[-4.6, 1.5, 2], [-2.75, 1.05, 3], [3.5, 1.7, 2], [5.5, 1.15, 3]].forEach(([x, h, c]) => k.block(1.7, h, 1.2, { x, z: -1.9, glass: far, cols: 5, side: 3, rows: c + 1, mat: K.stone, pier: 0.09, beam: 0.13, plain: [2], roof: { wall: 0.05 } }));
    k.lampost(-1.45, 1.2, 0); k.lampost(2.7, 1.2, PI); k.tree(-1.75, 0.35, 1.35); k.tree(-2.6, 0.8, 1.15, K.moss); k.tree(2.35, 0.55, 1.2); k.spire(3.1, 0.2, 1.3); k.spire(-0.98, 0.72, 0.9, K.moss); k.hedge(0.8, 0.16, 1.55, 0.82, 0.15); k.person(0.02, 1.16, { mat: K.teal, turn: 0.6 }); k.bench(-1.9, 1.15);
  }, { reach: 0.6 });
  g.add(street, cab); let want = 0, lit = 0, come = 0;
  const count = () => { want = parts.filter((e) => e.validity.valid).length / parts.length; }; ["input", "change"].forEach((s) => form.addEventListener(s, count)); form.addEventListener("reset", () => setTimeout(count)); count();
  return {
    group: g, size: 2.95, wide: 4.6, at: [-0.35, -1.12], sun,
    tick(dt, { own, rect }) {
      // In a tall card (tablets) the office comes closer, and its neighbours stay outside.
      this.wide = rect.height > rect.width * 1.1 ? 3.7 : 4.6;
      const goal = typeof this.fixed === "number" ? this.fixed : want, still = now.still || typeof this.fixed === "number"; lit = still ? goal : lit + clamp((goal - lit) * dt * 3, -dt * 0.7, dt * 0.7); come = still ? (goal === 1 ? 1 : 0) : clamp(come + (goal === 1 ? 0.4 : -0.7) * dt);
      if (abs(lit - (this.lit ?? -1)) > 0.002) card.style.setProperty("--lit", (this.lit = lit).toFixed(3)); sun.day = mix(1, 0.4, lit); glass.extra.uOn.value = lit * 0.94; glass.extra.uGlow.value = far.extra.uGlow.value = mix(1, 1.2, lit); far.extra.uOn.value = mix(0.12, 0.55, lit); glass.envMapIntensity = far.envMapIntensity = mix(0.2, 0.4, lit); cab.visible = come > 0.001; cab.position.set(mix(-6.5, 0.1, ease(come)), -0.038, 1.8); g.rotation.set(0.2 + now.py * 0.04, -0.3 + now.px * 0.16, 0);
      return own || rect;
    }
  };
}
