/**
 * Motion and interaction for every page. Everything is readable without this file:
 * it only adds movement, and it stands down for prefers-reduced-motion.
 */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hover = window.matchMedia("(hover: hover)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  var canMove = !still && gsap && ScrollTrigger;
  var lenis = null;

  /* ---------- Works with or without motion ---------- */

  // AI example: steps run in order, then wait for the visitor to approve.
  $$("[data-flow]").forEach(function (list) {
    var items = $$("li", list), ok = $("[data-approve]", list), ask = ok.textContent, status = list.parentNode.querySelector("[data-flow-status]");
    var wait = still ? 0 : 1100, timer = 0, started = false;
    function at(n) {
      items.forEach(function (li, i) { li.classList.toggle("is-done", i < n); li.classList.toggle("is-now", i === n); });
    }
    function run() {
      clearTimeout(timer);
      ok.textContent = ask;
      list.classList.add("is-run");
      if (still) { at(2); return; }
      at(0);
      timer = setTimeout(function () { at(1); timer = setTimeout(function () { at(2); }, wait * 1.4); }, wait);
    }
    ok.addEventListener("click", function () {
      if (!items[2].classList.contains("is-now")) { run(); return; }
      ok.textContent = ok.getAttribute("data-done");
      at(3);
      status.textContent = $(".nx-flow__art", items[3]).textContent;
      timer = setTimeout(function () { at(4); ok.textContent = "Run it again"; }, wait * 1.6);
    });
    list.classList.add("is-run");
    at(-1);
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting && !started) { started = true; run(); }
      if (!en[0].isIntersecting && list.offsetParent === null) started = false;
    }, { threshold: 0.35 }).observe(list);
  });

  // Filters come from the parent script; report their state and re-measure the page.
  $$("[data-filter-group]").forEach(function (group) {
    var buttons = $$("[data-filter]", group);
    function sync() {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-active") ? "true" : "false"); });
      if (ScrollTrigger) ScrollTrigger.refresh();
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { setTimeout(sync, 0); }); });
    sync();
  });

  // Article contents list, built from the headings.
  $$("[data-toc]").forEach(function (nav) {
    var heads = $$(".article__body h2");
    if (heads.length < 2) return;
    heads.forEach(function (h, i) {
      if (!h.id) h.id = "part-" + (i + 1);
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      li.appendChild(a);
      $("ul", nav).appendChild(li);
    });
    nav.hidden = false;
  });

  // Contents lists mark the part being read.
  if ("IntersectionObserver" in window) $$("[data-spy], [data-article]").forEach(function (root) {
    var links = $$('.nx-guide__nav a[href^="#"]', root);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-18% 0px -70% 0px" });
    links.forEach(function (a) { var el = document.getElementById(a.getAttribute("href").slice(1)); if (el) spy.observe(el); });
  });

  // Small drawings wait until they are seen.
  if (!still && "IntersectionObserver" in window) {
    var seenOnce = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("is-waiting"); seenOnce.unobserve(e.target); } });
    }, { threshold: 0.45 });
    $$(".nx-tile--scene").forEach(function (el) { el.classList.add("is-waiting"); seenOnce.observe(el); });
  }

  // Services: hovering or focusing a name puts it on the stage.
  $$("[data-services]").forEach(function (root) {
    var items = $$(".nx-svc__item", root), stage = window.matchMedia("(min-width: 1001px) and (hover: hover)");
    function show(item) {
      if (!stage.matches || item.classList.contains("is-on")) return;
      root.classList.add("is-used");
      items.forEach(function (li) {
        li.classList.toggle("was-on", li.classList.contains("is-on"));
        li.classList.toggle("is-on", li === item);
      });
      var scene = $(".nx-scene", item);
      if (!scene || still) return;
      scene.classList.add("is-waiting");
      requestAnimationFrame(function () { requestAnimationFrame(function () { scene.classList.remove("is-waiting"); }); });
    }
    items.forEach(function (li) {
      li.firstElementChild.addEventListener("pointerenter", function () { show(li); });
      li.addEventListener("focusin", function () { show(li); });
    });
  });

  // Industries: a photo follows the pointer.
  if (hover) $$("[data-peek]").forEach(function (root) {
    var links = $$("a[data-photo]", root), box = document.createElement("div"), img = new Image();
    box.className = "nx-peek";
    box.setAttribute("aria-hidden", "true");
    img.alt = "";
    box.appendChild(img);
    root.appendChild(box);
    function move(e) {
      box.style.transform = "translate(" + clamp(e.clientX + 24, 0, window.innerWidth - 270) + "px," + Math.max(90, e.clientY - 210) + "px)";
    }
    root.addEventListener("pointermove", move, { passive: true });
    links.forEach(function (a) {
      a.addEventListener("pointerenter", function (e) { img.src = a.getAttribute("data-photo"); move(e); box.classList.add("is-on"); });
      a.addEventListener("pointerleave", function () { box.classList.remove("is-on"); });
    });
  });

  // The header takes its colours from the section underneath it.
  var header = $(".nx-header"), lights = $$(".nx-light");
  function tone() {
    var y = header.offsetHeight / 2;
    header.classList.toggle("on-light", lights.some(function (el) { var r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
  }
  window.addEventListener("scroll", tone, { passive: true });
  window.addEventListener("resize", tone);
  tone();

  // Header leaves on the way down and returns on the way up.
  var lastY = window.scrollY;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (Math.abs(y - lastY) < 6) return;
    document.body.classList.toggle("is-down", y > lastY && y > 500);
    lastY = y;
  }, { passive: true });

  // Background films load only when close, and only play while on screen.
  if (!still && !saveData && "IntersectionObserver" in window) {
    var films = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (!entry.isIntersecting) { v.pause(); return; }
        if (!v.src) v.src = v.getAttribute("data-film");
        var p = v.play();
        if (p) p.catch(function () {});
      });
    }, { rootMargin: "200px" });
    window.addEventListener("load", function () { $$("[data-film]").forEach(function (v) { films.observe(v); }); });
  }

  // Keep the floating buttons away from the first screen and the form.
  if ("IntersectionObserver" in window) {
    var calm = {};
    var quiet = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { calm[e.target.className] = e.isIntersecting; });
      document.body.classList.toggle("is-calm", Object.keys(calm).some(function (k) { return calm[k]; }));
    });
    $$(".nx-show, .nx-phero, .nx-contact, .nx-quote, .nx-ask").forEach(function (el) { quiet.observe(el); });
  }

  if (!canMove) return;

  /* ---------- Motion ---------- */

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.12,
      anchors: { offset: -90 },
      prevent: function (node) { return !!(node.closest && node.closest(".audit-modal, .booking-modal, .cmd-palette, .ai-copilot__drawer, .nx-nav")); }
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    // The parent's scripts lock the page with body classes while a menu or modal is open.
    new MutationObserver(function () {
      var locked = document.body.classList.contains("modal-open") || document.body.classList.contains("nav-open");
      if (locked) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  function scrollTo(y) { if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" }); }

  // Hero entrance, then depth on scroll and pointer.
  var title = $("[data-split]");
  if (title && window.SplitText) {
    document.fonts.ready.then(function () {
      window.SplitText.create(title, {
        type: "lines", mask: "lines", linesClass: "nx-line", autoSplit: true,
        onSplit: function (self) {
          title.classList.add("is-split");
          return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.08 });
        }
      });
    });
  } else if (title) {
    title.classList.add("is-split");
  }
  gsap.from("[data-in]", { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.45 });
  $$("[data-shutter]").forEach(function (el, i) {
    gsap.from(el, { clipPath: "inset(100% 0% 0% 0% round 22px)", duration: 1.3, delay: i * 0.12, ease: "power4.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });

  $$("[data-word]").forEach(function (el) {
    gsap.fromTo(el, { yPercent: 55 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
  });

  // Statement lights up word by word.
  var words = $("[data-words]");
  if (words && window.SplitText) {
    document.fonts.ready.then(function () {
      window.SplitText.create(words, {
        type: "words", autoSplit: true,
        onSplit: function (self) {
          return gsap.fromTo(self.words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: words, start: "top 78%", end: "bottom 48%", scrub: 0.4 } });
        }
      });
    });
  }

  // The founders come together around the statement.
  $$("[data-people]").forEach(function (root) {
    $$(".nx-founder", root).forEach(function (el, i) {
      gsap.fromTo(el, { x: function () { return (i ? 1 : -1) * window.innerWidth * (window.innerWidth > 1000 ? 0.16 : 0.06); } }, { x: 0, ease: "none", scrollTrigger: { trigger: root, start: "top 90%", end: "top 12%", scrub: 0.5, invalidateOnRefresh: true } });
    });
  });
  // The services stage grows as it arrives.
  $$("[data-services]").forEach(function (root) {
    gsap.fromTo(root, { "--grow": 0.8 }, { "--grow": 1, ease: "none", scrollTrigger: { trigger: root, start: "top 95%", end: "top 30%", scrub: 0.4 } });
  });

  // Inner pages: hero media settles, step lines fill, articles show reading progress.
  gsap.from(".nx-phero__media", { clipPath: "inset(0% 0% 100% 0% round 28px)", duration: 1.4, ease: "power4.inOut", clearProps: "clipPath" });
  $$(".nx-phero .nx-film video, .nx-end .nx-film video").forEach(function (v) {
    gsap.fromTo(v, { scale: 1.02 }, { scale: 1.16, ease: "none", scrollTrigger: { trigger: v.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$("[data-line]").forEach(function (el) {
    gsap.fromTo(el, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 55%", scrub: 0.4 } });
  });
  $$("[data-article]").forEach(function (el) {
    gsap.fromTo(el, { "--read": 0 }, { "--read": 1, ease: "none", scrollTrigger: { trigger: $(".article__body", el), start: "top 60%", end: "bottom bottom", scrub: true } });
  });

  var mm = gsap.matchMedia();

  // Opening shot: the product screens stand behind the headline, the camera pushes in,
  // and each one docks into its case study.
  mm.add("(min-width: 1001px) and (min-height: 600px)", function () {
    var root = $("[data-show]"), cases = root ? $$(".nx-case", root) : [];
    if (cases.length < 3) return;
    var pin = $(".nx-show__pin", root), intro = $(".nx-show__intro", root), film = $(".nx-show__film", root), head = $(".nx-cases__head", root), tabs = $$("[data-case]", root);
    var shots = cases.map(function (c) { return $(".nx-case__shot", c); }), images = shots.map(function (el) { return $("img", el); });
    var scenes = cases.map(function (c) { return getComputedStyle(c).backgroundColor; }), current = null;
    var rest = [1.2, 2.15, 3.1], total = 3.3;
    root.classList.add("is-live");

    // Where a docked screen has to move to stand in the opening arrangement. Side: -1 left, 0 centre, 1 right.
    function stand(i, side) {
      var el = shots[i], x = 0, y = 0, w = el.offsetWidth, h = el.offsetHeight, W = window.innerWidth, H = window.innerHeight;
      for (var n = el; n && n !== pin; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
      var width = Math.min(W * 0.6, H * 1.12, 1150), scale = width / w * (side ? 0.84 : 1);
      var top = Math.max(intro.offsetTop + intro.offsetHeight + 34, H * 0.5);
      return { x: W / 2 + side * width * 0.66 - (x + w / 2), y: top + width * h / w / 2 - (y + h / 2), scale: scale, rotationY: side * -34 };
    }
    function from(i, side, key) { return function () { return stand(i, side)[key]; }; }
    function mark(i) {
      if (i === current) return;
      current = i;
      if (i < 0) pin.style.removeProperty("--scene"); else pin.style.setProperty("--scene", scenes[i]);
      cases.forEach(function (c, j) { c.classList.toggle("is-current", i === j); });
      tabs.forEach(function (t, j) { if (j === Math.max(i, 0)) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    }
    var copies = cases.map(function (c) { return $$(".nx-case__copy > *", c); });
    gsap.set(shots, { transformPerspective: 1600 });
    gsap.set([head].concat(copies[0], copies[1], copies[2]), { opacity: 0 });

    var tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true }, onUpdate: function () { var t = tl.time(); mark(t < 0.5 ? -1 : t < 1.6 ? 0 : t < 2.55 ? 1 : 2); } });
    tl.fromTo(intro, { yPercent: 0, opacity: 1 }, { yPercent: -45, opacity: 0, duration: 0.42 }, 0.04)
      .fromTo(film, { scale: 1, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 0.8 }, 0)
      .fromTo(shots[0], { x: from(0, 0, "x"), y: from(0, 0, "y"), scale: from(0, 0, "scale"), rotationY: 0 }, { x: 0, y: 0, scale: 1, rotationY: 0, duration: 0.95, ease: "power2.inOut" }, 0.02)
      .fromTo([head].concat(copies[0]), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.03, ease: "power2.out", immediateRender: false }, 0.64);
    [[1, -1], [2, 1]].forEach(function (s) {
      var i = s[0], side = s[1];
      tl.fromTo(shots[i], { x: from(i, side, "x"), y: from(i, side, "y"), scale: from(i, side, "scale"), rotationY: side * -34, opacity: 1 },
        { x: function () { return stand(i, side).x + side * window.innerWidth * 0.55; }, y: from(i, side, "y"), scale: function () { return stand(i, side).scale * 1.7; }, rotationY: side * -52, opacity: 0, duration: 0.55, ease: "power1.in" }, 0.02);
    });
    for (var i = 1; i < 3; i++) {
      var at = rest[i] - 0.7;
      tl.fromTo(copies[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 0.2, stagger: 0.015, ease: "power1.in", immediateRender: false }, at)
        .fromTo(shots[i - 1], { x: 0, y: 0, scale: 1, rotationY: 0, opacity: 1 }, { x: function () { return window.innerWidth * 0.5; }, y: 0, scale: 1.55, rotationY: -38, opacity: 0, duration: 0.42, ease: "power2.in", immediateRender: false }, at)
        .fromTo(shots[i], { x: function () { return -window.innerWidth * 0.14; }, y: 60, scale: 0.55, rotationY: 34, opacity: 0 }, { x: 0, y: 0, scale: 1, rotationY: 0, opacity: 1, duration: 0.5, ease: "power2.out", immediateRender: false }, at + 0.14)
        .fromTo(copies[i], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.03, ease: "power2.out", immediateRender: false }, at + 0.36);
    }
    tl.to({}, { duration: 0.01 }, total - 0.01);
    mark(-1);

    var rise = gsap.fromTo([images[0], images[1], images[2]], { "--lift": "70vh" }, { "--lift": "0vh", duration: 1.7, ease: "power4.out", stagger: 0.14, delay: 0.25 });
    var aim = { x: 0, y: 0 };
    function lean(e) {
      gsap.to(aim, { x: (e.clientX / window.innerWidth - 0.5) * 9, y: (0.5 - e.clientY / window.innerHeight) * 6, duration: 1.2, ease: "power3.out", overwrite: true, onUpdate: function () { pin.style.setProperty("--rx", aim.x + "deg"); pin.style.setProperty("--ry", aim.y + "deg"); } });
    }
    if (hover) pin.addEventListener("pointermove", lean, { passive: true });

    function goTo(n) {
      var r = root.getBoundingClientRect();
      scrollTo(window.scrollY + r.top + (n < 0 ? 0 : (r.height - window.innerHeight) * rest[n] / total));
    }
    function click(e) {
      var tab = e.target.closest("[data-case]"), jump = e.target.closest("[data-to-work]");
      if (!tab && !jump) return;
      e.preventDefault();
      e.stopPropagation();
      goTo(tab ? tabs.indexOf(tab) : 0);
    }
    // Keyboard users bring each part into view by reaching it.
    function focus(e) {
      if (!e.target.matches(":focus-visible")) return;
      pin.scrollTop = 0;
      var c = e.target.closest(".nx-case");
      if (c) { if (cases.indexOf(c) !== current) goTo(cases.indexOf(c)); }
      else if (intro.contains(e.target)) { if (current !== -1) goTo(-1); }
      else if (current === -1) goTo(0);
    }
    root.addEventListener("click", click);
    root.addEventListener("focusin", focus);
    return function () {
      root.classList.remove("is-live");
      root.removeEventListener("click", click);
      root.removeEventListener("focusin", focus);
      pin.removeEventListener("pointermove", lean);
      rise.kill();
      images.forEach(function (img) { img.style.removeProperty("--lift"); });
      gsap.set([intro, film, head].concat(shots, copies[0], copies[1], copies[2]), { clearProps: "all" });
    };
  });

  // Process: scrolling assembles the product, frame by frame.
  $$("[data-process]").forEach(function (root) {
    if (saveData) return;
    var canvas = $("canvas", root), ctx = canvas.getContext("2d"), base = canvas.getAttribute("data-frames"), total = +canvas.getAttribute("data-count");
    var steps = $$(".nx-steps li", root), frames = [], wanted = 0;
    root.classList.add("is-live");
    function draw() {
      for (var i = wanted; i >= 0; i--) {
        if (frames[i] && frames[i].complete && frames[i].naturalWidth) { ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height); canvas.classList.add("is-ready"); return; }
      }
    }
    ScrollTrigger.create({
      trigger: root, start: "top 200%", once: true,
      onEnter: function () {
        for (var i = 0; i < total; i++) {
          frames[i] = new Image();
          frames[i].onload = draw;
          frames[i].src = base + ("0" + i).slice(-2) + ".webp";
        }
      }
    });
    ScrollTrigger.create({
      trigger: root, start: "top top", end: "bottom bottom", scrub: true,
      onUpdate: function (st) {
        wanted = Math.round(clamp(st.progress * 1.06, 0, 1) * (total - 1));
        draw();
        var on = Math.min(steps.length - 1, Math.floor(st.progress * steps.length));
        steps.forEach(function (el, i) { el.classList.toggle("is-on", i === on); });
        steps[0].parentNode.style.setProperty("--p", st.progress);
      }
    });
  });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
