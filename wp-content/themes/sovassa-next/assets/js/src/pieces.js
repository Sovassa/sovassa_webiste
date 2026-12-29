/**
 * Small 3D scenes, one for what each section says. This file only makes their pictures
 * (assets/images/bits/*.webp); visitors never download it. See DESIGN.md, "Section scenes".
 * SovassaPieces.names lists them. SovassaPieces.sheet(name) returns a PNG: 40 moments of a short
 * story, eight in a row. The last moment is the resting picture.
 * Materials and light match stage.js.
 */
import {
  NeutralToneMapping, BackSide, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, OrthographicCamera, SRGBColorSpace, PlaneGeometry, PMREMGenerator, Scene, Shape,
  SphereGeometry, CatmullRomCurve3, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer
} from "three";

const { PI, sin, cos, min, max } = Math;
const FRAMES = 40, COLUMNS = 8, UNIT = 280;

const canvas = document.createElement("canvas");
const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setPixelRatio(1);
gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.02;
const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 1, 40);
camera.position.z = 20;

const room = new Scene();
room.add(new Mesh(new BoxGeometry(24, 24, 24), new MeshBasicMaterial({ color: 0x7f90a0, side: BackSide })));
[[-5, 6, 9, 5, 3, 0xffffff, 7], [0, 11, 3, 16, 5, 0xffffff, 9], [-11, 2, 4, 3, 16, 0xffffff, 7], [11, 0, 1, 2.4, 16, 0xeaf6ff, 6], [3, -10, 5, 12, 2, 0xd9f7f7, 2.4], [-3, 3, 11, 5, 2.4, 0xffffff, 3]].forEach(([x, y, z, w, h, c, k]) => {
  const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
});
scene.environment = new PMREMGenerator(gl).fromScene(room, 0.02).texture;
const key = new DirectionalLight(0xffffff, 1.5); key.position.set(-4, 7, 8); scene.add(key);

const metal = (color, o) => new MeshPhysicalMaterial(Object.assign({ color, metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide }, o));
const navy = metal(0x0f2949), teal = metal(0x1fd6d6, { metalness: 0.55 }), steel = metal(0xcfd9e2, { roughness: 0.28 });
const ice = metal(0xb9e6ea, { metalness: 0.25, roughness: 0.3 });
const white = new MeshPhysicalMaterial({ color: 0xf4f8fb, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, side: DoubleSide });

const at = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const group = (...parts) => { const g = new Group(); g.add(...parts); return g; };
const cut = (shape, depth, mat, bevel = 0.05) => { const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 28 }); g.translate(0, 0, -depth / 2); return new Mesh(g, mat); };
const flat = (points) => { const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
// The same outline with every corner rounded by up to r.
function soft(points, r) {
  const s = new Shape(), n = points.length, to = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(d, l / 2.2) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  points.forEach((c, i) => { const a = to(c, points[(i + n - 1) % n], r), b = to(c, points[(i + 1) % n], r); i ? s.lineTo(...a) : s.moveTo(...a); s.quadraticCurveTo(...c, ...b); });
  s.closePath(); return s;
}
function box(w, h, r) {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.absarc(x - r, r - y, r, -PI / 2, 0); s.absarc(x - r, y - r, r, 0, PI / 2); s.absarc(r - x, y - r, r, PI / 2, PI); s.absarc(r - x, r - y, r, PI, PI * 1.5);
  return s;
}
const slab = (w, h, r, d, mat, bevel = 0.03) => cut(box(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), Math.max(0.001, d - bevel * 2), mat, bevel);
const rod = (r1, r2, h, mat) => new Mesh(new CylinderGeometry(r1, r2, h, 40), mat);
const ball = (r, mat) => new Mesh(new SphereGeometry(r, 48, 32), mat);
const bar = (r, l, mat) => new Mesh(new CapsuleGeometry(r, l, 12, 28), mat);
const spin = (points, mat) => new Mesh(new LatheGeometry(new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)), false, "catmullrom", 0.4).getPoints(70).map((p) => new Vector2(Math.max(0, p.x), p.y)), 64), mat);
const tube = (points, r, mat) => { const v = points.map((p) => new Vector3(...p)); return group(new Mesh(new TubeGeometry(new CatmullRomCurve3(v), 90, r, 20), mat), at(ball(r, mat), ...points[0]), at(ball(r, mat), ...points[points.length - 1])); };

const clamp = (v) => min(1, max(0, v));
const ease = (t) => t * t * (3 - 2 * t);
const step = (t, a, b) => ease(clamp((t - a) / (b - a)));
const pop = (t, a, b) => { const v = clamp((t - a) / (b - a)); return v === 0 ? 0.001 : 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2; };
const mix = (a, b, t) => a + (b - a) * t;
const INK = "#0a1a30", AQUA = "#1fd6d6", LINE = "#c3d0da";

/* A painted face, for words and small drawings. */
function face(w, h, paint) {
  const c = document.createElement("canvas"), px = 420; c.width = w * px; c.height = h * px;
  const k = c.getContext("2d"), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  k.scale(px, px); paint(k, w, h);
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}
const pill = (k, x, y, w, h, r, c) => { k.fillStyle = c; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); };
const words = (k, s, x, y, size, c = INK, align = "left") => { k.font = "600 " + size + "px 'Host Grotesk', sans-serif"; k.fillStyle = c; k.textAlign = align; k.textBaseline = "middle"; k.fillText(s, x, y); };
const stroke = (k, pts, w, c) => { k.strokeStyle = c; k.lineWidth = w; k.lineCap = k.lineJoin = "round"; k.beginPath(); pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); };
const tick = () => { const g = group(at(rod(0.1, 0.1, 0.05, teal), 0, 0, 0, PI / 2)), m = face(0.2, 0.2, (k) => stroke(k, [[0.058, 0.105], [0.09, 0.137], [0.146, 0.07]], 0.028, INK)); m.position.z = 0.03; g.add(m); return g; };

/* Things that stand on the ground: x to the right, z towards the viewer, y up. */
const block = (w, h, d, r, mat, bevel = 0.03) => { const m = slab(w, d, r, h, mat, bevel); m.rotation.x = -PI / 2; const g = group(m); m.position.y = h / 2; return g; };
const floor = (w, d) => at(block(w, 0.1, d, 0.24, white, 0.03), 0, -0.1);
function person(mat) { return group(spin([[0, 0], [0.13, 0.01], [0.15, 0.06], [0.135, 0.22], [0.09, 0.36], [0, 0.4]], mat), at(ball(0.095, mat === white ? teal : white), 0, 0.5)); }
function mark(mat) { return group(spin([[0, 0], [0.04, 0.08], [0.15, 0.3], [0.16, 0.42], [0.1, 0.52], [0, 0.55]], mat), at(ball(0.075, white), 0, 0.4, 0.11)); }
function walk(p, x, z, t, still) { p.position.set(x, still ? 0 : Math.abs(sin(t * PI * 9)) * 0.045, z); }
function awning(w, d, n) { const g = new Group(); for (let i = 0; i < n; i++) { const m = slab(w / n, d, 0.03, 0.05, i % 2 ? white : teal, 0.015); m.position.set((i + 0.5) * w / n - w / 2, 0, 0); g.add(m); } return g; }

/* Each scene: size of the picture in units, how it is seen (x, y, z turns), its parts, and its story from 0 to 1. */
const FRONT = [0.16, -0.42, 0.04], ABOVE = [0.56, -0.62, 0];
const pieces = {
  // Opening: "We build the apps, websites, and AI ... then bring you the people".
  website() {
    const page = group(slab(2.3, 1.7, 0.16, 0.12, white, 0.03), at(slab(2.3, 0.3, 0.14, 0.14, navy, 0.03), 0, 0.7));
    [-0.98, -0.84, -0.7].forEach((x, i) => page.add(at(ball(0.04, i ? steel : teal), x, 0.7, 0.08)));
    const hero = at(slab(1.02, 0.78, 0.09, 0.1, teal, 0.025), -0.5, 0.06, 0.1), copy = at(face(0.95, 0.42, (k) => { pill(k, 0, 0.02, 0.92, 0.13, 0.05, INK); pill(k, 0, 0.21, 0.72, 0.06, 0.03, LINE); pill(k, 0, 0.32, 0.8, 0.06, 0.03, LINE); }), 0.6, 0.22, 0.075);
    const buy = group(slab(0.72, 0.25, 0.12, 0.1, navy, 0.03), at(face(0.72, 0.25, (k) => words(k, "Buy now", 0.36, 0.13, 0.115, "#fff", "center")), 0, 0, 0.056)); buy.position.set(0.5, -0.19, 0.12);
    const cards = [-0.76, 0, 0.76].map((x) => at(group(slab(0.66, 0.36, 0.07, 0.08, ice, 0.02)), x, -0.6, 0.1));
    const hand = at(cut(soft([[-0.55, 0.9], [-0.55, -0.62], [-0.18, -0.3], [0.08, -0.9], [0.36, -0.78], [0.1, -0.2], [0.58, -0.2]], 0.1), 0.2, teal, 0.09), 0, 0, 0.36); hand.scale.setScalar(0.26);
    page.add(hero, copy, buy, hand, ...cards);
    return { size: [1, 1], view: FRONT, parts: page, play(t) { hero.scale.setScalar(pop(t, 0.02, 0.25)); copy.scale.setScalar(max(0.001, step(t, 0.15, 0.32))); buy.scale.setScalar(pop(t, 0.25, 0.42)); cards.forEach((c, i) => c.scale.setScalar(pop(t, 0.32 + i * 0.07, 0.5 + i * 0.07))); const m = step(t, 0.5, 0.78), d = step(t, 0.8, 0.86) - step(t, 0.88, 0.96); hand.position.set(mix(1.05, 0.82, m), mix(-0.85, -0.4, m), 0.34 - d * 0.1); buy.position.z = 0.12 - d * 0.06; } };
  },
  chat() {
    const say = (w, h, mat, side, paint) => { const g = group(slab(w, h, 0.2, 0.2, mat, 0.05), at(face(w, h, paint), 0, 0, 0.104)); const tail = cut(flat([[0, 0], [0.26, 0], [side > 0 ? 0.24 : 0.02, -0.2]]), 0.08, mat, 0.03); tail.position.set(side > 0 ? w / 2 - 0.5 : -w / 2 + 0.24, -h / 2 + 0.04, 0); g.add(tail); return g; };
    const ask = say(1.75, 0.56, white, -1, (k, w, h) => words(k, "Where is my order?", w / 2, h / 2, 0.162, INK, "center")), reply = say(1.75, 0.8, navy, 1, (k) => { words(k, "Arriving today,", 0.17, 0.28, 0.175, "#fff"); words(k, "before 6 pm", 0.17, 0.53, 0.175, AQUA); });
    const dots = [0, 1, 2].map((i) => at(ball(0.07, teal), 0.2 + i * 0.22, -0.52, 0.15)), ok = at(tick(), 0.98, -0.16, 0.16); ok.scale.setScalar(1.7);
    return { size: [1, 1], view: [0.12, -0.36, 0.03], parts: group(ask, reply, ok, ...dots), play(t) { const a = pop(t, 0, 0.2), b = pop(t, 0.52, 0.72); ask.position.set(-0.24, 0.5, 0); ask.scale.setScalar(a); reply.position.set(0.2, -0.45, 0.05); reply.scale.setScalar(b); dots.forEach((d, i) => { const on = t > 0.2 && t < 0.54; d.visible = on; d.position.y = -0.5 + 0.07 * sin(t * 40 - i * 1.1); }); ok.scale.setScalar(1.7 * pop(t, 0.76, 0.94)); } };
  },
  customers() {
    const way = block(2.9, 0.07, 0.5, 0.24, teal, 0.02), who = [navy, teal, white, navy, teal].map((m) => person(m)), at5 = [[1.02, 0.05], [0.55, -0.22], [0.42, 0.24], [-0.08, 0.02], [-0.55, -0.18]];
    const head = at(cut(soft([[-0.25, 0.42], [0.35, 0], [-0.25, -0.42]], 0.1), 0.04, teal, 0.02), 1.5, 0.035, 0, -PI / 2); way.position.y = -0.03;
    return { size: [1.5, 1], view: [0.5, -0.5, 0], parts: group(way, head, ...who), play(t) { who.forEach((p, i) => { const m = clamp((t - i * 0.07) / 0.68), on = step(t, i * 0.07, i * 0.07 + 0.12); walk(p, mix(-1.25, at5[i][0], ease(m)), at5[i][1], m, m >= 1); p.scale.setScalar(max(0.001, on)); }); } };
  },
  // Taxi: "One tap moves the car, the driver, and the payment", with live tracking.
  taxi() {
    const g = floor(2.6, 1.5), road = at(block(2.2, 0.03, 0.42, 0.2, navy, 0.01), 0, 0, 0.12), a = at(mark(navy), -1.0, 0, -0.42), b = at(mark(teal), 1.0, 0, -0.42), dash = [];
    for (let i = 0; i < 9; i++) { const d = at(block(0.13, 0.02, 0.05, 0.02, teal, 0.005), -0.9 + i * 0.225, 0.025, 0.12); dash.push(d); }
    const trees = [[-0.5, -0.5], [0.05, -0.56], [0.5, -0.48]].map(([x, z], i) => at(group(at(rod(0.025, 0.025, 0.14, navy), 0, 0.07), at(ball(0.12, i % 2 ? steel : teal), 0, 0.22)), x, 0, z));
    const side = (pts, d, mat, r = 0.06) => cut(soft(pts, r), d, mat, 0.03), car = group(side([[-0.5, 0.06], [-0.52, 0.22], [-0.36, 0.27], [0.3, 0.27], [0.52, 0.2], [0.52, 0.06]], 0.36, white), side([[-0.36, 0.25], [-0.24, 0.45], [0.12, 0.45], [0.3, 0.25]], 0.3, navy), at(slab(0.3, 0.03, 0.01, 0.34, white, 0.008), -0.06, 0.475), at(slab(0.2, 0.09, 0.03, 0.12, teal, 0.02), -0.06, 0.53), at(slab(0.9, 0.05, 0.015, 0.43, teal, 0.01), 0, 0.15));
    [[-0.3, 0.2], [0.3, 0.2], [-0.3, -0.2], [0.3, -0.2]].forEach(([x, z]) => car.add(at(rod(0.1, 0.1, 0.07, navy), x, 0.09, z, PI / 2), at(rod(0.045, 0.045, 0.08, steel), x, 0.09, z, PI / 2))); car.scale.setScalar(1.15);
    return { size: [1.5, 1], view: ABOVE, parts: group(g, road, a, b, car, ...dash, ...trees), play(t) { const m = step(t, 0.12, 0.8); car.position.set(mix(-0.72, 0.62, m), 0.03, 0.12); car.rotation.z = 0.05 * (step(t, 0.12, 0.24) - step(t, 0.24, 0.4)) - 0.05 * (step(t, 0.68, 0.8) - step(t, 0.8, 0.92)); dash.forEach((d) => { d.visible = d.position.x > car.position.x + 0.3; }); a.scale.setScalar(0.8); b.scale.setScalar(0.8 + 0.35 * step(t, 0.78, 0.9)); b.position.y = 0.16 * sin(PI * clamp((t - 0.78) / 0.2)); } };
  },
  // Health: "encrypted video, and find their records in one place".
  records() {
    const back = at(slab(1.75, 1.3, 0.14, 0.08, navy, 0.03), 0, 0, -0.16), tab = at(slab(0.7, 0.3, 0.1, 0.08, navy, 0.03), -0.5, 0.68, -0.16), front = group(at(slab(1.75, 1.0, 0.14, 0.08, navy, 0.03), 0, 0.5));
    const sheet = (w, paint) => group(slab(w, 1.15, 0.07, 0.04, white, 0.012), at(face(w, 1.15, paint), 0, 0, 0.024));
    const one = sheet(1.45, (k) => { words(k, "Heart rate", 0.12, 0.17, 0.14); stroke(k, [[0.12, 0.46], [0.42, 0.46], [0.52, 0.34], [0.64, 0.62], [0.76, 0.3], [0.86, 0.46], [1.3, 0.46]], 0.035, "#12b9bd"); }), two = sheet(1.45, (k) => { words(k, "Visit 10:00", 0.12, 0.17, 0.14); pill(k, 0.12, 0.33, 1.1, 0.06, 0.03, LINE); pill(k, 0.12, 0.45, 0.8, 0.06, 0.03, LINE); });
    front.position.set(0, -0.65, 0.2);
    const loop = at(new Mesh(new TorusGeometry(0.17, 0.05, 18, 40, PI), steel), 0, 0.2, 0), lock = group(slab(0.56, 0.46, 0.12, 0.2, teal, 0.05), at(rod(0.055, 0.055, 0.04, navy), 0, 0.03, 0.105, PI / 2), at(slab(0.04, 0.13, 0.015, 0.03, navy, 0.01), 0, -0.05, 0.105), loop, at(rod(0.05, 0.05, 0.14, steel), -0.17, 0.2), at(rod(0.05, 0.05, 0.14, steel), 0.17, 0.2));
    return { size: [1, 1], view: [0.2, -0.46, 0.04], parts: group(back, tab, two, one, front, lock), play(t) { const a = step(t, 0, 0.3), b = step(t, 0.14, 0.44), s = step(t, 0.5, 0.66); two.position.set(0.1, mix(1.5, 0.78, a), -0.06); one.position.set(-0.05, mix(1.4, 0.42, b), 0.04); front.rotation.x = mix(0.5, 0.1, s); lock.scale.setScalar(pop(t, 0.58, 0.76)); lock.position.set(0.42, -0.38, 0.42); loop.position.y = 0.2 + 0.07 + 0.12 * (1 - step(t, 0.82, 0.92)); } };
  },
  // Marketplace: "Payments are held in escrow and split automatically".
  escrow() {
    const base = floor(3.6, 1.6), body = at(group(at(slab(0.9, 0.95, 0.12, 0.7, navy, 0.04), 0, 0.5, -0.04), at(slab(0.72, 0.76, 0.08, 0.04, teal, 0.015), 0, 0.5, 0.31)), -1.2, 0, -0.1), door = group(at(slab(0.8, 0.85, 0.1, 0.1, navy, 0.03), 0.4, 0), at(new Mesh(new TorusGeometry(0.14, 0.03, 14, 40), steel), 0.42, 0, 0.09), at(rod(0.05, 0.05, 0.08, teal), 0.42, 0, 0.09, PI / 2), at(slab(0.3, 0.035, 0.015, 0.03, steel, 0.01), 0.42, 0, 0.09)); door.position.set(-1.6, 0.5, 0.36);
    const shops = [-0.05, 0.7, 1.45].map((x, i) => { const s = group(at(block(0.52, 0.34, 0.42, 0.05, white, 0.02), 0, 0), at(awning(0.6, 0.34, 5), 0, 0.62, 0.14, -PI / 2 + 0.42), at(rod(0.018, 0.018, 0.36, navy), -0.24, 0.48, -0.1), at(rod(0.018, 0.018, 0.36, navy), 0.24, 0.48, -0.1), at(slab(0.44, 0.4, 0.04, 0.04, i === 1 ? steel : navy, 0.015), 0, 0.5, -0.18)); s.position.set(x, 0, -0.2); return s; });
    const coin = () => group(at(rod(0.15, 0.15, 0.06, teal), 0, 0, 0, PI / 2), at(face(0.3, 0.3, (k) => words(k, "$", 0.15, 0.155, 0.2, INK, "center")), 0, 0, 0.032)), coins = [0, 1, 2].map(coin);
    return { size: [2, 1], view: [0.46, -0.42, 0], parts: group(base, body, door, ...shops, ...coins), play(t) { door.rotation.y = -1.9 * step(t, 0.04, 0.3); coins.forEach((c, i) => { const m = step(t, 0.3 + i * 0.13, 0.62 + i * 0.13), to = -0.05 + i * 0.75; c.visible = t > 0.2; c.position.set(mix(-1.2 + (i - 1) * 0.2, to, m), mix(0.42, 0.17, m) + sin(PI * m) * 0.62, mix(0.42, 0.45, m)); c.rotation.y = m * PI * 2; }); } };
  },
  // Services: "Build it. Then fill it with customers."
  shop() {
    const base = floor(3.5, 1.7), house = new Group(), wall = at(block(1.4, 0.92, 0.8, 0.06, white, 0.03), 0, 0), glass = at(slab(0.62, 0.5, 0.05, 0.05, navy, 0.015), -0.3, 0.42, 0.41), gate = at(slab(0.34, 0.66, 0.05, 0.05, teal, 0.015), 0.38, 0.34, 0.41), roof = at(awning(1.56, 0.46, 9), 0, 0.88, 0.56, -PI / 2 + 0.42);
    const sign = at(group(slab(1.02, 0.34, 0.08, 0.1, navy, 0.03), at(face(1.02, 0.34, (k) => words(k, "Now open", 0.51, 0.175, 0.17, "#fff", "center")), 0, 0, 0.056)), 0, 1.2, 0.12); house.position.set(0.85, 0, -0.25); house.add(wall, glass, gate, roof, sign);
    const goods = [-0.44, -0.3, -0.16].map((x, i) => at(slab(0.1, 0.12 + i * 0.05, 0.02, 0.04, i % 2 ? white : teal, 0.01), x, 0.28 + i * 0.025, 0.45)); house.add(...goods);
    const who = [navy, teal, navy, white, teal].map((m) => person(m)), rest = [[1.05, 0.5], [0.5, 0.62], [-0.05, 0.42], [-0.55, 0.62], [-1.1, 0.4]];
    return { size: [2, 1], view: [0.42, -0.36, 0], parts: group(base, house, ...who), play(t) { wall.scale.set(1, max(0.001, pop(t, 0, 0.18)), 1); [glass, gate, ...goods].forEach((m, i) => m.scale.setScalar(max(0.001, step(t, 0.14 + i * 0.02, 0.24 + i * 0.02)))); roof.scale.setScalar(pop(t, 0.2, 0.36)); sign.scale.setScalar(pop(t, 0.3, 0.46)); who.forEach((p, i) => { const s = 0.36 + i * 0.05, m = clamp((t - s) / (0.98 - s)); p.scale.setScalar(max(0.001, step(t, s, s + 0.1)) * 1.1); walk(p, mix(-1.5, rest[i][0], ease(m)), rest[i][1], m, m >= 1); }); } };
  },
  // How we work: "a written scope ... You approve the prototype before we build."
  scope() {
    const paper = group(slab(1.55, 2.05, 0.1, 0.06, white, 0.02), at(slab(1.7, 2.2, 0.16, 0.08, navy, 0.03), 0, 0, -0.08), at(slab(0.6, 0.2, 0.07, 0.1, teal, 0.03), 0, 1.02, 0.05));
    const print = at(face(1.55, 2.05, (k) => { words(k, "Your scope", 0.16, 0.34, 0.19); ["Pages", "Payments", "Launch date"].forEach((w, i) => words(k, w, 0.46, 0.7 + i * 0.27, 0.135)); pill(k, 0.16, 1.77, 0.95, 0.018, 0.009, INK); }), 0, 0, 0.034);
    const ticks = [0, 1, 2].map((i) => { const m = tick(); m.position.set(-0.52, 1.025 - 0.7 - i * 0.27, 0.05); return m; }), path = [[-0.55, -0.66], [-0.42, -0.46], [-0.36, -0.68], [-0.22, -0.5], [-0.14, -0.68], [0.0, -0.54], [0.12, -0.66], [0.3, -0.56]], ink = [];
    const curve = new CatmullRomCurve3(path.map(([x, y]) => new Vector3(x, y, 0.045))); for (let i = 0; i < 90; i++) ink.push(at(ball(0.02, teal), ...curve.getPoint(i / 89).toArray()));
    const pen = group(at(rod(0.055, 0.055, 0.62, navy), 0, 0.5), at(rod(0.055, 0.01, 0.16, steel), 0, 0.11), at(rod(0.058, 0.058, 0.09, teal), 0, 0.36)); pen.rotation.set(0.45, 0, -0.6);
    return { size: [1, 1], view: [0.14, -0.44, 0.06], parts: group(paper, print, pen, ...ticks, ...ink), play(t) { ticks.forEach((m, i) => m.scale.setScalar(pop(t, 0.08 + i * 0.13, 0.24 + i * 0.13))); const s = step(t, 0.54, 0.9), p = curve.getPoint(s); ink.forEach((b, i) => { b.visible = s > 0 && i / 89 <= s; }); pen.position.set(p.x + 0.14 * step(t, 0.9, 1), p.y + 0.02, 0.06 + 0.3 * (1 - step(t, 0.42, 0.54)) + 0.1 * step(t, 0.9, 1)); } };
  },
  // Founders: "the people who build and the people who market in the same room".
  room() {
    const base = floor(2.5, 1.9), w1 = at(slab(2.5, 1.15, 0.08, 0.08, white, 0.02), 0, 0.55, -0.93), w2 = at(slab(1.9, 1.15, 0.08, 0.08, steel, 0.02), 1.23, 0.55, 0, 0, PI / 2), pane = at(slab(0.7, 0.55, 0.06, 0.05, teal, 0.02), -0.62, 0.68, -0.89), plan = at(face(0.95, 0.6, (k) => { pill(k, 0, 0, 0.95, 0.6, 0.05, INK); words(k, "One plan", 0.1, 0.17, 0.14, "#fff"); pill(k, 0.1, 0.32, 0.7, 0.05, 0.025, AQUA); pill(k, 0.1, 0.43, 0.5, 0.05, 0.025, "#5b7088"); }), 0.42, 0.68, -0.88);
    const desk = group(at(block(1.7, 0.07, 0.66, 0.1, navy, 0.02), 0, 0.42)); [[-0.75, 0.24], [0.75, 0.24], [-0.75, -0.24], [0.75, -0.24]].forEach(([x, z]) => desk.add(at(rod(0.03, 0.03, 0.42, steel), x, 0.21, z)));
    const laptop = (paint) => { const lid = group(at(slab(0.54, 0.38, 0.03, 0.03, steel, 0.01), 0, 0.19), at(face(0.48, 0.32, paint), 0, 0.19, 0.018)); const g = group(block(0.54, 0.03, 0.34, 0.03, steel, 0.01), lid); lid.position.set(0, 0.02, -0.16); g.lid = lid; return g; };
    const code = laptop((k) => { pill(k, 0, 0, 0.48, 0.32, 0.02, INK); [[0.05, 0.12, AQUA], [0.09, 0.22, "#fff"], [0.09, 0.16, AQUA], [0.05, 0.2, "#fff"]].forEach(([x, w, c], i) => pill(k, x, 0.06 + i * 0.058, w, 0.026, 0.013, c)); }), chart = laptop((k) => { pill(k, 0, 0, 0.48, 0.32, 0.02, "#fff"); [0.07, 0.12, 0.17, 0.23].forEach((h, i) => pill(k, 0.06 + i * 0.097, 0.29 - h, 0.065, h, 0.015, i === 3 ? "#12b9bd" : INK)); });
    code.position.set(-0.42, 0.49, 0.02); chart.position.set(0.42, 0.49, 0.02);
    const a = person(navy), b = person(teal); [a, b].forEach((p) => p.scale.setScalar(1.35));
    const glow = at(tick(), 0.86, 0.95, -0.84); 
    return { size: [1.25, 1], view: [0.42, -0.5, 0], parts: group(base, w1, w2, pane, plan, desk, code, chart, a, b, glow), play(t) { const m = step(t, 0, 0.5); walk(a, mix(-1.05, -0.42, m), mix(0.8, 0.62, m), m, m >= 1); walk(b, mix(1.0, 0.42, m), mix(0.8, 0.62, m), m, m >= 1); [code, chart].forEach((l, i) => { l.lid.rotation.x = mix(PI / 2, -0.25, step(t, 0.42 + i * 0.1, 0.68 + i * 0.1)); }); glow.scale.setScalar(1.7 * pop(t, 0.8, 0.98)); } };
  },
  // Questions: what it costs, how long it takes, who owns it.
  answers() {
    const tray = group(at(block(1.7, 0.06, 0.95, 0.08, navy, 0.02), 0, 0), at(slab(1.7, 0.55, 0.08, 0.08, navy, 0.03), 0, 0.3, 0.44), at(slab(1.7, 0.75, 0.08, 0.08, navy, 0.03), 0, 0.38, -0.44), at(slab(0.92, 0.55, 0.08, 0.08, navy, 0.03), -0.82, 0.3, 0, 0, PI / 2), at(slab(0.92, 0.55, 0.08, 0.08, navy, 0.03), 0.82, 0.3, 0, 0, PI / 2), at(face(1.2, 0.34, (k) => { pill(k, 0, 0, 1.2, 0.34, 0.08, AQUA); words(k, "Answers", 0.6, 0.175, 0.19, INK, "center"); }), 0, 0.3, 0.485));
    const cards = [["What it costs", 0.24, white], ["How long it takes", -0.02, ice], ["Who owns it", -0.28, teal]].map(([w, z, mat]) => { const g = group(slab(1.48, 0.95, 0.09, 0.05, mat, 0.015), at(face(1.48, 0.95, (k) => { words(k, w, 0.1, 0.18, 0.158); }), 0, 0, 0.028)); g.z = z; return g; });
    return { size: [1, 1], view: [0.3, -0.42, 0], parts: group(tray, ...cards), play(t) { cards.forEach((c, i) => { const m = step(t, 0.08 + (2 - i) * 0.2, 0.42 + (2 - i) * 0.2); c.position.set(0, mix(0.32, 0.58 + i * 0.36, m) + 0.08 * sin(PI * m), c.z); c.rotation.x = -0.08; }); } };
  },
  // Contact: "A few lines are enough. We reply with a clear next step and a written estimate."
  estimate() {
    const w = 1.9, h = 1.2, back = at(slab(w, h, 0.09, 0.06, teal, 0.02), 0, 0, -0.1), front = cut(soft([[-w / 2, h / 2 - 0.04], [0, -0.08], [w / 2, h / 2 - 0.04], [w / 2, -h / 2], [-w / 2, -h / 2]], 0.08), 0.03, navy, 0.015), lid = group(cut(soft([[-w / 2 + 0.02, 0], [w / 2 - 0.02, 0], [0, 0.68]], 0.1), 0.02, navy, 0.015)); front.position.z = 0.12; lid.position.set(0, h / 2 - 0.03, -0.06);
    const sheet = group(slab(1.6, 1.35, 0.08, 0.04, white, 0.012), at(face(1.6, 1.35, (k) => { words(k, "Your estimate", 0.13, 0.2, 0.15); pill(k, 0.13, 0.34, 1.3, 0.1, 0.05, "#d8e4ea"); pill(k, 0.5, 0.34, 0.55, 0.1, 0.05, AQUA); words(k, "Next step", 0.13, 0.64, 0.15); pill(k, 0.13, 0.78, 0.95, 0.07, 0.035, LINE); }), 0, 0, 0.024));
    const ok = tick(); ok.scale.setScalar(1.5);
    return { size: [1, 1], view: [0.16, -0.42, 0.05], parts: group(back, lid, sheet, front, ok), play(t) { lid.rotation.x = mix(PI - 0.06, -0.2, step(t, 0.05, 0.35)); lid.position.z = mix(0.17, -0.1, step(t, 0.05, 0.35)); sheet.position.set(0, mix(-0.02, 0.62, step(t, 0.32, 0.78)), 0.02); sheet.visible = t > 0.03; ok.scale.setScalar(1.6 * pop(t, 0.8, 0.98)); ok.position.set(0.78, 1.15, 0.12); } };
  },
  // ---- Services ----
  // Mobile apps: "One product, two platforms", through "the first store release".
  phones() {
    const phone = (mat) => group(slab(0.98, 1.95, 0.2, 0.14, mat, 0.04), at(face(0.86, 1.83, (k) => { pill(k, 0, 0, 0.86, 1.83, 0.14, "#f4f8fb"); pill(k, 0.3, 0.07, 0.26, 0.06, 0.03, INK); }), 0, 0, 0.074));
    const app = () => [at(slab(0.7, 0.5, 0.08, 0.06, teal, 0.02), 0, 0.45, 0.12), at(slab(0.7, 0.2, 0.07, 0.05, navy, 0.02), 0, 0.02, 0.12), at(slab(0.7, 0.2, 0.07, 0.05, ice, 0.02), 0, -0.24, 0.12), at(slab(0.7, 0.22, 0.1, 0.07, teal, 0.025), 0, -0.62, 0.13)];
    const a = phone(navy), b = phone(steel), one = app(), two = app(); a.add(...one); b.add(...two); a.position.x = -0.58; b.position.set(0.58, -0.12, 0.1); const ok = at(tick(), 1.0, 0.86, 0.3);
    return { size: [1, 1], view: [0.14, -0.42, 0.05], parts: group(a, b, ok), play(t) { one.forEach((m, i) => { const v = pop(t, 0.05 + i * 0.13, 0.25 + i * 0.13); m.scale.setScalar(v); two[i].scale.setScalar(pop(t, 0.12 + i * 0.13, 0.32 + i * 0.13)); }); ok.scale.setScalar(2 * pop(t, 0.8, 0.97)); } };
  },
  // AI: "a repeated handoff turned into a workflow, with a person still checking".
  handoff() {
    const belt = at(block(3.1, 0.16, 0.62, 0.3, navy, 0.05), 0, 0), lines = Array.from({ length: 9 }, () => at(block(0.03, 0.02, 0.5, 0.01, steel, 0.005), 0, 0.155)), gate = group(at(block(0.62, 0.98, 0.94, 0.12, teal, 0.05), 0, 0), at(slab(0.44, 0.3, 0.08, 0.04, navy, 0.02), 0, 0.68, 0.48), at(face(0.4, 0.26, (k) => words(k, "AI", 0.2, 0.135, 0.2, AQUA, "center")), 0, 0.68, 0.506)); gate.position.set(-0.15, 0.02, 0);
    const mail = [0, 1, 2].map(() => { const raw = group(slab(0.42, 0.3, 0.04, 0.05, white, 0.015), at(face(0.42, 0.3, (k) => stroke(k, [[0.04, 0.05], [0.21, 0.18], [0.38, 0.05]], 0.022, INK)), 0, 0, 0.03)), ok = at(tick(), 0.19, 0.14, 0.05); const g = group(raw, ok); g.ok = ok; return g; });
    const who = at(person(navy), 1.22, 0.0, 0.56); who.scale.setScalar(1.5);
    return { size: [1.5, 1], view: [0.4, -0.42, 0], parts: group(belt, gate, who, ...mail, ...lines), play(t) { lines.forEach((l, i) => { l.position.x = -1.3 + ((i * 0.29 + t * 1.16) % 2.61); }); mail.forEach((m, i) => { const x = mix(-1.35 - i * 0.62, 1.15 - i * 0.62, t) + (i === 2 ? 0.02 : 0); m.position.set(max(-1.4, x), 0.36, 0.12); m.scale.setScalar(max(0.001, clamp((x + 1.5) / 0.2)) * 1.1); m.ok.scale.setScalar(max(0.001, step(x, 0.3, 0.55)) * 1.1); }); who.rotation.x = 0.16 * sin(PI * clamp((t - 0.7) / 0.25)); } };
  },
  // Design: the wireframe becomes the screen.
  wireframe() {
    const back = slab(2.1, 1.6, 0.14, 0.1, white, 0.03), sketch = at(face(2.1, 1.6, (k) => { k.setLineDash([0.05, 0.05]); [[0.14, 0.14, 1.05, 0.78], [1.32, 0.2, 0.62, 0.2], [1.32, 0.62, 0.62, 0.26], [0.14, 1.08, 0.54, 0.36], [0.78, 1.08, 0.54, 0.36], [1.42, 1.08, 0.54, 0.36]].forEach(([x, y, w, h]) => { k.strokeStyle = "#7f93a6"; k.lineWidth = 0.018; k.beginPath(); k.roundRect(x, y, w, h, 0.06); k.stroke(); }); k.setLineDash([]); }), 0, 0, 0.055);
    const parts = [[-0.385, 0.27, 1.05, 0.78, teal], [0.58, 0.5, 0.62, 0.2, navy], [0.58, 0.05, 0.62, 0.26, navy], [-0.64, -0.46, 0.54, 0.36, ice], [0, -0.46, 0.54, 0.36, ice], [0.64, -0.46, 0.54, 0.36, ice]].map(([x, y, w, h, m]) => at(slab(w, h, 0.07, 0.09, m, 0.025), x, y, 0.1));
    const pen = group(at(rod(0.075, 0.075, 0.8, teal), 0, 0.62), at(rod(0.075, 0.012, 0.2, white), 0, 0.12), at(rod(0.079, 0.079, 0.1, navy), 0, 1.0)); pen.rotation.set(0.5, 0, -0.6);
    return { size: [1, 1], view: FRONT, parts: group(back, sketch, pen, ...parts), play(t) { parts.forEach((m, i) => m.scale.setScalar(pop(t, 0.1 + i * 0.12, 0.28 + i * 0.12))); const n = min(5, t * 6.2), i = Math.floor(n), a = parts[i].position, b = parts[min(5, i + 1)].position, m = ease(n - i); pen.position.set(mix(a.x, b.x, m) + 0.1, mix(a.y, b.y, m), 0.2 + 0.16 * sin(PI * m)); } };
  },
  // SEO: the words a buyer types, and the page that answers them.
  search() {
    const field = group(slab(2.3, 0.5, 0.24, 0.16, white, 0.05), at(new Mesh(new TorusGeometry(0.095, 0.026, 14, 36), teal), -0.9, 0.02, 0.1), at(bar(0.026, 0.09, teal), -0.8, -0.085, 0.1, 0, 0, 0.8)), typed = "dentist open today".split("").map((_, i, s) => at(face(1.6, 0.4, (k) => words(k, s.slice(0, i + 1).join(""), 0.02, 0.2, 0.18)), 0.16, 0, 0.085)); field.add(...typed); field.position.y = 0.72;
    const page = (mat, title, good) => group(slab(2.1, 0.56, 0.12, 0.1, mat, 0.03), at(face(2.1, 0.56, (k) => { if (good) { words(k, title, 0.16, 0.2, 0.165, "#fff"); words(k, "The page that answers", 0.16, 0.39, 0.115, AQUA); } else { pill(k, 0.16, 0.14, 1.0, 0.09, 0.045, "#b4c3ce"); pill(k, 0.16, 0.32, 1.5, 0.06, 0.03, "#ccd8e0"); } }), 0, 0, 0.055));
    const hit = page(navy, "Open today until 7", true), other = page(white), lens = group(new Mesh(new TorusGeometry(0.3, 0.06, 20, 60), teal), at(bar(0.065, 0.36, navy), 0.42, -0.42, 0, 0, 0, PI / 4));
    return { size: [1, 1], view: [0.12, -0.36, 0.03], parts: group(field, hit, other, lens), play(t) { const n = Math.floor(clamp(t / 0.42) * 18) - 1; typed.forEach((f, i) => { f.visible = i === max(0, n) && t > 0.01; }); hit.scale.setScalar(pop(t, 0.5, 0.68)); hit.position.set(0, 0.04, 0.16 * step(t, 0.7, 0.86)); other.scale.setScalar(pop(t, 0.44, 0.6)); other.position.set(0, -0.62, 0); const m = step(t, 0.55, 0.9); lens.position.set(mix(0.2, 0.86, m), mix(-1.0, -0.12, m), 0.42); } };
  },
  // Digital marketing: channels "planned as one system", all leading to one page.
  channels() {
    const base = floor(2.7, 2.0), page = group(at(block(0.9, 0.12, 0.72, 0.1, navy, 0.03), 0, 0), at(slab(0.86, 0.66, 0.07, 0.07, navy, 0.025), 0, 0.46, -0.1), at(slab(0.74, 0.2, 0.05, 0.05, teal, 0.015), 0, 0.58, -0.05), at(slab(0.74, 0.18, 0.05, 0.05, white, 0.015), 0, 0.33, -0.05));
    const spots = [[-1.02, -0.62, "Search"], [1.02, -0.62, "Social"], [-1.02, 0.66, "Ads"], [1.02, 0.66, "Email"]], tiles = spots.map(([x, z, w], i) => at(group(block(0.6, 0.14, 0.42, 0.1, i % 3 ? navy : teal, 0.03), at(face(0.6, 0.42, (k) => words(k, w, 0.3, 0.215, 0.145, i % 3 ? "#fff" : INK, "center")), 0, 0.145, 0, -PI / 2)), x, 0, z)), ways = [], runs = [];
    spots.forEach(([x, z], j) => { const a = new Vector3(x * 0.68, 0.03, z * 0.8), b = new Vector3(x * 0.36, 0.03, z * 0.42); ways.push(tube([a.toArray(), a.clone().lerp(b, 0.5).toArray(), b.toArray()], 0.028, teal)); for (let q = 0; q < 2; q++) { const m = ball(0.065, white); m.way = [a, b, j * 0.05 + q * 0.4]; runs.push(m); } });
    return { size: [1.25, 1], view: [0.72, -0.36, 0], parts: group(base, page, ...tiles, ...ways, ...runs), play(t) { tiles.forEach((m, i) => m.scale.setScalar(pop(t, i * 0.06, 0.18 + i * 0.06))); ways.forEach((m) => { m.visible = t > 0.24; }); runs.forEach((m) => { const v = clamp((t - 0.26 - m.way[2] * 0.7) / 0.3); m.visible = v > 0 && v < 1; m.position.lerpVectors(m.way[0], m.way[1], ease(v)); m.position.y = 0.1; }); page.scale.setScalar(1 + 0.05 * Math.abs(sin(clamp((t - 0.5) / 0.45) * PI * 2))); } };
  },
  // Social media: "a month does not start from a blank post".
  month() {
    const board = group(slab(2.1, 1.75, 0.14, 0.1, white, 0.03), at(slab(2.1, 0.36, 0.13, 0.14, navy, 0.03), 0, 0.72, 0.01), at(face(2.1, 0.36, (k) => words(k, "This month", 0.18, 0.185, 0.17, "#fff")), 0, 0.72, 0.084)), posts = [];
    [-0.75, -0.25, 0.25, 0.75].forEach((x, i) => [0.3, -0.15, -0.6].forEach((y, j) => { const kind = (i + j * 2) % 3, m = group(slab(0.42, 0.36, 0.07, 0.08, [teal, ice, navy][kind], 0.022)), f = at(face(0.42, 0.36, (k) => { const c = kind === 2 ? "#fff" : INK; if (kind === 0) { stroke(k, [[0.1, 0.26], [0.18, 0.15], [0.25, 0.22], [0.32, 0.11]], 0.028, c); } else if (kind === 1) { pill(k, 0.08, 0.1, 0.26, 0.04, 0.02, c); pill(k, 0.08, 0.18, 0.26, 0.04, 0.02, c); pill(k, 0.08, 0.26, 0.15, 0.04, 0.02, c); } else { k.fillStyle = AQUA; k.beginPath(); k.moveTo(0.16, 0.09); k.lineTo(0.29, 0.18); k.lineTo(0.16, 0.27); k.fill(); } }), 0, 0, 0.044); m.add(f); m.position.set(x, y, 0.1); m.n = i + j * 4; posts.push(m); }));
    return { size: [1, 1], view: FRONT, parts: group(board, ...posts), play(t) { posts.forEach((m) => { const s = 0.05 + m.n * 0.062; m.scale.setScalar(pop(t, s, s + 0.18)); m.position.z = 0.1 + 0.5 * (1 - step(t, s, s + 0.16)); }); } };
  },
  // Google Ads: "the query, the ad, and the landing page describe the same offer".
  offer() {
    const sheet = (h, name, mat, dark) => group(slab(0.95, h, 0.1, 0.09, mat, 0.03), at(face(0.95, h, (k) => { words(k, name, 0.475, 0.17, 0.14, dark ? "#fff" : INK, "center"); }), 0, 0, 0.05)), mug = () => group(rod(0.17, 0.15, 0.36, teal), at(new Mesh(new TorusGeometry(0.1, 0.032, 14, 36), teal), 0.19, 0.01), at(rod(0.145, 0.145, 0.01, navy), 0, 0.18)), cards = [sheet(1.15, "Search", white), sheet(1.15, "Ad", navy, true), sheet(1.15, "Page", white)], mugs = cards.map(() => mug());
    cards.forEach((c, i) => { c.position.set((i - 1) * 1.12, 0, 0); mugs[i].position.set(-0.03, -0.14, 0.2); mugs[i].scale.setScalar(1); c.add(mugs[i]); });
    const links = [-0.56, 0.56].map((x) => at(rod(0.035, 0.035, 0.24, teal), x, -0.1, 0, 0, 0, PI / 2)), ok = at(tick(), 1.55, 0.52, 0.14);
    return { size: [1.75, 1], view: [0.16, -0.36, 0.03], parts: group(...cards, ...links, ok), play(t) { cards.forEach((c, i) => { c.scale.setScalar(pop(t, i * 0.24, 0.2 + i * 0.24)); mugs[i].scale.setScalar(pop(t, 0.12 + i * 0.24, 0.32 + i * 0.24)); }); links.forEach((l, i) => l.scale.setScalar(max(0.001, step(t, 0.3 + i * 0.24, 0.42 + i * 0.24)))); ok.scale.setScalar(1.6 * pop(t, 0.8, 0.97)); } };
  },
  // Content and insights: a buyer's question becomes an article.
  article() {
    const sheet = group(slab(1.6, 2.0, 0.1, 0.07, white, 0.02), at(face(1.6, 2.0, (k) => { words(k, "What should", 0.15, 0.24, 0.185); words(k, "it cost?", 0.15, 0.46, 0.185); }), 0, 0, 0.039)), pic = at(slab(1.3, 0.42, 0.08, 0.06, teal, 0.02), 0, 0.14, 0.05), rows = [1.3, 1.3, 1.3, 0.8].map((w, i) => { const m = at(slab(w, 0.075, 0.035, 0.03, i ? ice : navy, 0.01), -0.65, -0.24 - i * 0.17, 0.045); m.geometry.translate(w / 2, 0, 0); return m; });
    const pen = group(at(rod(0.06, 0.06, 0.66, navy), 0, 0.52), at(rod(0.06, 0.01, 0.17, steel), 0, 0.11), at(rod(0.063, 0.063, 0.09, teal), 0, 0.4)); pen.rotation.set(0.45, 0, -0.6);
    return { size: [1, 1], view: [0.14, -0.44, 0.06], parts: group(sheet, pic, pen, ...rows), play(t) { pic.scale.setScalar(pop(t, 0.04, 0.24)); rows.forEach((r, i) => r.scale.set(max(0.001, step(t, 0.22 + i * 0.17, 0.39 + i * 0.17)), 1, 1)); const n = clamp((t - 0.22) / 0.68) * 4, i = min(3, Math.floor(n)); pen.position.set(-0.62 + [1.3, 1.3, 1.3, 0.8][i] * clamp(n - i), -0.24 - i * 0.17, 0.09); } };
  },
  // Web applications, dashboards, reporting.
  dashboard() {
    const frame = group(slab(2.3, 1.6, 0.14, 0.12, navy, 0.03), at(slab(2.14, 1.44, 0.09, 0.04, white, 0.01), 0, 0, 0.06)), side = at(slab(0.36, 1.28, 0.08, 0.06, teal, 0.02), -0.8, 0, 0.1), bars = [0.24, 0.38, 0.32, 0.5, 0.62].map((h, i) => { const m = at(slab(0.17, h, 0.05, 0.12, i === 4 ? teal : navy, 0.02), -0.36 + i * 0.25, -0.58, 0.13); m.geometry.translate(0, h / 2, 0); return m; }), ring = at(new Mesh(new TorusGeometry(0.17, 0.055, 18, 60, PI * 1.5), teal), 0.7, 0.42, 0.13), line = at(slab(0.8, 0.12, 0.05, 0.05, ice, 0.015), -0.08, 0.5, 0.1);
    return { size: [1.25, 1], view: FRONT, parts: group(frame, side, ring, line, ...bars), play(t) { side.scale.setScalar(pop(t, 0, 0.2)); line.scale.setScalar(pop(t, 0.12, 0.3)); bars.forEach((b, i) => b.scale.set(1, max(0.001, pop(t, 0.25 + i * 0.1, 0.5 + i * 0.1)), 1)); ring.scale.setScalar(pop(t, 0.2, 0.4)); ring.rotation.z = PI * 2 * step(t, 0.2, 0.9); } };
  },
  // How an engagement moves: four steps, one after another.
  route() {
    const base = floor(3.3, 1.2), stones = [-1.2, -0.4, 0.4, 1.2].map((x, i) => at(group(at(rod(0.27, 0.29, 0.12, navy), 0, 0.06), at(face(0.4, 0.4, (k) => words(k, String(i + 1), 0.2, 0.21, 0.26, "#fff", "center")), 0, 0.123, 0, -PI / 2)), x, 0, i % 2 ? -0.2 : 0.2)), lit = stones.map((s) => at(rod(0.275, 0.295, 0.121, teal), s.position.x, 0.06, s.position.z)), nums = stones.map((s, i) => at(face(0.4, 0.4, (k) => words(k, String(i + 1), 0.2, 0.21, 0.26, INK, "center")), s.position.x, 0.126, s.position.z, -PI / 2));
    const flag = at(group(at(rod(0.02, 0.02, 0.8, steel), 0, 0.4), at(slab(0.4, 0.26, 0.04, 0.04, teal, 0.012), 0.2, 0.67)), 1.38, 0.1, -0.36), who = person(navy); who.scale.setScalar(1.25);
    return { size: [2, 1], view: [0.62, -0.3, 0], parts: group(base, ...stones, ...lit, ...nums, flag, who), play(t) { const n = clamp((t - 0.05) / 0.78) * 3, i = min(2, Math.floor(n)), m = ease(clamp((n - i) / 0.75)), a = stones[i].position, b = stones[i + 1].position; who.position.set(mix(a.x, b.x, m), 0.12 + 0.3 * sin(PI * m), mix(a.z, b.z, m)); lit.forEach((l, q) => { l.visible = nums[q].visible = n >= q - 0.25; }); flag.scale.set(1, max(0.001, pop(t, 0.8, 0.98)), 1); } };
  },
  // ---- Industries ----
  // Ecommerce: "the offer matches the shelf".
  shelf() {
    const back = group(at(slab(2.0, 1.75, 0.08, 0.08, navy, 0.03), 0, 0.85, -0.3)); [0, 0.82].forEach((y) => back.add(at(block(2.0, 0.08, 0.6, 0.05, white, 0.02), 0, y)));
    const jar = (m, h = 0.4) => group(at(rod(0.16, 0.16, h, m), 0, h / 2), at(rod(0.12, 0.12, 0.08, navy), 0, h + 0.04)), pack = (m) => block(0.36, 0.5, 0.26, 0.05, m, 0.025), goods = [[pack(teal), -0.68, 0.9], [jar(white), -0.2, 0.9], [jar(teal, 0.3), 0.26, 0.9], [pack(white), 0.7, 0.9], [jar(teal), -0.68, 0.08], [pack(white), -0.2, 0.08], [pack(teal), 0.28, 0.08], [jar(white, 0.3), 0.7, 0.08]].map(([m, x, y]) => at(m, x, y, 0.05));
    const tag = group(slab(0.86, 0.36, 0.1, 0.07, teal, 0.025), at(face(0.86, 0.36, (k) => words(k, "In the ad", 0.43, 0.185, 0.15, INK, "center")), 0, 0, 0.038));
    return { size: [1, 1], view: [0.22, -0.42, 0.02], parts: group(back, tag, ...goods), play(t) { goods.forEach((g, i) => { const s = i * 0.07; g.scale.setScalar(pop(t, s, s + 0.2)); }); goods[6].position.z = 0.05 + 0.32 * step(t, 0.72, 0.88); tag.position.set(0.3, 0.02, 0.62); tag.scale.setScalar(pop(t, 0.78, 0.96)); } };
  },
  // Healthcare: "separate paths for patients and referrers".
  paths() {
    const base = floor(2.5, 1.5), post = at(rod(0.05, 0.05, 1.5, navy), 0, 0.75, -0.2), sign = (w, mat, dir, c) => { const o = soft(dir > 0 ? [[-0.6, 0.17], [0.5, 0.17], [0.74, 0], [0.5, -0.17], [-0.6, -0.17]] : [[0.6, 0.17], [-0.5, 0.17], [-0.74, 0], [-0.5, -0.17], [0.6, -0.17]], 0.05); return group(cut(o, 0.06, mat, 0.02), at(face(1.2, 0.34, (k) => words(k, w, 0.6, 0.175, 0.16, c, "center")), 0, 0, 0.056)); }, one = sign("Patients", teal, -1, INK), two = sign("Referrers", navy, 1, "#fff");
    const cross = at(group(slab(0.3, 0.1, 0.03, 0.1, teal, 0.02), slab(0.1, 0.3, 0.03, 0.1, teal, 0.02)), 0, 1.68, -0.2), a = person(teal), b = person(navy), ways = [at(block(1.0, 0.02, 0.34, 0.16, teal, 0.008), -0.66, 0, 0.3, 0, 0.16), at(block(1.0, 0.02, 0.34, 0.16, navy, 0.008), 0.66, 0, 0.3, 0, -0.16)];
    return { size: [1.25, 1], view: [0.36, -0.3, 0], parts: group(base, post, one, two, cross, a, b, ...ways), play(t) { one.position.set(-0.16, 1.3, -0.1); two.position.set(0.16, 0.9, -0.1); one.rotation.y = (1 - step(t, 0.04, 0.34)) * 1.5; two.rotation.y = -(1 - step(t, 0.14, 0.44)) * 1.5; cross.rotation.y = PI * 2 * step(t, 0, 0.5); const m = clamp((t - 0.36) / 0.58); a.scale.setScalar(1.2); b.scale.setScalar(1.2); walk(a, mix(-0.12, -0.92, ease(m)), mix(0.55, 0.36, m), m, m <= 0 || m >= 1); walk(b, mix(0.18, 0.92, ease(m)), mix(0.55, 0.36, m), m, m <= 0 || m >= 1); } };
  },
  // Education: help "someone choose a program".
  programs() {
    const book = (w, mat, name, c, y) => { const g = group(at(block(w, 0.3, 1.0, 0.05, mat, 0.03), 0, 0), at(block(w - 0.1, 0.2, 0.98, 0.02, white, 0.01), 0.07, 0.05, 0), at(face(w, 0.3, (k) => words(k, name, 0.14, 0.155, 0.155, c)), 0, 0.15, 0.506)); g.y = y; return g; }, books = [book(1.9, navy, "Design", "#fff", 0), book(1.75, teal, "Business", INK, 0.31), book(1.85, navy, "Nursing", "#fff", 0.62)];
    const cap = group(at(rod(0.3, 0.34, 0.2, navy), 0, 0.1), at(block(1.0, 0.06, 1.0, 0.04, navy, 0.02), 0, 0.2, 0, 0, PI / 4), at(ball(0.05, teal), 0, 0.28), at(rod(0.018, 0.018, 0.5, teal), 0.25, 0.275, 0.14, 0, 0.5, PI / 2), at(rod(0.018, 0.045, 0.3, teal), 0.48, 0.13, 0.26));
    return { size: [1, 1], view: [0.34, -0.42, 0], parts: group(...books, cap), play(t) { books.forEach((b, i) => { const v = step(t, i * 0.14, 0.24 + i * 0.14); b.scale.setScalar(max(0.001, v)); b.position.set(i === 1 ? 0.28 * step(t, 0.52, 0.72) : 0, b.y + (1 - v) * 0.5, 0); b.rotation.y = [0.05, -0.05, 0.08][i]; }); const c = step(t, 0.62, 0.86); cap.scale.setScalar(max(0.001, step(t, 0.56, 0.68))); cap.position.set(0, 0.93 + (1 - c) * 0.7 + 0.05 * sin(PI * clamp((t - 0.86) / 0.12)), 0); cap.rotation.y = (1 - c) * 2; } };
  },
  // Real estate: "listings that can be compared".
  listings() {
    const base = floor(2.9, 1.7), home = (wall, roof) => { const r = cut(soft([[-0.52, 0], [0.52, 0], [0, 0.42]], 0.05), 0.72, roof, 0.03); return group(at(block(0.84, 0.56, 0.66, 0.04, wall, 0.02), 0, 0), at(r, 0, 0.58), at(slab(0.18, 0.34, 0.03, 0.03, roof, 0.01), -0.2, 0.17, 0.34), at(slab(0.24, 0.2, 0.03, 0.03, roof, 0.01), 0.2, 0.32, 0.34)); }, a = at(home(white, navy), -0.75, 0, -0.35), b = at(home(white, teal), 0.75, 0, -0.35);
    const card = (rows) => group(slab(1.05, 0.62, 0.08, 0.06, navy, 0.02), at(face(1.05, 0.62, (k) => rows.forEach((r, i) => { words(k, r, 0.14, 0.15 + i * 0.165, 0.125, i ? "#fff" : AQUA); })), 0, 0, 0.034)), one = at(card(["3 beds", "Garden", "Near school"]), -0.75, 0.33, 0.62, -0.2), two = at(card(["2 beds", "Balcony", "Near station"]), 0.75, 0.33, 0.62, -0.2);
    return { size: [1.5, 1], view: [0.4, -0.34, 0], parts: group(base, a, b, one, two), play(t) { a.scale.set(1, max(0.001, pop(t, 0, 0.24)), 1); b.scale.set(1, max(0.001, pop(t, 0.14, 0.38)), 1); one.scale.setScalar(pop(t, 0.4, 0.62)); two.scale.setScalar(pop(t, 0.58, 0.8)); a.position.y = 0.12 * sin(PI * clamp((t - 0.62) / 0.16)); b.position.y = 0.12 * sin(PI * clamp((t - 0.8) / 0.18)); } };
  },
  // Fintech: "before someone shares money, the page says what they receive", with fees in plain words.
  fees() {
    const slot = group(at(block(1.5, 0.44, 0.6, 0.14, navy, 0.05), 0, 0), at(block(1.2, 0.03, 0.14, 0.05, teal, 0.01), 0, 0.43)), bill = group(slab(1.06, 1.3, 0.05, 0.04, white, 0.012), at(face(1.06, 1.3, (k) => { [["You send", "$100"], ["Fee", "$1"], ["They get", "$99"]].forEach(([a, b], i) => { words(k, a, 0.1, 0.2 + i * 0.27, 0.12); words(k, b, 0.96, 0.2 + i * 0.27, 0.13, i === 2 ? "#0b8f94" : INK, "right"); }); }), 0, 0, 0.024));
    const card = group(slab(0.98, 0.62, 0.08, 0.05, teal, 0.018), at(slab(0.98, 0.11, 0.01, 0.052, navy, 0.004), 0, 0.14), at(slab(0.18, 0.13, 0.03, 0.02, steel, 0.008), -0.3, -0.1, 0.028)), hide = group(bill);
    return { size: [1, 1], view: [0.3, -0.42, 0], parts: group(slot, hide, card), play(t) { const c = step(t, 0, 0.26); card.position.set(mix(1.5, 0.72, c), mix(0.7, 0.34, c), 0.52); card.rotation.set(-0.1, 0, mix(0.6, 0.12, c)); bill.scale.set(1, max(0.02, step(t, 0.28, 0.9)), 1); bill.position.set(-0.05, 0.44 + 0.65 * bill.scale.y, 0); } };
  },
  // SaaS and software: the website and the product show the same thing.
  match() {
    const web = group(slab(1.9, 1.35, 0.12, 0.1, navy, 0.03), at(slab(1.76, 1.02, 0.07, 0.04, white, 0.01), 0, -0.1, 0.05)), app = group(slab(0.72, 1.36, 0.16, 0.1, navy, 0.03), at(slab(0.62, 1.24, 0.11, 0.03, white, 0.01), 0, 0, 0.05)); [-0.8, -0.68, -0.56].forEach((x, i) => web.add(at(ball(0.035, i ? steel : teal), x, 0.54, 0.05)));
    const plan = (w) => group(slab(w, 0.5, 0.08, 0.07, teal, 0.025), at(face(w, 0.5, (k) => { words(k, "Plan", w / 2, 0.18, 0.15, INK, "center"); pill(k, w / 2 - 0.14, 0.32, 0.28, 0.06, 0.03, INK); }), 0, 0, 0.038)), a = at(plan(0.6), -0.42, -0.08, 0.12), b = at(plan(0.5), 0, 0.16, 0.12), rows = [[0.3, 0.16, 0.7], [0.3, -0.06, 0.7], [0.18, -0.28, 0.46]].map(([x, y, w]) => at(slab(w, 0.09, 0.04, 0.03, ice, 0.01), x + 0.1, y, 0.09)), low = [-0.26, -0.42].map((y) => at(slab(0.46, 0.09, 0.04, 0.03, ice, 0.01), 0, y, 0.09)); web.add(a, ...rows); app.add(b, ...low); web.position.x = -0.35; app.position.set(0.86, -0.2, 0.3); const ok = at(tick(), 1.2, 0.5, 0.42);
    return { size: [1.25, 1], view: [0.14, -0.4, 0.04], parts: group(web, app, ok), play(t) { rows.forEach((r, i) => r.scale.setScalar(max(0.001, step(t, i * 0.06, 0.16 + i * 0.06)))); a.scale.setScalar(pop(t, 0.1, 0.3)); app.scale.setScalar(pop(t, 0.3, 0.52)); low.forEach((r) => r.scale.setScalar(max(0.001, step(t, 0.5, 0.62)))); b.scale.setScalar(pop(t, 0.56, 0.76)); ok.scale.setScalar(1.7 * pop(t, 0.8, 0.97)); } };
  },
  // Startups: "one job in the first version", the rest waits.
  first() {
    const base = floor(2.4, 1.6), cube = (mat, name, c) => group(block(0.72, 0.66, 0.72, 0.08, mat, 0.04), at(face(0.72, 0.66, (k) => words(k, name, 0.36, 0.34, 0.2, c, "center")), 0, 0.33, 0.366)), one = cube(teal, "V1", INK), later = [["V2", 0.0], ["V3", 0.72]].map(([w, x]) => { const g = cube(ice, w, "#6d8294"); g.x = x; return g; }), flag = group(at(rod(0.022, 0.022, 0.66, navy), 0, 0.33), at(slab(0.5, 0.26, 0.04, 0.04, navy, 0.012), 0.25, 0.53), at(face(0.5, 0.26, (k) => words(k, "Live", 0.25, 0.135, 0.14, AQUA, "center")), 0.25, 0.53, 0.024));
    return { size: [1.25, 1], view: [0.36, -0.36, 0], parts: group(base, one, flag, ...later), play(t) { const v = step(t, 0.02, 0.26); one.scale.setScalar(max(0.001, step(t, 0, 0.12)) * 1.15); one.position.set(-0.68, (1 - v) * 0.9 + 0.08 * sin(PI * clamp((t - 0.26) / 0.12)), 0.18); flag.position.set(-0.68, 0.75, 0.1); flag.scale.setScalar(pop(t, 0.36, 0.56)); later.forEach((g, i) => { g.position.set(g.x + 0.22, 0, -0.28); g.scale.setScalar(0.92 * pop(t, 0.58 + i * 0.16, 0.8 + i * 0.16)); }); } };
  },
  // Professional services: "one page per offer".
  offers() {
    const card = (name, mat, c) => group(slab(0.98, 1.35, 0.1, 0.07, mat, 0.025), at(face(0.98, 1.35, (k) => { words(k, name, 0.13, 0.22, 0.19, c); pill(k, 0.13, 0.42, 0.7, 0.06, 0.03, c === INK ? "#9db0be" : "#6d8294"); pill(k, 0.13, 0.55, 0.55, 0.06, 0.03, c === INK ? "#9db0be" : "#6d8294"); }), 0, 0, 0.04), at(slab(0.7, 0.2, 0.08, 0.06, mat === teal ? navy : teal, 0.02), 0, -0.45, 0.05)), cards = [card("Tax", white, INK), card("Audit", teal, INK), card("Advice", navy, "#fff")];
    return { size: [1.25, 1], view: [0.16, -0.36, 0.02], parts: group(...cards), play(t) { const m = step(t, 0.2, 0.7); cards.forEach((c, i) => { c.scale.setScalar(pop(t, i * 0.05, 0.2 + i * 0.05)); c.position.set((i - 1) * 0.92 * m, -Math.abs(i - 1) * 0.08 * m + 0.14 * (i === 1 ? sin(PI * clamp((t - 0.7) / 0.25)) : 0), (i - 1) * 0.1 + 0.1); c.rotation.z = -(i - 1) * 0.12 * m; }); } };
  },
  // Industries: "shaped around how a market buys".
  town() {
    const base = floor(3.4, 1.7), house = (w, h, mat, name, top) => { const g = group(at(block(w, h, 0.62, 0.05, mat, 0.03), 0, 0), at(slab(w * 0.24, 0.3, 0.03, 0.03, mat === navy ? teal : navy, 0.01), 0, 0.15, 0.32), at(slab(w * 1.02, 0.24, 0.07, 0.07, mat === teal ? navy : teal, 0.02), 0, h - 0.2, 0.33), at(face(w, 0.24, (k) => words(k, name, w / 2, 0.125, 0.14, mat === teal ? "#fff" : INK, "center")), 0, h - 0.2, 0.37)); if (top) g.add(top); return g; };
    const all = [house(0.72, 0.95, white, "Clinic", at(group(slab(0.3, 0.1, 0.02, 0.08, teal, 0.015), slab(0.1, 0.3, 0.02, 0.08, teal, 0.015)), 0, 1.13)), house(0.74, 0.7, teal, "Shop", at(awning(0.8, 0.26, 5), 0, 0.36, 0.42, -PI / 2 + 0.45)), house(0.78, 1.1, navy, "Bank"), house(0.76, 0.85, white, "School", at(cut(soft([[-0.4, 0], [0.4, 0], [0, 0.26]], 0.04), 0.5, navy, 0.02), 0, 0.88))]; all.forEach((m, i) => at(m, -1.23 + i * 0.82, 0, -0.35)); const who = [teal, navy, white, teal].map((m) => person(m));
    return { size: [1.75, 1], view: [0.36, -0.3, 0], parts: group(base, ...all, ...who), play(t) { all.forEach((m, i) => m.scale.set(1, max(0.001, pop(t, i * 0.12, 0.22 + i * 0.12)), 1)); who.forEach((p, i) => { const s = 0.4 + i * 0.07, m = clamp((t - s) / 0.36); p.scale.setScalar(max(0.001, step(t, s, s + 0.08))); walk(p, all[i].position.x + 0.1, mix(0.7, 0.5, m), m, m <= 0 || m >= 1); }); } };
  },
  // ---- Company pages ----
  // Services and About: Build, Market, Grow, one after the other.
  grow() {
    const stair = (h, name, mat, c) => group(block(0.86, h, 0.86, 0.08, mat, 0.04), at(face(0.86, 0.3, (k) => words(k, name, 0.43, 0.155, 0.175, c, "center")), 0, h - 0.22, 0.436)), all = [stair(0.42, "Build", white, INK), stair(0.84, "Market", teal, INK), stair(1.26, "Grow", navy, "#fff")]; all.forEach((m, i) => at(m, (i - 1) * 0.9)); const who = person(navy), flag = at(group(at(rod(0.02, 0.02, 0.62, steel), 0, 0.31), at(slab(0.36, 0.22, 0.04, 0.04, teal, 0.012), 0.18, 0.5)), 1.12, 1.26, -0.2); who.scale.setScalar(1.15);
    return { size: [1.25, 1], view: [0.3, -0.4, 0], parts: group(...all, who, flag), play(t) { all.forEach((m, i) => m.scale.set(1, max(0.001, pop(t, i * 0.12, 0.24 + i * 0.12)), 1)); const n = clamp((t - 0.44) / 0.42) * 2, i = min(1, Math.floor(n)), m = ease(n - i), y = [0.42, 0.84, 1.26]; who.scale.setScalar(max(0.001, 1.15 * step(t, 0.3, 0.42))); who.position.set(mix(i - 1, i, m) * 0.9 - 0.08, mix(y[i], y[i + 1], m) + 0.32 * sin(PI * m), 0.08); flag.scale.set(1, max(0.001, pop(t, 0.84, 0.98)), 1); } };
  },
  // Solutions: "a recommended combination, scoped as one engagement".
  bundle() {
    const tray = group(at(block(2.1, 0.1, 1.0, 0.12, navy, 0.03), 0, 0), at(slab(2.1, 0.34, 0.06, 0.07, navy, 0.02), 0, 0.17, 0.5), at(face(2.1, 0.34, (k) => words(k, "One plan", 1.05, 0.175, 0.19, "#fff", "center")), 0, 0.17, 0.538), at(slab(2.1, 0.34, 0.06, 0.07, navy, 0.02), 0, 0.17, -0.5), at(slab(1.0, 0.34, 0.06, 0.07, navy, 0.02), -1.03, 0.17, 0, 0, PI / 2), at(slab(1.0, 0.34, 0.06, 0.07, navy, 0.02), 1.03, 0.17, 0, 0, PI / 2)), cube = (name, mat) => group(block(0.6, 0.72, 0.7, 0.08, mat, 0.04), at(face(0.6, 0.3, (k) => words(k, name, 0.3, 0.155, 0.17, INK, "center")), 0, 0.53, 0.356)), all = [cube("Web", white), cube("SEO", teal), cube("Ads", white)];
    return { size: [1.25, 1], view: [0.36, -0.36, 0], parts: group(tray, ...all), play(t) { all.forEach((m, i) => { const s = 0.05 + i * 0.24, v = step(t, s, s + 0.26); m.scale.setScalar(max(0.001, step(t, s, s + 0.1))); m.position.set((i - 1) * 0.65, 0.1 + (1 - v) * 0.85, 0); m.rotation.z = (1 - v) * (i - 1 || 0.6) * 0.3; }); tray.position.y = -0.05 * sin(PI * clamp((t - 0.8) / 0.15)); } };
  },
  // Technologies: the layers of a product.
  stack() {
    const layer = (name, mat, c) => group(block(1.9, 0.26, 1.2, 0.14, mat, 0.05), at(face(1.9, 0.26, (k) => words(k, name, 0.95, 0.135, 0.165, c, "center")), 0, 0.13, 0.606)), all = [layer("Cloud", navy, "#fff"), layer("Data", white, INK), layer("Backend", teal, INK), layer("Frontend", white, INK)], top = at(block(0.8, 0.04, 0.5, 0.08, teal, 0.012), 0, 0.26); all[3].add(top);
    return { size: [1, 1], view: [0.42, -0.5, 0], parts: group(...all), play(t) { all.forEach((m, i) => { const s = i * 0.16, v = step(t, s, s + 0.28); m.scale.setScalar(max(0.001, step(t, s, s + 0.1))); m.position.y = i * 0.36 + (1 - v) * 0.7 + 0.05 * i * sin(PI * clamp((t - 0.78) / 0.2)); m.rotation.y = (1 - v) * 0.7; }); } };
  },
  // Careers: "where a new person would sit".
  seat() {
    const base = floor(2.5, 1.7), desk = group(at(block(1.6, 0.08, 0.7, 0.08, navy, 0.02), 0, 0.62)); [[-0.7, 0.26], [0.7, 0.26], [-0.7, -0.26], [0.7, -0.26]].forEach(([x, z]) => desk.add(at(rod(0.03, 0.03, 0.62, steel), x, 0.31, z))); desk.position.set(0, 0, -0.3);
    const screen = group(at(slab(0.8, 0.52, 0.05, 0.05, navy, 0.02), 0, 0.42), at(face(0.72, 0.44, (k) => { pill(k, 0, 0, 0.72, 0.44, 0.03, "#f4f8fb"); words(k, "Welcome", 0.36, 0.225, 0.14, INK, "center"); }), 0, 0.42, 0.028), at(rod(0.03, 0.03, 0.2, steel), 0, 0.1)); screen.position.set(-0.1, 0.7, -0.42); const cup = at(rod(0.07, 0.06, 0.14, teal), 0.58, 0.77, -0.2);
    const chair = group(at(block(0.52, 0.09, 0.5, 0.12, teal, 0.03), 0, 0.36), at(rod(0.035, 0.035, 0.34, steel), 0, 0.18), at(rod(0.24, 0.26, 0.05, navy), 0, 0.03), at(slab(0.5, 0.52, 0.12, 0.08, teal, 0.03), 0, 0.72, 0.26, 0.1)), lamp = tube([[0.5, 0.7, -0.5], [0.62, 1.1, -0.5], [0.4, 1.3, -0.42]], 0.025, steel); lamp.add(at(rod(0.05, 0.14, 0.14, teal), 0.36, 1.27, -0.4, 0, 0, -0.4));
    return { size: [1.25, 1], view: [0.36, -0.62, 0], parts: group(base, desk, screen, chair, cup, lamp), play(t) { chair.position.set(mix(1.1, 0.28, step(t, 0.05, 0.45)), 0, 0.5); chair.rotation.y = mix(-3.2, 0.6, step(t, 0.05, 0.8)); screen.scale.setScalar(pop(t, 0.35, 0.58)); cup.scale.setScalar(pop(t, 0.6, 0.78)); } };
  },
  // About: "100% ownership": the code and the keys are handed over.
  handover() {
    const box = group(at(block(1.5, 0.72, 0.86, 0.1, navy, 0.05), 0, 0), at(face(1.5, 0.72, (k) => { words(k, "Your code", 0.75, 0.3, 0.2, "#fff", "center"); words(k, "100% yours", 0.75, 0.52, 0.125, AQUA, "center"); }), 0, 0.36, 0.438)), keyed = group(new Mesh(new TorusGeometry(0.2, 0.06, 18, 48), teal), at(bar(0.055, 0.6, teal), 0, -0.52), at(slab(0.2, 0.09, 0.02, 0.09, teal, 0.02), 0.12, -0.66), at(slab(0.15, 0.09, 0.02, 0.09, teal, 0.02), 0.1, -0.82));
    return { size: [1, 1], view: [0.3, -0.44, 0], parts: group(box, keyed), play(t) { box.scale.setScalar(pop(t, 0, 0.24)); const m = step(t, 0.22, 0.6); keyed.scale.setScalar(max(0.001, step(t, 0.2, 0.32))); keyed.position.set(0.1, mix(2.3, 1.62, m), 0.1); keyed.rotation.set(0, PI * 2 * step(t, 0.25, 0.95), 0.12); } };
  }
};

window.SovassaPieces = {
  names: Object.keys(pieces), frames: FRAMES, columns: COLUMNS,
  sheet(name) {
    const { size, view, parts, play } = pieces[name](), turn = group(parts), out = document.createElement("canvas"), k = out.getContext("2d");
    turn.rotation.set(...view); scene.add(turn);
    const W = Math.round(size[0] * UNIT), H = Math.round(size[1] * UNIT), time = (i) => i / (FRAMES - 1), p = new Vector3();
    // The frame that holds every moment.
    let l = 9, r = -9, b = 9, u = -9;
    for (let i = 0; i < FRAMES; i++) { play(time(i)); turn.updateMatrixWorld(true); turn.traverseVisible((o) => { const g = o.geometry && o.geometry.attributes.position; if (g) for (let q = 0; q < g.count; q += 2) { p.fromBufferAttribute(g, q).applyMatrix4(o.matrixWorld); l = min(l, p.x); r = max(r, p.x); b = min(b, p.y); u = max(u, p.y); } }); }
    const half = max((r - l) / 2 / size[0], (u - b) / 2 / size[1]) * 1.04, x = (l + r) / 2, y = (b + u) / 2;
    Object.assign(camera, { left: x - half * size[0], right: x + half * size[0], top: y + half * size[1], bottom: y - half * size[1] }); camera.updateProjectionMatrix();
    gl.setSize(W * 2, H * 2, false); out.width = W * COLUMNS; out.height = H * Math.ceil(FRAMES / COLUMNS); k.imageSmoothingQuality = "high";
    for (let i = 0; i < FRAMES; i++) { play(time(i)); gl.render(scene, camera); k.drawImage(canvas, (i % COLUMNS) * W, Math.floor(i / COLUMNS) * H, W, H); }
    scene.remove(turn);
    return out.toDataURL("image/png");
  }
};
