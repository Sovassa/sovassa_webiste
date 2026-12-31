/**
 * What every model is made of: materials, solids, windows with rooms behind them, trees, people, and signs.
 * A Kit collects the pieces of one model and gives back one mesh per material, so a detailed building
 * costs only a few draw calls. Sizes: a floor is about 0.6 high, a door 0.42. Up is y, the front faces z.
 */
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3
} from "three";

export const { min, max, PI, sin, cos, abs, hypot, atan2, sqrt, floor, round } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const span = (v, a, b) => ease(clamp((v - a) / (b - a)));
export const NAVY = 0x0f2949, TEAL = 0x1fd6d6;

// Shared by every model: the time, and whether pictures are being made instead of a live scene.
export const now = { clock: 0, still: false, keep: false, light: false, px: 0, py: 0, env: null };
// Metal and glass get the studio at their own strength; everything else gets the softer general light.
const shiny = new Set();
export function shine(m, k) { m.envMapIntensity = k; if (now.env) m.envMap = now.env; else shiny.add(m); return m; }
export function lights(env) { now.env = env; shiny.forEach((m) => { m.envMap = env; m.needsUpdate = true; }); shiny.clear(); }

/* ---------- Materials ---------- */

/**
 * Adds what plain materials lack: soft dark corners (ao, worked out in Kit.bake), rooms behind windows that
 * light up one by one (on), glass that is clear but still shines, and buildings that rise from the ground (up).
 */
export function fit(m, o = {}) {
  m.extra = { uOn: { value: o.on === undefined ? 0.5 : o.on }, uUp: o.up || { value: 1 }, uHit: o.hit || { value: new Float32Array(12) }, uGlow: { value: 1 } }; m.spec = o;
  const set = (o.paint ? "#define PAINT\n" : "") + (o.rooms ? "#define ROOMS\n" : "") + (o.clear ? "#define CLEAR\n" : "") + (o.grow ? "#define GROW\n" : "") + (o.plain ? "" : "#define SOFT\n");
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.extra);
    s.vertexShader = set + HEAD_V + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + BODY_V);
    s.fragmentShader = set + HEAD_F + s.fragmentShader
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + ROOM_F)
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n#ifdef PAINT\nroughnessFactor = vSkin.x; metalnessFactor = vSkin.y;\n#endif")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n#ifdef PAINT\nmaterial.specularColor = vec3(mix(.04, .17, vSkin.w)); material.specularColorBlended = mix(material.specularColor, diffuseColor.rgb, metalnessFactor); totalEmissiveRadiance += diffuseColor.rgb * vSkin.z * 1.4;\n#endif")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\n" + SOFT_F)
      .replace("#include <opaque_fragment>", CLEAR_F + "\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "kit" + set;
  return m;
}
const HEAD_V = `
#ifdef SOFT
attribute float ao; varying float vAo;
#endif
#ifdef PAINT
attribute vec4 skin; varying vec4 vSkin;
#endif
#ifdef ROOMS
attribute vec2 rp; attribute vec4 rs; varying vec2 vRp; varying vec4 vRs; varying vec3 vIn;
#endif
#ifdef GROW
attribute float late; attribute float who; uniform float uUp; uniform float uHit[12]; varying float vHit;
#endif
`;
const BODY_V = `
#ifdef SOFT
vAo = ao;
#endif
#ifdef PAINT
vSkin = skin;
#endif
#ifdef ROOMS
{ vec3 eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz - position, side = normalize(cross(vec3(0., 1., 0.), normal)); vRp = rp; vRs = rs; vIn = vec3(dot(eye, side), eye.y, dot(eye, cross(side, vec3(0., 1., 0.)))); }
#endif
#ifdef GROW
{ float t = clamp(uUp * 1.75 - late * .75, 0., 1.), e = t >= 1. ? 1. : 1. - pow(1. - t, 3.) * cos(t * 5.); vHit = uHit[int(who + .5)]; transformed.y *= max(.001, e) * (1. + vHit * .12); if (t <= 0.) transformed = vec3(0.); }
#endif
`;
const HEAD_F = `
uniform float uOn, uGlow;
#ifdef GROW
varying float vHit;
#else
#define vHit 0.
#endif
#ifdef SOFT
varying float vAo;
#endif
#ifdef PAINT
varying vec4 vSkin;
#endif
#ifdef ROOMS
varying vec2 vRp; varying vec4 vRs; varying vec3 vIn;
#endif
`;
// A small room behind each window: walls, floor, ceiling, and a lamp. It shifts as the building turns.
const ROOM_F = `
#ifdef ROOMS
{
  vec3 d = -normalize(vIn), size = vec3(vRs.xy, vRs.z); d.z = min(d.z, -.02);
  float tx = ((d.x > 0. ? size.x : 0.) - vRp.x) / d.x, ty = ((d.y > 0. ? size.y : 0.) - vRp.y) / d.y, tz = size.z / -d.z, t = min(tx, min(ty, tz));
  vec3 hit = vec3(vRp, 0.) + d * t; float deep = -hit.z / size.z, seed = vRs.w, pick = fract(seed * 7.13), more = fract(seed * 13.7);
  float wall = t == tz ? .78 : t == ty ? (d.y > 0. ? 1.1 : .5) : .62;
  if (t == tz) { float low = step(hit.y, size.y * mix(.26, .5, more)) * step(abs(hit.x / size.x - .5), .36); wall *= mix(1., .55, low * step(.35, pick)); }
  if (t == ty && d.y > 0.) wall += .9 * smoothstep(.16, .1, abs(hit.x / size.x - .5)) * smoothstep(.32, .26, abs(deep - .5));
  wall *= mix(1.05, .62, deep);
  float blind = step(.8, pick) * step(size.y * mix(.35, .8, more), vRp.y); wall = mix(wall, .8, blind);
  float lit = clamp(((uOn + vHit) * 1.25 - fract(seed * 3.31)) / .25, 0., 1.);
  totalEmissiveRadiance += wall * mix(vec3(.1, .16, .23), mix(vec3(.93, .985, 1.), vec3(.45, .95, .95), step(.86, more)), lit) * mix(.62, 1.42 * uGlow, lit);
}
#endif
`;
const SOFT_F = `
#ifdef SOFT
{ vec3 low = mix(vec3(.3, .37, .47), vec3(.95, 1., 1.05), vAo); reflectedLight.indirectDiffuse *= low; reflectedLight.directDiffuse *= mix(.78, 1., vAo); reflectedLight.indirectSpecular *= mix(.4, 1., vAo); }
#endif
#ifdef PAINT
reflectedLight.indirectSpecular *= 1. + 1.7 * max(vSkin.y, vSkin.w);
#endif
`;
const CLEAR_F = `
#ifdef CLEAR
{ float s = clamp(max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)), 0., 1.), a = diffuseColor.a + s * (1. - diffuseColor.a); outgoingLight = (totalDiffuse * diffuseColor.a + totalSpecular) / max(a, .001); diffuseColor.a = a; }
#endif
`;

// A second version of a material whose buildings can rise, and be nudged one at a time.
export function grower() {
  const up = { value: 1 }, hit = { value: new Float32Array(12) }, seen = new Map(), depth = fit(new MeshDepthMaterial(), { grow: 1, plain: 1, up, hit });
  return { up, hit, depth, swap(m) { let n = seen.get(m); if (!n) { n = m.clone(); fit(n, { ...m.spec, grow: 1, up, hit }); if (m.extra) n.extra.uOn = m.extra.uOn; seen.set(m, n); } return n; } };
}

const matte = (color, roughness = 0.72, o) => new MeshStandardMaterial({ color, roughness, metalness: 0, ...o });
const metal = (color, o) => shine(new MeshPhysicalMaterial({ color, metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, ...o }), 0.95);
export const windows = (o) => shine(fit(new MeshPhysicalMaterial({ color: 0x0b2036, roughness: 0.04, metalness: 0, ior: 2.33 }), { rooms: 1, ...o }), 1.5);

// For free-standing pieces.
export const M = {
  navy: metal(NAVY), teal: metal(TEAL, { metalness: 0.55 }), steel: metal(0xcfd9e2, { roughness: 0.28 }), shell: metal(0x122238, { roughness: 0.34 }), dark: metal(0x0a1626, { roughness: 0.4, metalness: 0.6 }),
  ink: new MeshBasicMaterial({ color: 0x071426, toneMapped: false }), white: new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
  gold: metal(0xc9d3da, { roughness: 0.16 }), glass: shine(fit(new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.03, roughness: 0.03, depthWrite: false }), { clear: 1, plain: 1 }), 1)
};
// For pieces inside a Kit: colours of one shared material, so a whole building is drawn in one go.
// roughness, metal, glow, gloss
const tone = (color, rough = 0.72, metal = 0, glow = 0, gloss = 0) => ({ tint: new Color(color).toArray(), skin: [rough, metal, glow, gloss] });
export const SOLID = fit(new MeshStandardMaterial({ vertexColors: true }), { paint: 1 });
export const K = {
  pearl: tone(0xf8fafb), snow: tone(0xffffff, 0.6), stone: tone(0xdde6eb, 0.85), mist: tone(0xbfd0da, 0.8), slate: tone(0x8199ac, 0.7), road: tone(0xc4cfd7, 0.92),
  navy: tone(NAVY, 0.3, 0.3, 0, 0.35), teal: tone(0x19cfd0, 0.36, 0, 0, 0.25), steel: tone(0xdfe7ec, 0.24, 0.95), leaf: tone(0x79b9ad, 1), moss: tone(0x9cc9c0, 1), dusk: tone(0x2c4a68, 0.6), ice: tone(0xcdeff0, 0.5),
  dark: tone(0x0a1a2c, 0.5), pane: tone(0x0b2138, 0.05, 0, 0, 1), lamp: tone(0xffffff, 0.5, 0, 0.8), beam: tone(TEAL, 0.5, 0, 0.6)
};
K.clear = shine(fit(new MeshPhysicalMaterial({ color: 0xdff4f6, transparent: true, opacity: 0.1, roughness: 0.03, ior: 2.1, depthWrite: false }), { clear: 1 }), 1.4);

/* ---------- The kit ---------- */

// A rounded rectangle seen from above: points with the direction each one faces.
export function plan(w, d, r = 0.02, seg = 0.34) {
  const x = w / 2, z = d / 2; r = min(r, x - 0.001, z - 0.001);
  const n = r > 0.3 ? 10 : r > 0.09 ? 6 : r > 0.035 ? 3 : 1, out = [];
  [[x - r, z - r, 0], [r - x, z - r, 1], [r - x, r - z, 2], [x - r, r - z, 3]].forEach(([cx, cz, q]) => {
    for (let i = 0; i <= n; i++) { const a = (q + i / n) * PI / 2; out.push([cx + cos(a) * r, cz + sin(a) * r, cos(a), sin(a)]); }
    const len = q % 2 ? d - 2 * r : w - 2 * r, m = floor(len / seg), a = (q + 1) * PI / 2, nx = cos(a), nz = sin(a);
    for (let i = 1; i <= m; i++) { const t = len * i / (m + 1); out.push([cx + nx * r - nz * t, cz + nz * r + nx * t, nx, nz]); }
  });
  return out;
}
export const ring = (r, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [cos(a) * r, sin(a) * r, cos(a), sin(a)]; });
// Turns a list of corners, seen from the front, into an outline that knows which way each edge faces.
export function shape(pts, soft = 0.6) {
  let area = 0; const n = pts.length; pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % n]; area += x * v - u * y; }); if (area > 0) pts = [...pts].reverse();
  const nor = pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % n], l = hypot(u - x, v - y) || 1; return [(y - v) / l, (u - x) / l]; }), out = [];
  pts.forEach(([x, y], i) => { const a = nor[(i + n - 1) % n], b = nor[i]; if (a[0] * b[0] + a[1] * b[1] > soft) { const l = hypot(a[0] + b[0], a[1] + b[1]); out.push([x, -y, (a[0] + b[0]) / l, -(a[1] + b[1]) / l]); } else out.push([x, -y, a[0], -a[1]], [x, -y, b[0], -b[1]]); });
  return out;
}
export const HEART = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * PI * 2; return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16 + 0.1]; });
export const ARROW = [[-0.3, 0.6], [-0.3, -0.42], [-0.06, -0.2], [0.1, -0.56], [0.25, -0.5], [0.1, -0.14], [0.42, -0.12]];
const HEMI = Array.from({ length: 20 }, (_, i) => { const r = sqrt((i + 0.5) / 20), a = i * 2.399963; return [r * cos(a), r * sin(a), sqrt(1 - r * r)]; });

export class Kit {
  constructor(seed = 7) { this.parts = new Map(); this.solids = []; this.extra = []; this.t = [0, 0, 0, 1, 0, 1]; this.m = null; this.n = seed; this.late = -1; this.who = 0; this.grow = null; }
  rnd() { this.n = (this.n * 16807) % 2147483647; return (this.n % 10000) / 10000; }
  // Everything inside fn stands at x, y, z, turned around the upright axis.
  in(x, y, z, turn, fn, size = 1) {
    const t = this.t, [X, Y, Z, c, s, k] = t, a = cos(turn), b = sin(turn);
    this.t = [X + (x * c + z * s) * k, Y + y * k, Z + (z * c - x * s) * k, c * a - s * b, s * a + c * b, k * size];
    fn(this); this.t = t; return this;
  }
  part(mat) {
    const ink = mat.tint ? mat : null; if (ink) mat = SOLID; if (this.grow) mat = this.grow.swap(mat);
    let p = this.parts.get(mat); if (!p) this.parts.set(mat, p = { pos: [], nor: [], idx: [], late: [], rp: [], rs: [], dim: [], who: [], tint: [], skin: [], uv: [] }); p.ink = ink; return p;
  }
  point(p, x, y, z, nx, ny, nz, dim = 1) {
    const [X, Y, Z, c, s, k] = this.t;
    let a = X + (x * c + z * s) * k, b = Y + y * k, d = Z + (z * c - x * s) * k, e = nx * c + nz * s, f = ny, g = nz * c - nx * s; const m = this.m;
    if (m) { const u = m.elements; [a, b, d] = [u[0] * a + u[4] * b + u[8] * d + u[12], u[1] * a + u[5] * b + u[9] * d + u[13], u[2] * a + u[6] * b + u[10] * d + u[14]]; [e, f, g] = [u[0] * e + u[4] * f + u[8] * g, u[1] * e + u[5] * f + u[9] * g, u[2] * e + u[6] * f + u[10] * g]; const l = hypot(e, f, g) || 1; e /= l; f /= l; g /= l; }
    p.pos.push(a, b, d); p.nor.push(e, f, g); p.dim.push(dim); if (p.ink) { p.tint.push(...p.ink.tint); p.skin.push(...p.ink.skin); } if (this.late >= 0) { p.late.push(this.late); p.who.push(this.who); }
    return p.pos.length / 3 - 1;
  }
  // Pulls an outline up through levels of [height, how far in, facing angle, scale].
  loft(mat, loop, levels) {
    const p = this.part(mat), n = loop.length, from = p.pos.length / 3;
    levels.forEach(([y, off, a, k = 1]) => loop.forEach(([x, z, nx, nz]) => this.point(p, (x - nx * off) * k, y, (z - nz * off) * k, nx * cos(a), sin(a), nz * cos(a))));
    for (let j = 0; j < levels.length - 1; j++) {
      const [y, off, , k = 1] = levels[j], [y2, off2, , k2 = 1] = levels[j + 1]; if (y === y2 && off === off2 && k === k2) continue;
      for (let i = 0; i < n; i++) { const A = from + j * n + i, B = from + j * n + (i + 1) % n; p.idx.push(A, A + n, B, B, A + n, B + n); }
    }
    return this;
  }
  solid(x, y, z, w, h, d) {
    const [X, Y, Z, c, s, k] = this.t; y += h / 2; const o = [X + (x * c + z * s) * k, Y + y * k, Z + (z * c - x * s) * k, w * k / 2, h * k / 2, d * k / 2, c, s, hypot(w, h, d) * k / 2];
    if (this.m) { const u = this.m.elements, [a, b, e, p, q, r] = o; for (let i = 0; i < 3; i++) { o[i] = u[i] * a + u[i + 4] * b + u[i + 8] * e + u[i + 12]; o[i + 3] = abs(u[i]) * p + abs(u[i + 4]) * q + abs(u[i + 8]) * r; } o[6] = 1; o[7] = 0; o[8] = hypot(o[3], o[4], o[5]); }
    this.solids.push(o);
  }
  // Everything inside fn is turned freely, then set down at x, y, z.
  tilt(x, y, z, rx, ry, rz, fn, size = 1) {
    const { m, t } = this, [X, Y, Z, c, s, k] = t, place = new Matrix4().set(c * k, 0, s * k, X, 0, k, 0, Y, -s * k, 0, c * k, Z, 0, 0, 0, 1).multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz, "YXZ")), new Vector3(size, size, size)));
    this.m = m ? m.clone().multiply(place) : place; this.t = [0, 0, 0, 1, 0, 1]; fn(this); this.m = m; this.t = t; return this;
  }
  // Pieces that stand upright and come towards you: what was depth is now height.
  front(x, y, z, fn) { return this.tilt(x, y, z, PI / 2, 0, 0, fn); }
  slab(w, h, d, mat, { x = 0, y = 0, z = 0, r = 0.05, b = 0.012, top, back } = {}) { return this.front(x, y + h / 2, z, () => { if (back) this.loft(mat, plan(w, h, r), [[0, 0, -PI / 2, 0], [0, 0, -PI / 2]]); this.box(w, d, h, mat, { r, b, top, seg: 9 }); }); }
  // Any flat outline with thickness. The outline goes around its own middle.
  cut(pts, d, mat, { x = 0, y = 0, z = 0, b = 0.02, size = 1, wide = 0 } = {}) { const o = -wide; return this.front(x, y, z, () => this.loft(mat, shape(pts.map(([a, c]) => [a * size, c * size])), [[0, o + b, -PI / 2, 0], [0, o + b, -PI / 2], [b, o, 0], [d - b, o, 0], [d - b * 0.3, o + b * 0.3, PI / 4], [d, o + b, PI / 2], [d, o + b, PI / 2, 0]])); }
  box(w, h, d, mat, { x = 0, y = 0, z = 0, turn = 0, r = 0.02, b = 0.014, seg = 0.34, hole, top, step } = {}) {
    if (!hole) this.in(x, y, z, turn, () => this.solid(0, 0, 0, w, h, d));
    b = min(b, h / 2, w / 4, d / 4);
    const m = min(12, floor(h / seg)), up = [[0, 0, 0]]; for (let i = 1; i <= m; i++) up.push([(h - b) * i / (m + 1), 0, 0]);
    const big = min(w, d) > 0.9;
    return this.in(x, y, z, turn, () => { this.loft(mat, plan(w, d, r, seg), [...up, [h - b, 0, 0], [h - b * 0.3, b * 0.3, PI / 4], [h, b, PI / 2], ...(big ? [] : [[h, b, PI / 2, 0]])]); if (big) this.floor(w - b * 2, d - b * 2, top || mat, { y: h, r: r - b, step }); });
  }
  // A flat floor with rounded corners, as a fine grid.
  floor(w, d, mat, { x = 0, y = 0, z = 0, r = 0.02, step = now.light ? 0.2 : 0.13 } = {}) {
    return this.in(x, y, z, 0, () => {
      const p = this.part(mat), n = max(2, round(w / step)), m = max(2, round(d / step)), a = w / 2 - r, c = d / 2 - r, from = p.pos.length / 3;
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { let X = (i / n - 0.5) * w, Z = (j / m - 0.5) * d; const ex = abs(X) - a, ez = abs(Z) - c, l = hypot(ex, ez); if (r > 0 && ex > 0 && ez > 0 && l > r) { X = (X < 0 ? -1 : 1) * (a + ex / l * r); Z = (Z < 0 ? -1 : 1) * (c + ez / l * r); } this.point(p, X, 0, Z, 0, 1, 0); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = from + j * (n + 1) + i, B = A + n + 1; p.idx.push(A, B, A + 1, A + 1, B, B + 1); }
    });
  }
  drum(r, h, mat, { x = 0, y = 0, z = 0, r2 = r, b = 0.01, n = r > 0.3 ? 48 : r > 0.08 ? 28 : 12, seg = 0.4, hole } = {}) {
    if (!hole) this.solid(x, y, z, r * 1.7, h, r * 1.7);
    const a = atan2(r - r2, h), m = min(8, floor(h / seg)), off = (t) => (r - r2) * t, up = [[0, 0, a]]; for (let i = 1; i <= m; i++) up.push([h * i / (m + 1), off(i / (m + 1)), a]);
    b = min(b, h / 2, r2 / 2);
    return this.in(x, y, z, 0, () => this.loft(mat, ring(r, n), [...up, [h - b, off(1), a], [h - b * 0.3, off(1) + b * 0.3, PI / 4], [h, off(1) + b, PI / 2], ...(r2 > 0.3 ? [[h, off(1) + b, PI / 2, 0.8], [h, off(1) + b, PI / 2, 0.45]] : []), [h, off(1) + b, PI / 2, 0]]));
  }
  ball(r, mat, { x = 0, y = 0, z = 0, tall = 1, n = 12, from = -90, hole = true } = {}) {
    if (!hole) this.solid(x, y - r * tall, z, r * 1.5, r * 2 * tall, r * 1.5);
    const m = max(4, round(n * 0.6)), up = []; for (let i = 0; i <= m; i++) { const a = mix(from, 90, i / m) * PI / 180; up.push([y + sin(a) * r * tall, r - r * cos(a), a]); }
    return this.in(x, 0, z, 0, () => this.loft(mat, ring(r, n), up));
  }
  // A round bar between two points.
  rod([ax, ay, az], [bx, by, bz], r, mat, n = 8, cap = 0) {
    const p = this.part(mat), l = hypot(bx - ax, by - ay, bz - az), t = [(bx - ax) / l, (by - ay) / l, (bz - az) / l], u = abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let e = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; const q = hypot(...e); e = e.map((v) => v / q);
    const f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], from = p.pos.length / 3;
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2, d = e.map((v, j) => v * cos(a) + f[j] * sin(a)); this.point(p, ax + d[0] * r, ay + d[1] * r, az + d[2] * r, ...d); this.point(p, bx + d[0] * r, by + d[1] * r, bz + d[2] * r, ...d); }
    for (let i = 0; i < n; i++) { const A = from + i * 2, B = from + (i + 1) % n * 2; p.idx.push(A, B, A + 1, B, B + 1, A + 1); }
    if (cap) [[ax, ay, az, -1], [bx, by, bz, 1]].forEach(([x, y, z, s]) => { const o = this.point(p, x, y, z, t[0] * s, t[1] * s, t[2] * s); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, d = e.map((v, j) => (v * cos(a) + f[j] * sin(a)) * r); this.point(p, x + d[0], y + d[1], z + d[2], t[0] * s, t[1] * s, t[2] * s); } for (let i = 0; i < n; i++) { const A = o + 1 + i, B = o + 1 + (i + 1) % n; p.idx.push(o, s > 0 ? A : B, s > 0 ? B : A); } });
    return this;
  }
  // A ring made of round bar, lying flat.
  hoop(R, r, mat, { x = 0, y = 0, z = 0, n = 48, m = 8 } = {}) {
    const p = this.part(mat), from = p.pos.length / 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n * PI * 2, b = j / m * PI * 2, q = R + cos(b) * r; this.point(p, x + cos(a) * q, y + sin(b) * r, z + sin(a) * q, cos(a) * cos(b), sin(b), sin(a) * cos(b)); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = from + i * m + j, B = from + (i + 1) % n * m + j, C = from + i * m + (j + 1) % m, D = from + (i + 1) % n * m + (j + 1) % m; p.idx.push(A, C, B, B, C, D); }
    return this;
  }
  // A flat piece with four corners, given against the clock as seen from its front.
  quad(mat, a, b, c, d, n) { const p = this.part(mat), i = this.point(p, ...a, ...n); this.point(p, ...b, ...n); this.point(p, ...c, ...n); this.point(p, ...d, ...n); p.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); return p; }
  // Windows on the wall that faces z. Panes lean a hair in different directions, as real glass does, so each one catches the light on its own.
  panes(w, h, cols, rows, { x = 0, y = 0, z = 0, mat, room = 1, deep = 0.55, gap = 0, order } = {}) {
    const W = w / cols, H = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const l = x - w / 2 + i * W + gap, b = y + j * H + gap, u = floor(i / room), seed = order ? 0.02 + (j + 0.1 + 0.5 * this.rnd()) / rows * 0.27 : 0.03 + 0.94 * this.rnd(), key = room > 1 ? 0.03 + 0.94 * (((u * 37 + j * 71 + round(y * 10) * 13) % 97) / 97) : seed;
      const jx = (this.rnd() - 0.5) * 0.05, jy = (this.rnd() - 0.5) * 0.04, p = this.quad(mat, [l, b, z], [l + W - gap * 2, b, z], [l + W - gap * 2, b + H - gap * 2, z], [l, b + H - gap * 2, z], [jx, jy, 1]);
      const at = (i - u * room) * W; [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t]) => { p.rp.push(at + s * W, t * H); p.rs.push(W * room, H, deep, key); });
    }
    return this;
  }
  // Upright piers and floor edges that stand in front of the glass.
  grid(w, h, cols, rows, { x = 0, y = 0, z = 0, mat = K.pearl, pier = 0.05, beam = 0.07, deep = 0.07, ends = true, foot = true } = {}) {
    const W = w / cols, H = h / rows, bar = (l, r, b, t, f, side) => {
      this.quad(mat, [l, b, z + f], [r, b, z + f], [r, t, z + f], [l, t, z + f], [0, 0, 1]);
      if (side) { this.quad(mat, [l, b, z], [l, b, z + f], [l, t, z + f], [l, t, z], [-1, 0, 0]); this.quad(mat, [r, b, z + f], [r, b, z], [r, t, z], [r, t, z + f], [1, 0, 0]); }
      else { this.quad(mat, [l, t, z + f], [r, t, z + f], [r, t, z], [l, t, z], [0, 1, 0]); this.quad(mat, [l, b, z], [r, b, z], [r, b, z + f], [l, b, z + f], [0, -1, 0]); }
    };
    if (pier) for (let i = ends ? 0 : 1; i <= (ends ? cols : cols - 1); i++) { const c = x - w / 2 + i * W; bar(max(x - w / 2, c - pier / 2), min(x + w / 2, c + pier / 2), y, y + h, deep, 1); }
    if (beam) for (let j = foot ? 0 : 1; j <= rows; j++) { const c = y + j * H; bar(x - w / 2, x + w / 2, max(y, c - beam / 2), min(y + h, c + beam / 2), deep * 0.9, 0); }
    return this;
  }
  // The four walls of a block: fn(width of this wall, 0 front, 1 right, 2 back, 3 left).
  walls(w, d, fn, { x = 0, y = 0, z = 0, turn = 0 } = {}) {
    return this.in(x, y, z, turn, () => [[w, d, 0], [d, w, PI / 2], [w, d, PI], [d, w, -PI / 2]].forEach(([len, off, a], i) => this.in(sin(a) * off / 2, 0, cos(a) * off / 2, a, () => fn(len, i))));
  }
  // A flat roof with a low wall around it.
  roof(w, d, { x = 0, y = 0, z = 0, turn = 0, h = 0.08, lip = 0.05, wall = 0.06, r = 0.03, mat = K.pearl, top = K.stone, over = 0 } = {}) {
    w += over * 2; d += over * 2; this.in(x, y, z, turn, () => { this.solid(0, 0, 0, w, h, d); });
    const loop = plan(w, d, r), e = h + wall;
    this.in(x, y, z, turn, () => { this.loft(mat, loop, [[0, 0, 0], [e - 0.01, 0, 0], [e, 0.01, PI / 2], [e, lip, PI / 2], [e, lip, PI], [h, lip, PI]]); this.loft(top, loop, [[h, lip, PI / 2], [h, lip, PI / 2, 0.9], [h, lip, PI / 2, 0.6], [h, lip, PI / 2, 0]]); });
    if (over) this.in(x, y, z, turn, () => { const p = this.part(mat), i = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]].map(([a, b]) => this.point(p, a, 0, b, 0, -1, 0)); p.idx.push(i[0], i[2], i[1], i[0], i[3], i[2]); });
    return this;
  }
  /**
   * A building with real windows on all sides.
   * o: glass (material), cols, side (windows across the front and the sides), rows, mat, pier, beam, deep, room, plain (walls without windows, by number), and roof options.
   */
  block(w, h, d, o) {
    const { x = 0, y = 0, z = 0, turn = 0, glass, cols = 4, side = max(1, round(cols * d / w)), rows = 3, mat = K.pearl, pier = 0.06, beam = 0.08, deep = 0.06, room = 1, plain = [], roof = {}, order } = o;
    return this.in(x, y, z, turn, () => {
      this.solid(0, 0, 0, w - deep * 2, h, d - deep * 2);
      this.walls(w - deep * 2, d - deep * 2, (len, i) => {
        if (plain.includes(i)) { this.quad(mat, [-len / 2 - deep, 0, deep], [len / 2 + deep, 0, deep], [len / 2 + deep, h, deep], [-len / 2 - deep, h, deep], [0, 0, 1]); return; }
        const n = i % 2 ? side : cols; this.panes(len, h, n, rows, { mat: glass, room, order }); this.grid(len, h, n, rows, { mat, pier, beam, deep, ends: false });
      });
      const c = deep + pier * 0.6; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => this.box(c, h, c, mat, { x: a * (w - c) / 2, z: b * (d - c) / 2, r: 0.012, b: 0, hole: 1, seg: 0.6 }));
      if (roof) this.roof(w, d, { y: h, mat, ...roof });
    });
  }
  // Two slopes that meet in a ridge along x.
  gable(w, h, d, mat, { x = 0, y = 0, z = 0, turn = 0, over = 0.08, wall = K.pearl, thick = 0.05 } = {}) {
    return this.in(x, y, z, turn, () => {
      const a = w / 2, b = d / 2, l = hypot(h, b), ny = b / l, nz = h / l, A = a + over, k = 1 + over / b, B = b * k, y0 = -h * (k - 1); this.solid(0, 0, 0, w, h * 0.6, d * 0.6);
      [1, -1].forEach((s) => {
        const L = [-A * s, y0 + thick, B * s], R = [A * s, y0 + thick, B * s]; this.quad(mat, L, R, [A * s, h + thick, 0], [-A * s, h + thick, 0], [0, ny, nz * s]);
        this.quad(mat, [-A * s, y0, B * s], [A * s, y0, B * s], R, L, [0, 0, s]); this.quad(mat, [A * s, y0, B * s], [-A * s, y0, B * s], [-A * s, h, 0], [A * s, h, 0], [0, -ny, -nz * s]);
        const p = this.part(wall), i = this.point(p, a * s, 0, b * s, s, 0, 0); this.point(p, a * s, 0, -b * s, s, 0, 0); this.point(p, a * s, h, 0, s, 0, 0); p.idx.push(i, i + 1, i + 2);
        [1, -1].forEach((q) => { const e = [[A * s, y0, B * q], [A * s, y0 + thick, B * q], [A * s, h + thick, 0], [A * s, h, 0]]; if (q * s < 0) e.reverse(); this.quad(mat, ...e.reverse(), [s, 0, 0]); });
      });
    });
  }
  tree(x, z, s = 1, mat = K.leaf, y = 0) {
    const h = 0.3 + this.rnd() * 0.07, R = 0.2, n = now.light ? 9 : 26, turn = this.rnd() * 6; this.solid(x, y + (h - 0.12) * s, z, 0.32 * s, 0.4 * s, 0.32 * s);
    return this.in(x, y, z, turn, () => {
      this.drum(0.02, h + 0.05, K.slate, { r2: 0.012, n: 7, b: 0, hole: 1, seg: 9 });
      for (let i = 0; i < n; i++) { const v = 1 - (i + 0.5) / n * 1.72, a = i * 2.4, q = sqrt(max(0, 1 - v * v)), k = 0.66 + 0.24 * this.rnd(); this.puff(mat, cos(a) * q * R * k, h + 0.08 + v * R * 1.12 * k, sin(a) * q * R * k, (now.light ? 0.09 : 0.066) + 0.028 * this.rnd(), h + 0.05, R); }
    }, s);
  }
  // One small crown. Its surface turns towards the outside of the whole tree, so the tree shades as one soft shape.
  puff(mat, x, y, z, r, cy, R) {
    const p = this.part(mat), n = now.light ? 6 : 8, m = now.light ? 4 : 5, from = p.pos.length / 3;
    for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) {
      const a = (j / m - 0.5) * PI, b = (i + j * 0.5) / n * PI * 2, u = cos(a) * cos(b), v = sin(a), w = cos(a) * sin(b), X = x + u * r, Y = y + v * r, Z = z + w * r; let e = X / R * 0.8 + u * 0.55, f = (Y - cy) / R * 0.8 + v * 0.55, g = Z / R * 0.8 + w * 0.55; const l = hypot(e, f, g) || 1;
      this.point(p, X, Y, Z, e / l, f / l, g / l, clamp(0.5 + (Y - cy) / R * 0.34 + hypot(X, Y - cy, Z) / R * 0.3));
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = from + j * n + i, B = from + j * n + (i + 1) % n; p.idx.push(A, A + n, B, B, A + n, B + n); }
  }
  // A tall narrow tree.
  spire(x, z, s = 1, mat = K.leaf, y = 0) { this.solid(x, y, z, 0.2 * s, 0.8 * s, 0.2 * s); return this.in(x, y, z, 0, () => { this.drum(0.02, 0.1, K.slate, { n: 6, b: 0, hole: 1 }); for (let i = 0; i < 9; i++) { const v = i / 8, q = 0.105 * sin(PI * min(1, 0.22 + v * 0.8)) ** 0.8, a = i * 2.4; this.puff(mat, cos(a) * q * 0.32, 0.14 + v * 0.68, sin(a) * q * 0.32, q, 0.1 + v * 0.68, 0.14); } }, s); }
  hedge(w, d, x, z, h = 0.14, y = 0) { this.box(w + 0.05, 0.05, d + 0.05, K.snow, { x, y, z, b: 0.008 }); return this.box(w, h, d, K.moss, { x, y: y + 0.03, z, r: 0.03, b: 0.03, seg: 0.2 }); }
  person(x, z, { mat = K.navy, head = K.snow, s = 1, turn = 0, y = 0 } = {}) {
    this.solid(x, y, z, 0.1 * s, 0.3 * s, 0.09 * s);
    return this.in(x, y, z, turn, () => { this.loft(mat, plan(0.115, 0.085, 0.04), [[0, 0.018, 0], [0.12, 0.006, 0.02], [0.25, 0, 0], [0.292, 0.012, 0.7], [0.306, 0.032, 1.3], [0.308, 0.032, PI / 2, 0]]); this.ball(0.046, head, { y: 0.36, n: 10 }); }, s);
  }
  lampost(x, z, turn = 0, y = 0) { return this.in(x, y, z, turn, () => { this.drum(0.014, 0.82, K.dusk, { n: 7, b: 0, hole: 1, seg: 9 }); this.rod([0, 0.81, 0], [0.2, 0.85, 0], 0.011, K.dusk, 6); this.box(0.13, 0.02, 0.05, K.lamp, { x: 0.2, y: 0.828, hole: 1, b: 0.004 }); }); }
  bench(x, z, turn = 0, y = 0) { return this.in(x, y, z, turn, () => { this.box(0.42, 0.03, 0.13, K.mist, { y: 0.1, b: 0.006 }); [-0.15, 0.15].forEach((i) => this.box(0.03, 0.1, 0.11, K.dusk, { x: i, b: 0, hole: 1 })); }); }
  // Adds a finished kit to this one, smaller and somewhere else. Its soft corners are already worked out.
  join(k, x, y, z, turn = 0, size = 1) {
    k.bake(); this.in(x, y, z, turn, () => k.parts.forEach((q, mat) => {
      const p = this.part(mat), from = p.pos.length / 3, n = q.pos.length / 3; p.base = p.base || []; while (p.base.length < from) p.base.push(1);
      for (let i = 0; i < n; i++) { const o = i * 3; this.point(p, q.pos[o], q.pos[o + 1], q.pos[o + 2], q.nor[o], q.nor[o + 1], q.nor[o + 2]); p.base.push(q.ao[i]); }
      for (const key of ["tint", "skin", "rp", "rs", "uv"]) for (let i = 0; i < q[key].length; i++) p[key].push(q[key][i]); for (let i = 0; i < q.idx.length; i++) p.idx.push(q.idx[i] + from);
    }), size); this.extra.push(...k.extra); return this;
  }
  // Something printed or shown on a screen. paint(k, width, height, state) draws it.
  sign(w, h, paint, { x = 0, y = 0, z = 0, turn = 0, px = 240, glow = 1, r = 0 } = {}) {
    if (this.book) { const b = this.book, W = round(w * b.px), H = round(h * b.px); if (b.x + W > b.size) { b.x = 2; b.y += b.row + 3; b.row = 0; } const k = b.k; k.save(); k.translate(b.x, b.y); k.beginPath(); k.roundRect(0, 0, W, H, r * b.px); k.clip(); paint(k, W, H, b.state === undefined ? 14 : b.state); k.restore();
      const u = b.x / b.size, v = 1 - b.y / b.size, a = W / b.size, c = H / b.size; this.in(x, y, z, turn, () => this.quad(b.mat, [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], [0, 0, 1]).uv.push(u, v - c, u + a, v - c, u + a, v, u, v)); b.x += W + 3; b.row = max(b.row, H); return null; }
    const m = face(w, h, px, (k, s, W, H) => { if (r) { k.beginPath(); k.roundRect(0, 0, W, H, r * px); k.clip(); } paint(k, W, H, s); }, glow); m.paint(0);
    this.in(x, y, z, turn, () => { const [X, Y, Z, c, s, k] = this.t; m.position.set(X, Y + h * k / 2, Z); m.rotation.y = atan2(s, c); m.scale.setScalar(k); if (this.m) { m.updateMatrix(); m.applyMatrix4(this.m); } }); this.extra.push(m);
    return m;
  }
  // Works out how much open sky each point sees, so corners and the ground under things get softly darker.
  bake(reach = 0.8) {
    const S = this.solids, rays = now.light ? HEMI.filter((_, i) => i % 2) : HEMI, near = [];
    this.parts.forEach((p) => {
      const n = p.pos.length / 3; if (p.base) { while (p.base.length < n) p.base.push(1); p.ao = new Float32Array(p.base); return; } const out = p.ao = new Float32Array(n), P = p.pos, N = p.nor; let lx, ly, lz, lnx, lny, lnz;
      for (let i = 0; i < n; i++) {
        const o = i * 3, nx = N[o], ny = N[o + 1], nz = N[o + 2], x = P[o] + nx * 0.012, y = P[o + 1] + ny * 0.012, z = P[o + 2] + nz * 0.012;
        if (i && x === lx && y === ly && z === lz && nx === lnx && ny === lny && nz === lnz) { out[i] = out[i - 1] / (p.dim[i - 1] || 1) * p.dim[i]; continue; } lx = x; ly = y; lz = z; lnx = nx; lny = ny; lnz = nz;
        near.length = 0; for (let j = 0; j < S.length; j++) { const s = S[j], dx = s[0] - x, dy = s[1] - y, dz = s[2] - z, r = s[8] + reach; if (dx * dx + dy * dy + dz * dz < r * r) near.push(s); }
        let tx = ny, ty = -nx, tz = 0, l = hypot(tx, ty); if (l < 0.01) { tx = 1; ty = 0; l = 1; } tx /= l; ty /= l; const bx = -nz * ty, by = nz * tx, bz = nx * ty - ny * tx;
        let shut = 0;
        for (let q = 0; q < rays.length; q++) {
          const [u, v, w] = rays[q], dx = tx * u + bx * v + nx * w, dy = ty * u + by * v + ny * w, dz = tz * u + bz * v + nz * w; let hit = reach;
          for (let j = 0; j < near.length; j++) {
            const s = near[j], px = x - s[0], py = y - s[1], pz = z - s[2], c = s[6], e = s[7], ax = px * c - pz * e, az = pz * c + px * e, ux = dx * c - dz * e, uz = dz * c + dx * e;
            const ix = 1 / (ux || 1e-6), iy = 1 / (dy || 1e-6), iz = 1 / (uz || 1e-6), a1 = (-s[3] - ax) * ix, a2 = (s[3] - ax) * ix, b1 = (-s[4] - py) * iy, b2 = (s[4] - py) * iy, c1 = (-s[5] - az) * iz, c2 = (s[5] - az) * iz;
            const t0 = max(min(a1, a2), min(b1, b2), min(c1, c2)), t1 = min(max(a1, a2), max(b1, b2), max(c1, c2)); if (t1 > max(t0, 0) && t0 < hit && t0 > -0.02) hit = max(0, t0);
          }
          shut += 1 - hit / reach;
        }
        out[i] = clamp(1 - shut / rays.length * 1.18) * p.dim[i];
      }
    });
    return this;
  }
  done({ reach, soft = true } = {}) {
    const g = new Group(); if (soft && !this.joined) this.bake(reach);
    this.parts.forEach((p, mat) => {
      const e = new BufferGeometry(), n = p.pos.length / 3;
      e.setAttribute("position", new BufferAttribute(new Float32Array(p.pos), 3)); e.setAttribute("normal", new BufferAttribute(new Float32Array(p.nor), 3)); e.setAttribute("ao", new BufferAttribute(p.ao || new Float32Array(n).fill(1), 1));
      if (p.skin.length) { e.setAttribute("color", new BufferAttribute(new Float32Array(p.tint), 3)); e.setAttribute("skin", new BufferAttribute(new Uint8Array(p.skin.map((v) => v * 255)), 4, true)); }
      if (p.late.length) { e.setAttribute("late", new BufferAttribute(new Float32Array(p.late), 1)); e.setAttribute("who", new BufferAttribute(new Float32Array(p.who), 1)); }
      if (p.uv.length) e.setAttribute("uv", new BufferAttribute(new Float32Array(p.uv), 2));
      if (p.rs.length) { e.setAttribute("rp", new BufferAttribute(new Float32Array(p.rp), 2)); e.setAttribute("rs", new BufferAttribute(new Float32Array(p.rs), 4)); }
      e.setIndex(p.idx); const m = new Mesh(e, mat); m.castShadow = m.receiveShadow = !mat.transparent; if (mat.transparent) m.renderOrder = 2; if (this.grow) { m.customDepthMaterial = this.grow.depth; m.frustumCulled = false; } g.add(m);
    });
    this.extra.forEach((m) => g.add(m));
    return g;
  }
}
// One canvas that holds the signs of many small models.
export function book(size = 1024, px = 90) {
  const c = document.createElement("canvas"); c.width = c.height = size; const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  return { k: c.getContext("2d"), size, px, x: 2, y: 2, row: 0, map, mat: fit(new MeshBasicMaterial({ map, transparent: true, toneMapped: false }), { plain: 1 }) };
}
/** Builds one model: fn gets the kit; what it returns is not used. */
export const make = (fn, o) => { const k = new Kit(o && o.seed); fn(k); return k.done(o); };

/* ---------- Drawing on canvases ---------- */

export const font = (size, weight = 600) => weight + " " + size + "px 'Host Grotesk', sans-serif";
export function face(w, h, px, paint, glow = 1) {
  const c = document.createElement("canvas"); c.width = round(w * px); c.height = round(h * px);
  const k = c.getContext("2d"), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const m = new Mesh(new PlaneGeometry(w, h), glow ? new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }) : new MeshStandardMaterial({ map: t, transparent: true, roughness: 0.55 }));
  if (!glow) m.receiveShadow = true;
  m.paint = (state) => { if (m.state === state) return; m.state = state; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); k.save(); paint(k, state, c.width, c.height); k.restore(); t.needsUpdate = true; };
  return m;
}
export function pill(k, x, y, w, h, r, color) { k.fillStyle = color; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); }
export function text(k, s, x, y, size, color = "#0a1a30", weight = 600, align = "left") {
  k.font = font(size, weight); k.letterSpacing = (-0.025 * size) + "px"; k.fillStyle = color; k.textAlign = align; k.textBaseline = "alphabetic"; k.fillText(s, x, y); k.textAlign = "left";
}
export function tick(k, x, y, r, back = "#1fd6d6", line = "#0a1a30") {
  k.fillStyle = back; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
  k.strokeStyle = line; k.lineWidth = r * 0.2; k.lineCap = k.lineJoin = "round"; k.beginPath(); k.moveTo(x - r * 0.4, y + r * 0.02); k.lineTo(x - r * 0.1, y + r * 0.32); k.lineTo(x + r * 0.42, y - r * 0.3); k.stroke();
}
export function cover(k, img, x, y, w, h, fy = 0.5) { const s = max(w / img.width, h / img.height), a = w / s, b = h / s; k.drawImage(img, (img.width - a) / 2, (img.height - b) * fy, a, b, x, y, w, h); }
const photos = {};
export const photo = (url) => (photos[url] = photos[url] || new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; }));
export { DoubleSide };
