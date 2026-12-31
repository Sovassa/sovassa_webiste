/**
 * The 3D stage: one see-through canvas behind the page. Elements marked [data-stage="name"] are the places where
 * a model stands. The page works without this: each place holds a still picture made from the same model.
 *
 * A scene is a function (els, stage) that returns a view:
 *   group  what to draw            size, wide  how tall and wide it is, so it always fits its place
 *   at     [x, y] offset           sun         { x, y, reach, from, day, sky } where the light points
 *   tick(dt, { el, rect })         moves the model and returns the rectangle to stand in
 *   live() the places in use now, when that is not simply all of them
 * A place with data-own has its own small canvas, so its model can stand inside a card. data-card: the same, on small screens only.
 */
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { light } from "./light.js";
import { now, clamp, min, max, PI } from "./kit.js";

export const root = document.documentElement, base = window.SovassaStage || {};
// The models are built in small steps, so the page can still scroll and be tapped while they are made.
export const breathe = () => new Promise((go) => setTimeout(go));
export const pause = (ms) => new Promise((go) => setTimeout(go, ms));

// scenes: { name: () => Promise<scene> }. first: the scene that is built and shown before all others.
export async function open(scenes, first) {
  const places = [...document.querySelectorAll("[data-stage]")].filter((e) => scenes[e.dataset.stage]);
  if (!places.length) return;
  const canvas = document.createElement("canvas"); canvas.className = "nx-stage"; canvas.setAttribute("aria-hidden", "true");
  let gl; try { gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return; }
  // Phone screens pack in up to three pixels per point, and anything much below that looks blurry in the hand.
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches, dense = devicePixelRatio || 1, small = innerWidth < 1001;
  let ratio = min(dense, touch ? 3 : small ? 1.75 : 2);
  // Battery savers hold phones at 30 frames a second (33 ms each). That is not a slow phone, so only longer frames count there.
  const softest = touch ? min(dense, 2) : 0.75, lag = touch ? 42 : 26;
  now.light = touch || small; now.keep = !!(base.keep || window.__keepStage); now.still = !!base.still;
  gl.setPixelRatio(ratio); gl.autoClear = false; gl.info.autoReset = false;

  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 1, 60), DIST = 14; camera.position.z = DIST;
  await breathe(); const sun = light(gl, scene, now.light ? 1024 : 2048);
  const views = [], point = new Vector3(), narrow = matchMedia("(max-width: 1000px), (max-height: 559px), (max-aspect-ratio: 9999/10000)");
  let flow = false, vw = 0, vh = 0, unit = 1, made = "", mx = 0, my = 0, stopped = false, moved = 0;

  const stage = {
    touch, places, narrow: () => narrow.matches, small: () => innerWidth < 1001, vw: () => vw, vh: () => vh,
    // How far an element has crossed the window: 0 when its top is at share a of the height, 1 when its bottom is at share b.
    progress: (r, a, b) => clamp((a * innerHeight - r.top) / ((a - b) * innerHeight + r.height)),
    // Where a point of a model is in the window, in pixels.
    find(object, v) { point.copy(v); object.localToWorld(point).project(camera); return [(point.x + 1) / 2 * vw, (1 - point.y) / 2 * vh]; }
  };

  /* ---------- Canvas sizes ---------- */

  // Phones scroll the page without waiting for script, so a drawing on a fixed canvas falls behind its place.
  // There, each place gets its own canvas that scrolls with the page, and the models are copied into it.
  const PAD = 48, sheets = new Map(), own = (el) => el.hasAttribute("data-own") || (el.hasAttribute("data-card") && narrow.matches);
  const tallest = () => Math.ceil(max(200, ...places.map((e) => e.offsetHeight))) + PAD * 2;
  function size() {
    const next = touch && narrow.matches && !now.still, w = root.clientWidth;
    // Showing or hiding the browser's toolbar is not a new size.
    if (next && flow && w === vw && made === "flow" + w + "/" + ratio + "/" + tallest()) return;
    if (!canvas.isConnected) document.body.prepend(canvas);
    flow = next; vw = w; vh = canvas.clientHeight || innerHeight;
    const high = flow ? tallest() : vh, key = (flow ? "flow" : "page") + vw + "/" + ratio + "/" + high;
    if (key !== made) { made = key; gl.setPixelRatio(ratio); gl.setSize(vw, high, false); }
    if (flow) canvas.remove(); else sheets.forEach((c, el) => { if (!own(el)) { c.remove(); sheets.delete(el); } });
    camera.aspect = vw / vh; camera.updateProjectionMatrix(); unit = 2 * DIST * Math.tan(camera.fov * PI / 360) / vh;
  }
  function sheet(el, left, top, w, h, z) {
    let c = sheets.get(el); if (!c) { c = document.createElement("canvas"); c.className = "nx-stage-sheet" + (z ? " nx-stage-sheet--own" : ""); c.setAttribute("aria-hidden", "true"); el.append(c); sheets.set(el, c); }
    // A new size empties a canvas, so it only changes here, right before the model is drawn again.
    const fit = [left, top, w, h, ratio].join("/");
    if (c.fit !== fit) { c.fit = fit; c.width = Math.floor(w * ratio); c.height = Math.floor(h * ratio); c.style.cssText = "left:" + left + "px;top:" + top + "px;width:" + w + "px;height:" + h + "px"; }
    return c;
  }
  size(); addEventListener("resize", size);
  addEventListener("pointermove", (e) => { mx = e.clientX / vw - 0.5; my = e.clientY / vh - 0.5; }, { passive: true });
  addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });

  /* ---------- Drawing ---------- */

  // Stands a view in its rectangle and points the sun at it.
  function put(v, slot, fill = 1) {
    const k = min(slot.height * unit / v.size, slot.width * unit / v.wide) * fill, cx = (slot.left + slot.width / 2 - vw / 2) * unit, cy = (vh / 2 - slot.top - slot.height / 2) * unit, [x, y] = v.at || [0, 0], s = v.sun || {};
    v.group.scale.setScalar(k); v.group.position.set(x * k + cx, y * k + cy, 0); views.forEach((o) => { o.group.visible = o === v; }); v.group.visible = true;
    sun.aim(cx + (s.x || 0) * k, cy + (s.y || 0) * k, s.reach || max(v.size, v.wide) * 0.62, k, s.from, s.day, s.sky);
  }
  function frame(dt) {
    now.px += (mx - now.px) * min(1, dt * 4); now.py += (my - now.py) * min(1, dt * 4); gl.info.reset();
    if (!flow) gl.clear();
    let drew = false, early = false, dirty = false; const page = [];
    views.forEach((v) => (v.live ? v.live() : v.els).forEach((el) => {
      let r = el.getBoundingClientRect(); if (!r.width) return;
      const inside = own(el), near = r.bottom >= -60 && r.top <= vh + 60 && r.right > -20 && r.left < vw + 20;
      if (!near) {
        // Draw one coming place ahead of time, so it is never empty when it scrolls in.
        if (!(flow || inside) || early || now.clock < 2.5 || sheets.has(el)) return;
        early = true; const top = clamp(r.top, -r.height, vh); r = { left: r.left, top, width: r.width, height: r.height, bottom: top + r.height, shift: top - r.top };
      }
      if (!inside && !flow) { page.push([v, el, r]); return; }
      if (inside) {
        // Drawn as if it stood in the middle of the window, so its perspective never changes while it moves.
        const w = el.offsetWidth, h = Math.ceil(min(el.offsetHeight, flow ? tallest() : vh)), mid = { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };
        if (v.idle && v.idle(el, r) && sheets.has(el) && sheets.get(el).drawn) return;
        const slot = v.tick(dt, { el, rect: r, own: mid }) && mid; put(v, slot);
        camera.setViewOffset(vw, vh, mid.left, mid.top, vw, gl.domElement.height / ratio); gl.clear(); gl.render(scene, camera); camera.clearViewOffset();
        const c = sheet(el, 0, 0, w, h, 1), k = c.getContext("2d"); k.globalCompositeOperation = "copy"; k.drawImage(canvas, 0, 0, c.width, c.height, 0, 0, c.width, c.height); c.drawn = true; if (!flow) dirty = true;
      } else {
        const slot = v.tick(dt, { el, rect: r }); if (!slot || !slot.width) return; put(v, slot);
        const h = Math.ceil(r.height) + PAD * 2, c = sheet(el, -r.left, -PAD, vw, h), k = c.getContext("2d");
        camera.setViewOffset(vw, vh, 0, r.top - PAD, vw, canvas.height / ratio); gl.clear(); gl.render(scene, camera); camera.clearViewOffset();
        k.globalCompositeOperation = "copy"; k.drawImage(canvas, 0, 0);
      }
      drew = true; if (v.after) v.after(el, r);
    }));
    if (dirty) gl.clear();
    page.forEach(([v, el, r]) => { const slot = v.tick(dt, { el, rect: r }); if (!slot || !slot.width) return; put(v, slot); gl.clearDepth(); gl.render(scene, camera); drew = true; if (v.after) v.after(el, r); });
    return drew;
  }

  /* ---------- Building the views, the first one first ---------- */

  const kinds = [...new Set(places.map((e) => e.dataset.stage))].sort((a, b) => (b === first) - (a === first));
  async function add(kind) {
    const els = places.filter((e) => e.dataset.stage === kind), v = await (await scenes[kind]())(els, stage); if (!v) { els.forEach((e) => e.classList.add("is-still")); return; }
    // Hidden until it is ready, or it would be drawn over the scene on screen while it is prepared.
    v.kind = kind; v.els = els; v.group.visible = false; scene.add(v.group);
    // Shaders and pictures go to the graphics card before the first look, a little at a time, so nothing stutters.
    const maps = new Set(); v.group.traverse((o) => { if (o.material && o.material.map) maps.add(o.material.map); });
    await breathe(); await gl.compileAsync(v.group, camera, scene); for (const t of maps) { gl.initTexture(t); await breathe(); }
    views.push(v); return v;
  }
  const arrive = (v) => v.els.forEach((e) => e.classList.add("is-live"));

  /* ---------- The loop ---------- */

  let last = 0, slow = 0, seen = 0;
  function loop(time) {
    if (stopped) return; requestAnimationFrame(loop);
    // Nothing is drawn while a window or the phone menu lies over the page.
    if (document.hidden || /modal-open|nav-open/.test(document.body.className)) { last = time; return; }
    const real = time - last, dt = min(0.05, real / 1000 || 0.016); last = time; now.clock += dt;
    if (!frame(dt)) return;
    // Slow computers get a softer picture first, then the still one.
    seen++; if (seen > 30 && real < 400) slow = slow * 0.96 + min(real, 90) * 0.04;
    // On phones the picture never changes its sharpness while the page is moving.
    if (now.keep || busy || (flow && time - moved < 400)) return;
    if (seen > 120 && slow > lag && ratio > softest + 0.05) { ratio = max(softest, ratio * 0.72); slow = 16; seen = 60; size(); }
    else if (seen > 240 && slow > 60) { stopped = true; root.classList.remove("has-stage"); root.classList.add("is-late"); places.forEach((e) => e.classList.remove("is-live")); canvas.remove(); sheets.forEach((c) => c.remove()); }
  }
  let busy = true;
  await document.fonts.load("600 40px 'Host Grotesk'"); await breathe();
  const lead = await add(kinds[0]); await window.nxTurn; if (lead) { frame(0.016); arrive(lead); } root.classList.add("has-stage"); last = performance.now(); requestAnimationFrame(loop);
  // The rest is made once the opening has played, or at once when the visitor is already past it.
  if (first === kinds[0] && !now.keep) for (let i = 0; i < 30 && scrollY < innerHeight * 0.4; i++) await pause(100);
  // A scene that fails keeps its still picture and does not stop the others.
  for (const kind of kinds.slice(1)) { try { const v = await add(kind); if (v) arrive(v); } catch (e) { console.error(kind, e); } await breathe(); }
  // On a slow line the still pictures may have taken over in the meantime (next.js). From here on the 3D does the work.
  if (!stopped) root.classList.remove("is-late");
  slow = 16; seen = 0; busy = false; base.ready = true;

  /* ---------- For making still pictures, and for checks ---------- */

  /**
   * Draws one view at a fixed moment and returns a PNG as text. bin/make-stills.mjs uses it. The live page stops.
   * at: the moment, or settings for the view, such as { fixed: 0, flat: true }. n: which of its places.
   * h: height of the place in pixels. w: its width; without it, the picture gets the exact shape of the model's own box, so it
   * always fits its place the way the live model does. pad: extra room around it, as a share. crop: instead of all of it, only this part:
   * [left, top, width, height] as shares of the place. mx, my: seen from the side or from above, as if the pointer was there. win: how tall the window is, in places.
   * off: how far the place stands right of and below the window's middle, in places. The camera sees a model there from the side.
   */
  base.still = (kind, at, { h = 1200, w = 0, n = 0, pad = 0, win = 1.15, off = [0, 0], mx: x = 0, my: y = 0, crop = [-pad, -pad, 1 + pad * 2, 1 + pad * 2] } = {}) => {
    const v = views.find((o) => o.kind === kind), el = v.els[n]; stopped = now.still = true; mx = my = now.clock = 0; now.px = x; now.py = y;
    Object.assign(v, { fixed: undefined, flat: false, share: undefined }, typeof at === "object" ? at : { fixed: at }); if (!canvas.isConnected) document.body.prepend(canvas);
    const stand = (w) => {
      vh = Math.round(h * win); vw = max(w, vh); camera.aspect = vw / vh; camera.updateProjectionMatrix(); unit = 2 * DIST * Math.tan(camera.fov * PI / 360) / vh;
      const left = (vw - w) / 2 + off[0] * h, top = (vh - h) / 2 + off[1] * h, r = { left, top, right: left + w, bottom: top + h, width: w, height: h }; v.tick(1, { el, rect: r, own: r }); v.tick(1, { el, rect: r, own: r }); return r;
    };
    let r = stand(w || h); if (!w) r = stand(Math.round(h * (v.shape || v.wide / v.size)));
    const W = Math.round(r.width * crop[2]), H = Math.round(h * crop[3]); gl.setPixelRatio(1); gl.setSize(W, H, false); put(v, r); camera.setViewOffset(vw, vh, r.left + r.width * crop[0], r.top + h * crop[1], W, H);
    gl.clear(); gl.render(scene, camera); camera.clearViewOffset(); base.marks = v.marks ? v.marks(r) : null; base.shape = r.width / r.height; return canvas.toDataURL("image/png");
  };
  base.info = () => ({ ratio, calls: gl.info.render.calls, tris: gl.info.render.triangles, slow, views: views.map((v) => v.kind) }); base.views = views;
}
window.SovassaStage = base;
