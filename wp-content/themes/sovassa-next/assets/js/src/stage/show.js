/**
 * The homepage opening. A city stands on a phone. On scroll it sinks into the map of the taxi app; then it rises again,
 * and the same taxi drives to the clinic and to the shops, whose apps open on the phone.
 */
import { Group, Vector3 } from "three";
import { make, K, plan, now, clamp, mix, ease, span, sin, PI, min, max, floor } from "./kit.js";
import { blot, ground } from "./light.js"; import { car } from "./places.js"; import { phone, screen, bar, SW, SH } from "./phone.js";
import { city, map, ways, route, drive, BW, BD } from "./city.js"; import { taxi, health, market } from "./stories.js"; import { base, root, breathe } from "./core.js";

//             x     y      rx     ry    rz    size  open  tall  wide
const HOME  = [0, 0.17, -0.82, 0.04, 0.5, 1, 0, 4.2, 4.5], SMALL = [0, 0.1, -0.82, 0.04, 0.5, 1, 0, 3.95, 3.95];
const POSE = {
  taxiA: [0.1, 0, -0.8, 0.1, 0.56, 1.02, 0.95, 5.1, 5.6], taxiB: [0.05, 0, -0.6, 0.1, 0.4, 1.12, 0.24, 4.9, 5.6],
  rideA: [0, 0.04, -1.0, 0, 0.8, 1, 0, 3.4, 4.7], rideB: [0, 0.04, -0.97, 0, 0.62, 1, 0, 3.4, 4.6],
  healthA: [0, 0, 0.1, 0.5, 0.05, 1.12, 0.3, 5.2, 5.6], healthB: [0, 0, 0.05, 0.24, 0.03, 1.18, 0, 5.2, 5.6],
  marketA: [0.95, 0, 0.09, -0.5, -0.05, 1.05, 0.34, 5.2, 5.9], marketB: [0.95, 0, 0.05, -0.24, -0.03, 1.12, 0, 5.2, 5.9]
};
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const between = (a, b, t) => ({ left: mix(a.left, b.left, t), top: mix(a.top, b.top, t), width: mix(a.width, b.width, t), height: mix(a.height, b.height, t) });

export default async function show(els, stage) {
  const wrap = els[0].closest("[data-show]"), calm = now.keep || now.still, g = new Group(), body = new Group(), p = phone(); await breathe();
  // Shares of the scroll where the opening ends, then where each story starts and ends (template-parts/home/nx-showcase.php).
  const cuts = wrap.dataset.show.split(",").map(Number), [c0, c1, c2, c3, c4, c5] = cuts;
  const streets = screen((k) => { map(k); bar(k); }), town = await city(breathe), cab = car(), night = ground(SW, 0.34), floor2 = ground(26, 0.2);
  streets.paint(0); const wall = blot(1.9, 4, 0.34, 0.3); streets.position.z = 0.016; streets.renderOrder = -1; night.scale.y = SH / SW; night.position.z = 0.019; town.position.z = 0.022; p.under.add(streets, night, town); g.add(body); body.add(p, floor2, wall);
  const lane = new Group(); lane.rotation.x = PI / 2; lane.position.z = 0.03; lane.add(cab); p.under.add(lane);
  const plate = make((k) => k.loft(K.beam, plan(BW + 0.05, BD + 0.05, 0.075), [[0, 0, PI / 2], [0, 0.022, PI / 2]]), { soft: false }); plate.position.y = 0.006; town.add(plate);
  await breathe(); const ride = taxi(p, { ways, route, drive }), visit = health(p, base.images), order = market(p, base.images); await breathe();

  /* ---------- The eight names ---------- */

  // The services take turns on their own; pointing at, tapping, or tabbing to one chooses it. The names are real links
  // in the page (.nx-tags) that follow their place in 3D. Each visit starts with another service and another message.
  const layer = wrap.querySelector(".nx-tags"), tags = [...layer.children], says = tags.map((a) => a.dataset.says.split("|")), lines = tags.map((a) => a.querySelector("[data-line]")), luck = calm ? 0 : floor(Math.random() * 8), start = calm ? 0 : Math.random();
  const acts = tags.map((_, i) => ({ n: calm ? 0 : (luck + i) % 3, near: 0 })), hits = new Array(10).fill(0), title = wrap.querySelector("h1");
  let since = 0, rest = 0, next = luck, on = -1, picked = -1, held = false, finger = false, lift = 0, shown = -1, at = null, slotNow = null, hero = true, goalNow = 0;
  // The word "taps" in the headline is a key: it goes down with every service, and pressing it plays the next.
  title.addEventListener("click", (e) => { if (e.target.closest(".nx-key")) play(next); });
  function play(i) {
    if (on === i && rest < 2.5) return; const a = acts[i]; a.n = (a.n + 1) % says[i].length; lines[i].textContent = says[i][a.n]; sizes = null; on = i; rest = 0; next = (i + 1) % 8;
    tags.forEach((t, q) => t.classList.toggle("is-on", q === i)); title.classList.add("is-press"); clearTimeout(lift); lift = setTimeout(() => title.classList.remove("is-press"), 170);
  }
  tags.forEach((t, i) => {
    t.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; held = true; play(i); });
    t.addEventListener("pointerleave", () => { held = false; rest = 0; });
    t.addEventListener("pointerdown", (e) => { finger = e.pointerType !== "mouse"; });
    t.addEventListener("focus", () => { if (t.matches(":focus-visible")) { held = true; play(i); } });
    t.addEventListener("blur", () => { held = false; rest = 0; });
    // On touch screens the first tap shows the service and the second opens its page.
    t.addEventListener("click", (e) => { if (finger && picked !== i) { e.preventDefault(); picked = i; play(i); rest = -4; } finger = false; });
  });
  // Where each building is, where its name goes, and where the building stands. A small screen has no room beside the phone for every name.
  const spots = () => tags.map((t, i) => { const s = [...town.tags[i], town.feet[i]].map((v) => stage.find(town, v)); if (stage.small() && t.dataset.small) s[1] = [s[0][0] + 10, s[0][1] - 26]; return s; });
  let sizes = null, words = null; addEventListener("resize", () => { sizes = words = null; });
  // The lines of text, the buttons and the card beside the city, measured once, so an open card never lies on them.
  const beside = (home) => [...layer.closest(".nx-part").querySelectorAll("h1, .nx-hero p, .nx-btn, .nx-proof")].flatMap((e) => { if (e.matches(".nx-btn, .nx-proof")) return [e.getBoundingClientRect()]; const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; }).map((r) => [r.right - home.left, r.top - home.top, r.bottom - home.top]);
  function follow(slot) {
    const v = now.still ? 1 : clamp((since - 2.1) / 0.6) * (1 - span(goalNow, 0.002, c0 * 0.8));
    if (v !== shown) { shown = v; layer.style.opacity = v; layer.style.visibility = v < 0.05 ? "hidden" : ""; } if (v < 0.05) return;
    sizes = sizes || tags.map((t) => [t.children[1].offsetWidth, t.children[2].offsetWidth, t.children[2].offsetHeight]);
    const small = stage.small(), home = layer.getBoundingClientRect(), shift = slot.shift || 0, vw = stage.vw(), lo = max(8, slot.left - 24), hi = min(vw - 8, slot.left + slot.width + 24); if (!small && !words) words = beside(home);
    spots().forEach(([a, b, c], i) => {
      const t = tags[i], [W, w, h] = sizes[i], side = (small && t.dataset.small) || t.dataset.side, l = side === "left" ? 1 : side === "up" ? 0.5 : 0;
      // A name that would leave the window comes in along its line.
      const x = clamp(b[0], 8 + W * l, vw - 8 - W * (1 - l)), y = b[1], dx = a[0] - x, dy = a[1] - y, from = x - w * l; t.style.transform = "translate(" + (x - home.left).toFixed(1) + "px," + (y - shift - home.top).toFixed(1) + "px)";
      t.style.setProperty("--len", Math.hypot(dx, dy).toFixed(1) + "px"); t.style.setProperty("--turn", Math.atan2(dy, dx).toFixed(3) + "rad"); t.style.setProperty("--hx", (c[0] - x).toFixed(0) + "px"); t.style.setProperty("--hy", (c[1] - y).toFixed(0) + "px");
      if (i !== on) return;
      // The open card slides sideways when it would leave the free space or lie on the words. On small screens it stands below the city, always in the same place.
      const top = y - home.top - (side === "up" ? h : h / 2) - 8, free = small ? lo : words.reduce((m, [r, a, b]) => (b > top && a < top + h + 16 ? max(m, r + home.left + 12) : m), lo);
      t.style.setProperty("--slide", (small ? slot.left + (slot.width - w) / 2 - from : clamp(from, free, max(free, hi - w)) - from).toFixed(1) + "px"); if (small) t.style.setProperty("--drop", (slot.top + slot.height - 4 - y).toFixed(1) + "px");
    });
  }

  // On the way to the next product, a small name stands over the place the taxi drives to.
  const stops = [...wrap.querySelectorAll("[data-stop]")].map((e, i) => { const b = document.createElement("span"); b.className = "nx-next"; b.setAttribute("aria-hidden", "true"); b.append(document.createElement("b")); b.firstChild.textContent = e.dataset.stop; layer.parentNode.parentNode.append(b); return { b, top: town.feet[8 + i].clone().setY(i ? 0.42 : 0.5), v: -1 }; });
  function signs(slot, open, way) { const home = wrap.firstElementChild.getBoundingClientRect(); stops.forEach((s, i) => { const v = slot && !now.still ? span(way[i], 0.04, 0.2) * (1 - clamp(open * 5)) : 0; if (v !== s.v) { s.v = v; s.b.style.opacity = v.toFixed(3); } if (v) { const [x, y] = stage.find(town, s.top); s.b.style.transform = "translate(" + (x - home.left).toFixed(1) + "px," + (y - home.top).toFixed(1) + "px)"; } }); }

  // Where the phone's outline falls for this turn, so it always stands inside its place with air around it.
  const corner = new Vector3();
  function outline(open, rise) {
    let l = 9, r = -9, b = 9, t = -9;
    for (const x of [-1.03, 1.03]) for (const y of [-2.09, 2.09]) for (const z of [-0.18 - open * 1.2, 0.12 + open * 0.55 + rise * (y > 0 ? 0.7 : 0.35)]) { corner.set(x, y, z).applyEuler(body.rotation); const f = 1 + corner.z * 0.06; l = min(l, corner.x * f); r = max(r, corner.x * f); b = min(b, corner.y * f); t = max(t, corner.y * f); }
    return [(l + r) / 2, (b + t) / 2, r - l, t - b];
  }

  /* ---------- The timeline ---------- */

  const R1 = c3 - c2, R2 = c5 - c4, wide = () => { const bar = 84; return { left: 0, top: bar, width: stage.vw(), height: stage.vh() - bar - 24 }; };
  // [share of the scroll, pose, place]: 0 opening, 1 to 3 the stories, 4 the whole window.
  const keys = [[0, HOME, 0], [c0, HOME, 0], [c1, POSE.taxiA, 1], [mix(c1, c2, 0.72), POSE.taxiB, 1], [c2, POSE.taxiB, 1], [c2 + R1 * 0.34, POSE.rideA, 4], [c3 - R1 * 0.36, POSE.rideB, 4], [c3, POSE.healthA, 2], [mix(c3, c4, 0.6), POSE.healthB, 2], [c4, POSE.healthB, 2], [c4 + R2 * 0.34, POSE.rideA, 4], [c5 - R2 * 0.36, POSE.rideB, 4], [c5, POSE.marketA, 3], [mix(c5, 1, 0.6), POSE.marketB, 3], [1.01, POSE.marketB, 3]];
  const clinic = [town.spots.clinic.x, -town.spots.clinic.z], shops = [town.spots.market.x, -town.spots.market.z];
  function pinned(q) {
    const w = els.map((e) => e.getBoundingClientRect()); w.push(wide()); let i = 0; while (i < keys.length - 2 && q >= keys[i + 1][0]) i++;
    const [a, A, s] = keys[i], [b, B, u] = keys[i + 1], e = b > a ? ease(clamp((q - a) / (b - a))) : 1, up1 = span(q, c2 + R1 * 0.02, c2 + R1 * 0.36), up2 = span(q, c4 + R2 * 0.02, c4 + R2 * 0.36), down1 = span(q, c3 - R1 * 0.3, c3 - R1 * 0.04), down2 = span(q, c5 - R2 * 0.3, c5 - R2 * 0.04);
    return {
      pose: lerp(A, B, e), slot: s === u ? w[s] : between(w[s], w[u], e), rise: q < c1 ? 1 - span(q, c0, mix(c0, c1, 0.62)) : q < c3 ? up1 - down1 : q < c5 ? up2 - down2 : 0,
      taxi: q < c2 + R1 * 0.2 ? span(q, mix(c0, c1, 0.5), mix(c0, c1, 0.95)) * (1 - span(q, c2, c2 + R1 * 0.12)) : 0, health: span(q, c3 - R1 * 0.26, c3) * (1 - span(q, c4, c4 + R2 * 0.16)), market: span(q, c5 - R2 * 0.26, c5),
      t: q < c3 - R1 * 0.4 ? clamp((q - c1) / (c2 - c1)) : q < c5 - R2 * 0.4 ? clamp((q - c3) / (c4 - c3)) : clamp((q - c5) / (0.985 - c5)), go1: span(q, c2 + R1 * 0.26, c3 - R1 * 0.3), go2: span(q, c4 + R2 * 0.26, c5 - R2 * 0.3), start: span(q, c0, c1), q
    };
  }
  // Small screens: each part has its own place in the page, and its story follows that place.
  function placed(live, share) {
    const i = els.indexOf(live.el), r = live.rect, t = i ? share ?? stage.progress(r, 0.85, 0.3) : 0, name = ["", "taxi", "health", "market"][i]; if (!i) return { pose: SMALL, slot: r, rise: 1, taxi: 0, health: 0, market: 0, t: 0, go1: 0, go2: 0, start: 0, q: 0 };
    const pose = lerp(POSE[name + "A"], POSE[name + "B"], span(t, 0, 0.6)); if (i === 2) pose[8] = 5.2; if (i === 3) { pose[0] = 0.85; pose[5] = 0.98; pose[8] = 5.3; }
    return { pose, slot: r, rise: 0, taxi: i === 1 ? 1 : 0, health: i === 2 ? 1 : 0, market: i === 3 ? 1 : 0, t, go1: 0, go2: 0, start: 1, q: c1 };
  }
  return {
    group: g, size: 4.2, wide: 4.4, live: () => (wrap.classList.contains("is-pinned") ? [wrap] : els),
    after() { if (hero) follow(slotNow); else if (shown) { shown = 0; if (wrap.classList.contains("is-pinned")) { layer.style.opacity = 0; layer.style.visibility = "hidden"; } } },
    // Where each building and its name are, in hundredths of the picture's height, from its middle.
    marks: (r) => spots().map((s) => s.slice(0, 2).flatMap(([x, y]) => [+((x - r.left - r.width / 2) / r.height * 100).toFixed(1), +((y - r.top - r.height / 2) / r.height * 100).toFixed(1)])),
    tick(dt, live) {
      const box = wrap.getBoundingClientRect(), pin = wrap.classList.contains("is-pinned"), fixed = typeof this.fixed === "number" ? this.fixed : null, goal = fixed ?? (pin ? clamp(-box.top / (box.height - innerHeight)) : null);
      if (root.classList.contains("has-stage")) since += dt;
      if (goal !== null) at = at === null || now.still || fixed !== null ? goal : at + (goal - at) * min(1, dt * 5.5);
      const s = goal === null ? placed(live, this.share) : pinned(at), [x, y, rx, ry, rz, k, open, tall, broad] = s.pose, first = now.still || (this.fixed === undefined && calm) ? 1 : clamp((since - 0.45) / 2.3), rise = s.rise * (this.flat ? 0 : goal !== null && at > c1 ? 1 : first);
      if (fixed !== null) s.slot = live.rect; hero = goal === null ? live.el === els[0] : at < c1; goalNow = goal === null ? 0 : at; slotNow = s.slot;
      if (hero && !now.still && goalNow < c0 && since > 2.3) { rest += dt; if (on < 0 || (!held && rest > 3.8)) { picked = -1; play(next); } }
      acts.forEach((a, i) => { a.near += ((on === i && hero && goalNow < c0 ? 1 : 0) - a.near) * (now.still ? 1 : min(1, dt * 6)); hits[i] = a.near; });
      // The place the taxi drives to rises as it arrives, and the clinic sinks back once the taxi has left it.
      hits[8] = span(s.go1, 0.55, 0.95) * (1 - span(s.go2, 0.02, 0.3)); hits[9] = span(s.go2, 0.55, 0.95);
      // The taxi goes round the city; at the first story it hurries on to where its customer waits.
      const round = start + now.clock * 0.022, way = s.go2 > 0 || s.market > 0 ? [ways.market, s.go2] : s.go1 > 0 || s.health > 0 ? [ways.loop, mix(ways.drop, ways.clinic, s.go1)] : s.start >= 1 ? [ways.loop, ways.drop * clamp(s.t * 1.1)] : [ways.loop, now.still ? 0.03 : mix(round, Math.ceil(round), s.start)];
      drive(cab, ...way); cab.scale.setScalar(mix(0.19, 0.3, s.taxi)); lane.visible = s.health < 0.3 && s.market < 0.3 && (rise > 0.3 || s.taxi > 0 || s.start > 0); lane.position.z = 0.026; if (hero && rise < 0.6) cab.scale.multiplyScalar(max(0.001, s.taxi, span(rise, 0.3, 0.6)));
      town.step(rise, hits, dt, cab); if (on >= 0) { const f = town.feet[on], n = acts[on].near; plate.position.set(f.x, 0.012, f.z); plate.visible = n > 0.02; plate.scale.setScalar(mix(0.86, 1, ease(n))); } else plate.visible = false;
      night.material.opacity = 0.34 * rise; const name = s.market > 0.01 ? "market" : s.health > 0.01 ? "health" : "taxi", from = name === "health" ? clinic : shops;
      p.open(open); p.show(name, s[name], ...from); ride.step(s.taxi, s.t, open); visit.step(s.health, s.t, open); order.step(s.market, s.t);
      body.rotation.set(rx, ry, rz); const [cx, cy, w, h] = outline(open, rise), turned = clamp(s.health + s.market), X = x - cx * k * (1 - turned), Y = y - cy * k;
      this.at = [X, Y + (now.still ? 0 : 0.035 * sin(now.clock * 0.9))]; this.size = max(tall, h * k + 0.4); this.wide = max(broad, w * k + 0.3); this.sun = { x: X, y: Y, reach: mix(2.9, 3.9, clamp(open * 2 + turned)), from: [mix(-0.5, 0.42, s.health), 0.74, 0.84] };
      body.rotation.x += now.py * 0.1; body.rotation.y += now.px * mix(0.16, 0.34, turned); body.scale.setScalar(k);
      // The table the phone lies on: only its shadow is seen. When the phone stands up, a soft shadow on the wall takes over.
      const stand = clamp(1 + rx / 0.8); floor2.position.z = mix(-0.42, -1.5, max(stand, clamp(open * 1.6))); floor2.material.opacity = mix(0.24, 0, clamp(stand * 1.8)) * (1 - 0.5 * clamp(open)); floor2.visible = floor2.material.opacity > 0.005;
      wall.visible = stand > 0.3; wall.material.opacity = 0.34 * clamp(stand * 1.6 - 0.5); wall.position.set(mix(0.34, -0.34, s.health), -0.42, -0.9); signs(goal !== null && at > c2 && s.slot, max(s.health, s.market), [at < c3 ? s.go1 : 0, s.go2]);
      return s.slot;
    }
  };
}
