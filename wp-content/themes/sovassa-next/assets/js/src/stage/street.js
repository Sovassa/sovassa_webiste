/**
 * The street of services: the eight landmarks from the phone, now large. On wide screens the street moves past as the page
 * scrolls and the taxi stops at each one. On small screens each landmark stands in its own card, and the middle one is alive.
 */
import { CanvasTexture, CustomBlending, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SrcAlphaFactor, ZeroFactor } from "three";
import { Kit, K, windows, now, clamp, mix, ease, min, max, abs, floor, round, PI } from "./kit.js";
import { ground } from "./light.js"; import { land, yard, set, car } from "./places.js"; import { breathe } from "./core.js";

// name, how tall its picture is, where the taxi waits, how high the picture sits
export const STREET = [["web", 5.05, 1.25, 0.38], ["apps", 5.3, 1.35, 0.4], ["ai", 5.15, -1.55, 0.26], ["seo", 4.75, -1.5, 0.16], ["design", 5.25, -1.5, 0.3], ["ads", 4.75, -1.6, 0.2], ["social", 4.75, -1.5, 0.34], ["content", 4.75, -1.3, 0.34]];
export const GAP = 5.5, N = STREET.length, FRONT = 1.98;
// Stays a while at every stop, then moves on.
export const dwell = (v) => { const n = round(v), f = v - n; return n + f * (0.5 + abs(f)) * (0.35 + 1.3 * abs(f)); };

// One piece of ground with its landmark.
export function plot(name, o = {}) {
  const k = new Kit(23 + name.length * 7), m = 4.4; k.box(m, 0.12, 4, K.pearl, { y: -0.12, z: -0.02, r: 0.16, b: 0.03 });
  const a = land[name](k, o); if (yard[name]) set(k, yard[name].filter(([w]) => w !== "lampost")); const g = k.done(); a.bits.forEach((b) => g.add(b)); return { ...a, g, t: 0, near: 0 };
}
// Fades what lies behind the words. It multiplies what is already drawn, so the page shows through.
export function veil(stops) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 2; const k = c.getContext("2d"), f = k.createLinearGradient(0, 0, 512, 0); stops.forEach(([x, a]) => f.addColorStop(x, "rgba(255,255,255," + a + ")")); k.fillStyle = f; k.fillRect(0, 0, 512, 2);
  const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: SrcAlphaFactor })); m.renderOrder = 99; m.frustumCulled = false; return m;
}
// The road along all eight, with pavements, trees and lamps, and quiet pale houses behind. It is made in pieces, so only those in view are drawn.
function road(from, to) {
  const L = to - from, n = round(L / 2.75), w = L / n, pieces = round(L / 6), kits = Array.from({ length: pieces + 1 }, () => new Kit()), at = (x) => kits[clamp(floor((x - from) / L * pieces), 0, pieces - 1)], g = new Group();
  for (let i = 0; i < n; i++) {
    const x = from + (i + 0.5) * w, k = at(x); k.box(w, 0.1, 1.24, K.road, { x, y: -0.14, z: FRONT + 0.7, r: 0.001, b: 0.001 }); k.box(w, 0.13, 0.62, K.pearl, { x, y: -0.14, z: FRONT + 1.64, r: 0.001, b: 0.012 }); k.box(w * 0.36, 0.004, 0.035, K.snow, { x: x - w * 0.25, y: -0.04, z: FRONT + 0.7, hole: 1, b: 0.001 }); k.box(w * 0.36, 0.004, 0.035, K.snow, { x: x + w * 0.25, y: -0.04, z: FRONT + 0.7, hole: 1, b: 0.001 });
    if (i % 2) k.hedge(0.9, 0.16, x + 0.2, FRONT + 1.72, 0.12, -0.01);
  }
  for (let i = -1; i <= N; i++) { const x = (i + 0.5) * GAP, k = at(x); k.box(0.86, 0.08, 3.9, K.mist, { x, y: -0.14, z: -0.05, r: 0.02, b: 0.008 }); k.tree(x, 0.9, 1.35, K.leaf, -0.06); k.spire(x - 0.16, -0.5, 1.15, K.moss, -0.06); k.spire(x + 0.2, -1.15, 1.35, K.leaf, -0.06); k.lampost(x, 1.72, -PI / 2, -0.06); }
  kits[pieces].box(L, 0.08, 4.4, K.stone, { x: (from + to) / 2, y: -0.16, z: -4.2, r: 0.02, b: 0.008 });
  const pale = windows({ on: 1.3 }); for (let i = 0; i < 15; i++) { const x = from + 1.6 + i * (L - 3) / 14, h = 1.3 + ((i * 7) % 5) * 0.42, d = 1.4 + (i % 3) * 0.2; at(x).block(2.1 + (i % 4) * 0.22, h, d, { x, y: -0.08, z: -3.7 - (i % 3) * 0.7, glass: pale, cols: 4, side: 2, rows: max(2, round(h / 0.7)), mat: [K.pearl, K.snow, K.stone][i % 3], pier: 0.1, beam: 0.16, plain: [1, 2, 3], roof: { wall: 0.05 } }); }
  kits.forEach((k) => g.add(k.done({ reach: 0.6 }))); return g;
}

export default async function street(els, stage) {
  const root = document.querySelector("[data-street]"), big = els.find((e) => !e.hasAttribute("data-own")), cards = els.filter((e) => e !== big), g = new Group(), turn = new Group(), row = new Group(), wide = !stage.narrow();
  g.add(turn); turn.add(row); const plots = [];
  for (let i = 0; i < N; i++) { const p = plot(STREET[i][0], { car: STREET[i][2], glass: windows({ on: 0.5 }) }); p.g.position.x = i * GAP; row.add(p.g); plots.push(p); await breathe(); }
  const extra = new Group(), taxi = car(), fade = veil([[0, 0], [0.36, 0], [0.5, 1], [1, 1]]), below = ground(16, 0.2); taxi.position.set(0, -0.045, FRONT + 0.42); extra.add(taxi); row.add(extra); g.add(fade); below.rotation.x = -PI / 2; below.position.y = -0.13; turn.add(below);
  let roads = null; const pave = async () => { roads = road(-9, (N - 1) * GAP + 11); extra.add(roads); await breathe(); }; if (wide) await pave();
  // A click on "Approve reply" sends the answers out from the tower.
  root.querySelectorAll("[data-approve]").forEach((b) => b.addEventListener("click", () => { plots[2].t = 2.5; }));
  let at = null, mid = 0, was = 0, lean = 0;
  // The card nearest the middle of the window is the one that moves.
  const middle = () => { let best = 0, d = 1e9; cards.forEach((e, i) => { const r = e.getBoundingClientRect(), q = Math.hypot(r.left + r.width / 2 - stage.vw() / 2, r.top + r.height / 2 - stage.vh() / 2); if (q < d) { d = q; best = i; } }); return best; };
  return {
    group: g, size: 4.6, wide: 7.6, live: () => (big.offsetWidth ? [big] : cards),
    idle: (el) => { if (el === cards[0] || mid < 0) mid = middle(); return el !== cards[mid]; },
    tick(dt, live) {
      const alone = live.el !== big, fixed = typeof this.fixed === "number" ? this.fixed : null; let pos;
      if (alone || fixed !== null) pos = fixed ?? cards.indexOf(live.el);
      else { const r = root.getBoundingClientRect(), goal = dwell(clamp(-r.top / (r.height - innerHeight)) * (N - 1)); at = at === null || now.still ? goal : at + (goal - at) * min(1, dt * 6); pos = at; }
      const n = clamp(floor(pos), 0, N - 2), f = ease(clamp(pos - n)), a = STREET[n], b = STREET[n + 1], tall = mix(a[1], b[1], f), single = alone || fixed !== null;
      plots.forEach((p, i) => { const d = abs(i - pos), near = clamp(1.7 - d * 2.4); p.g.visible = single ? i === round(pos) : d < 1.75; if (!p.g.visible) { if (d > 1.9) p.t = 0; return; } p.near = near; p.t += dt * (0.25 + 0.75 * near) * (now.still ? 0 : 1); p.run(now.still ? [2.6, 5, 3.4, 5, 2, 3, 2.4, 3][i] : p.t, single ? 1 : near); p.glass && p.glass.extra && (p.glass.extra.uOn.value = mix(0.3, 0.85, near)); });
      row.position.x = -pos * GAP; extra.visible = !single; below.visible = single; fade.visible = !single;
      const go = (pos - was) / max(dt, 0.004); was = pos; lean += (clamp(go * 0.05, -0.05, 0.05) - lean) * min(1, dt * 8); taxi.position.x = pos * GAP + mix(a[2], b[2], f); taxi.rotation.z = lean;
      turn.rotation.set(0.3 + now.py * 0.06, (single ? -0.42 : -0.34) + now.px * 0.22, 0);
      const s = live.own || live.rect; if (single) { this.size = tall * 0.98; this.wide = 5.5; this.at = [0, -tall * 0.27 + mix(a[3], b[3], f) * 0.4]; this.sun = { x: this.at[0], y: this.at[1] + 1, reach: 3.7, from: [-0.62, 0.86, 0.66] }; return s; }
      const k = min(s.height / tall, s.width / 7.6), W = s.width / k, H = s.height / k, x = W * 0.205, y = -tall * 0.3 + mix(a[3], b[3], f);
      this.size = tall; this.wide = 7.6; this.at = [x, y]; fade.position.set(-x, -y, 0); fade.scale.set(W * 1.02, H * 1.5, 1); this.sun = { x, y: y + 1.2, reach: 5.4, from: [-0.62, 0.86, 0.66] };
      return s;
    }
  };
}
