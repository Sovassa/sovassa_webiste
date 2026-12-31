/**
 * Light for every model: a pearl studio with large soft lamps for reflections, and one sun with a soft shadow.
 */
import {
  AdditiveBlending,
  BackSide, BufferAttribute, CanvasTexture, Color, DirectionalLight, DoubleSide, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap, PlaneGeometry,
  PMREMGenerator, Scene, ShaderChunk, ShadowMaterial, SphereGeometry
} from "three";
import { clamp, mix, max, lights } from "./kit.js";

// Softer edges: fourteen looks at the shadow map for each point instead of five.
ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap[\s\S]*?\) \* 0\.2;/, "shadow = 0.; for ( int i = 0; i < SOFT_LOOKS; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, SOFT_LOOKS, phi ) * radius, shadowCoord.z ) ); shadow /= float( SOFT_LOOKS );").replace("#ifdef USE_SHADOWMAP", "#define SOFT_LOOKS 14\n#ifdef USE_SHADOWMAP");

const SUN = 2.75;
// A lamp with soft edges: bright in the middle, nothing at the rim.
function lamp(round) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d"), d = k.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const u = Math.abs(x / 63.5 - 1), v = Math.abs(y / 63.5 - 1), e = round ? clamp(1.05 - Math.hypot(u, v)) * 1.6 : clamp((1 - u) * 5) * clamp((1 - v) * 5), a = clamp(e) * 255, o = (y * 128 + x) * 4;
    d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = a;
  }
  k.putImageData(d, 0, 0); return new CanvasTexture(c);
}
export function studio(gl) {
  const room = new Scene(), dome = new SphereGeometry(20, 48, 32), p = dome.attributes.position, c = new Float32Array(p.count * 3), a = new Color(), b = new Color();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 20, front = clamp(p.getZ(i) / 20);
    if (h > 0) a.setRGB(0.8, 0.88, 0.96).lerp(b.setRGB(1.15, 1.2, 1.28), h); else a.setRGB(0.74, 0.83, 0.92).lerp(b.setRGB(0.12, 0.17, 0.24), clamp(-h * 2.6));
    a.multiplyScalar(mix(1, 0.66, front * (1 - Math.abs(h)))); a.toArray(c, i * 3);
  }
  dome.setAttribute("color", new BufferAttribute(c, 3)); room.add(new Mesh(dome, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  const soft = lamp(), glow = lamp(1);
  const hang = (x, y, z, w, h, col, k, map, tilt = 0) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(k), map, transparent: true, side: DoubleSide, depthWrite: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotateZ(tilt); room.add(m); };
  [[-7, 9, 8, 9, 6, 0xfffaf2, 6.5, 1], [0, 14, -1, 20, 7, 0xffffff, 3.4, 0], [-13, 3, 2, 3.2, 17, 0xffffff, 5, 0], [13, 2, -1, 2, 19, 0xe8f6ff, 6, 0], [9, 5, 9, 2.6, 8, 0xeefaff, 3, 0], [4, 3, -14, 16, 8, 0xffffff, 1.6, 0]].forEach(([x, y, z, w, h, col, k, r]) => hang(x, y, z, w, h, col, k, r ? glow : soft));
  // Leaning lamps just below eye level: glass walls seen from above mirror these, as soft bands that travel when a building turns.
  [[-118, 1.6, 2.4], [-84, 2.6, 2.6], [-58, 1.5, 3.4], [-37, 2.8, 2.2], [-14, 1.2, 1.6], [16, 1.4, 1.8], [38, 2.8, 2.4], [60, 1.5, 3.4], [86, 2.4, 2.8], [122, 2.6, 2.6], [150, 1.4, 2]].forEach(([yaw, w, k]) => { const a = yaw * Math.PI / 180; hang(Math.sin(a) * 13.5, -4.4, Math.cos(a) * 13.5, w, 13, 0xf4fbff, k, soft, 0.42); });
  const g = new PMREMGenerator(gl), t = g.fromScene(room, 0.012, 0.1, 100, { size: 512 }).texture; g.dispose();
  return t;
}
export function light(gl, scene, size = 2048) {
  gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  scene.environment = studio(gl); scene.environmentIntensity = 0.4; lights(scene.environment);
  const sun = new DirectionalLight(0xfffaf2, SUN); sun.castShadow = true; sun.shadow.mapSize.set(size, size); sun.shadow.radius = size / 230; scene.add(sun, sun.target);
  // Points the sun at one model. from: where it shines from; r: how far the model reaches; k: its size on screen; day and sky: less of each makes evening.
  sun.aim = (x, y, r, k, from = [-0.5, 0.74, 0.84], day = 1, sky = 1) => {
    const c = sun.shadow.camera, l = Math.hypot(...from), R = r * k; sun.target.position.set(x, y, 0); sun.position.set(x + from[0] / l * 20, y + from[1] / l * 20, from[2] / l * 20);
    if (c.top !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 20 - R * 1.7; c.far = 20 + R * 1.7; c.updateProjectionMatrix(); }
    sun.shadow.normalBias = 0.012 * max(0.3, k) * r / 3; sun.shadow.bias = -0.0004; sun.intensity = SUN * day; scene.environmentIntensity = 0.4 * sky;
  };
  return sun;
}
// A shadow on the wall behind something flat: a blurred shape, so it never has a hard edge.
export function blot(w, h, r, blur, strength = 0.3) {
  const px = 40, W = w + blur * 5, H = h + blur * 5, c = document.createElement("canvas"); c.width = W * px; c.height = H * px; const k = c.getContext("2d"); k.shadowColor = "#12304f"; k.shadowBlur = blur * px * 2; k.shadowOffsetX = 4000; k.beginPath(); k.roundRect((W - w) / 2 * px - 4000, (H - h) / 2 * px, w * px, h * px, r * px); k.fill();
  const m = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, opacity: strength, depthWrite: false, toneMapped: false })); m.renderOrder = -3; return m;
}
// Light that falls on the ground in the evening, from a window or a lamp.
export function pool(w, d, x, z, y = 0.035) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d"), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(214,250,250,.9)"); g.addColorStop(0.45, "rgba(190,240,242,.34)"); g.addColorStop(1, "rgba(190,240,242,0)"); k.fillStyle = g; k.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m;
}
// The studio floor: you only see the shadow that falls on it.
export function ground(size = 12, strength = 0.2) { const m = new Mesh(new PlaneGeometry(size, size), new ShadowMaterial({ color: 0x12304f, opacity: strength, depthWrite: false })); m.receiveShadow = true; m.renderOrder = -2; return m; }
