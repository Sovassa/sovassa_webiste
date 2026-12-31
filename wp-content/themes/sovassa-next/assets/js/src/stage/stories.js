/**
 * What the phone shows: a taxi ride, a doctor's visit, and one order paid to three sellers.
 * Each story returns step(on, t, e): on = how far the app is open, t = the story from 0 to 1, e = how far the phone's layers stand apart.
 */
import { CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, TubeGeometry, Vector3 } from "three";
import { make, K, M, pill, text, tick, cover, photo, now, clamp, mix, ease, span, sin, floor, max, TEAL } from "./kit.js";
import { awning, goods } from "./places.js"; import { SW, SH, CW, CH, screen, bar, panel, card } from "./phone.js";

const INK = "#0a1a30", SOFT = "#526479", SEA = "#12aeb4";
// A panel that lies over the lower part of the display.
const sheet = (h, paint) => { const o = panel(SW - 0.07, h, paint, { r: 0.25 }); o.home = -SH / 2 + 0.035 + h / 2; return o; };

export function taxi(p, { ways, route, drive }) {
  const over = sheet(1.36, (k, s, w, h) => {
    pill(k, 0, 0, w, h, 0, "#fff"); const t = [["Your taxi is 2 minutes away", "Teal taxi, KLY 7840", "Contact driver"], ["Your taxi is outside", "Look for KLY 7840", "I am in the car"], ["8 minutes to go", "Arriving on time", "Share my trip"], ["You have arrived", "Paid with Visa", "Rate your ride"]][s];
    text(k, t[0], 60, 108, 54, INK); text(k, t[1], 60, 168, 36, SOFT, 500); pill(k, 60, 206, w - 120, 14, 7, "#dfe7eb"); pill(k, 60, 206, (w - 120) * [0.12, 0.3, 0.72, 1][s], 14, 7, SEA);
    [["Standard", "$18.50"], ["Comfort", "$24.00"]].forEach((r, i) => { const b = (w - 144) / 2, x = 60 + i * (b + 24); pill(k, x, 262, b, 150, 38, i ? "#d3f6f5" : "#eef3f5"); text(k, r[0], x + 34, 328, 38, INK); text(k, r[1], x + 34, 378, 34, "#40546a", 500); });
    pill(k, 60, h - 196, w - 120, 124, 62, INK); text(k, t[2], w / 2, h - 120, 40, "#fff", 600, "center");
  }); p.skin("taxi", null, over);
  const world = new Group(), way = route(), pin = make((k) => { k.hoop(0.075, 0.013, K.teal, { y: 0.012, n: 36, m: 6 }); k.drum(0.013, 0.17, K.navy, { hole: 1, b: 0 }); k.ball(0.062, K.navy, { y: 0.2, n: 20 }); }, { soft: false }), end = ways.loop.getPointAt(ways.drop); world.rotation.x = Math.PI / 2; world.position.z = 0.03; way.position.y = 0.004; pin.position.set(end.x, 0, end.z - 0.1); world.add(way, pin); p.under.add(world);
  const cards = [card(1.56, 0.74, (k) => { pill(k, 0, 0, 900, 900, 0, "#fff"); text(k, "Driver matched", 48, 156, 82, INK); text(k, "Closest car, 0.8 miles", 48, 250, 54, SOFT, 500); }), card(1.24, 0.74, (k) => { text(k, "Paid automatically", 46, 118, 50, "#b9c8d8", 500); text(k, "$24.00", 46, 262, 128, "#fff"); }, 1)]; p.add(...cards);
  return { world, step(on, t, e, city) {
    world.visible = on > 0.02; pin.scale.setScalar(max(0.001, on)); cards.forEach((c, i) => c.pop(on > 0.96 ? (i ? span(t, 0.8, 0.9) : span(t, 0.08, 0.16) * (1 - span(t, 0.5, 0.58))) : 0));
    way.show(ways.drop * clamp(t * 1.1), ways.drop * on); over.face.paint(t < 0.2 ? 0 : t < 0.34 ? 1 : t < 0.86 ? 2 : 3);
    pin.position.y = 0.012 * sin(now.clock * 2.4); cards[0].position.set(-1.42, -0.15, 0.75 + e); cards[1].position.set(1.12, 0.5, 0.62 + e);
  } };
}

export function health(p, images) {
  let img = null, doc = null;
  const under = screen((k) => { k.fillStyle = "#f3f7f9"; k.fillRect(0, 0, CW, CH); if (img) { cover(k, img, 0, 0, CW, 960); } bar(k); }); under.paint(0); photo(images + "ind-health.webp").then((i) => { img = i; under.paint(1); });
  const over = sheet(2.2, (k, s, w, h) => {
    pill(k, 0, 0, w, h, 0, "#fff"); text(k, s ? "Booked for 10:00" : "Pick a time", 60, 122, 70, INK); text(k, "Dr. Elena Chen, video visit", 60, 188, 38, SOFT, 500);
    ["9:00", "9:30", "10:00", "11:30", "1:00", "2:30"].forEach((t, i) => { const b = (w - 120 - 40) / 3, x = 60 + (i % 3) * (b + 20), y = 250 + (i > 2 ? 150 : 0), on = s && i === 2; pill(k, x, y, b, 126, 34, on ? INK : "#eef4f6"); text(k, t, x + b / 2, y + 78, 44, on ? "#fff" : INK, 600, "center"); });
    if (s > 1) { pill(k, 60, 580, w - 120, 150, 44, "#d3f6f5"); tick(k, 140, 655, 38, INK, TEAL_TEXT); text(k, "Visit saved to your records", 204, 670, 41, INK); }
    pill(k, 60, h - 210, w - 120, 130, 65, s ? SEA : INK); text(k, s ? "Join the visit" : "Confirm", w / 2, h - 130, 44, s ? INK : "#fff", 600, "center");
  }); p.skin("health", under, over);
  const call = card(1.72, 1.62, (k, s, w, h) => { if (doc) k.drawImage(doc, 300, 490, 188, 132, 0, 0, w, w * 132 / 188); k.fillStyle = INK; k.fillRect(0, h - 200, w, 200); text(k, "Dr. Elena Chen", 54, h - 108, 60, "#fff"); text(k, "Encrypted video", 54, h - 46, 44, "#b9c8d8", 500); [30, 62, 44, 74, 36, 56].forEach((b, i) => pill(k, w - 240 + i * 32, h - 100 - b * 0.66, 13, b * 1.3, 6, "#1fd6d6")); }, 1);
  photo(images + "cases/case-healthcare.webp").then((i) => { doc = i; call.face.paint(1); });
  const beat = card(1.62, 0.96, (k) => { text(k, "Heart rate", 54, 104, 50, "#b9c8d8", 500); text(k, "72", 54, 242, 138, "#fff"); }, 1), wave = new Mesh(new TubeGeometry(new CatmullRomCurve3([[-0.72, 0], [-0.42, 0], [-0.32, 0.07], [-0.22, 0], [-0.1, 0], [0, 0.26], [0.1, -0.2], [0.18, 0], [0.42, 0], [0.5, 0.06], [0.58, 0], [0.72, 0]].map(([x, y]) => new Vector3(x, y, 0)), false, "catmullrom", 0.12), 200, 0.013, 6), new MeshBasicMaterial({ color: TEAL, toneMapped: false })), whole = wave.geometry.index.count;
  wave.position.set(0, -0.24, 0.075); beat.add(wave); p.add(call, beat);
  return { step(on, t, e) {
    call.pop(on > 0.96 ? span(t, 0.22, 0.34) : 0); beat.pop(on > 0.96 ? span(t, 0.5, 0.62) : 0); over.face.paint(t < 0.16 ? 0 : t < 0.62 ? 1 : 2);
    wave.geometry.setDrawRange(0, floor(whole * clamp(t < 0.99 ? (t - 0.5) * 4 : 1) / 36) * 36); call.position.set(1.3, 1.1, 0.75 + e * 0.6); beat.position.set(-1.05, -1.1, 0.9 + e * 0.6); call.rotation.y = beat.rotation.y = 0.08;
  } };
}
const TEAL_TEXT = "#1fd6d6";

// A small shop front: its sign says who is paid, and how much.
function stall(name, amount, i) {
  let sign; const wall = [K.navy, K.teal, K.dusk][i], g = make((k) => {
    k.box(2.0, 0.06, 0.56, K.snow, { z: 0.08, r: 0.07, b: 0.015 }); k.box(1.86, 0.98, 0.26, wall, { y: 0.06, z: -0.05, r: 0.03 }); k.box(1.94, 0.05, 0.34, K.snow, { y: 1.04, z: -0.05, r: 0.03 }); awning(k, 1.86, { y: 1.02, z: 0.08, out: 0.2, drop: 0.12, n: 13, a: i === 1 ? K.navy : K.teal });
    k.slab(1.2, 0.62, 0.03, K.snow, { x: -0.26, y: 0.13, z: 0.075, r: 0.07 });
    sign = k.sign(1.2, 0.62, (c, w, h, s) => { const u = w / 120; text(c, name, 9 * u, 20 * u, 12.5 * u, SOFT, 500); text(c, amount, 8.5 * u, 48 * u, 25 * u, INK, 600); if (s) tick(c, 107 * u, 15.5 * u, 7 * u); }, { x: -0.26, y: 0.13, z: 0.108, px: 300 });
    k.in(0.66, 0.06, 0.14, -0.25, () => [() => goods.chair(k, K.snow, K.teal), () => goods.lamp(k, 0.66), () => goods.vase(k, K.snow, 1.5)][i](), 0.92);
  }, { reach: 0.4 }); g.sign = sign; g.pop = (t) => { g.visible = t > 0.01; g.scale.setScalar(mix(0.5, 1, ease(clamp(t)))); }; return g;
}
export function market(p, images) {
  let img = null;
  const under = screen((k) => { k.fillStyle = "#fff"; k.fillRect(0, 0, CW, CH); if (img) cover(k, img, 0, 0, CW, 980); bar(k, 1); }); under.paint(0); photo(images + "ind-shop.webp").then((i) => { img = i; under.paint(1); });
  const over = sheet(2.12, (k, s, w, h) => {
    pill(k, 0, 0, w, h, 0, "#fff"); text(k, "Order 2041", 56, 104, 42, SOFT, 500); text(k, "$340.00", 52, 250, 148, INK); text(k, ["Held safely until it ships", "Split between three sellers", "Released to every seller"][s], 56, 330, 42, SOFT, 500);
    const y = 456, b = w - 112; pill(k, 56, y, b, 18, 9, "#e2e9ed"); pill(k, 56, y, b * [0.08, 0.5, 1][s], 18, 9, SEA); ["Packed", "On its way", "At the door"].forEach((t, i) => text(k, t, 56 + b * i / 2, y + 84, 36, i <= s ? INK : SOFT, 600, ["left", "center", "right"][i]));
    pill(k, 56, h - 214, b, 134, 67, INK); text(k, "Track the order", w / 2, h - 132, 44, "#fff", 600, "center");
  }); p.skin("market", under, over);
  const sellers = [["Oak and Thread", "$180.00", 1.3], ["Lumen Studio", "$96.50", 0], ["Kettle Works", "$63.50", -1.3]].map(([n, v, y], i) => {
    const c = stall(n, v, i), line = new CatmullRomCurve3([new Vector3(-0.98, y * 0.12, 0), new Vector3(-1.1, y * 0.2, 0.3), new Vector3(-1.3, y * 0.8, 0.44), new Vector3(-1.62, y, 0.46)]), t = new Mesh(new TubeGeometry(line, 80, 0.02, 8), M.teal), coin = make((k) => k.front(0, 0, -0.02, () => k.drum(0.09, 0.04, K.beam, { hole: 1, n: 28 })), { soft: false });
    c.position.set(-2.5, y - 0.52, 0.42); p.add(c, t, coin); return { c, t, coin, line, whole: t.geometry.index.count };
  });
  return { step(on, t) {
    over.face.paint(t < 0.22 ? 0 : t < 0.68 ? 1 : 2);
    sellers.forEach((s, i) => {
      const go = on > 0.96 ? span(t, 0.12 + i * 0.05, 0.32 + i * 0.05) : 0, back = on > 0.96 ? clamp((t - 0.32 - i * 0.05) * 3.2) : 0; s.t.visible = go > 0.01; s.t.geometry.setDrawRange(0, floor(s.whole * go / 48) * 48);
      s.c.pop(on > 0.96 ? span(t, 0.22 + i * 0.05, 0.36 + i * 0.05) : 0); s.c.sign.paint(t > 0.66 + i * 0.03 ? 1 : 0); s.coin.visible = go > 0.9 && back < 1; s.line.getPoint(back, s.coin.position); s.coin.rotation.y = back * 9;
    });
  } };
}
