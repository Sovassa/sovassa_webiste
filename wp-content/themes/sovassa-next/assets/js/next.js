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

  $$("[data-tabs]").forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    function select(i, focus) {
      tabs.forEach(function (tab, j) {
        tab.setAttribute("aria-selected", i === j ? "true" : "false");
        tab.tabIndex = i === j ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = i !== j;
      });
      if (focus) tabs[i].focus({ preventScroll: true });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i, false); });
      tab.addEventListener("keydown", function (e) {
        var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        var to = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : step ? (i + step + tabs.length) % tabs.length : null;
        if (to === null) return;
        e.preventDefault();
        select(to, true);
      });
    });
  });

  // Industry rail: arrows and mouse drag on top of native scrolling.
  $$("[data-rail]").forEach(function (root) {
    var rail = $(".nx-rail", root), arrows = $(".nx-arrows", root), prev = $("[data-prev]", root), next = $("[data-next]", root);
    arrows.hidden = false;
    var cards = $$("img", rail);
    function sync() {
      if (!still) cards.forEach(function (img) {
        var b = img.parentNode.getBoundingClientRect();
        img.style.setProperty("--shift", clamp((b.left + b.width / 2) / window.innerWidth * 90 - 45, -50, 50).toFixed(1));
      });
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
    }
    function go(dir) {
      var card = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
      rail.scrollBy({ left: dir * card * Math.max(1, Math.floor(rail.clientWidth / card) - 1), behavior: still ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    rail.addEventListener("scroll", sync, { passive: true });
    sync();
    var from = null;
    rail.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button === 0) from = { x: e.clientX, left: rail.scrollLeft }; });
    window.addEventListener("pointermove", function (e) {
      if (!from) return;
      var by = e.clientX - from.x;
      if (Math.abs(by) > 6) rail.classList.add("is-held");
      if (rail.classList.contains("is-held")) rail.scrollLeft = from.left - by;
    });
    window.addEventListener("pointerup", function () { from = null; setTimeout(function () { rail.classList.remove("is-held"); }, 0); });
    rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
  });

  // Hero example: four moments of one project. Choosing a step stops the loop.
  $$("[data-demo]").forEach(function (root) {
    var buttons = $$("[data-go]", root), pause = $("[data-pause]", root), typed = $("[data-type]", root);
    var phrase = typed.getAttribute("data-type"), beat = 3400, step = 4, timer = 0, typing = 0, playing = false, seen = true;
    function show(n) {
      step = n;
      root.setAttribute("data-step", n);
      buttons.forEach(function (b, i) { if (i + 1 === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      clearInterval(typing);
      typed.textContent = phrase;
      if (n === 3 && !still) {
        var c = 0;
        typed.textContent = "";
        typing = setInterval(function () { typed.textContent = phrase.slice(0, ++c); if (c >= phrase.length) clearInterval(typing); }, 55);
      }
    }
    function queue() {
      clearTimeout(timer);
      if (playing && seen) timer = setTimeout(function () { show(step % 4 + 1); queue(); }, step === 4 ? beat * 1.5 : beat);
    }
    function play(on) {
      playing = on;
      root.classList.toggle("is-playing", on);
      pause.classList.toggle("is-paused", !on);
      pause.setAttribute("aria-label", on ? "Pause the example" : "Play the example");
      queue();
    }
    buttons.forEach(function (b, i) { b.addEventListener("click", function () { play(false); show(i + 1); }); });
    pause.addEventListener("click", function () { play(!playing); });
    if (still) return;
    pause.hidden = false;
    root.style.setProperty("--beat", beat + "ms");
    show(1);
    play(true);
    new IntersectionObserver(function (en) { seen = en[0].isIntersecting; queue(); }).observe(root);
  });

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

  // Pricing helper: the visitor's situation picks the closest option.
  $$("[data-asks]").forEach(function (root) {
    var asks = $$("button", root), cards = $$(".nx-model", root.parentNode);
    root.hidden = false;
    asks.forEach(function (b, i) {
      b.addEventListener("click", function () {
        asks.forEach(function (x, j) { x.setAttribute("aria-pressed", i === j ? "true" : "false"); });
        cards.forEach(function (c, j) { c.classList.toggle("is-featured", i === j); });
      });
    });
  });
  $$("[data-prefill]").forEach(function (a) {
    a.addEventListener("click", function () {
      var box = document.getElementById("nx-f-message");
      if (box && (!box.value || /^I am interested in: [^.]*\. $/.test(box.value))) box.value = a.getAttribute("data-prefill");
    });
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
    $$("[data-stats], .nx-tile--scene").forEach(function (el) { el.classList.add("is-waiting"); seenOnce.observe(el); });
  }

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
    $$(".nx-hero, .nx-phero, .nx-contact, .nx-quote, .nx-ask").forEach(function (el) { quiet.observe(el); });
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
  gsap.from(".nx-demo__scene", { opacity: 0, z: -400, rotationY: -26, transformPerspective: 1700, duration: 1.7, ease: "power4.out", delay: 0.15 });
  if ($(".nx-hero")) gsap.to(".nx-hero__film", { scale: 1.18, ease: "none", scrollTrigger: { trigger: ".nx-hero", start: "top top", end: "bottom top", scrub: true } });
  var tilt = $(".nx-demo__tilt");
  if (tilt && hover) {
    var aim = { x: 0, y: 0 };
    var paint = function () { tilt.style.setProperty("--rx", aim.x + "deg"); tilt.style.setProperty("--ry", aim.y + "deg"); };
    $(".nx-hero").addEventListener("pointermove", function (e) {
      gsap.to(aim, { x: (e.clientX / window.innerWidth - 0.5) * 11, y: (0.5 - e.clientY / window.innerHeight) * 8, duration: 1.2, ease: "power3.out", overwrite: true, onUpdate: paint });
    }, { passive: true });
  }

  if ($(".nx-hero")) gsap.to(".nx-demo", { yPercent: -9, scale: 1.07, transformOrigin: "60% 100%", ease: "none", scrollTrigger: { trigger: ".nx-hero", start: "top top", end: "bottom top", scrub: true } });

  // One tangled route, one straight one.
  $$("[data-lanes]").forEach(function (root) {
    var lanes = $$("svg", root);
    gsap.timeline({ scrollTrigger: { trigger: root, start: "top 82%", end: "bottom 62%", scrub: 0.5 } })
      .fromTo(lanes[0], { "--draw": 0 }, { "--draw": 1, duration: 1, ease: "none" })
      .fromTo(lanes[1], { "--draw": 0 }, { "--draw": 1, duration: 0.3, ease: "power2.in" }, 0.75);
  });

  // The agreement straightens, then its key phrases are highlighted.
  $$("[data-paper]").forEach(function (paper) {
    gsap.fromTo(paper, { rotation: 5, y: 110 }, { rotation: 1.2, y: 0, ease: "none", scrollTrigger: { trigger: paper, start: "top bottom", end: "top 25%", scrub: 0.5 } });
    gsap.fromTo($$("mark", paper), { "--m": 0 }, { "--m": 1, duration: 0.8, ease: "power2.inOut", stagger: 0.35, scrollTrigger: { trigger: paper, start: "top 48%", once: true } });
    gsap.from($(".nx-paper__sign img", paper), { scale: 2.1, opacity: 0, rotation: 14, duration: 0.5, ease: "power4.in", scrollTrigger: { trigger: $(".nx-paper__sign", paper), start: "top 97%", once: true } });
  });

  $$("[data-shutter]").forEach(function (el, i) {
    gsap.from(el, { clipPath: "inset(100% 0% 0% 0% round 22px)", duration: 1.3, delay: i * 0.12, ease: "power4.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });

  $$("[data-word]").forEach(function (el) {
    gsap.fromTo(el, { yPercent: 55 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
  });

  $$("[data-count]").forEach(function (el) {
    var end = parseInt(el.getAttribute("data-count"), 10), n = { v: 0 };
    gsap.to(n, { v: end, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true }, onUpdate: function () { el.textContent = Math.round(n.v); }, onComplete: function () { el.textContent = end; } });
  });

  $$("[data-marquee]").forEach(function (track) {
    var copy = track.children[0].cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
    track.classList.add("is-live");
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

  // Photos open like a shutter, once, as each mosaic arrives.
  $$(".nx-mosaic").forEach(function (grid) {
    gsap.from($$(".nx-tile", grid), { clipPath: "inset(100% 0% 0% 0% round 22px)", duration: 1.2, ease: "power4.out", stagger: 0.09, clearProps: "clipPath", scrollTrigger: { trigger: grid, start: "top 82%", once: true } });
  });
  $$(".nx-founder__photo img").forEach(function (img, i) {
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: -10.5, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
  });

  $$("[data-glow]").forEach(function (el) {
    if (!hover) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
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

  // Case studies travel sideways while the page holds still.
  mm.add("(min-width: 1001px)", function () {
    var root = $("[data-cases]");
    if (!root) return;
    var track = $(".nx-cases__track", root), pin = $(".nx-cases__pin", root), cases = $$(".nx-case", root), tabs = $$("[data-case]", root);
    var scenes = cases.map(function (c) { return getComputedStyle(c).backgroundColor; }), current = -1;
    root.classList.add("is-live");
    function mark(i) {
      if (i === current) return;
      current = i;
      pin.style.setProperty("--scene", scenes[i]);
      tabs.forEach(function (t, j) { if (i === j) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    }
    mark(0);
    var last = cases.length - 1;
    // Rest on each case for a moment before moving to the next.
    var tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true, onUpdate: function (st) { var at = clamp(st.progress * (last + 0.25) , 0, last + 1); mark(Math.round(clamp(st.progress * (last + 0.5) - 0.25, 0, last))); tabs.forEach(function (t, j) { t.style.setProperty("--p", clamp(at - j + (j ? 0.4 : 0), 0, 1)); }); } } });
    tl.to({}, { duration: 0.25 });
    for (var i = 1; i <= last; i++) {
      tl.to(track, { x: (function (n) { return function () { return -n * window.innerWidth; }; })(i), duration: 0.72, ease: "power2.inOut" }).to({}, { duration: 0.28 });
      tl.fromTo($(".nx-case__shot", cases[i]), { rotationY: -26, xPercent: 16, transformPerspective: 1600 }, { rotationY: 0, xPercent: 0, duration: 0.72, ease: "power2.out" }, "<-0.72");
      tl.from($$(".nx-case__copy > *", cases[i]), { x: 90, opacity: 0, duration: 0.42, stagger: 0.04, ease: "power2.out" }, "<0.24");
    }
    function goTo(n) {
      var r = root.getBoundingClientRect();
      scrollTo(window.scrollY + r.top + (r.height - window.innerHeight) * ((n + 0.12) / (last + 0.25)));
    }
    var clicks = tabs.map(function (t, n) { var f = function () { goTo(n); }; t.addEventListener("click", f); return f; });
    var focus = function (e) {
      var c = e.target.closest(".nx-case");
      pin.scrollLeft = 0;
      if (c && cases.indexOf(c) !== current) goTo(cases.indexOf(c));
    };
    root.addEventListener("focusin", focus);
    return function () {
      root.classList.remove("is-live");
      root.removeEventListener("focusin", focus);
      tabs.forEach(function (t, n) { t.removeEventListener("click", clicks[n]); });
      gsap.set(track, { clearProps: "all" });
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
