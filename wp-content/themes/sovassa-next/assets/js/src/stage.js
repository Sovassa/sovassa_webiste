/**
 * The 3D stage: one fixed canvas behind the page. Built into ../stage.min.js (see DESIGN.md).
 * Elements marked [data-stage="name"] are the places where a model stands. The page works
 * without this file: each place holds a still picture made from the same model.
 */
import {
  NeutralToneMapping, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color,
  CircleGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Quaternion, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer
} from "three";
import EDGES from "./ribbons.json";

const { min, max, PI, sin, cos, abs, hypot, atan2 } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const span = (v, a, b) => ease(clamp((v - a) / (b - a)));
const NAVY = 0x0f2949, TEAL = 0x1fd6d6;

const root = document.documentElement;
const base = window.SovassaStage || {};
if (window.__keepStage) base.keep = true;
const places = [...document.querySelectorAll("[data-stage]")];

// The models are built in small steps, so a phone can still scroll and tap while they are made.
const breathe = () => new Promise((go) => setTimeout(go));

async function start() {
  let gl;
  const canvas = document.createElement("canvas");
  canvas.className = "nx-stage";
  canvas.setAttribute("aria-hidden", "true");
  try { gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return; }
  const small = innerWidth < 1001;
  // Phone screens pack in up to three pixels per point, and anything much below that looks blurry in the hand.
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches, dense = devicePixelRatio || 1;
  let ratio = min(dense, touch ? 3 : small ? 1.75 : 2);
  // Battery savers hold phones at 30 frames a second (33 ms each). That is not a slow phone, so only longer frames
  // count there, and the picture never gets softer than two pixels per point.
  const softest = touch ? min(dense, 2) : 0.75, lag = touch ? 42 : 26;
  gl.setPixelRatio(ratio);
  gl.toneMapping = NeutralToneMapping;
  gl.toneMappingExposure = 1.02;
  gl.autoClear = false;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 1, 60);
  const DIST = 14;
  camera.position.z = DIST;

  /* ---------- Light: a white studio with long soft boxes ---------- */

  function studio(wall, boxes) {
    const room = new Scene();
    room.add(new Mesh(new BoxGeometry(24, 24, 24), new MeshBasicMaterial({ color: wall, side: BackSide })));
    boxes.forEach(([x, y, z, w, h, c, k]) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    });
    const p = new PMREMGenerator(gl), t = p.fromScene(room, 0.02).texture;
    p.dispose();
    return t;
  }
  await breathe();
  const day = studio(0x7f90a0, [[-5, 6, 9, 5, 3, 0xffffff, 7], [0, 11, 3, 16, 5, 0xffffff, 9], [-11, 2, 4, 3, 16, 0xffffff, 7], [11, 0, 1, 2.4, 16, 0xeaf6ff, 6], [3, -10, 5, 12, 2, 0xd9f7f7, 2.4], [-3, 3, 11, 5, 2.4, 0xffffff, 3]]);
  await breathe();
  const key = new DirectionalLight(0xffffff, 1.5); key.position.set(-4, 7, 8); scene.add(key);

  /* ---------- Small helpers ---------- */

  const metal = (color, o) => new MeshPhysicalMaterial(Object.assign({ color, metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }, o));
  const M = {
    navy: metal(NAVY), teal: metal(TEAL, { metalness: 0.55, roughness: 0.2 }), ink: new MeshBasicMaterial({ color: 0x071426, toneMapped: false }), steel: metal(0xcfd9e2, { roughness: 0.28 }),
    shell: metal(0x122238, { roughness: 0.34 }), dark: metal(0x0a1626, { roughness: 0.4, metalness: 0.6 }),
    white: new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    glass: new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false, toneMapped: false })
  };
  function rounded(w, h, r) {
    const s = new Shape(), x = w / 2, y = h / 2;
    s.absarc(x - r, r - y, r, -PI / 2, 0); s.absarc(x - r, y - r, r, 0, PI / 2);
    s.absarc(r - x, y - r, r, PI / 2, PI); s.absarc(r - x, r - y, r, PI, PI * 1.5);
    return s;
  }
  function slab(w, h, r, d, mat, bevel = 0.02) {
    const g = new ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, max(0.01, r - bevel)), { depth: max(0.001, d - bevel * 2), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 });
    g.translate(0, 0, bevel - d / 2);
    return new Mesh(g, mat);
  }
  const font = (size, weight = 600) => weight + " " + size + "px 'Host Grotesk', sans-serif";
  function face(w, h, px, paint) {
    const c = document.createElement("canvas");
    c.width = Math.round(w * px); c.height = Math.round(h * px);
    const k = c.getContext("2d"), t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    m.paint = (state) => { if (m.state === state) return; m.state = state; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); paint(k, state, c.width, c.height); t.needsUpdate = true; };
    return m;
  }
  function pill(k, x, y, w, h, r, color) { k.fillStyle = color; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); }
  function text(k, s, x, y, size, color = "#0a1a30", weight = 600, align = "left") {
    k.font = font(size, weight); k.letterSpacing = (-0.025 * size) + "px"; k.fillStyle = color; k.textAlign = align; k.textBaseline = "alphabetic"; k.fillText(s, x, y); k.textAlign = "left";
  }
  function tick(k, x, y, r, back = "#1fd6d6", line = "#0a1a30") {
    k.fillStyle = back; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
    k.strokeStyle = line; k.lineWidth = r * 0.2; k.lineCap = k.lineJoin = "round"; k.beginPath(); k.moveTo(x - r * 0.4, y + r * 0.02); k.lineTo(x - r * 0.1, y + r * 0.32); k.lineTo(x + r * 0.42, y - r * 0.3); k.stroke();
  }
  function cover(k, img, x, y, w, h, fy = 0.5) {
    const s = max(w / img.width, h / img.height), a = w / s, b = h / s;
    k.drawImage(img, (img.width - a) / 2, (img.height - b) * fy, a, b, x, y, w, h);
  }
  const photos = {};
  const photo = (name, url) => (photos[name] = photos[name] || new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; }));

  /* ---------- The symbol: four ribbons that can unroll into the edge of a phone ---------- */

  const W = 2, H = 4.12, R = 0.36;
  // A point on the phone's outline, measured clockwise in length from the top centre. Returns x, y, direction.
  function outline(s) {
    const a = W / 2 - R, b = H - 2 * R, q = PI * R / 2, total = 4 * a + 2 * b + 4 * q;
    s = ((s % total) + total) % total;
    const parts = [[a, 0, H / 2, 0], [q, a, H / 2 - R, PI / 2], [b, W / 2, b / 2, -PI / 2], [q, a, -b / 2, 0], [2 * a, a, -H / 2, PI], [q, -a, -b / 2, -PI / 2], [b, -W / 2, -b / 2, PI / 2], [q, -a, b / 2, PI], [a, -a, H / 2, 0]];
    for (let i = 0; i < 9; i++) {
      const [len, x, y, d] = parts[i];
      if (s <= len || i === 8) {
        if (i % 2) { const t = d - s / R; return [x + cos(t) * R, y + sin(t) * R, t - PI / 2]; }
        return [x + cos(d) * s, y + sin(d) * s, d];
      }
      s -= len;
    }
  }
  const AROUND = 4 * (W / 2 - R) + 2 * (H - 2 * R) + 2 * PI * R;
  // Where each ribbon ends up on that outline: start and end, clockwise from the top centre.
  const LAND = { a: [AROUND * 1.06, AROUND * 0.555], b: [AROUND * 0.56, AROUND * 0.5], c: [AROUND * 0.505, AROUND * 0.2335], t: [AROUND * 0.2275, AROUND * 0.0655] };
  const RING = 26;

  function ribbon(name, mat) {
    const [L, Q] = EDGES[name], n = L.length, src = [], land = LAND[name];
    for (let i = 0; i < n; i++) src.push({ x: (L[i][0] + Q[i][0]) / 2, y: (L[i][1] + Q[i][1]) / 2, hx: (L[i][0] - Q[i][0]) / 2, hy: (L[i][1] - Q[i][1]) / 2 });
    const dirs = [], lens = [], ends = [];
    let last = 0;
    for (let i = 0; i < n - 1; i++) {
      let d = atan2(src[i + 1].y - src[i].y, src[i + 1].x - src[i].x);
      if (i) while (d - last > PI) d -= 2 * PI; if (i) while (d - last < -PI) d += 2 * PI;
      last = d; dirs.push(d); lens.push(hypot(src[i + 1].x - src[i].x, src[i + 1].y - src[i].y));
      ends.push(outline(mix(land[0], land[1], i / (n - 1))));
    }
    ends.push(outline(land[1]));
    const td = [], tl = [];
    for (let i = 0; i < n - 1; i++) {
      let d = atan2(ends[i + 1][1] - ends[i][1], ends[i + 1][0] - ends[i][0]);
      if (i) { while (d - last > PI) d -= 2 * PI; while (d - last < -PI) d += 2 * PI; }
      last = d; td.push(d); tl.push(hypot(ends[i + 1][0] - ends[i][0], ends[i + 1][1] - ends[i][1]));
    }
    const midS = dirs[n >> 1], midT = td[n >> 1], turn = Math.round((midS - midT) / (2 * PI)) * 2 * PI;
    for (let i = 0; i < td.length; i++) td[i] += turn;

    const count = n + 6, pos = new Float32Array(count * RING * 3), idx = [];
    for (let i = 0; i < count - 1; i++) for (let j = 0; j < RING; j++) {
      const a = i * RING + j, b = i * RING + (j + 1) % RING, c = a + RING, d = b + RING;
      idx.push(a, c, b, b, c, d);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setIndex(idx);
    const mesh = new Mesh(g, mat);
    mesh.frustumCulled = false;
    const px = new Float32Array(n), py = new Float32Array(n), pd = new Float32Array(n);
    const front = name === "t" ? 1 : 0, mid = src[n >> 1], way = -mid.hx * sin(dirs[n >> 1]) + mid.hy * cos(dirs[n >> 1]) < 0 ? -1 : 1;
    let now = -1;
    mesh.set = (m) => {
      if (abs(m - now) < 0.0004) return;
      now = m;
      const c = n >> 1, e = ease(m);
      px[c] = mix(src[c].x, ends[c][0], e); py[c] = mix(src[c].y, ends[c][1], e);
      for (let i = c; i < n - 1; i++) { const d = mix(dirs[i], td[i], e), l = mix(lens[i], tl[i], e); pd[i] = d; px[i + 1] = px[i] + cos(d) * l; py[i + 1] = py[i] + sin(d) * l; }
      for (let i = c - 1; i >= 0; i--) { const d = mix(dirs[i], td[i], e), l = mix(lens[i], tl[i], e); pd[i] = d; px[i] = px[i + 1] - cos(d) * l; py[i] = py[i + 1] - sin(d) * l; }
      pd[n - 1] = pd[n - 2];
      // Integration drifts from the exact outline; settle on it at the end.
      const fix = span(m, 0.7, 1);
      const lift = sin(PI * m) * (front ? 1.1 : -0.5);
      for (let q = 0; q < count; q++) {
        const i = clamp(q - 3, 0, n - 1), cap = q < 3 ? [0.55, 0.86, 0.97][q] : q > n + 2 ? [0.97, 0.86, 0.55][q - n - 3] : 1;
        const s = src[i], d0 = dirs[min(i, n - 2)], d1 = pd[i];
        const along = s.hx * cos(d0) + s.hy * sin(d0), side = -s.hx * sin(d0) + s.hy * cos(d0);
        const roll = ease(clamp(m * 1.5 - 0.5 * abs(i / n - 0.5) * 2)) * PI / 2;
        const half = mix(side, 0.155 * way, e), sh = along * (1 - e);
        const thick = mix(0.2 * min(1, 0.35 + abs(side) * 3), 0.05, e);
        const x = mix(px[i], ends[i][0], fix), y = mix(py[i], ends[i][1], fix), z = (front ? 0.16 : 0) * (1 - e) + lift * sin(PI * i / n);
        const nx = -sin(d1), ny = cos(d1), tx = cos(d1), ty = sin(d1);
        const outX = q < 3 ? -(2 - q) * 0.018 : q > n + 2 ? (q - n - 3) * 0.018 : 0;
        for (let j = 0; j < RING; j++) {
          const t = j / RING * PI * 2, cs = cos(t), sn = sin(t);
          // A softened rectangle, so the ribbon has flat faces and polished edges.
          const u = Math.sign(cs) * Math.pow(abs(cs), 0.5) * half * cap, v = Math.sign(sn) * Math.pow(abs(sn), 0.72) * thick * cap;
          const a = u * cos(roll) - v * sin(roll), b = u * sin(roll) + v * cos(roll), f = abs(half) > 0.001 ? u / half : 0;
          const o = (q * RING + j) * 3;
          pos[o] = x + nx * a + tx * (f * sh + outX); pos[o + 1] = y + ny * a + ty * (f * sh + outX); pos[o + 2] = z + b;
        }
      }
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
    };
    return mesh;
  }
  function symbol(navy = M.navy, teal = M.teal) {
    const g = new Group(), all = ["a", "b", "c", "t"].map((n) => ribbon(n, n === "t" ? teal : navy));
    navy.side = teal.side = DoubleSide;
    all.forEach((m) => g.add(m));
    g.set = (m) => all.forEach((r) => r.set(m));
    g.set(0);
    return g;
  }

  /* ---------- The phone ---------- */

  const SW = 1.86, SH = 3.98, PX = 480, CW = SW * PX, CH = SH * PX;
  const screen = (paint) => face(SW, SH, PX, (k, s) => { k.save(); k.beginPath(); k.roundRect(0, 0, CW, CH, 0.29 * PX); k.clip(); paint(k, s); k.restore(); });
  const NOW = base.keep ? "9:41" : new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "");
  function bar(k, dark) { text(k, NOW, 86, 84, 36, dark ? "#fff" : "#0a1a30"); pill(k, CW / 2 - 105, 38, 210, 60, 30, "#05090f"); }

  function board() {
    const g = new Group();
    g.add(slab(1.86, 3.96, 0.3, 0.05, M.dark));
    const art = face(1.8, 3.9, 260, (k, s, w, h) => {
      k.strokeStyle = "#1a8f98"; k.lineWidth = 3; k.lineJoin = "round";
      for (let i = 0; i < 17; i++) { const x = 34 + i * 25, y = 420 + (i * 137) % 190; k.beginPath(); k.moveTo(x, 330); k.lineTo(x, y); k.lineTo(x + (i % 2 ? 36 : -36), y + 36); k.lineTo(x + (i % 2 ? 36 : -36), 660 + (i * 53) % 90); k.stroke(); k.beginPath(); k.arc(x + (i % 2 ? 36 : -36), 660 + (i * 53) % 90, 6, 0, 7); k.stroke(); }
    });
    art.paint(1); art.position.z = 0.028; g.add(art);
    const chip = (x, y, w, h, m, d = 0.09) => { const c = slab(w, h, 0.05, d, m, 0.012); c.position.set(x, y, 0.03 + d / 2); g.add(c); return c; };
    chip(-0.42, 1.42, 0.7, 0.62, M.steel); chip(0.45, 1.5, 0.52, 0.42, M.shell); chip(0.45, 0.98, 0.52, 0.32, M.steel); chip(-0.5, 0.84, 0.36, 0.3, M.teal, 0.07);
    chip(0.1, -0.98, 1.36, 1.5, M.shell, 0.11); chip(-0.74, -0.98, 0.12, 1.4, M.steel, 0.06);
    return g;
  }
  function phone(withRing) {
    const g = new Group();
    g.shell = new Group();
    g.shell.add(slab(1.94, 4.06, 0.33, 0.07, M.shell));
    const bump = slab(0.82, 0.82, 0.2, 0.09, M.dark); bump.position.set(0.46, 1.5, -0.07); g.shell.add(bump);
    [[0.27, 1.69], [0.27, 1.31], [0.65, 1.5]].forEach(([x, y]) => { const r = new Mesh(new TorusGeometry(0.13, 0.026, 12, 40), M.steel); r.position.set(x, y, -0.125); g.shell.add(r); const l = new Mesh(new SphereGeometry(0.12, 24, 12), M.dark); l.scale.z = 0.3; l.position.set(x, y, -0.115); g.shell.add(l); });
    g.board = board();
    g.under = new Group(); g.under.add(slab(1.9, 4.02, 0.31, 0.03, M.dark, 0.01));
    g.over = new Group(); g.glass = slab(1.93, 4.05, 0.33, 0.024, M.glass, 0.01);
    const sheen = screen((k) => { const l = k.createLinearGradient(0, CH * 0.75, CW, 0); l.addColorStop(0.32, "rgba(255,255,255,0)"); l.addColorStop(0.33, "rgba(255,255,255,.1)"); l.addColorStop(0.62, "rgba(255,255,255,.2)"); l.addColorStop(0.63, "rgba(255,255,255,0)"); k.fillStyle = l; k.fillRect(0, 0, CW, CH); k.strokeStyle = "rgba(255,255,255,.75)"; k.lineWidth = 5; k.beginPath(); k.roundRect(3, 3, CW - 6, CH - 6, 0.29 * PX); k.stroke(); });
    sheen.paint(1); sheen.position.z = 0.014; g.glass.add(sheen);
    [g.shell, g.board, g.under, g.over, g.glass].forEach((l) => g.add(l));
    if (withRing) { g.ring = symbol(); g.add(g.ring); }
    // e: how far the layers stand apart. on: whether the inside is there yet.
    g.open = (e, on = 1) => {
      const z = [-0.11, -0.05, 0.05, 0.085, 0.12], far = [-1.5, -0.75, 0, 0.62, 1.3];
      [g.shell, g.board, g.under, g.over, g.glass].forEach((l, i) => { l.visible = on > 0.01; l.position.z = mix(z[i], far[i], e) * mix(3, 1, on) + (1 - on) * (i - 2) * 0.5; l.scale.setScalar(mix(0.9, 1, on)); });
      g.board.visible = on > 0.01 && e > 0.02;
    };
    g.skins = {};
    g.skin = (name, under, over) => { g.skins[name] = [under, over]; under.position.z = 0.022; under.renderOrder = -0.5; g.under.add(under); if (over) g.over.add(over); };
    g.show = (name, a = 1) => Object.keys(g.skins).forEach((n) => g.skins[n].forEach((m) => { if (m) { m.visible = n === name && a > 0.01; m.material.opacity = a; } }));
    return g;
  }
  // A small card in the air: a white slab with something drawn on it.
  function card(w, h, paint, dark) {
    const g = new Group(), f = face(w, h, 360, (k, s, cw, ch) => { pill(k, 3, 3, cw - 6, ch - 6, min(0.2, h / 2) * 350, dark ? "#0a1a30" : "#fff"); paint(k, cw, ch, s); });
    f.position.z = 0.032; f.paint(0);
    g.add(slab(w, h, min(0.2, h / 2), 0.06, dark ? M.ink : M.white, 0.018), f);
    g.face = f;
    g.pop = (t) => { g.visible = t > 0.01; g.scale.setScalar(mix(0.6, 1, ease(clamp(t)))); };
    return g;
  }

  /* ---------- Work 1: the taxi ---------- */

  const at = (x, y) => new Vector3((x - 700) / 420 * SW - SW / 2, SH / 2 - (y - 118) / (420 / SW * SH) * SH, 0);
  function taxi(p) {
    const line = new CatmullRomCurve3([[743, 914], [710, 780], [683, 672], [700, 640], [790, 618], [880, 595], [898, 560], [868, 440], [846, 352], [860, 316], [960, 291], [1048, 269], [1062, 244], [1045, 175]].map((q) => at(q[0], q[1])), false, "catmullrom", 0.18);
    const under = screen((k, img) => { if (img) { const f = img.width / 1600; k.drawImage(img, 700 * f, 118 * f, 420 * f, 420 / CW * CH * f, 0, 0, CW, CH); } else { k.fillStyle = "#e6eeec"; k.fillRect(0, 0, CW, CH); } k.strokeStyle = "#fff"; k.lineWidth = 48; k.lineJoin = k.lineCap = "round"; k.beginPath(); [[743, 914], [676, 646], [905, 589], [838, 322], [1067, 264], [1045, 175]].forEach((q, i) => k[i ? "lineTo" : "moveTo"]((q[0] - 700) / 420 * CW, (q[1] - 118) / 420 * CW)); k.stroke(); bar(k); });
    under.paint(null);
    photo("map", base.map).then((i) => under.paint(i));
    const over = screen((k, s) => {
      pill(k, 24, CH - 660, CW - 48, 636, 96, "#fff");
      const t = [["Michael is 2 minutes away", "Black Tesla Model 3", "Contact driver"], ["Michael is outside", "Look for KLY 7840", "I am in the car"], ["8 minutes to Space Needle", "Arriving on time", "Share my trip"], ["You have arrived", "Paid with Visa", "Rate your ride"]][s];
      text(k, t[0], 84, CH - 552, 56); text(k, t[1], 84, CH - 490, 36, "#526479", 500);
      pill(k, 84, CH - 440, CW - 168, 14, 7, "#dfe7eb"); pill(k, 84, CH - 440, (CW - 168) * [0.25, 0.4, 0.72, 1][s], 14, 7, "#12aeb4");
      [["Standard", "$18.50"], ["Comfort", "$24.00"]].forEach((r, i) => { const w = (CW - 192) / 2, x = 84 + i * (w + 24); pill(k, x, CH - 384, w, 150, 38, i ? "#d3f6f5" : "#eef3f5"); text(k, r[0], x + 34, CH - 318, 38); text(k, r[1], x + 34, CH - 268, 34, "#40546a", 500); });
      pill(k, 84, CH - 200, CW - 168, 118, 59, "#0a1a30"); text(k, t[2], CW / 2, CH - 128, 40, "#fff", 600, "center");
    });
    p.skin("taxi", under, over);
    const map = new Group(); map.position.z = 0.03; p.under.add(map);
    const tube = new Mesh(new TubeGeometry(line, 220, 0.026, 8), new MeshBasicMaterial({ color: 0x06b3b5, toneMapped: false })), whole = tube.geometry.index.count;
    tube.scale.z = 0.5; map.add(tube);
    const pin = new Group(), stick = new Mesh(new SphereGeometry(0.085, 32, 20), M.navy), foot = new Mesh(new TorusGeometry(0.09, 0.016, 10, 40), M.teal);
    stick.position.z = 0.24; const leg = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0, 0, 0.24)]), 4, 0.018, 8), M.navy); pin.add(stick, foot, leg); pin.position.copy(line.getPoint(1)); map.add(pin);
    const car = new Group();
    const low = slab(0.42, 0.2, 0.075, 0.085, M.navy, 0.022); low.position.z = 0.075; const top = slab(0.23, 0.165, 0.06, 0.075, M.teal, 0.022); top.position.set(-0.02, 0, 0.145); car.add(low, top);
    [[-0.13, 0.1], [0.13, 0.1], [-0.13, -0.1], [0.13, -0.1]].forEach(([x, y]) => { const w = new Mesh(new SphereGeometry(0.045, 16, 10), M.dark); w.scale.y = 0.5; w.position.set(x, y, 0.045); car.add(w); });
    car.scale.setScalar(1.12); map.add(car);
    const cards = [card(1.5, 0.74, (k, w, h) => { text(k, "Driver matched", 44, 116, 64); text(k, "Closest car, 0.8 miles", 44, 190, 42, "#526479", 500); }), card(1.18, 0.74, (k, w, h) => { text(k, "Paid automatically", 40, 88, 38, "#b9c8d8", 500); text(k, "$24.00", 40, 196, 96, "#fff"); }, true)];
    p.add(...cards);
    const a = new Vector3(), b = new Vector3();
    p.route = line; p.car = car; p.pin = pin;
    return (on, t, e) => {
      map.visible = on > 0.4; cards.forEach((c, i) => c.pop(on > 0.98 ? (i ? span(t, 0.7, 0.8) : span(t, 0.12, 0.2) * (1 - span(t, 0.62, 0.7))) : 0));
      if (on < 0.01) return;
      over.paint(t < 0.3 ? 0 : t < 0.5 ? 1 : t < 0.78 ? 2 : 3);
      const d = clamp(0.16 + t * 0.94, 0.01, 0.985);
      line.getPointAt(d, a); line.getPointAt(min(1, d + 0.012), b); car.position.copy(a); car.rotation.z = atan2(b.y - a.y, b.x - a.x);
      tube.geometry.setDrawRange(0, Math.floor(whole * line.getUtoTmapping(d) / 48) * 48);
      stick.position.z = 0.24 + 0.02 * sin(clock * 2.4);
      cards[0].position.set(-1.5, -0.2, 0.75 + e); cards[1].position.set(1.18, 0.75, 0.7 + e);
    };
  }

  /* ---------- The city that rises out of the taxi map ---------- */

  // Streets follow assets/images/map.svg: blocks of 104 by 78 every 118 by 92, turned 14 degrees.
  function city(p, line) {
    const g = new Group(), TURN = 14 * PI / 180, U = SW / 420, seed = base.keep || still ? 7 : Math.floor(Math.random() * 900) + 1;
    let n = seed; const rnd = () => { n = (n * 16807) % 2147483647; return (n % 10000) / 10000; }; rnd(); rnd();
    const spot = (x, y) => { const a = -TURN, dx = x - 800, dy = y - 500; return at(800 + dx * cos(a) - dy * sin(a), 500 + dx * sin(a) + dy * cos(a)); };
    const road = line.getSpacedPoints(90), clear = (v) => road.reduce((m, q) => min(m, hypot(q.x - v.x, q.y - v.y)), 9);
    let dark = 0; const tones = [M.white, M.white, new MeshPhysicalMaterial({ color: 0xd5e0e8, roughness: 0.3, clearcoat: 0.6 }), M.navy, M.teal], leaf = new MeshPhysicalMaterial({ color: 0x3fb8a6, roughness: 0.7 }), pale = tones[2];
    const walls = {};
    function wall(c, r, dark) {
      const key = c + "." + r + dark;
      if (!walls[key]) {
        const e = document.createElement("canvas"); e.width = c * 22; e.height = r * 26; const k = e.getContext("2d");
        for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const lit = (i * 7 + j * 5 + c) % 9 === 0; k.fillStyle = lit ? "#1fd6d6" : dark ? "#5f86ad" : "#9db4c5"; k.beginPath(); k.roundRect(i * 22 + 5, j * 26 + 5, 12, 16, 2); k.fill(); }
        const t = new CanvasTexture(e); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
        walls[key] = new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false });
      }
      return walls[key];
    }
    function solid(w, d, h, r, mat) {
      const e = new ExtrudeGeometry(rounded(w - 0.012, d - 0.012, r), { depth: h - 0.006, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 5 });
      return new Mesh(e, mat);
    }
    // Only the two walls that face the camera get windows.
    function tower(w, d, h, mat, plain) {
      const b = new Group(), dark = mat === M.navy || mat === M.teal; b.add(solid(w, d, h, 0.018, mat));
      if (!plain) {
        const rows = max(1, Math.round(h / 0.062)), a = new Mesh(new PlaneGeometry(w * 0.86, h * 0.88), wall(max(2, Math.round(w / 0.05)), rows, dark)), c = new Mesh(new PlaneGeometry(d * 0.86, h * 0.88), wall(max(2, Math.round(d / 0.05)), rows, dark));
        a.rotation.x = PI / 2; a.position.set(0, -d / 2 - 0.004, h * 0.5); c.rotation.set(PI / 2, -PI / 2, 0); c.position.set(-w / 2 - 0.004, 0, h * 0.5); b.add(a, c);
      }
      return b;
    }
    const all = [], shadows = [];
    function put(o, v, w, d, h, late) { o.position.set(v.x, v.y, 0.012); o.rotation.z = TURN; g.add(o); shadows.push([v, w, d, h]); all.push({ o, late: late === undefined ? hypot(v.x, v.y + 0.4) / 2.4 : late }); return o; }

    // Landmarks. Each service has its own place, plus a clinic that belongs to the skyline.
    const cells = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) {
      const x = 651 + i * 118 - 118, y = -25 + j * 92, v = spot(x + 52, y + 39), ok = [[0, 0], [104, 0], [0, 78], [104, 78]].every(([a, b]) => { const q = spot(x + a, y + b); return abs(q.x) < 0.9 && abs(q.y) < 1.93 && !(abs(q.x) > 0.72 && abs(q.y) > 1.78); });
      cells.push({ x, y, v, ok, far: clear(v) });
    }
    const nearest = (x, y) => cells.filter((c) => c.ok && !c.used && c.far > 0.27).sort((a, b) => hypot(a.v.x - x, a.v.y - y) - hypot(b.v.x - x, b.v.y - y))[0];
    const own = (x, y) => { const c = nearest(x, y); c.used = true; return c.v; }, block = (x, y) => { const c = cells.find((o) => o.x === x && o.y === y); c.used = true; return c.v; };
    const clinicAt = own(-0.62, 0.62), shopAt = own(0.42, -0.98), endAt = own(0.3, 1.72);
    const clinic = new Group(), shop = new Group(), needle = new Group();
    clinic.add(tower(0.4, 0.29, 0.17, M.white)); { const top = tower(0.25, 0.2, 0.17, M.white); top.position.set(0.05, 0.02, 0.17); clinic.add(top); const c1 = solid(0.15, 0.05, 0.03, 0.006, M.teal), c2 = solid(0.05, 0.15, 0.03, 0.006, M.teal); c1.position.set(0.05, 0.02, 0.345); c2.position.copy(c1.position); clinic.add(c1, c2); const door = solid(0.1, 0.03, 0.1, 0.006, M.navy); door.position.set(-0.08, -0.15, 0); clinic.add(door); }
    shop.add(tower(0.4, 0.28, 0.2, M.navy, true)); { const glass = new Mesh(new PlaneGeometry(0.34, 0.1), new MeshBasicMaterial({ color: 0xbff3f3, toneMapped: false })); glass.rotation.x = PI / 2; glass.position.set(0, -0.145, 0.07); shop.add(glass); for (let i = 0; i < 8; i++) { const slat = solid(0.052, 0.11, 0.014, 0.004, i % 2 ? M.white : M.teal); slat.position.set(-0.182 + i * 0.052, -0.18, 0.15); slat.rotation.x = 0.42; shop.add(slat); } [[-0.1, 0.03, 0.1], [0.03, 0.05, 0.08], [0.12, -0.02, 0.09]].forEach(([x, y, z]) => { const b = solid(z, z, z, 0.006, pale); b.position.set(x, y, 0.2); shop.add(b); const tape = solid(z * 0.22, z + 0.004, 0.004, 0.001, M.teal); tape.position.set(x, y, 0.2 + z); shop.add(tape); }); }
    { const leg = (r1, r2, h, z, m) => { const c = new Mesh(new CylinderGeometry(r1, r2, h, 28), m); c.rotation.x = PI / 2; c.position.z = z; needle.add(c); }; leg(0.018, 0.06, 0.56, 0.28, M.white); leg(0.13, 0.05, 0.05, 0.57, M.white); leg(0.135, 0.135, 0.022, 0.605, M.teal); leg(0.05, 0.12, 0.05, 0.64, M.white); leg(0.003, 0.012, 0.2, 0.76, M.navy); }
    put(clinic, clinicAt, 0.4, 0.29, 0.3, 0.25); put(shop, shopAt, 0.4, 0.28, 0.22, 0.4); put(needle, endAt, 0.14, 0.14, 0.5, 0.75);

    // SEO: three buildings, and a magnifier that finds the one that grows.
    const seoAt = block(887, 527), bars = [0.15, 0.22, 0.3].map((h, i) => { const b = tower(0.115, 0.2, h, i === 2 ? M.teal : M.white); b.position.x = (i - 1) * 0.135; return b; }), seo = new Group(); seo.add(...bars); put(seo, seoAt, 0.4, 0.2, 0.24, 0.5);
    const lens = new Group(); { const ring = new Mesh(new TorusGeometry(0.135, 0.02, 12, 48), M.navy), pane = new Mesh(new CircleGeometry(0.13, 40), new MeshBasicMaterial({ color: 0xbff3f3, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })), grip = new Mesh(new CylinderGeometry(0.022, 0.026, 0.17, 16), M.teal); grip.position.set(0.155, -0.155, 0); grip.rotation.z = PI / 4; lens.add(ring, pane, grip); }
    // Design: floors that come apart and close again, under a pencil.
    const uxAt = block(1005, 251), ux = new Group(), floors = [0, 1, 2, 3].map((i) => { const b = solid(0.3, 0.25, 0.062, 0.03, [M.navy, M.white, M.teal, M.white][i]); ux.add(b); return b; }); put(ux, uxAt, 0.3, 0.25, 0.28, 0.6);
    const pencil = new Group(); { const stick = new Mesh(new CylinderGeometry(0.024, 0.024, 0.2, 16), M.teal), tip = new Mesh(new CylinderGeometry(0.024, 0.002, 0.06, 16), M.navy), end = new Mesh(new CylinderGeometry(0.025, 0.025, 0.035, 16), M.white); stick.position.y = 0.16; tip.position.y = 0.03; end.position.y = 0.277; pencil.add(stick, tip, end); }
    // Google Ads: a billboard.
    const adAt = block(651, 895), ad = new Group(), board = new Group(); { [-0.13, 0.13].forEach((x) => { const post = new Mesh(new CylinderGeometry(0.012, 0.012, 0.2, 12), M.navy); post.rotation.x = PI / 2; post.position.set(x, 0, 0.1); ad.add(post); });
      const back = solid(0.5, 0.045, 0.29, 0.012, M.navy); back.position.z = 0; const sign = (y, turn) => { const m = face(0.45, 0.25, 700, (k, st, w, h) => { pill(k, 0, 0, w, h, 14, "#1fd6d6"); pill(k, 20, 20, 62, 40, 10, "#0a1a30"); text(k, "Ad", 51, 50, 28, "#fff", 600, "center"); text(k, "Your offer,", 20, 104, 40); text(k, "seen today", 20, 146, 40); pill(k, w - 78, 20, 58, 58, 29, "#fff"); k.strokeStyle = "#0a1a30"; k.lineWidth = 6; k.beginPath(); k.moveTo(w - 58, 50); k.lineTo(w - 38, 50); k.moveTo(w - 47, 41); k.lineTo(w - 38, 50); k.lineTo(w - 47, 59); k.stroke(); }); m.paint(1); m.rotation.set(PI / 2, turn, 0); m.position.set(0, y, 0.145); return m; };
      board.add(back, sign(-0.03, 0), sign(0.03, PI)); board.position.z = 0.17; ad.add(board); } put(ad, adAt, 0.3, 0.06, 0.3, 0.8);
    // Social media: a post that collects hearts.
    const heart = (size, mat) => { const h = new Shape(); h.moveTo(0, -0.5); h.bezierCurveTo(-0.75, 0, -0.55, 0.55, -0.24, 0.5); h.bezierCurveTo(-0.08, 0.48, 0, 0.34, 0, 0.26); h.bezierCurveTo(0, 0.34, 0.08, 0.48, 0.24, 0.5); h.bezierCurveTo(0.55, 0.55, 0.75, 0, 0, -0.5); const m = new Mesh(new ExtrudeGeometry(h, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 10 }), mat); m.scale.setScalar(size); return m; };
    const talkAt = block(769, 711), talk = new Group(), post = new Group(); talk.add(tower(0.36, 0.26, 0.11, M.white)); put(talk, talkAt, 0.36, 0.26, 0.12, 0.45);
    { const tail = new Mesh(new CylinderGeometry(0.045, 0.002, 0.08, 3), M.white); tail.position.set(-0.05, -0.135, 0); post.add(slab(0.32, 0.24, 0.08, 0.05, M.white, 0.012), tail); const h = heart(0.13, M.teal); h.position.z = 0.026; post.add(h); }
    const hearts = [0, 1, 2, 3].map((i) => heart(0.07, i % 2 ? M.navy : M.teal)); hearts.forEach((h) => { h.size = 0.07; });
    // Content: a press that turns out pages.
    const pressAt = block(769, 343), press = new Group(), pages = [0, 1, 2].map((i) => { const o = new Group(), m = face(0.18, 0.24, 700, (k, st, w, h) => { pill(k, 0, 0, w, h, 8, "#fff"); pill(k, 14, 14, w - 28, 44, 5, i === 1 ? "#1fd6d6" : "#c6d5df"); [74, 92, 110, 128].forEach((y, q) => pill(k, 14, y, (w - 28) * [1, 0.86, 1, 0.6][q], 8, 4, "#8ba3b6")); }); m.paint(1); m.position.set(0, 0.13, 0.011); o.add(slabAt(0.18, 0.24, 0.13), m); return o; });
    function slabAt(w, h, y) { const m = slab(w, h, 0.012, 0.018, M.white, 0.004); m.position.y = y; return m; }
    press.add(solid(0.36, 0.2, 0.13, 0.03, M.navy)); { const lip = solid(0.28, 0.05, 0.012, 0.006, M.teal); lip.position.z = 0.128; press.add(lip); } put(press, pressAt, 0.36, 0.2, 0.18, 0.55);
    // AI: signals leave the tower.
    const signals = [0, 1, 2].map(() => new Mesh(new TorusGeometry(0.16, 0.009, 8, 56), new MeshBasicMaterial({ color: TEAL, transparent: true, depthWrite: false, toneMapped: false }))), moons = [0, 1, 2].map((i) => new Mesh(new SphereGeometry(0.022, 16, 12), i ? M.teal : M.navy));
    g.add(lens, pencil, post, ...hearts, ...pages, ...signals, ...moons);

    const parks = { "415,895": 1, "533,619": 1, "533,343": 1, "651,67": 1, "769,-25": 1 };
    cells.forEach((c) => {
      if (!c.ok || c.used) return;
      const park = parks[c.x + "," + c.y] || rnd() < 0.09;
      [[28, 39, 48], [78, 39, 44]].forEach(([dx, dy, w]) => {
        const v = spot(c.x + dx, c.y + dy); if (clear(v) < 0.19) return;
        if (park) { for (let q = 0; q < 4; q++) { const t = new Mesh(new SphereGeometry(0.03 + rnd() * 0.018, 14, 10), leaf), h = spot(c.x + dx - 14 + (q % 2) * 26, c.y + 18 + (q >> 1) * 40); t.scale.z = 1.35; const o = new Group(); t.position.z = 0.045; o.add(t); put(o, h, 0.05, 0.05, 0.05); } return; }
        const front = clamp((v.y + 1.95) / 3.9), W0 = w * U * 0.92, two = rnd() < 0.4; let tall = (0.1 + rnd() * 0.2) * (0.75 + front) + (rnd() < 0.2 ? 0.22 * front : 0); const k = rnd(), bold = k > 0.86 && dark < 4 && ++dark, mat = tones[bold ? (dark === 3 ? 4 : 3) : k < 0.6 ? 0 : 2];
        if (bold) tall = min(tall, 0.42);
        // Neighbours stay low, so no landmark is hidden.
        if ([uxAt, seoAt, pressAt, talkAt, adAt, shopAt].some((f) => hypot(v.x - f.x, v.y - f.y) < 0.42)) tall = min(tall, 0.15);
        if (two) [[-18, 0], [18, 1]].forEach(([oy, u]) => { const h = tall * (u ? 0.62 : 1); put(tower(W0, 0.135, h, u ? M.white : mat), spot(c.x + dx, c.y + dy + oy), W0, 0.135, h); });
        else { const o = tower(W0, 0.29, tall, mat); if (rnd() < 0.55) { const cap = solid(W0 * 0.5, 0.12, 0.028, 0.008, k < 0.5 ? pale : M.white); cap.position.set(0, 0.02, tall); o.add(cap); } put(o, v, W0, 0.29, tall); }
      });
    });
    // Soft shadows, painted once on the ground.
    const ground = face(SW, SH, 220, (k, st, cw, ch) => { shadows.forEach(([v, w, d, h]) => { k.save(); k.shadowColor = "rgba(10,26,48,.42)"; k.shadowBlur = 9 + h * 16; k.shadowOffsetX = 3000 + h * 34; k.shadowOffsetY = 5 + h * 26; k.fillStyle = "#000"; k.translate((v.x + SW / 2) * 220 - 3000, (SH / 2 - v.y) * 220); k.rotate(-TURN); k.fillRect(-w * 110, -d * 110, w * 220, d * 220); k.restore(); }); });
    ground.paint(1); ground.position.z = 0.006; ground.renderOrder = -0.4; g.add(ground);

    // Small traffic, and a drone that carries a parcel from the shop.
    const cars = [[644, 1, 0.05, 0], [762, -1, 0.065, 1], [880, 1, 0.055, 2], [998, -1, 0.05, 0], [762, 1, 0.045, 3]].map(([x, way, speed, tone], i) => { const o = solid(0.03, 0.062, 0.024, 0.01, [M.navy, M.teal, M.white, M.steel][tone]); o.rotation.z = TURN; g.add(o); return { o, x: x + way * 3, way, speed, at: i * 0.23 }; });
    const drone = new Group(), parcel = solid(0.1, 0.1, 0.09, 0.01, pale), hub = solid(0.13, 0.08, 0.035, 0.016, M.navy), rotors = [];
    parcel.position.z = -0.11; const tape = solid(0.022, 0.104, 0.093, 0.002, M.teal); tape.position.z = -0.111; drone.add(hub, parcel, tape);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y]) => { const t = new Mesh(new TorusGeometry(0.05, 0.007, 8, 28), M.teal), arm = new Mesh(new BoxGeometry(0.075, 0.012, 0.01), M.navy), blade = new Mesh(new BoxGeometry(0.085, 0.008, 0.003), M.white); t.position.set(x * 0.105, y * 0.09, 0.02); arm.position.set(x * 0.055, y * 0.05, 0.018); arm.rotation.z = atan2(y * 0.09, x * 0.105); blade.position.set(x * 0.105, y * 0.09, 0.026); rotors.push(blade); drone.add(t, arm, blade); });
    g.add(drone);
    const S = shopAt, flight = new CatmullRomCurve3([new Vector3(S.x + 0.02, S.y + 0.08, 0.62), new Vector3(S.x + 0.32, S.y + 0.7, 0.95), new Vector3(0.52, 0.55, 1.0), new Vector3(0.05, 0.62, 0.9), new Vector3(0.12, -0.3, 0.86)], true);
    const q = new Vector3(), away = new Quaternion(), up3 = (v, z) => new Vector3(v.x, v.y, z);
    // Where each service's label points: web, apps (the car, moved by the scene), AI, SEO, design, ads, social, content.
    g.tops = [up3(shopAt, 0.36), up3(shopAt, 0.2), up3(endAt, 0.9), up3(seoAt, 0.62), up3(uxAt, 0.52), up3(adAt, 0.5), up3(talkAt, 0.5), up3(pressAt, 0.4)];
    g.feet = [shopAt, null, endAt, seoAt, uxAt, adAt, talkAt, pressAt];
    p.under.add(g); g.position.z = 0.026;
    // up: how far the city has risen, 0 to 1. v: how far each service's small show has run, 0 to 1. bump: a lift when chosen.
    g.step = (up, v, bump) => {
      const fly = ease(v[0]) % 1, go = v.map((t) => sin(PI * clamp(t))), out = max(0.001, span(up, 0.6, 1));
      g.visible = up > 0.002; if (!g.visible) return;
      all.forEach(({ o, late }) => { const t = clamp((up * 1.75 - late * 0.75)), e = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * cos(t * 5); o.scale.z = max(0.001, e); o.visible = t > 0.01; });
      [shop, null, needle, seo, ux, ad, talk, press].forEach((o, i) => { if (o) o.position.z = 0.012 + bump[i] * 0.05; });
      away.copy(p.quaternion).invert();
      bars.forEach((b, i) => { b.scale.z = 1 + go[3] * [0.1, 0.25, 0.9][i]; });
      lens.quaternion.copy(away); lens.scale.setScalar(out); { const x = -0.15 + 0.3 * ease(clamp(v[3] * 2.2)) * (v[3] > 0.8 ? 1 - ease((v[3] - 0.8) / 0.2) : 1); lens.position.set(seoAt.x + x * cos(TURN), seoAt.y + x * sin(TURN) - 0.06, 0.42 + go[3] * 0.18 + 0.015 * sin(clock * 1.6)); }
      floors.forEach((b, i) => { b.position.z = i * (0.066 + go[4] * 0.085); b.rotation.z = go[4] * (i - 1.5) * 0.22; });
      pencil.quaternion.copy(away); pencil.rotateZ(-0.55 + 0.12 * sin(clock * 1.3 + go[4] * 9)); pencil.scale.setScalar(out); pencil.position.set(uxAt.x + 0.1 * cos(v[4] * PI * 4) * go[4] + 0.02, uxAt.y + 0.07 * sin(v[4] * PI * 4) * go[4], 0.3 + go[4] * 0.27);
      ad.rotation.z = -0.36; board.rotation.z = ease(clamp(v[5] * 1.6)) * PI * 2;
      post.quaternion.copy(away); post.scale.setScalar(out * (1 + go[6] * 0.12)); post.position.set(talkAt.x, talkAt.y, 0.34 + 0.015 * sin(clock * 1.4 + 1));
      hearts.forEach((h, i) => { const t = (v[6] * 2.4 - i * 0.28) % 1, live = v[6] > 0 && v[6] < 1 && t > 0; h.visible = live; if (live) { h.quaternion.copy(away); h.scale.setScalar(h.size * sin(PI * t) * 1.3); h.position.set(talkAt.x + [-0.16, 0.18, 0.02, -0.04][i] + 0.04 * sin(t * 6 + i), talkAt.y, 0.44 + t * 0.55); } });
      pages.forEach((o, i) => { o.quaternion.copy(away); o.rotateZ((1 - i) * (0.1 + go[7] * 0.38)); o.scale.setScalar(out); o.position.set(pressAt.x, pressAt.y - 0.012 * i, 0.09 + go[7] * 0.12); });
      signals.forEach((o, i) => { const t = (v[2] * 3 - i * 0.33) % 1, live = v[2] > 0 && v[2] < 1 && t > 0; o.visible = live; if (live) { o.position.set(endAt.x, endAt.y, 0.62 + t * 0.18); o.scale.setScalar(1 + t * 2.2); o.material.opacity = 1 - t; } });
      moons.forEach((o, i) => { const a = clock * 0.9 + i * PI * 2 / 3; o.scale.setScalar(out); o.position.set(endAt.x + 0.21 * cos(a), endAt.y + 0.21 * sin(a), 0.6 + 0.04 * sin(a * 2)); });
      ground.material.opacity = ease(up);
      cars.forEach((c) => { const t = ((clock * c.speed + c.at) % 1), v = spot(c.x, c.way > 0 ? mix(1010, 60, t) : mix(60, 1010, t)); c.o.position.set(v.x, v.y, 0.012); c.o.visible = up > 0.6 && abs(v.x) < 0.88 && abs(v.y) < 1.86; });
      flight.getPoint(fly, q); drone.position.copy(q); drone.position.z += 0.025 * sin(clock * 2.2); drone.rotation.z = TURN + sin(fly * PI * 2) * 0.5; drone.rotation.x = -0.12 * sin(fly * PI); drone.scale.setScalar(max(0.001, span(up, 0.55, 0.95)));
      rotors.forEach((b) => { b.rotation.z = clock * 34; });
    };
    return g;
  }

  /* ---------- Work 2: the clinic ---------- */

  function health(p) {
    let img = null;
    const under = screen((k) => { k.fillStyle = "#f3f7f9"; k.fillRect(0, 0, CW, CH); if (img) { cover(k, img, 0, 0, CW, 900); const g = k.createLinearGradient(0, 640, 0, 900); g.addColorStop(0, "rgba(243,247,249,0)"); g.addColorStop(1, "#f3f7f9"); k.fillStyle = g; k.fillRect(0, 640, CW, 262); } bar(k, false); });
    under.paint(0);
    photo("clinic", base.images + "ind-health.webp").then((i) => { img = i; under.paint(1); });
    const over = screen((k, s) => {
      pill(k, 32, 830, CW - 64, CH - 862, 96, "#fff");
      text(k, s ? "Booked for 10:00" : "Pick a time", 88, 950, 68); text(k, "Dr. Elena Chen, video visit", 88, 1014, 38, "#526479", 500);
      ["9:00", "9:30", "10:00", "11:30", "1:00", "2:30"].forEach((t, i) => { const w = (CW - 176 - 40) / 3, x = 88 + (i % 3) * (w + 20), y = 1080 + (i > 2 ? 150 : 0), on = s && i === 2; pill(k, x, y, w, 126, 34, on ? "#0a1a30" : "#eef4f6"); text(k, t, x + w / 2, y + 78, 44, on ? "#fff" : "#0a1a30", 600, "center"); });
      if (s > 1) { pill(k, 88, 1410, CW - 176, 150, 44, "#d3f6f5"); tick(k, 168, 1485, 38, "#0a1a30", "#1fd6d6"); text(k, "Visit saved to your records", 232, 1500, 41); }
      pill(k, 88, CH - 236, CW - 176, 130, 65, s ? "#12aeb4" : "#0a1a30"); text(k, s ? "Join the visit" : "Confirm", CW / 2, CH - 156, 44, s ? "#0a1a30" : "#fff", 600, "center");
    });
    p.skin("health", under, over);
    let doc = null;
    const call = card(1.72, 1.62, (k, w, h) => { k.save(); k.beginPath(); k.roundRect(0, 0, w, h, 66); k.clip(); if (doc) k.drawImage(doc, 300, 490, 188, 132, 0, 0, w, w * 132 / 188); k.fillStyle = "#0a1a30"; k.fillRect(0, h - 150, w, 150); text(k, "Dr. Elena Chen", 40, h - 82, 46, "#fff"); text(k, "Encrypted video", 40, h - 34, 33, "#b9c8d8", 500); [30, 62, 44, 74, 36, 56].forEach((b, i) => pill(k, w - 180 + i * 24, h - 75 - b / 2, 10, b, 5, "#1fd6d6")); k.restore(); }, true);
    photo("doctor", base.images + "cases/case-healthcare.webp").then((i) => { doc = i; call.face.paint(1); });
    const beat = card(1.62, 0.96, (k, w) => { text(k, "Heart rate", 40, 78, 38, "#b9c8d8", 500); text(k, "72", 40, 182, 104, "#fff"); }, true);
    const wave = new Mesh(new TubeGeometry(new CatmullRomCurve3([[-0.72, 0], [-0.42, 0], [-0.32, 0.07], [-0.22, 0], [-0.1, 0], [0, 0.26], [0.1, -0.2], [0.18, 0], [0.42, 0], [0.5, 0.06], [0.58, 0], [0.72, 0]].map(([x, y]) => new Vector3(x, y, 0)), false, "catmullrom", 0.12), 200, 0.013, 6), new MeshBasicMaterial({ color: TEAL, toneMapped: false })), whole = wave.geometry.index.count;
    wave.position.set(0, -0.24, 0.06); beat.add(wave);
    p.add(call, beat);
    return (on, t, e) => {
      call.pop(on > 0.98 ? span(t, 0.22, 0.34) : 0); beat.pop(on > 0.98 ? span(t, 0.5, 0.62) : 0);
      if (on < 0.01) return;
      over.paint(t < 0.16 ? 0 : t < 0.62 ? 1 : 2);
      wave.geometry.setDrawRange(0, Math.floor(whole * clamp(t < 0.99 ? (t - 0.5) * 4 : 1) / 36) * 36);
      call.position.set(1.3, 1.16, 0.8 + e * 0.6); beat.position.set(-1.08, -1.18, 0.95 + e * 0.6); call.rotation.y = beat.rotation.y = 0.08;
    };
  }

  /* ---------- Work 3: the marketplace ---------- */

  function market(p) {
    let img = null;
    const under = screen((k) => { k.fillStyle = "#fff"; k.fillRect(0, 0, CW, CH); if (img) cover(k, img, 0, 0, CW, 980); bar(k, true); });
    under.paint(0);
    photo("shop", base.images + "ind-shop.webp").then((i) => { img = i; under.paint(1); });
    const over = screen((k, s) => {
      pill(k, 0, 900, CW, CH - 900, 96, "#fff"); k.fillRect(0, CH - 200, CW, 200);
      text(k, "Order 2041", 72, 1016, 42, "#526479", 500); text(k, "$340.00", 68, 1160, 148);
      text(k, ["Held safely until it ships", "Split between three vendors", "Released to every vendor"][s], 72, 1240, 42, "#526479", 500);
      const y = 1400, w = CW - 144; pill(k, 72, y, w, 18, 9, "#e2e9ed"); pill(k, 72, y, w * [0.08, 0.5, 1][s], 18, 9, "#12aeb4");
      ["Packed", "On its way", "At the door"].forEach((t, i) => text(k, t, 72 + w * i / 2, y + 84, 36, i <= s ? "#0a1a30" : "#526479", 600, ["left", "center", "right"][i]));
      pill(k, 72, CH - 250, w, 134, 67, "#0a1a30"); text(k, "Track the order", CW / 2, CH - 168, 44, "#fff", 600, "center");
    });
    p.skin("market", under, over);
    const sellers = [["Oak and Thread", "$180.00", 1.35], ["Lumen Studio", "$96.50", 0], ["Kettle Works", "$63.50", -1.35]].map(([n, v, y], i) => {
      const c = card(1.62, 0.84, (k, w, h, s) => { text(k, n, 40, 92, 42, "#526479", 500); text(k, v, 38, 208, 92); if (s) tick(k, w - 86, h / 2, 40); });
      const line = new CatmullRomCurve3([new Vector3(-0.98, y * 0.12, 0), new Vector3(-1.12, y * 0.2, 0.35), new Vector3(-1.42, y * 0.78, 0.72), new Vector3(-1.95, y, 0.8)]);
      const t = new Mesh(new TubeGeometry(line, 80, 0.022, 10), M.teal); c.position.set(-2.42, y, 0.85); p.add(c, t);
      const coin = new Mesh(new SphereGeometry(0.075, 24, 16), M.teal); p.add(coin);
      return { c, t, coin, line, whole: t.geometry.index.count };
    });
    return (on, t) => {
      if (on > 0.01) over.paint(t < 0.22 ? 0 : t < 0.68 ? 1 : 2);
      sellers.forEach((s, i) => {
        const go = on > 0.98 ? span(t, 0.16 + i * 0.05, 0.36 + i * 0.05) : 0, back = on > 0.98 ? clamp((t - 0.36 - i * 0.05) * 3.2) : 0;
        s.t.visible = go > 0.01; s.t.geometry.setDrawRange(0, Math.floor(s.whole * go / 60) * 60);
        s.c.pop(on > 0.98 ? span(t, 0.28 + i * 0.05, 0.4 + i * 0.05) : 0); s.c.face.paint(t > 0.68 + i * 0.03 ? 1 : 0);
        s.coin.visible = go > 0.9 && back < 1; s.line.getPoint(back, s.coin.position);
      });
    };
  }

  /* ---------- Shadows on the studio floor ---------- */

  const blob = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d"), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(10,26,48,.5)"); g.addColorStop(0.5, "rgba(10,26,48,.16)"); g.addColorStop(1, "rgba(10,26,48,0)"); k.fillStyle = g; k.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  function shade() { const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = -1; return m; }

  /* ---------- Views: what stands where, and how it moves ---------- */

  let clock = 0, mx = 0, my = 0, px = 0, py = 0;
  let still = !!base.still;
  const progress = (r, a, b) => clamp((a * innerHeight - r.top) / ((a - b) * innerHeight + r.height));
  const kinds = {};

  // The homepage opening: three phones run the three real products. On scroll the outer two leave,
  // and the middle one opens and becomes each piece of work in turn.
  kinds.show = async (els) => {
    const g = new Group(), body = phone(true), floor = shade(), back = shade(), parts = {};
    body.ring.set(1); g.add(body);
    for (const [name, make] of Object.entries({ taxi, health, market })) { await breathe(); parts[name] = make(body); }
    await breathe();
    parts.taxiPanel = (a) => { const o = body.skins.taxi[1]; o.material.opacity = a; o.visible = a > 0.01; };
    g.add(floor, back);
    const names = ["taxi", "health", "market"], wrap = els[0].closest("[data-show]");
    const town = city(body, body.route), HOME = [-0.04, -0.24, -0.86, 0.04, 0.48, 1.09, 0];
    // Eight services live in the city. They take turns on their own; pointing at, tapping, or tabbing to a
    // label chooses one. The labels are real links in the page (.nx-tags) that follow their place in 3D.
    // Each visit starts with a new skyline, a different service, and a different message.
    const layer = wrap.querySelector(".nx-tags"), tags = [...layer.children], calm = base.keep || still;
    const says = tags.map((a) => a.dataset.says.split("|")), lines = tags.map((a) => a.querySelector("[data-line]"));
    const luck = calm ? 0 : Math.floor(Math.random() * 8);
    const waves = [0, 1].map(() => { const m = new Mesh(new TorusGeometry(0.3, 0.013, 8, 72), new MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); town.add(m); return m; });
    const acts = tags.map((_, i) => ({ n: calm ? 0 : (luck + i) % 3, h: 99, from: 0, v: 0, near: 0 }));
    let since = 0, rest = 0, next = luck, now = -1, picked = -1, held = false, touch = false;
    // The word "taps" in the headline is a key: it goes down with every service, and pressing it plays the next.
    const title = wrap.querySelector("h1"); let lift = 0;
    title.addEventListener("click", (e) => { if (e.target.closest(".nx-key")) play(next); });
    function play(i) {
      const a = acts[i];
      if (now === i && a.h < 2.5) return;
      a.n = (a.n + 1) % says[i].length; lines[i].textContent = says[i][a.n];
      a.h = 0; a.from = a.v; now = i; rest = 0; next = (i + 1) % 8;
      tags.forEach((t, q) => t.classList.toggle("is-on", q === i));
      title.classList.add("is-press"); clearTimeout(lift); lift = setTimeout(() => title.classList.remove("is-press"), 170);
    }
    tags.forEach((t, i) => {
      t.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; held = true; play(i); });
      t.addEventListener("pointerleave", () => { held = false; rest = 0; });
      t.addEventListener("pointerdown", (e) => { touch = e.pointerType !== "mouse"; });
      t.addEventListener("focus", () => { if (t.matches(":focus-visible")) { held = true; play(i); } });
      t.addEventListener("blur", () => { held = false; rest = 0; });
      // On touch screens the first tap shows the service and the second opens its page.
      t.addEventListener("click", (e) => { if (touch && picked !== i) { e.preventDefault(); picked = i; play(i); rest = -4; } touch = false; });
    });
    const mark = new Vector3();
    function scenery(m, dt) {
      const sink = 1 - span(m, 0, 0.5), rise = (still ? 1 : clamp((since - 0.35) / 2.1)) * sink;
      if (!still && m < 0.05 && since > 1.9) { rest += dt; if (now < 0 || (!held && rest > 3.6)) { picked = -1; play(next); } }
      acts.forEach((a, i) => {
        a.h += dt;
        a.near += ((now === i && m < 0.05 ? 1 : 0) - a.near) * min(1, dt * 6);
        const long = [6, 6.5, 3.2, 3.4, 3.2, 2.4, 3.4, 3.2][i], back = i === 1 ? 0.45 : 0;
        a.v = still ? 0 : a.h > 90 ? 0 : a.h < back ? mix(a.from >= 1 ? 0 : a.from, 0, ease(a.h / back)) : clamp((a.h - back) / long);
      });
      town.step(rise, acts.map((a) => a.v), acts.map((a) => a.near));
      if (!town.visible) return;
      body.car.scale.setScalar(mix(1.12, 0.62, ease(clamp(sink * 1.4)))); body.pin.scale.setScalar(mix(1, 0.7, sink));
      town.tops[1].set(body.car.position.x, body.car.position.y, 0.2 + acts[1].near * 0.03);
      const a = acts[max(0, now)], s0 = now === 1 || now < 0 ? body.car.position : town.feet[now];
      waves.forEach((w, q) => { const t = clamp((a.h - 0.05 - q * 0.25) / 1.1), live = now >= 0 && t > 0 && t < 1; w.visible = live; if (live) { w.scale.setScalar(0.3 + t * 1.3); w.material.opacity = 1 - t; w.position.set(s0.x, s0.y, 0.04); } });
    }
    // Where a service's place is in the window, in pixels.
    function find(i) { mark.copy(town.tops[i]); town.localToWorld(mark).project(camera); return [(mark.x + 1) / 2 * vw, (1 - mark.y) / 2 * vh]; }
    let shown = -1;
    function follow(slot) {
      const show = still ? 1 : clamp((since - 1.7) / 0.6) * (1 - span(goalNow, 0.002, 0.03));
      if (show !== shown) { shown = show; layer.style.opacity = show; layer.style.visibility = show < 0.05 ? "hidden" : ""; }
      if (show < 0.05) return;
      const home = layer.getBoundingClientRect();
      tags.forEach((t, i) => {
        const [x, wy] = find(i), y = wy - (slot.shift || 0); t.style.transform = "translate(" + (x - home.left).toFixed(1) + "px," + (y - home.top).toFixed(1) + "px)";
        // The open card slides sideways when it would leave the free space.
        if (i === now) { const half = t.lastElementChild.offsetWidth / 2 + 14, lo = slot.left + half, hi = min(vw, slot.left + slot.width) - half; t.style.setProperty("--slide", (max(lo, min(hi, x)) - x).toFixed(1) + "px"); }
      });
    }
    let goalNow = 0;
    //        x      y      rx     ry     rz    size  open
    const P = {
      taxiA: [0.15, 0.1, -0.86, 0.12, 0.62, 1.02, 0.9], taxiB: [0.0, 0.0, -0.62, 0.1, 0.42, 1.13, 0.28],
      healthA: [0, 0, 0.12, 0.62, 0.05, 1.12, 0.3], healthB: [0, 0, 0.06, 0.26, 0.03, 1.2, 0],
      marketA: [0.8, 0, 0.1, -0.66, -0.06, 1.05, 0.34], marketB: [0.8, 0, 0.05, -0.3, -0.04, 1.14, 0]
    };
    const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
    const cuts = [0, 0.055, 0.21, 0.485, 0.545, 0.735, 0.795, 1];
    let p = null;
    return { group: g, size: 5.3, wide: 5.6, els,
      place(r) { return r; },
      after() { if (this.hero) follow(this.slot); else if (shown) { shown = 0; if (wrap.classList.contains("is-pinned")) { layer.style.opacity = 0; layer.style.visibility = "hidden"; } } },
      marks() { return tags.map((_, i) => find(i).map((q) => +(q / vw * 100).toFixed(1))); },
      tick(dt, live) {
        const box = wrap.getBoundingClientRect(), pinned = wrap.classList.contains("is-pinned");
        const goal = this.fixed ?? (pinned ? clamp(-box.top / (box.height - innerHeight)) : null);
        let pose, m = 1, name = "taxi", t = 1, slot;
        if (root.classList.contains("has-stage")) since += dt;
        if (goal !== null) {
          p = p === null || still ? goal : (this.fixed !== undefined ? goal : p + (goal - p) * min(1, dt * 6));
          m = clamp((p - cuts[1]) / (cuts[2] - 0.035 - cuts[1]));
          const w = els.slice(1).map((e) => e.getBoundingClientRect());
          if (p < cuts[2]) { pose = lerp(HOME, P.taxiA, ease(m)); slot = still ? w[0] : between(els[0].getBoundingClientRect(), w[0], ease(m)); t = 0; }
          else if (p < cuts[4]) {
            t = clamp((p - cuts[2]) / (cuts[3] - cuts[2])); pose = lerp(P.taxiA, P.taxiB, span(t, 0.1, 0.75)); slot = w[0];
            const o = span(p, cuts[3], cuts[4]); if (o) { pose = lerp(pose, P.healthA, o); pose[3] += o < 0.5 ? 0 : 0; slot = between(w[0], w[1], o); if (o > 0.5) { name = "health"; t = 0; } this.turn = o; }
          } else if (p < cuts[6]) {
            name = "health"; t = clamp((p - cuts[4]) / (cuts[5] - cuts[4])); pose = lerp(P.healthA, P.healthB, span(t, 0, 0.5)); slot = w[1];
            const o = span(p, cuts[5], cuts[6]); if (o) { pose = lerp(pose, P.marketA, o); slot = between(w[1], w[2], o); if (o > 0.5) { name = "market"; t = 0; } this.turn = o; }
          } else { name = "market"; t = clamp((p - cuts[6]) / (0.985 - cuts[6])); pose = lerp(P.marketA, P.marketB, span(t, 0, 0.5)); slot = w[2]; }
          const o = this.turn || 0; this.turn = 0;
          // Between two pieces of work the phone turns once around, and its screen changes while it faces away.
          pose = pose.slice(); pose[3] += o * PI * 2; this.spin = o;
        } else {
          // Small screens: each drawing has its own place in the page.
          const i = els.indexOf(live.el), r = live.rect;
          name = names[max(0, i - 1)]; m = i === 0 ? 0 : 1;
          t = i === 0 ? 0 : progress(r, 0.85, 0.3); pose = i === 0 ? HOME : lerp(P[name + "A"], P[name + "B"], span(t, 0, 0.6)); slot = r;
          if (name === "market" && i) pose = [0.75, 0, pose[2], pose[3], pose[4], 0.86, pose[6]];
          if (name === "health" && i) pose = [0, 0, pose[2], pose[3], pose[4], 0.95, pose[6]];
        }
        const e = ease(m), tight = small || innerWidth < 1001;
        this.size = mix(tight ? 4.6 : 4.75, 5.3, e); this.wide = mix(tight ? 4.85 : 5.25, 5.6, e);
        scenery(m, dt);
        // In the opening the car drives when tapped; it returns to the start as the first story begins.
        if (m < 1) t = mix(0.3, 0.72, acts[1].v) * (1 - e);
        body.open(pose[6]); body.show(name); if (m < 1) parts.taxiPanel(span(m, 0.4, 0.75));
        names.forEach((n) => parts[n](n === name ? (m < 1 || (this.spin > 0.02 && this.spin < 0.98) ? 0.9 : 1) : 0, t, pose[6]));
        this.spin = 0;
        g.position.set(pose[0], pose[1] + (still ? 0 : 0.05 * sin(clock * 0.9)), 0);
        body.rotation.set(pose[2] + py * mix(0.12, 0.22, e), pose[3] + px * mix(0.2, 0.42, e), pose[4]);
        body.scale.setScalar(pose[5]);
        const flat = clamp(-pose[2] * 1.4); floor.position.set(0, -2.3 + flat * 0.3, -1.4); floor.scale.set(4.6, 0.9 + flat * 2.2, 1); floor.material.opacity = 0.62;
        back.position.set(0.3, -0.35, -2.1); back.scale.set(4.6, 5.6, 1); back.material.opacity = 0.3;
        goalNow = goal === null ? 0 : p; this.slot = slot; this.hero = m < 1;
        return slot;
      } };
  };
  const between = (a, b, t) => ({ left: mix(a.left, b.left, t), top: mix(a.top, b.top, t), width: mix(a.width, b.width, t), height: mix(a.height, b.height, t) });

  // How we work: the same phone, put together one stage at a time.
  kinds.make = (els) => {
    const g = new Group(), body = phone(true), floor = shade(), back = shade(); g.add(floor, back, body);
    let img = null;
    const lines = screen((k, s) => {
      k.fillStyle = "#0b1c33"; k.fillRect(0, 0, CW, CH); k.strokeStyle = "rgba(31,214,214,.2)"; k.lineWidth = 2;
      for (let i = 0; i < CW; i += 60) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, CH); k.stroke(); } for (let i = 0; i < CH; i += 60) { k.beginPath(); k.moveTo(0, i); k.lineTo(CW, i); k.stroke(); }
      if (s) { k.strokeStyle = "#1fd6d6"; k.lineWidth = 5; k.setLineDash([18, 14]); [[60, 150, CW - 120, 660], [60, 860, 520, 80], [60, 990, CW - 120, 140], [60, 1160, CW - 120, 140], [60, 1330, CW - 120, 140], [60, CH - 250, CW - 120, 140]].forEach((b) => { k.beginPath(); k.roundRect(b[0], b[1], b[2], b[3], 40); k.stroke(); }); k.beginPath(); k.moveTo(60, 150); k.lineTo(CW - 60, 810); k.moveTo(CW - 60, 150); k.lineTo(60, 810); k.stroke(); k.setLineDash([]); }
      else { text(k, "Plan", 84, 260, 110, "#fff"); text(k, "Book a viewing in two taps", 84, 336, 46, "#b9c8d8", 500); ["Choose a time", "See it on the map", "Get a reminder"].forEach((t, i) => { tick(k, 124, 520 + i * 170, 40); text(k, t, 200, 536 + i * 170, 50, "#fff", 500); }); }
    });
    const app = screen((k, s) => {
      k.fillStyle = "#fff"; k.fillRect(0, 0, CW, CH); if (img) cover(k, img, 0, 0, CW, 860); bar(k, true);
      text(k, "Choose a time", 64, 990, 78); ["10:00", "11:30", "14:15"].forEach((t, i) => { pill(k, 64, 1050 + i * 160, CW - 128, 136, 38, i === 1 && s > 1 ? "#1fd6d6" : "#eef3f5"); text(k, t, 112, 1134 + i * 160, 48); });
      pill(k, 64, CH - 250, CW - 128, 140, 70, "#0a1a30"); text(k, s > 1 ? "Viewing booked" : "Book this viewing", CW / 2, CH - 164, 46, "#fff", 600, "center");
    });
    photo("home", base.images + "ind-home.webp").then((i) => { img = i; app.paint(app.state === 2 ? 3 : 1.5); });
    lines.paint(0); app.paint(1); body.skin("lines", lines); body.skin("app", app);
    const tag = (a, b, dark, w = 1.62) => card(w, 0.74, (k) => { text(k, a, 40, 92, 38, dark ? "#b9c8d8" : "#526479", 500); text(k, b, 40, 178, 58, dark ? "#fff" : "#0a1a30"); }, dark);
    const tags = [tag("Before you share anything", "NDA signed", 0, 1.78), tag("Prototype", "Approved by you", 1, 1.78), tag("Week 4", "Test version ready", 0, 1.9), tag("Live now", "First viewing booked", 1, 2)];
    [[-1.45, 1.0], [1.25, 0.6], [-1.4, -0.5], [1.12, -0.95]].forEach(([x, y], i) => { tags[i].position.set(x, y, 0.9); body.add(tags[i]); });
    let p = null; const wrap = els[0].closest("[data-world]");
    return { group: g, size: 5.2, wide: 5.6, els,
      tick(dt, live) {
        const box = wrap.getBoundingClientRect(), goal = this.fixed ?? (wrap.classList.contains("is-live") ? clamp(-box.top / (box.height - innerHeight)) : progress(live.rect, 0.85, 0.35));
        p = p === null || still ? goal : (this.fixed !== undefined ? goal : p + (goal - p) * min(1, dt * 6));
        // Plan: layers far apart. Design: they move in. Build: nearly closed. Launch: finished.
        const e = p < 0.25 ? 1 : mix(1, 0, span(p, 0.25, 0.78)), step = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.76 ? 2 : 3;
        body.ring.set(1); body.open(e, 1); body.show(step < 2 ? "lines" : "app"); if (step < 2) lines.paint(step); else app.paint(img ? (step === 3 ? 3 : 1.5) : step === 3 ? 2 : 1);
        tags.forEach((c, i) => c.pop(clamp(1 - abs(p - [0.1, 0.37, 0.63, 0.95][i]) * 9 + 0.9)));
        body.rotation.set(mix(-0.72, 0.05, span(p, 0.12, 0.85)) + py * 0.2, mix(0.55, -0.24, span(p, 0.1, 0.9)) + px * 0.35, mix(0.5, 0.02, span(p, 0.1, 0.85)));
        body.scale.setScalar(mix(0.92, 1.14, span(p, 0.1, 0.85))); body.position.y = still ? 0 : 0.04 * sin(clock * 0.9);
        floor.position.set(0, -2.35, -1.6); floor.scale.set(4.4, 1, 1); back.position.set(0.3, -0.3, -2); back.scale.set(4.6, 5.6, 1); back.material.opacity = 0.3;
        return live.rect;
      } };
  };

  // The symbol on its own: about, thank-you, and missing pages.
  kinds.mark = (els) => {
    const g = new Group(), s = symbol(), floor = shade();
    g.add(s, floor);
    return { group: g, size: 3.9, wide: 5.1, els,
      tick(dt, live) {
        const t = progress(live.rect, 1, 0);
        s.rotation.set(0.08 + py * 0.25 + (0.5 - t) * 0.5, -0.3 + px * 0.5 + (still ? 0 : 0.35 * sin(clock * 0.4)) + (t - 0.5) * 0.9, 0);
        floor.position.set(0, -2.1, -1); floor.scale.set(5, 0.8, 1); floor.material.opacity = 0.6;
        return live.rect;
      } };
  };

  /* ---------- Inner page heroes: one model per page ---------- */

  // A page drawn on a slab. Papers share one look: white, softly bevelled, with real thickness.
  function panel(w, h, paint, mat = M.white, d = 0.08, r = 0.16, px = 240) {
    const g = new Group(), f = face(w, h, px, (k, s, cw, ch) => { k.save(); k.beginPath(); k.roundRect(3, 3, cw - 6, ch - 6, r * px * 0.94); k.clip(); paint(k, cw, ch, s); k.restore(); });
    f.position.z = d / 2 + 0.004; f.paint(0); g.face = f; g.add(slab(w, h, r, d, mat), f);
    return g;
  }
  const tube = (pts, r, mat) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 60, r, 10), mat);
  const ball = (r, mat) => new Mesh(new SphereGeometry(r, 32, 20), mat);
  const lines = (k, x, y, w, n, gap, h = 14, c = "#dfe7ec") => { for (let i = 0; i < n; i++) pill(k, x, y + i * gap, w * (i === n - 1 ? 0.62 : 1 - (i % 3) * 0.06), h, h / 2, c); };
  const asked = (el, name, or) => (el.dataset[name] ? el.dataset[name].split("|") : or);
  const load = (name) => photo(name, base.images + name + ".webp");

  // build(body, el) puts the model together and returns step(t, a, dt): t is how far the page has
  // scrolled past it, a is its entrance from 0 to 1.
  function hero(kind, size, wide, tilt, build, ground = -2.2) {
    kinds[kind] = (els) => {
      const g = new Group(), body = new Group(), floor = shade(); g.add(floor, body);
      const step = build(body, els[0]); let age = 9, t = null; // It starts as the still picture shows it, so the two are never seen side by side.
      return { group: g, size, wide, els,
        tick(dt, live) {
          age = still || this.fixed !== undefined ? 9 : age + dt;
          const goal = this.fixed ?? clamp((innerHeight * 0.04 - live.rect.top) / live.rect.height), a = ease(clamp(age / 1.7));
          t = t === null || this.fixed !== undefined ? goal : t + (goal - t) * min(1, dt * 6);
          body.rotation.set(tilt[0] + py * 0.2 + t * tilt[3], tilt[1] + px * 0.4 + 0.06 * sin(clock * 0.5) + (1 - a) * 0.9 + t * tilt[4], tilt[2]);
          body.position.y = (still ? 0 : 0.05 * sin(clock * 0.9)) - (1 - a) * 0.6;
          body.scale.setScalar(mix(0.8, 1, a));
          floor.position.set(0, ground, -1); floor.scale.set(wide * 0.95, 0.9, 1); floor.material.opacity = 0.6 * a;
          step(t, a, dt);
          return live.rect;
        } };
    };
  }

  // Web development: a site in three layers, with its phone version in front.
  hero("browser", 4.7, 6, [0.1, -0.44, 0.03, 0.1, 0.5], (g) => {
    let img = null;
    const site = (k, w, h) => {
      k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); if (img) cover(k, img, 0, 74, w, h * 0.56);
      k.fillStyle = "#f1f5f7"; k.fillRect(0, 0, w, 74); [0, 1, 2].forEach((i) => { k.fillStyle = "#c3ced7"; k.beginPath(); k.arc(40 + i * 32, 37, 9, 0, 7); k.fill(); }); pill(k, 170, 18, w - 340, 38, 19, "#fff");
      text(k, "Clear advice", 56, h * 0.56 + 170, 84); lines(k, 58, h * 0.56 + 210, w * 0.42, 2, 34); pill(k, w - 330, h * 0.56 + 128, 270, 84, 42, "#0a1a30"); text(k, "Book a call", w - 195, h * 0.56 + 182, 36, "#fff", 600, "center");
    };
    const page = panel(4.7, 3.1, site), code = panel(4.7, 3.1, (k, w, h) => {
      k.fillStyle = "#0a1a30"; k.fillRect(0, 0, w, h);
      for (let i = 0; i < 17; i++) { let x = 60 + [0, 1, 2, 2, 1, 0][i % 6] * 46; [90, 170, 120].forEach((l, j) => { const len = l + (i * 53 + j * 71) % 120; pill(k, x, 60 + i * 40, len, 14, 7, ["#1fd6d6", "#5f7894", "#33506f"][(i + j) % 3]); x += len + 18; }); }
    }, M.dark), base2 = slab(4.7, 3.1, 0.16, 0.12, M.navy);
    const mobile = panel(1.28, 2.6, (k, w, h) => { k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); if (img) cover(k, img, 0, 0, w, h * 0.46); text(k, "Clear", 26, h * 0.46 + 74, 56); text(k, "advice", 26, h * 0.46 + 128, 56); lines(k, 28, h * 0.46 + 160, w - 60, 2, 26, 11); pill(k, 26, h - 92, w - 52, 62, 31, "#0a1a30"); text(k, "Book a call", w / 2, h - 52, 26, "#fff", 600, "center"); }, M.navy, 0.14, 0.2);
    load("ind-pro").then((i) => { img = i; page.face.paint(1); mobile.face.paint(1); });
    const cards = card(1.9, 0.6, (k, w, h) => { tick(k, 100, h / 2, 40); text(k, "Editable by you", 170, h / 2 + 17, 50); });
    g.add(base2, code, page, mobile, cards);
    return (t, a) => {
      const e = mix(1, 0.42, a) + t * 0.9;
      base2.position.z = -1.5 * e; code.position.set(0.12 * e, 0.1 * e, -0.8 * e); page.position.z = 0;
      mobile.position.set(1.95, -0.75, 0.62 + 0.5 * e); mobile.rotation.y = 0.1; cards.position.set(-1.7, 1.42, 0.5 + 0.3 * e); cards.pop(a * 1.4 - 0.4);
    };
  });

  // AI and automation: work travels along the tubes between the parts it connects.
  hero("nodes", 4.9, 6.9, [0.16, -0.3, 0, 0.2, 0.5], (g) => {
    const s = symbol(); s.scale.setScalar(0.36); s.position.z = 0.42;
    const core = slab(1.9, 1.9, 0.44, 0.44, M.white, 0.06); g.add(core, s);
    const spots = [["Email", -2.15, 1.35, 0.3], ["Documents", -2.3, -1.2, 0.7], ["Orders", 2.0, 1.5, 0.35], ["Calendar", 2.2, 0.05, 0.8], ["A person approves", 1.75, -1.6, 0.4]];
    const runs = spots.map(([name, x, y, z], i) => {
      const c = card(i === 4 ? 2.05 : 1.5, 0.62, (k, w, h) => { tick(k, 92, h / 2, 38, i === 4 ? "#1fd6d6" : "#dff5f5"); text(k, name, 156, h / 2 + 17, 48, i === 4 ? "#fff" : "#0a1a30"); }, i === 4);
      c.position.set(x, y, z);
      const path = [new Vector3(0, 0, 0), new Vector3(x * 0.3, y * 0.75, z * 0.2 - 0.1), new Vector3(x * 0.72, y, z * 0.7), new Vector3(x, y, z - 0.03)], curve = new CatmullRomCurve3(path), b = ball(0.085, M.teal);
      g.add(tube(path, 0.032, i % 2 ? M.navy : M.steel), c, b);
      return { c, b, curve, i };
    });
    return (t, a) => {
      core.rotation.z = 0; s.rotation.y = 0.35 * sin(clock * 0.6);
      runs.forEach(({ c, b, curve, i }) => { c.pop(a * 2 - i * 0.2); const q = still ? 0.55 : (clock * 0.3 + i * 0.23) % 1; b.position.copy(curve.getPoint(i === 4 ? q : 1 - q)); b.visible = a > 0.9; });
    };
  });

  // UI/UX: a wireframe, its parts, and the finished screen, stacked like glass sheets.
  hero("layers", 5, 5.6, [-0.86, 0.1, 0.62, 0.3, 0.2], (g) => {
    let img = null;
    const w = 2.3, h = 3.9, wire = panel(w, h, (k, cw, ch) => {
      k.fillStyle = "#0a1a30"; k.fillRect(0, 0, cw, ch); k.strokeStyle = "#1fd6d6"; k.lineWidth = 3; k.setLineDash([12, 9]);
      [[34, 60, cw - 68, 340], [34, 440, 300, 50], [34, 520, cw - 68, 90], [34, 630, cw - 68, 90], [34, ch - 130, cw - 68, 90]].forEach((b) => { k.beginPath(); k.roundRect(b[0], b[1], b[2], b[3], 20); k.stroke(); }); k.beginPath(); k.moveTo(34, 60); k.lineTo(cw - 34, 400); k.moveTo(cw - 34, 60); k.lineTo(34, 400); k.stroke();
    }, M.dark), parts = panel(w, h, (k, cw, ch) => {
      k.fillStyle = "#dfe9ee"; k.fillRect(0, 0, cw, ch); pill(k, 34, 60, cw - 68, 340, 26, "#b9ccd8"); pill(k, 34, 440, 300, 44, 14, "#0f2949"); pill(k, 34, 520, cw - 68, 90, 22, "#fff"); pill(k, 34, 630, cw - 68, 90, 22, "#1fd6d6"); pill(k, 34, ch - 130, cw - 68, 90, 45, "#0f2949");
    }), done = panel(w, h, (k, cw, ch) => {
      k.fillStyle = "#fff"; k.fillRect(0, 0, cw, ch); if (img) cover(k, img, 0, 0, cw, 420); text(k, "Choose a time", 34, 490, 50);
      ["10:00", "11:30"].forEach((s, i) => { pill(k, 34, 530 + i * 104, cw - 68, 88, 22, i ? "#1fd6d6" : "#eef3f5"); text(k, s, 64, 585 + i * 104, 34); }); pill(k, 34, ch - 130, cw - 68, 90, 45, "#0a1a30"); text(k, "Confirm", cw / 2, ch - 73, 32, "#fff", 600, "center");
    });
    load("ind-home").then((i) => { img = i; done.face.paint(1); });
    const names = [["Wireframe", -1.95, -1.1], ["Design system", 2, 0.3], ["Finished screen", -1.95, 1.3]].map(([s, x, y], i) => { const c = card(1.75, 0.52, (k, cw, ch) => text(k, s, cw / 2, ch / 2 + 16, 46, i === 2 ? "#fff" : "#0a1a30", 600, "center"), i === 2); c.position.set(x, y, 0); return c; });
    const sheets = [wire, parts, done]; sheets.forEach((s, i) => { s.add(names[i]); g.add(s); });
    return (t, a) => sheets.forEach((s, i) => { s.position.z = (i - 1) * (mix(0.2, 1.15, a) - t * 0.75); names[i].pop(a * 2 - 0.8 - t); });
  }, -2.5);

  // SEO: the client's page climbs the results.
  hero("rank", 4.7, 5.6, [0.12, -0.46, 0.04, 0.1, 0.5], (g) => {
    const row = (mine) => panel(4.1, 0.86, (k, w, h) => {
      k.fillStyle = mine ? "#1fd6d6" : "#fff"; k.fillRect(0, 0, w, h); pill(k, 36, 48, 110, 110, 28, mine ? "#0a1a30" : "#e4ebef"); if (mine) tick(k, 91, 103, 34);
      if (mine) { text(k, "Your business", 186, 98, 52); text(k, "The page buyers were looking for", 186, 150, 33, "#0a1a30", 500); } else { pill(k, 186, 62, 420, 22, 11, "#c9d5dd"); pill(k, 186, 112, 620, 16, 8, "#e4ebef"); }
    }, mine ? M.teal : M.white, 0.16, 0.2);
    const search = panel(4.1, 0.72, (k, w, h) => { k.fillStyle = "#0a1a30"; k.fillRect(0, 0, w, h); k.strokeStyle = "#1fd6d6"; k.lineWidth = 9; k.beginPath(); k.arc(76, h / 2 - 4, 24, 0, 7); k.moveTo(94, h / 2 + 14); k.lineTo(112, h / 2 + 32); k.stroke(); text(k, "best team near me", 150, h / 2 + 16, 46, "#fff", 500); }, M.dark, 0.16, 0.34);
    search.position.set(0, 1.92, 0.3); g.add(search);
    const others = [0, 1, 2].map(() => row(0)), mine = row(1); others.forEach((r) => g.add(r)); g.add(mine);
    const y = (i) => 0.86 - i * 1.02; let now = 3;
    return (t, a, dt) => {
      const goal = still ? 0 : a < 1 ? 3 : max(0, 3 - Math.floor(((clock * 0.55) % 6.5)));
      now = still ? 0 : now + (goal - now) * min(1, dt * 3.2);
      const move = abs(goal - now);
      mine.position.set(0, y(now), 0.42 + min(0.5, move * 0.8)); others.forEach((r, i) => { r.position.set(0, y(i + clamp(i + 1 - now)), -0.12 * i); r.scale.setScalar(0.96); });
    };
  });

  // Digital marketing: steady growth in metal.
  hero("rise", 4.8, 5.8, [0.2, -0.52, 0, 0.1, 0.5], (g) => {
    const tall = [0.8, 1.15, 1.05, 1.7, 2.3, 3.2], bars = tall.map((h, i) => { const b = slab(0.62, 1, 0.12, 0.62, i === 5 ? M.teal : i % 2 ? M.navy : M.steel, 0.05); b.position.x = (i - 2.5) * 0.84; g.add(b); return b; });
    const pts = tall.map((h, i) => new Vector3((i - 2.5) * 0.84, -1.85 + h + 0.55, 0)), curve = new CatmullRomCurve3(pts), b = ball(0.13, M.teal); g.add(tube(pts, 0.045, M.navy), b);
    const c = card(2, 0.62, (k, w, h) => { tick(k, 92, h / 2, 38); text(k, "One clear report", 156, h / 2 + 17, 48); }); c.position.set(-1.35, 1.6, 0.7); g.add(c);
    return (t, a) => { bars.forEach((q, i) => { const h = tall[i] * ease(clamp(a * 1.8 - i * 0.14)) + 0.04; q.scale.y = h; q.position.y = -1.85 + h / 2; }); b.position.copy(curve.getPoint(still ? 1 : 0.5 - 0.5 * cos(clock * 0.7))); c.pop(a * 2 - 1); };
  });

  // Social media and careers: a wall of photographs at different depths.
  hero("tiles", 4.8, 5.8, [0.12, -0.42, 0.05, 0.15, 0.6], (g, el) => {
    const names = asked(el, "photos", ["social", "ind-shop", "content", "ind-home", "team", "ind-edu", "app", "ind-health", "design"]), all = [];
    for (let i = 0; i < 9; i++) {
      let img = null; const plain = i === 1 || i === 6;
      const p = panel(1.52, 1.44, (k, w, h) => { if (plain) { k.fillStyle = i === 1 ? "#1fd6d6" : "#0a1a30"; k.fillRect(0, 0, w, h); tick(k, w / 2, h / 2, 66, i === 1 ? "#0a1a30" : "#1fd6d6", i === 1 ? "#1fd6d6" : "#0a1a30"); } else { k.fillStyle = "#e4ebef"; k.fillRect(0, 0, w, h); if (img) cover(k, img, 0, 0, w, h); } }, plain ? (i === 1 ? M.teal : M.navy) : M.white, 0.14, 0.2);
      if (!plain) load(names[i % names.length]).then((q) => { img = q; p.face.paint(1); });
      p.home = [(i % 3 - 1) * 1.7, (1 - (i / 3 | 0)) * 1.6, [0.1, 0.7, -0.2, 0.5, 0, 0.9, -0.1, 0.35, 0.2][i]]; g.add(p); all.push(p);
    }
    return (t, a) => all.forEach((p, i) => { const e = ease(clamp(a * 2 - i * 0.1)); p.position.set(p.home[0], p.home[1], p.home[2] * (1 + t * 2) + (1 - e) * 3 + (still ? 0 : 0.09 * sin(clock * 0.8 + i * 1.7))); p.scale.setScalar(max(0.001, e)); });
  }, -2.5);

  // Google Ads: from the ad to the page, straight through the middle.
  hero("target", 4.8, 6, [0.08, -0.62, 0, 0.1, 0.4], (g) => {
    [1.85, 1.3, 0.75].forEach((r, i) => { const m = new Mesh(new TorusGeometry(r, 0.13, 20, 90), i === 1 ? M.steel : M.navy); m.position.z = -0.25 * i; g.add(m); });
    const mid = ball(0.3, M.teal); mid.position.z = -0.6; g.add(mid);
    const ad = panel(1.95, 1.3, (k, w, h) => { k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); pill(k, 32, 34, 76, 46, 12, "#dff5f5"); text(k, "Ad", 50, 68, 30); text(k, "Kitchens fitted", 32, 150, 52); text(k, "in ten days", 32, 206, 52); lines(k, 32, 244, w - 90, 1, 20, 12); }), land = panel(1.95, 1.3, (k, w, h) => { k.fillStyle = "#0a1a30"; k.fillRect(0, 0, w, h); text(k, "Book your", 32, 96, 52, "#fff"); text(k, "free visit", 32, 152, 52, "#fff"); pill(k, 32, 196, 250, 74, 37, "#1fd6d6"); text(k, "Choose a day", 157, 244, 30, "#0a1a30", 600, "center"); }, M.dark);
    ad.position.set(-1.6, 1.15, 1.7); land.position.set(1.7, -1.2, 1); g.add(ad, land);
    const curve = new CatmullRomCurve3([new Vector3(-1.6, 1.0, 1.6), new Vector3(-0.7, 0.4, 0.8), new Vector3(0, 0, -0.5), new Vector3(0.9, -0.7, 0.3), new Vector3(1.7, -1.2, 0.95)]), b = ball(0.11, M.teal); g.add(tube(curve.points, 0.03, M.teal), b);
    return (t, a) => { b.position.copy(curve.getPoint(still ? 0.3 : (clock * 0.28) % 1)); mid.scale.setScalar(1 + (still ? 0 : 0.12 * max(0, sin(clock * 1.76 - 2.2)))); ad.scale.setScalar(max(0.001, clamp(a * 2 - 0.5))); land.scale.setScalar(max(0.001, clamp(a * 2 - 1))); };
  });

  // Content and insights: articles fanned out like an open book.
  hero("pages", 4.6, 7.3, [0.14, -0.3, 0.02, 0.1, 0.5], (g, el) => {
    const heads = asked(el, "labels", ["What a new kitchen costs", "Before you choose a team", "The questions buyers ask", "How the work is planned", "A guide worth sharing"]), names = asked(el, "photos", ["content", "seo", "discover", "design", "ind-home"]);
    const all = [0, 1, 2, 3, 4].map((i) => {
      let img = null; const p = panel(2.25, 3.05, (k, w, h) => {
        k.fillStyle = i === 3 ? "#0a1a30" : "#fff"; k.fillRect(0, 0, w, h); if (img) cover(k, img, 0, 0, w, 330);
        const words = heads[i % heads.length].split(" "); let row = "", y = 408; k.font = font(46); words.forEach((q) => { if (k.measureText(row + q).width > w - 90) { text(k, row, 36, y, 46, i === 3 ? "#fff" : "#0a1a30"); y += 52; row = ""; k.font = font(46); } row += q + " "; }); text(k, row, 36, y, 46, i === 3 ? "#fff" : "#0a1a30"); if (y < 560) lines(k, 36, y + 40, w - 80, 4, 32, 12, i === 3 ? "#2b4767" : "#dfe7ec");
      }, i === 3 ? M.dark : M.white, 0.09, 0.14); load(names[i % names.length]).then((q) => { img = q; p.face.paint(1); }); const arm = new Group(); p.position.x = 0; arm.add(p); g.add(arm); return arm;
    });
    return (t, a) => all.forEach((q, i) => { const s = i - 2, o = mix(0.1, 1, a) + t * 0.5; q.position.set(s * 0.98 * o, -abs(s) * 0.12, (2 - abs(s)) * 0.52 * o + (still ? 0 : 0.05 * sin(clock * 0.8 + i))); q.rotation.y = -s * 0.34 * o; q.rotation.z = -s * 0.05 * o; });
  });

  // Services: everything Sovassa does, in orbit around one team.
  hero("orbit", 4.4, 6.5, [0.24, -0.1, 0, 0.3, 0.2], (g, el) => {
    const s = symbol(); s.scale.setScalar(0.62); g.add(s);
    const names = asked(el, "labels", ["Design", "Build", "Market", "Grow"]), ring = new Mesh(new TorusGeometry(2.35, 0.022, 12, 160), M.steel); ring.rotation.x = PI / 2; g.add(ring);
    const all = names.map((n, i) => { k0.font = font(44); const c = card(k0.measureText(n).width / 300 + 0.5, 0.6, (k, w, h) => text(k, n, w / 2, h / 2 + 19, 53, i % 3 ? "#0a1a30" : "#fff", 600, "center"), i % 3 === 0); g.add(c); return c; });
    return (t, a) => { s.rotation.y = still ? -0.3 : 0.5 * sin(clock * 0.45); all.forEach((c, i) => { const q = i / all.length * PI * 2 + clock * 0.16 + t * 2 + 0.3; c.position.set(sin(q) * 2.4, (i % 2 ? 0.42 : -0.34), cos(q) * 2.4); c.rotation.set(-g.rotation.x, -g.rotation.y, 0); c.pop(a * 2 - i * 0.12); c.scale.multiplyScalar(mix(0.8, 1.08, cos(q) / 2 + 0.5)); }); };
  });
  const k0 = document.createElement("canvas").getContext("2d");

  // Solutions: many parts, and the one that was missing.
  hero("cubes", 4.9, 5.8, [0.5, -0.72, 0, 0.2, 0.7], (g) => {
    const one = slab(0.96, 0.96, 0.14, 0.96, M.navy, 0.08).geometry, all = [];
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const key1 = x === 1 && y === 1 && z === 1, m = new Mesh(one, key1 ? M.teal : (x + y * 2 + z * 3 + 9) % 4 === 0 ? M.white : (x + y + z) & 1 ? M.steel : M.navy); m.home = [x, y, z]; m.key1 = key1; g.add(m); all.push(m); }
    return (t, a) => { const beat = still ? 0.55 : 0.5 + 0.5 * cos(clock * 0.7), out = mix(1.9, 1.04, a) + t * 0.6; all.forEach((m) => { const [x, y, z] = m.home, e = m.key1 ? out + ease(beat) * 0.95 : out; m.position.set(x * e, y * e, z * e); }); };
  }, -2.6);

  // Technologies: the layers of a product, bottom to top.
  hero("stack", 4.9, 6, [0.62, -0.7, 0, 0.1, 0.5], (g, el) => {
    const names = asked(el, "labels", ["Infrastructure", "Data", "Logic", "Interface"]).slice(0, 4), mats = [M.navy, M.steel, M.white, M.teal];
    const all = names.map((n, i) => { const p = new Group(), s = slab(3.1, 3.1, 0.3, 0.26, mats[i], 0.06); s.rotation.x = -PI / 2; p.add(s); const c = card(max(1.3, n.length * 0.105 + 0.5), 0.5, (k, w, h) => text(k, n, w / 2, h / 2 + 15, 44, i === 3 ? "#fff" : "#0a1a30", 600, "center"), i === 3); c.position.set(-1.1, 0, 1.95); p.add(c); p.c = c; for (let j = 0; j < 4 && i < 3; j++) { const l = new Mesh(new SphereGeometry(0.07, 16, 10), M.teal); l.position.set(j & 1 ? 1.2 : -1.2, 0.16, j & 2 ? 1.2 : -1.2); p.add(l); } g.add(p); return p; });
    return (t, a) => all.forEach((p, i) => { p.position.y = (i - 1.5) * (mix(0.3, 1.05, a) - t * 0.6) + (still ? 0 : 0.04 * sin(clock + i)); p.c.pop(a * 2 - 1 + i * 0.05); });
  }, -2.7);

  // Contact: the world, with lines from the office in Punjab.
  hero("globe", 5.5, 5.9, [0.3, 0, 0.1, 0.2, 0.3], (g) => {
    const world = new Group(), core = ball(1.98, new MeshPhysicalMaterial({ color: 0x0d2442, metalness: 0.5, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.18 })); world.add(core); g.add(world);
    const spot = (lat, lon, r) => { const p = lat * PI / 180, l = lon * PI / 180; return new Vector3(cos(p) * sin(l) * r, sin(p) * r, cos(p) * cos(l) * r); };
    fetch(base.world).then((r) => r.text()).then((svg) => {
      const dots = [...svg.matchAll(/M(\d+) (\d+)h0/g)], m = new InstancedMesh(new SphereGeometry(0.024, 8, 6), new MeshBasicMaterial({ color: 0x9fe9ea, toneMapped: false }), dots.length), o = new Mesh();
      dots.forEach((d, i) => { const lat = 84 - d[2] / 2.7778; o.position.copy(spot(lat, d[1] * 0.36 - 180, 1.995)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); world.add(m);
    }).catch(() => {});
    const home = [30.6, 76.8], pin = ball(0.075, M.teal); pin.position.copy(spot(...home, 2.02)); world.add(pin);
    const runs = [[51, 0], [25, 55], [40, -74], [-33, 151], [1, 104], [48, 11], [-26, 28]].map((to, i) => {
      const a = spot(...home, 2), b = spot(...to, 2), far = a.distanceTo(b), mid = a.clone().add(b).normalize().multiplyScalar(2 + far * 0.3), q = a.clone().lerp(mid, 0.5).normalize().multiplyScalar(2 + far * 0.2), w = mid.clone().lerp(b, 0.5).normalize().multiplyScalar(2 + far * 0.2);
      const pts = [a, q, mid, w, b], dot = ball(0.045, M.white), end = ball(0.045, M.teal); end.position.copy(b); world.add(tube(pts, 0.013, M.teal), dot, end); return { curve: new CatmullRomCurve3(pts), dot, i };
    });
    return (t, a) => { world.rotation.y = -1.6 + (still ? 0 : 0.5 * sin(clock * 0.16)) - (1 - a) * 2 + t; runs.forEach(({ curve, dot, i }) => dot.position.copy(curve.getPoint(still ? 0.5 : (clock * 0.2 + i * 0.19) % 1))); };
  }, -2.35);

  // Industries: one phone, showing the market the page is about.
  hero("trade", 5, 5.6, [0.06, -0.42, 0.04, 0.1, 0.6], (g, el) => {
    const p = phone(true), names = asked(el, "photos", ["ind-shop", "ind-health", "ind-home", "ind-edu", "ind-fin"]), heads = asked(el, "labels", []), notes = asked(el, "notes", []); g.add(p); p.ring.set(1);
    const imgs = []; let on = 0;
    const s = screen((k, i) => {
      const n = Math.abs(i | 0) % names.length; k.fillStyle = "#fff"; k.fillRect(0, 0, CW, CH); if (imgs[n]) cover(k, imgs[n], 0, 0, CW, 1010); bar(k, true);
      const words = (heads[n] || heads[0] || "").split(" "); let row = "", y = 1140; k.font = font(82); words.forEach((q) => { if (row && k.measureText(row + q).width > CW - 130) { text(k, row, 64, y, 82); y += 90; row = ""; k.font = font(82); } row += q + " "; }); text(k, row, 64, y, 82);
      for (let r = 0; r < 2; r++) { pill(k, 64, y + 54 + r * 146, CW - 128, 122, 36, r ? "#d3f6f5" : "#eef3f5"); tick(k, 128, y + 115 + r * 146, 28); pill(k, 186, y + 104 + r * 146, r ? 330 : 420, 20, 10, "#9fb3c1"); }
      pill(k, 64, CH - 220, CW - 128, 140, 70, "#0a1a30"); text(k, "Get started", CW / 2, CH - 134, 46, "#fff", 600, "center");
    });
    p.skin("s", s); p.show("s"); s.paint(0.1);
    names.forEach((n, i) => load(n).then((q) => { imgs[i] = q; if (i === on) s.paint(i + 0.2); }));
    const tags = notes.slice(0, 2).map((n, i) => { k0.font = font(46); const c = card(min(3.1, k0.measureText(n).width / 360 + 0.82), 0.64, (k, w, h) => { tick(k, 92, h / 2, 38); text(k, n, 154, h / 2 + 16, 46, i ? "#fff" : "#0a1a30"); }, i); c.position.set(i ? 0.5 : -1.05, i ? -1.15 : 1.05, 0.85); g.add(c); return c; });
    return (t, a) => { p.open(mix(1, 0.05, a) + t * 0.7); tags.forEach((c, i) => c.pop(a * 2 - 0.8 - i * 0.2)); if (names.length > 1 && !still) { const n = Math.floor(clock / 2.8) % names.length; if (n !== on && imgs[n]) { on = n; s.paint(n + 0.2); } } };
  }, -2.3);

  // Mobile apps: the taxi app, opening into layers. Work: all three products side by side.
  hero("app", 5, 5.6, [0, 0, 0, 0, 0], (g) => { const p = phone(true), run = taxi(p); g.add(p); p.ring.set(1); p.show("taxi"); return (t, a) => { const o = mix(1, 0.62, a) - 0.4 * (t || 0); p.rotation.set(-0.78, 0.1, 0.56); p.open(o); run(1, still ? 0.5 : 0.5 - 0.5 * cos(clock * 0.35), o); }; }, -2.4);
  hero("trio", 4.9, 6.4, [0.06, -0.16, 0, 0.1, 0.4], (g) => {
    const all = [[health, "health", -1.95, -0.6, 0.5], [taxi, "taxi", 0, 0.75, 0], [market, "market", 1.95, -0.6, -0.5]].map(([make, name, x, z, r]) => { const p = phone(true), run = make(p); p.ring.set(1); p.show(name); p.open(0); g.add(p); p.children.forEach((c) => { if (![p.shell, p.board, p.under, p.over, p.glass, p.ring].includes(c)) c.userData.out = 1; }); return { p, run, x, z, r }; });
    return (t, a) => all.forEach(({ p, run, x, z, r }) => { const e = ease(a); p.position.set(x * e * (1 + t * 0.3), 0, z); p.rotation.y = r * e; run(1, still ? 0.7 : 0.5 - 0.5 * cos(clock * 0.3 + x), 0); p.children.forEach((c) => { if (c.userData.out) c.visible = false; }); p.scale.setScalar(0.92); });
  }, -2.3);

  // Case pages: one product runs its own story, rests, and starts again. data-labels names it.
  hero("case", 5, 5.6, [0.03, 0, 0, 0.08, 0.35], (g, el) => {
    const name = asked(el, "labels", ["health"])[0], p = phone(true), run = { taxi, health, market }[name](p);
    const [x, rx, ry, rz, s] = { taxi: [0, -0.6, 0.1, 0.4, 1.08], health: [0, 0.04, -0.16, 0.03, 1.02], market: [0.95, 0.03, -0.26, -0.03, 0.92] }[name];
    g.add(p); p.ring.set(1); p.show(name); p.position.x = x; p.rotation.set(rx, ry, rz); p.scale.setScalar(s);
    const from = clock;
    return (t, a) => { const o = mix(0.7, 0, a) + max(0, t) * 0.5; p.open(o); run(1, still ? 1 : clamp((((clock - from) % 14) - 0.6) / 9), o); };
  }, -2.35);

  /* ---------- Loop ---------- */

  const views = [];
  const show = places.filter((e) => e.dataset.stage === "show");
  await breathe();
  if (show.length) views.push(await kinds.show(show));
  for (const e of places) { const kind = e.dataset.stage; if (kind !== "show" && kinds[kind]) { await breathe(); views.push(kinds[kind]([e])); } }
  await breathe();
  if (!views.length) return;
  views.forEach((v) => { v.group.visible = false; scene.add(v.group); });
  document.body.prepend(canvas);

  // Phones scroll the page without waiting for script, so a drawing on a fixed canvas falls behind its
  // place. There, each place gets its own canvas that scrolls with the page, and the models are copied into it.
  const narrow = matchMedia("(max-width: 1000px), (max-height: 559px), (max-aspect-ratio: 9999/10000)");
  const PAD = 48, sheets = new Map();
  let flow = false, vw = 0, vh = 0, unit = 1, made = "";
  function size() {
    const next = touch && narrow.matches && !still, w = root.clientWidth;
    // Showing or hiding the browser's toolbar is not a new size.
    if (next && flow && w === vw && made === "flow" + w + "/" + ratio + "/" + tallest()) return;
    if (!canvas.isConnected) document.body.prepend(canvas);
    flow = next; vw = w; vh = canvas.clientHeight || innerHeight;
    const high = flow ? tallest() : vh, now = (flow ? "flow" : "page") + vw + "/" + ratio + "/" + high;
    if (now !== made) { made = now; gl.setPixelRatio(ratio); gl.setSize(vw, high, false); }
    if (flow) canvas.remove(); else { sheets.forEach((c) => c.remove()); sheets.clear(); }
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    unit = 2 * DIST * Math.tan(camera.fov * PI / 360) / vh;
  }
  function tallest() { return Math.ceil(max(...places.map((e) => e.offsetHeight))) + PAD * 2; }
  function sheet(el, r) {
    let c = sheets.get(el);
    if (!c) { c = document.createElement("canvas"); c.className = "nx-stage-sheet"; c.setAttribute("aria-hidden", "true"); el.append(c); sheets.set(el, c); }
    // A new size empties a canvas, so it only changes here, right before the model is drawn again.
    const h = Math.ceil(r.height) + PAD * 2, fit = vw + "/" + h + "/" + ratio + "/" + r.left;
    if (c.fit !== fit) {
      c.fit = fit; c.width = Math.floor(vw * ratio); c.height = Math.floor(h * ratio);
      c.style.cssText = "left:" + -r.left + "px;top:" + -PAD + "px;width:" + vw + "px;height:" + h + "px";
    }
    return c;
  }
  size();
  addEventListener("resize", size);
  addEventListener("pointermove", (e) => { mx = e.clientX / vw - 0.5; my = e.clientY / vh - 0.5; }, { passive: true });

  // Send pictures to the graphics card early, a few per frame, so nothing stutters while scrolling.
  const queue = [];
  scene.traverse((o) => { if (o.material && o.material.map) queue.push(o.material.map); });
  scene.environment = day; gl.compile(scene, camera);
  function warm() { const t = queue.pop(); if (t) { gl.initTexture(t); setTimeout(warm, 24); } }
  setTimeout(warm, 60);

  function frame(dt) {
    px += (mx - px) * min(1, dt * 4); py += (my - py) * min(1, dt * 4);
    if (!flow) gl.clear();
    let drew = false, early = false;
    views.forEach((v) => {
      const pinned = v.els.length > 1 && v.els[0].closest(".is-pinned");
      (pinned ? [v.els[0].closest("[data-show]")] : v.els).forEach((el) => {
        let r = el.getBoundingClientRect();
        if (!pinned && !r.width) return;
        const near = r.bottom >= -60 && r.top <= vh + 60;
        if (!near) {
          // Phones: draw one coming place ahead of time, so it is never empty when it scrolls in.
          if (!flow || early || clock < 2.5 || sheets.has(el)) return;
          early = true;
          const top = clamp(r.top, -r.height, vh);
          r = { left: r.left, top, width: r.width, height: r.height, bottom: top + r.height, shift: top - r.top };
        }
        const slot = v.tick(dt, { el, rect: r });
        if (!slot || !slot.width) return;
        // Pinned scenes leave with their section.
        const away = pinned ? 0 : 0;
        const cx = (slot.left + slot.width / 2 - vw / 2) * unit, cy = (vh / 2 - slot.top - slot.height / 2 + away) * unit;
        const k = min(slot.height * unit / v.size, slot.width * unit / v.wide);
        v.group.scale.setScalar(k); v.group.position.x = v.group.position.x * k + cx; v.group.position.y = v.group.position.y * k + cy;
        if (v.group.position.z) v.group.position.z = 0;
        views.forEach((o) => { o.group.visible = o === v; });
        
        if (flow) {
          const c = sheet(el, r), k2 = c.getContext("2d");
          camera.setViewOffset(vw, vh, 0, r.top - PAD, vw, canvas.height / ratio);
          gl.clear(); gl.render(scene, camera); camera.clearViewOffset();
          k2.globalCompositeOperation = "copy"; k2.drawImage(canvas, 0, 0);
        } else { gl.clearDepth(); gl.render(scene, camera); }
        drew = true; if (v.after) v.after();
        v.group.position.set(0, 0, 0);
      });
    });
    return drew;
  }

  // For making the still pictures: draw one view at a fixed moment.
  window.SovassaStage.still = (kind, fixed, fill = 1, side = 1200) => {
    const v = views.find((o) => o.els[0].dataset.stage === kind), r = { left: 0, top: 0, width: side, height: side };
    stopped = still = true; v.fixed = fixed; mx = my = px = py = clock = 0;
    vw = vh = side; gl.setPixelRatio(1); gl.setSize(side, side, false); camera.aspect = 1; camera.updateProjectionMatrix(); unit = 2 * DIST * Math.tan(camera.fov * PI / 360) / side;
    v.els[0].closest(".is-pinned"); v.tick(1, { el: v.els[0], rect: r }); v.tick(1, { el: v.els[0], rect: r });
    const k = side * unit / max(v.size, v.wide) * fill; v.group.scale.setScalar(k); v.group.position.multiplyScalar(k);
    views.forEach((o) => { o.group.visible = o === v; });
    gl.clear(); gl.render(scene, camera); if (v.marks) base.marks = v.marks(); v.group.position.set(0, 0, 0);
    return canvas.toDataURL("image/png");
  };
  window.SovassaStage.info = () => ({ ratio, calls: gl.info.render.calls, tris: gl.info.render.triangles, slow });

  // On phones the picture never changes its sharpness while the page is moving.
  let last = 0, slow = 0, seen = 0, stopped = false, moved = 0;
  addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });
  function loop(now) {
    if (stopped) return;
    requestAnimationFrame(loop);
    // Nothing is drawn while a window or the phone menu lies over the page.
    if (document.hidden || /modal-open|nav-open/.test(document.body.className)) { last = now; return; }
    const dt = min(0.05, (now - last) / 1000 || 0.016), real = now - last;
    last = now; clock += dt;
    if (frame(dt)) {
      // Slow computers get a softer picture first, then the still one.
      seen++;
      if (seen > 30 && real < 400) slow = slow * 0.96 + real * 0.04;
      if (base.keep || (flow && now - moved < 400)) return;
      if (seen > 120 && slow > lag && ratio > softest + 0.05) { ratio = max(softest, ratio * 0.72); slow = 16; seen = 60; size(); }
      else if (seen > 240 && slow > 60) { stopped = true; root.classList.remove("has-stage"); canvas.remove(); sheets.forEach((c) => c.remove()); }
    }
  }
  document.fonts.load("600 40px 'Host Grotesk'").then(breathe).then(() => window.nxTurn).then(() => {
    frame(0.016);
    root.classList.add("has-stage");
    requestAnimationFrame(loop);
  });
}
window.SovassaStage = base;
if (places.length) start();
