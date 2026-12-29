/**
 * Draws the "2027" of the New Year pop-up, one part per picture, so CSS can move the parts.
 * For making pictures only, never loaded by the site. Build: sh offer.sh /some/folder/offer.min.js, load that file in a
 * browser console, then save SovassaOffer.layer(name) for each of LAYERS as webp in assets/images/offer/.
 * digits.json holds the outlines of Host Grotesk 800.
 */
import {
  NeutralToneMapping, BackSide, BoxGeometry, BufferAttribute, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import DIGITS from "./digits.json";

const W = 1800, H = 800, PI = Math.PI;
const gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setPixelRatio(1); gl.setSize(W * 2, H * 2, false); gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.05; gl.setClearColor(0, 0);
const camera = new PerspectiveCamera(17.6, W / H, 1, 80);
camera.position.set(-2.4, 1.5, 27); camera.lookAt(0, -0.05, 0);
const scene = new Scene();

(function light() {
  const room = new Scene();
  room.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: 0x7f90a0, side: BackSide })));
  [[-5, 6, 9, 5, 3, 0xffffff, 7], [0, 11, 3, 16, 5, 0xffffff, 9], [-11, 2, 4, 3, 16, 0xffffff, 7], [11, 0, 1, 2.4, 16, 0xeaf6ff, 6], [3, -10, 5, 12, 2, 0xd9f7f7, 2.4], [-3, 3, 11, 5, 2.4, 0xffffff, 3]].forEach(([x, y, z, w, h, c, k]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  });
  scene.environment = new PMREMGenerator(gl).fromScene(room, 0.02).texture;
  const key = new DirectionalLight(0xffffff, 1.6); key.position.set(-5, 8, 9); scene.add(key);
})();

const metal = (color, o) => new MeshPhysicalMaterial(Object.assign({ color, metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }, o));
const M = { navy: () => metal(0x0f2949), teal: () => metal(0x1fd6d6, { metalness: 0.55 }), steel: () => metal(0xf4f8fb, { roughness: 0.24, metalness: 0.6 }), white: () => new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }) };

const SIZE = 5.1 / 1000;
function glyph(char, material, size = SIZE, depth = 0.8, bevel = 0.17) {
  const path = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="' + DIGITS[char].d + '"/></svg>').paths[0];
  const geo = new ExtrudeGeometry(SVGLoader.createShapes(path), { depth: depth / size, bevelEnabled: bevel > 0, bevelSize: bevel / size * 0.8, bevelThickness: bevel / size, bevelOffset: -bevel / size * 0.65, bevelSegments: 12, curveSegments: 36 });
  geo.scale(size, size, size); geo.center();
  // A flat face reflects one colour. A soft fade from top to bottom gives it the look of a studio light.
  const at = geo.attributes.position, box = geo.boundingBox || (geo.computeBoundingBox(), geo.boundingBox), tones = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) { const v = (at.getY(i) - box.min.y) / (box.max.y - box.min.y), s = 0.7 + 0.62 * v + 0.12 * (at.getX(i) / (box.max.x || 1)); tones.fill(s, i * 3, i * 3 + 3); }
  geo.setAttribute("color", new BufferAttribute(tones, 3)); material.vertexColors = true;
  return new Mesh(geo, material);
}

// Where each number stands: x, y, z, turn, lean.
const AT = [[-5.05, 0.1, -0.7, 0.2, 0.05], [-1.75, -0.12, -0.35, 0.12, -0.035], [1.6, 0.12, 0.35, -0.06, 0.03], [4.85, -0.08, 0.6, -0.16, -0.04]];
function place(mesh, i) { const g = new Group(), a = AT[i]; g.position.set(a[0], a[1], a[2]); g.rotation.set(0.03, a[3], a[4]); g.add(mesh); return g; }

function shadow() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d"), r = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(10,26,48,.5)"); r.addColorStop(0.45, "rgba(10,26,48,.2)"); r.addColorStop(1, "rgba(10,26,48,0)"); x.fillStyle = r; x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c), g = new Group();
  AT.forEach((a) => { const m = new Mesh(new PlaneGeometry(4.5, 0.95), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(a[0] + 0.15, -2.45, a[2]); g.add(m); });
  return g;
}

/* A paper streamer: a narrow band wound around a curve. */
function streamer(points, turns, radius, width, material) {
  const base = new CatmullRomCurve3(points.map((p) => new Vector3(...p))), curl = [];
  for (let i = 0; i <= 160; i++) { const t = i / 160, p = base.getPointAt(t), a = t * turns * PI * 2; curl.push(new Vector3(p.x + Math.sin(a) * radius * 0.35, p.y + Math.cos(a) * radius, p.z + Math.sin(a) * radius)); }
  const s = new Shape(); s.moveTo(-0.018, -width / 2); s.lineTo(0.018, -width / 2); s.lineTo(0.018, width / 2); s.lineTo(-0.018, width / 2);
  return new Mesh(new ExtrudeGeometry(s, { steps: 420, bevelEnabled: false, extrudePath: new CatmullRomCurve3(curl) }), material);
}
function bits(list) {
  const g = new Group();
  list.forEach(([x, y, z, kind, tone, turn]) => {
    const m = kind ? new Mesh(new SphereGeometry(0.13, 40, 40), M[tone]()) : new Mesh(new BoxGeometry(0.34, 0.16, 0.035), M[tone]());
    m.position.set(x, y, z); m.rotation.set(turn, turn * 1.7, turn * 0.8); g.add(m);
  });
  return g;
}

function tag() {
  const g = new Group(), w = 3.5, h = 1.24, s = new Shape(), r = 0.3, x = w / 2, y = h / 2;
  s.absarc(x - r, r - y, r, -PI / 2, 0); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(0.45 - x, y); s.lineTo(-x - 0.1, 0.28); s.lineTo(-x - 0.1, -0.28); s.lineTo(0.45 - x, -y);
  const hole = new Shape(); hole.absarc(0.42 - x, 0, 0.13, 0, PI * 2, true); s.holes.push(hole);
  const body = new Mesh(new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 5, curveSegments: 30 }), M.navy()); body.position.z = -0.1; g.add(body);
  let at = -0.98; const size = 0.9 / 1000;
  ["%", " ", "O", "F", "F"].forEach((c) => {
    if (c === " ") { at += 0.17; return; }
    const m = glyph(c, M.white(), size, 0.1, 0.015); m.position.set(at + DIGITS[c].w * size / 2, 0, 0.17); g.add(m); at += DIGITS[c].w * size * 0.99;
  });
  g.position.set(4.95, -1.62, 2.1); g.rotation.set(0.05, -0.12, 0.1);
  return g;
}

const mixed = (t) => { const m = M.navy(), b = M.teal(); m.color.lerp(b.color, t); m.metalness += (b.metalness - m.metalness) * t; return m; };
const FRAMES = 20;
const PARTS = {
  back: () => { const g = new Group(); g.add(shadow());
    g.add(streamer([[-8.3, 2.5, -2], [-6.6, 1.3, -2], [-4, 2.4, -2.4], [-2.2, 1.6, -2.2]], 6, 0.3, 0.26, M.teal()), streamer([[8.4, 1.0, -2], [6.6, 2.4, -2], [4.2, 1.9, -2.4], [2.4, 2.7, -2.4]], 6, 0.28, 0.24, M.navy()), streamer([[-8, -1.7, -1.6], [-6.8, -2.1, -1.4], [-5.6, -1.4, -1.6]], 4, 0.24, 0.2, M.navy()));
    return g; },
  front: () => bits([[-7.3, 0.7, 1.2, 0, "teal", 0.6], [-3.3, 2.35, 1.4, 0, "navy", 1.2], [-0.1, 2.3, 1, 1, "teal", 0], [3.3, 2.5, 1.2, 0, "teal", 2.1], [7.2, 0.4, 1.6, 0, "navy", 0.9], [7.6, 2.4, 0.6, 1, "white", 0], [-7.6, -0.6, 1.4, 1, "white", 0], [-3.5, -2.2, 2, 0, "white", 0.5], [0.3, -2.35, 2, 0, "teal", 1.6], [6.6, 2.75, 1.2, 0, "white", 1.4], [-6.4, 2.5, 0.8, 1, "navy", 0]]),
  d2: () => place(glyph("2", M.steel()), 0),
  d0: () => place(glyph("0", M.steel()), 1),
  n2: () => place(glyph("2", M.navy()), 2),
  t2: () => place(glyph("2", M.teal()), 2),
  tag
};
export const LAYERS = Object.keys(PARTS);

function draw(object) {
  scene.add(object); gl.clear(); gl.render(scene, camera); scene.remove(object);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(gl.domElement, 0, 0, W, H);
  return c;
}
/** The last number turning from 6 to 7: FRAMES pictures, five in a row. Returns the sheet and where it belongs, in percent. */
export function turn() {
  const cell = { x: 1130, y: 60, w: 520, h: 680 }, c = document.createElement("canvas"); c.width = cell.w * 5; c.height = cell.h * FRAMES / 5;
  for (let i = 0; i < FRAMES; i++) {
    const t = i / (FRAMES - 1), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2, first = e < 0.5, m = glyph(first ? "6" : "7", mixed(e));
    m.rotation.x = first ? e * PI : (e - 1) * PI;
    c.getContext("2d").drawImage(draw(place(m, 3)), cell.x, cell.y, cell.w, cell.h, (i % 5) * cell.w, Math.floor(i / 5) * cell.h, cell.w, cell.h);
  }
  return { image: c.toDataURL("image/png"), left: cell.x / W * 100, top: cell.y / H * 100, width: cell.w / W * 100, height: cell.h / H * 100 };
}
export const layer = (name) => draw(PARTS[name]()).toDataURL("image/png");
/** Everything in place, for people who prefer no movement and for checking. */
export function still() {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  [PARTS.back(), PARTS.d2(), PARTS.d0(), PARTS.t2(), place(glyph("7", M.teal()), 3), PARTS.front(), tag()].forEach((o) => x.drawImage(draw(o), 0, 0));
  return c.toDataURL("image/png");
}
