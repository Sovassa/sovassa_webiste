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
  // Phones and tablets scroll the page themselves, without waiting for script.
  var touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  var canMove = !still && gsap && ScrollTrigger;
  var lenis = null;

  // Footer on phones and tablets: a list of links opens when its row is tapped. Without script all lists are open.
  $$(".nx-footer__cols > div:not(.nx-footer__about)").forEach(function (col, i) {
    var list = $("ul", col), label = $(".nx-footer__label", col), link = $("a", label), name = link.textContent.trim(), b = document.createElement("button"), all;
    b.type = "button"; b.className = "nx-footer__open"; b.setAttribute("aria-label", name + ": show links"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", list.id = "nx-footer-" + i);
    b.addEventListener("click", function () { b.setAttribute("aria-expanded", col.classList.toggle("is-open") ? "true" : "false"); });
    label.appendChild(b);
    // The button covers the row's own link, so that link moves into the list.
    if (!$$("a", list).some(function (a) { return a.href === link.href; })) { all = document.createElement("li"); all.className = "nx-footer__all"; all.appendChild(link.cloneNode()).textContent = "All " + name.toLowerCase(); list.insertBefore(all, list.firstChild); }
  });
  // Phones: the cookie line waits until the visitor moves, so the opening is seen whole. Analytics stay off until then.
  (function () {
    var root = document.documentElement, ways = ["scroll", "touchmove", "keydown"], timer = setTimeout(moved, 7000);
    function moved() { clearTimeout(timer); root.classList.add("has-moved"); ways.forEach(function (w) { window.removeEventListener(w, moved); }); }
    ways.forEach(function (w) { window.addEventListener(w, moved, { passive: true }); });
  })();
  // Where the 3D scenes do not come, their still pictures take over.
  function late() { var root = document.documentElement; if (!root.classList.contains("has-stage")) root.classList.add("is-late"); }

  /* ---------- Works with or without motion ---------- */

  // An open list with a picture beside it: the picture belongs to the row you point at, or to the one in the middle of the window.
  $$(".nx-open").forEach(function (root) {
    var rows = $$("[data-look]", root), main = $$(".nx-open__list:not(.nx-open__list--small) > li", root), pin = $(".nx-looks", root), views = $$(".nx-looks > *", root), now = -1, held = false, frame = 0;
    function to(i) {
      if (i === now) return; now = i;
      rows.forEach(function (li, n) { li.classList.toggle("is-on", n === i); });
      views.forEach(function (v, n) { v.classList.toggle("is-on", n === rows[i].getAttribute("data-look") % views.length); });
    }
    function middle() {
      frame = 0; if (held) return;
      function mid(li) { var r = li.getBoundingClientRect(); return r.top + r.height / 2; }
      // On phones the picture stays above the list: the row just below it counts, rows that slid under it are gone, and it leaves after the last one.
      var edge = window.innerWidth < 681 ? pin.offsetHeight + parseFloat(getComputedStyle(pin).top) : 0, done = edge > 0 && rows.length > main.length && mid(main[main.length - 1]) < edge, line = edge && !done ? edge + 62 : window.innerHeight * 0.46, best = 0, far = 1e9;
      root.classList.toggle("is-done", done);
      rows.forEach(function (li, i) { var m = mid(li), d = Math.abs(m - line); if (d < far - 1) { far = d; best = i; } li.classList.toggle("is-past", edge > 0 && m < edge && i < main.length); });
      to(best);
    }
    rows.forEach(function (li, i) {
      if (hover) li.addEventListener("pointerenter", function () { held = true; to(i); });
      li.addEventListener("focusin", function () { held = true; to(i); }); li.addEventListener("focusout", function () { held = false; });
    });
    if (hover) $$(".nx-open__list", root).forEach(function (l) { l.addEventListener("pointerleave", function () { held = false; }); });
    window.addEventListener("scroll", function () { if (!frame) frame = requestAnimationFrame(middle); }, { passive: true });
    middle();
  });

  // The time right now in each city, on the pages for each market.
  var clocks = $$("[data-zone]");
  function tick() {
    clocks.forEach(function (el) {
      try {
        var time = new Date().toLocaleTimeString("en-US", { timeZone: el.getAttribute("data-zone"), hour: "numeric", minute: "2-digit" }).split(/\s/);
        el.textContent = time[0];
        el.appendChild(document.createElement("small")).textContent = time[1] + " now";
        el.hidden = false;
      } catch (ignore) {}
    });
  }
  if (clocks.length) { tick(); setInterval(tick, 10000); }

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
    // On the street of services it waits until its own building is reached.
    var stop = list.closest(".nx-stop"), waits = function () { return stop && stop.closest(".is-street"); };
    if (stop) stop.addEventListener("nx:on", function () { if (waits() && !started) { started = true; run(); } });
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting && !started && !waits()) { started = true; run(); }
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

  // Small 3D scenes (inc/bits.php). One that would touch words, pictures, or controls stays hidden.
  var bits = $$("[data-bit]");
  function clear() {
    var solid = [], main = $("main");
    if (!main) return;
    main.classList.add("is-measure");
    function add(r) { if (r.width > 1 && r.height > 1) solid.push(r); }
    var walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), range = document.createRange(), node;
    while ((node = walk.nextNode())) {
      if (!node.data.trim() || node.parentElement.closest("script, style, .nx-tags, .screen-reader-text")) continue;
      range.selectNodeContents(node);
      Array.prototype.forEach.call(range.getClientRects(), add);
    }
    $$("a, button, input, select, textarea, img, svg, video, figure, details, form, li, dl > div, .nx-cells > div", main).forEach(function (el) {
      if (el.closest(".nx-bits, .nx-slot, .nx-tags, .nx-dots") || (el.matches("li") && getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)")) return;
      add(el.getBoundingClientRect());
    });
    bits.forEach(function (bit) {
      var r = bit.getBoundingClientRect(), home = bit.closest("section").getBoundingClientRect(), gap = 6;
      bit.classList.toggle("is-full", r.left < 0 || r.right > document.documentElement.clientWidth || r.bottom > home.bottom || solid.some(function (s) {
        return s.left < r.right + gap && s.right > r.left - gap && s.top < r.bottom + gap && s.bottom > r.top - gap;
      }));
    });
    main.classList.remove("is-measure");
  }
  if (bits.length) {
    var again, wideWas = window.innerWidth;
    clear();
    if (document.fonts) document.fonts.ready.then(clear);
    window.addEventListener("load", function () { setTimeout(clear, 300); });
    window.addEventListener("resize", function () {
      // On phones the toolbar coming and going also counts as a resize. Nothing has moved then.
      if (touch && window.innerWidth === wideWas) return;
      wideWas = window.innerWidth;
      clearTimeout(again); again = setTimeout(clear, 200);
    });
  }

  // Header: one highlight glides between the links, one sheet of glass sits behind both menus,
  // and the picture follows the item being pointed at.
  (function () {
    var nav = $(".nx-nav"), glide = document.createElement("span"), sheet = document.createElement("span"), drops = $$(".nav-drop", nav);
    if (!nav) return;
    glide.className = "nx-glide"; sheet.className = "nx-sheet";
    nav.appendChild(glide); nav.appendChild(sheet);
    function to(el) { glide.style.width = el.offsetWidth + "px"; glide.style.transform = "translateX(" + (el.getBoundingClientRect().left - nav.getBoundingClientRect().left) + "px)"; glide.style.opacity = 1; }
    $$(".nx-nav > a, .nav-drop > button").forEach(function (el) { el.addEventListener("pointerenter", function () { to(el); }); el.addEventListener("focus", function () { to(el); }); });
    function rest() { var open = $(".nav-drop.is-open > button", nav); if (open) to(open); else glide.style.opacity = 0; }
    nav.addEventListener("pointerleave", rest);
    // The menu stays open until the next page is there, so its building can travel (turn.js). It is closed again for the way back.
    if ("onpagereveal" in window) {
      $$("a[href]", nav).forEach(function (a) { a.addEventListener("click", function (e) { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !a.target && a.pathname !== location.pathname) e.stopPropagation(); }); });
      window.addEventListener("pageshow", function (e) { if (e.persisted) $$(".nav-drop.is-open > button, .menu-toggle[aria-expanded='true']").forEach(function (b) { b.click(); }); });
    }
    drops.forEach(function (d) {
      new MutationObserver(function () { if (d.classList.contains("is-open")) sheet.style.height = $(".nav-panel", d).offsetHeight + "px"; rest(); }).observe(d, { attributes: true, attributeFilter: ["class"] });
      var view = $(".nx-mega__view", d), now = "", held = {};
      if (view) $$("[data-view]", d).forEach(function (a) {
        // The next building is ready before the last one leaves, so the place is never empty.
        function look() {
          var url = a.getAttribute("data-view"), img = held[url];
          now = url;
          if (!img) { img = held[url] = new Image(); img.alt = ""; img.src = url; view.appendChild(img); }
          img.decode().catch(function () {}).then(function () { if (now === url) [].forEach.call(view.children, function (el) { el.classList.toggle("is-on", el === img); }); });
        }
        if (hover) a.addEventListener("pointerenter", look);
        a.addEventListener("focus", look);
      });
    });
  })();

  // Search window. The parent's main.js opens it and filters it. Here: a short start until someone types,
  // and a last line that always leads to the full search.
  (function () {
    var win = document.getElementById("command-palette"), field = $("#cmd-palette-input"), all = win && $("[data-group='all'] .cmd-item", win);
    if (!all || !field) return;
    var more = $$(".cmd-item--more", win), say = $("[data-query]", all), full = all.getAttribute("href"), opener = document.getElementById("cmd-k-trigger"), keys = false;
    document.addEventListener("keydown", function () { keys = true; }, true); document.addEventListener("pointerdown", function () { keys = false; }, true);
    function typed() { return field.value.trim(); }
    function rest() {
      if (typed()) return;
      more.forEach(function (el) { el.style.display = "none"; });
      $$(".cmd-group", win).forEach(function (g) { g.style.display = $$(".cmd-item", g).some(function (el) { return el.style.display !== "none"; }) ? "" : "none"; });
    }
    // Before the filter runs, so the last line fits whatever is typed.
    win.addEventListener("input", function () { var q = typed(); all.setAttribute("data-title", q); all.href = full + encodeURIComponent(q); say.textContent = q; win.classList.toggle("is-query", !!q); }, true);
    win.addEventListener("input", rest);
    new MutationObserver(function () { if (win.hidden) { if (keys && opener && !document.body.classList.contains("modal-open")) opener.focus({ preventScroll: true }); return; } win.classList.remove("is-query"); rest(); }).observe(win, { attributes: true, attributeFilter: ["hidden"] });
  })();

  // "15-minute" stays in one piece in the pop-ups' titles.
  $$("#audit-modal-title, #booking-modal-title").forEach(function (h) { var t = h.textContent.split(/(\d+-minute)/); if (t.length < 3) return; h.textContent = ""; t.forEach(function (x, i) { var e = i % 2 ? document.createElement("span") : null; if (e) { e.style.whiteSpace = "nowrap"; e.textContent = x; } h.append(e || x); }); });

  var header = $(".nx-header");

  // Header movement and the floating buttons start once the page has settled.
  setTimeout(function () { document.documentElement.classList.add("is-awake"); }, 900);

  // A thin line under the header shows how far down the page the visitor is.
  function read() { header.style.setProperty("--read", clamp(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight), 0, 1).toFixed(4)); }
  window.addEventListener("scroll", read, { passive: true });
  read();

  // Keep the floating buttons away from the first screen and the form.
  if ("IntersectionObserver" in window) {
    var seen = new Map();
    var quiet = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      var on = Array.from(seen.keys()).filter(function (el) { return seen.get(el); });
      document.body.classList.toggle("is-calm", on.length > 0);
      document.body.classList.toggle("is-form", on.some(function (el) { return !el.matches(".nx-part--hero, .nx-phero"); }));
    });
    $$(".nx-part--hero, .nx-phero, .nx-contact, .nx-quote, .nx-ask").forEach(function (el) { quiet.observe(el); });
  }

  if (!canMove) { $$(".is-pinned, .is-street, .is-live").forEach(function (el) { el.classList.remove("is-pinned", "is-street", "is-live"); }); late(); return; }

  /* ---------- Motion ---------- */

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  // Not on touch screens: its touch listeners make the browser wait for script before it may scroll.
  if (window.Lenis && !touch) {
    lenis = new window.Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.85,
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
  // Touch screens: hold the page still behind an open menu or window. The listener exists only while one is open.
  if (touch) (function () {
    var held = false;
    function hold(e) {
      if (e.touches.length > 1) return;
      // Menus and windows that are longer than the screen still scroll.
      for (var el = e.target; el && el !== document.body; el = el.parentElement) {
        if ((el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) || el.type === "range") return;
      }
      e.preventDefault();
    }
    new MutationObserver(function () {
      var locked = document.body.classList.contains("modal-open") || document.body.classList.contains("nav-open");
      if (locked === held) return;
      held = locked;
      document[held ? "addEventListener" : "removeEventListener"]("touchmove", hold, { passive: false });
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  })();
  function scrollTo(y) { if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" }); }

  // Movement that follows the scroll. On touch screens it would trail behind the finger, so the same
  // movement plays once, smoothly, when the element arrives.
  function follow(trigger) {
    return touch ? { duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: trigger.trigger, start: trigger.start, once: true } } : { ease: "none", scrollTrigger: trigger };
  }

  // Drawings lean a few degrees towards the pointer.
  function lean(root) {
    if (hover) root.addEventListener("pointermove", function (e) {
      gsap.to(root, { "--rx": (e.clientX / window.innerWidth - 0.5) * 8 + "deg", "--ry": (0.5 - e.clientY / window.innerHeight) * 6 + "deg", duration: 1.2, ease: "power3.out", overwrite: "auto" });
    }, { passive: true });
  }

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
  // Small scenes: each plays its story once when it appears, and again when the pointer comes near.
  (function () {
    if (!bits.length || !("IntersectionObserver" in window)) return;
    var near = new Set(), LAST = 39, waiting = false, mouse;
    var all = bits.map(function (el) {
      var sheet = $("img", el), me = { el: el, view: 0, busy: false }, last = LAST;
      function draw() { var v = Math.round(me.view); if (v !== last) { last = v; sheet.style.transform = "translate(" + (-12.5 * (v % 8)) + "%," + (-20 * Math.floor(v / 8)) + "%)"; } }
      me.turn = function (delay) {
        if (me.busy) return;
        me.busy = true;
        gsap.fromTo(me, { view: 0 }, { view: LAST, duration: 2.3, delay: delay || 0, ease: "none", onUpdate: draw, onComplete: function () { me.busy = false; } });
      };
      me.enter = function () {
        if (el.classList.contains("is-in")) return;
        function go() { if (el.classList.contains("is-in")) return; el.classList.add("is-in"); me.turn(0.15); }
        // The story waits for its picture.
        if (sheet.complete) go(); else { sheet.addEventListener("load", go, { once: true }); sheet.loading = "eager"; }
      };
      draw();
      // Depth: a piece moves a little less than the page.
      gsap.fromTo($("i > i > i", el), { y: 26 }, { y: -26, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      return me;
    });
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var me = all[bits.indexOf(e.target)];
        e.target.classList.toggle("is-near", e.isIntersecting);
        near[e.isIntersecting ? "add" : "delete"](me);
        if (e.isIntersecting) me.enter();
      });
    }, { threshold: 0.4 });
    bits.forEach(function (el) { watch.observe(el); });
    if (hover) window.addEventListener("pointermove", function (e) {
      mouse = e;
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(function () {
        waiting = false;
        near.forEach(function (me) {
          if (me.busy || !me.el.classList.contains("is-in")) return;
          var r = me.el.getBoundingClientRect(), reach = r.width * 0.75;
          if (Math.abs(mouse.clientX - r.left - r.width / 2) < reach && Math.abs(mouse.clientY - r.top - r.height / 2) < reach) me.turn();
        });
      });
    }, { passive: true });
  })();
  $$("[data-shutter]").forEach(function (el, i) {
    gsap.from(el, { clipPath: "inset(100% 0% 0% 0% round 22px)", duration: 1.3, delay: i * 0.12, ease: "power4.out", clearProps: "clipPath", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });

  // Main buttons lean towards the pointer.
  if (hover) $$("[data-pull]").forEach(function (el) {
    var x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    el.style.transitionProperty = "color";
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.28); y((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener("pointerleave", function () { x(0); y(0); });
  });

  // The opening's numbers count up once.
  $$(".nx-proof__sum strong").forEach(function (el) {
    var text = el.firstChild, end = text ? parseInt(text.data, 10) : 0, at = { n: 0 }, was = text && text.data;
    if (end > 1) gsap.to(at, { n: end, duration: 1.8, delay: 0.75, ease: "power3.out", onStart: function () { el.style.minWidth = el.offsetWidth + "px"; }, onUpdate: function () { text.data = Math.round(at.n); }, onComplete: function () { text.data = was; } });
  });

  // Light runs once along the edge of a card when it arrives. Pointing at the card starts it again (next.css).
  $$(".nx-beam").forEach(function (el) {
    ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: function () { el.classList.add("is-lit"); } });
    el.addEventListener("animationend", function (e) { if (e.animationName === "nx-beam") el.classList.remove("is-lit"); });
  });

  // Questions open and close smoothly. Chrome and Edge do this from the stylesheet; this is for the others.
  if (!(window.CSS && CSS.supports("interpolate-size", "allow-keywords"))) $$(".nx-asks details").forEach(function (d, i, all) {
    d.removeAttribute("name");
    d.slide = function (open) {
      var from = d.offsetHeight; if (d.run) d.run.cancel();
      d.open = true; var to = open ? d.offsetHeight : $("summary", d).offsetHeight + 1;
      d.style.overflow = "hidden"; d.run = d.animate({ height: [from + "px", to + "px"] }, { duration: 480, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      d.run.onfinish = function () { d.open = open; d.style.overflow = ""; };
    };
    $("summary", d).addEventListener("click", function (e) { e.preventDefault(); var open = !d.open; all.forEach(function (o) { if (o !== d && o.open) o.slide(false); }); d.slide(open); });
  });

  // Statement lights up word by word.
  if (window.SplitText) $$("[data-words]").forEach(function (words) {
    document.fonts.ready.then(function () {
      window.SplitText.create(words, {
        type: "words", autoSplit: true,
        onSplit: function (self) {
          return gsap.fromTo(self.words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: words, start: "top 78%", end: "bottom 48%", scrub: 0.4 } });
        }
      });
    });
  });

  // The founders stand at different depths and come together as the statement lights up.
  $$("[data-people] .nx-founder").forEach(function (el, i) {
    gsap.fromTo(el, { rotateY: i ? -38 : 30, z: i ? -420 : 120, xPercent: i ? 20 : -10 }, Object.assign({ rotateY: 0, z: 0, xPercent: 0 }, follow({ trigger: touch ? el : "[data-people]", start: "top 92%", end: "top 6%", scrub: 0.6 })));
    if (!touch) gsap.fromTo($("img", el), { yPercent: -9 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "[data-people]", start: "top bottom", end: "bottom top", scrub: true } });
  });
  // The daylight drifts across the wall behind them.
  if (!touch) $$(".nx-daylight i").forEach(function (el) { gsap.fromTo(el, { xPercent: -7 }, { xPercent: 5, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.6 } }); });
  // Section headings rise line by line.
  if (window.SplitText) document.fonts.ready.then(function () {
    $$(".nx-services h2, .nx-make h2, .nx-asks h2, .nx-contact__copy h2, .nx-head h2, .nx-facing h2, .nx-end h2, .nx-group__word").forEach(function (h) {
      window.SplitText.create(h, { type: "lines", mask: "lines", linesClass: "nx-line", autoSplit: true, onSplit: function (self) { return gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.09, scrollTrigger: { trigger: h, start: "top 88%", once: true } }); } });
    });
  });
  $$(".nx-footer__tagline span").forEach(function (el, i) {
    gsap.from(el, Object.assign({ yPercent: 70, rotateX: -60, opacity: 0, transformOrigin: "50% 100%" }, follow({ trigger: ".nx-footer", start: "top " + (92 - i * 9) + "%", end: "top " + (62 - i * 9) + "%", scrub: 0.5 })));
  });
  // Inner pages: hero cards are dealt in and lean with the pointer, step lines fill, articles show reading progress.
  $$("[data-lean]").forEach(function (root) {
    $$(".nx-fan > *", root).forEach(function (el, i) {
      gsap.from(el, { y: 160, opacity: 0, duration: 1.3, delay: 0.15 + i * 0.12, ease: "power4.out", clearProps: "opacity,transform" });
    });
    lean(root);
  });
  // On phones the buildings lie in a row to swipe. They come in from the side, which shows where the row goes on.
  var phone = window.matchMedia("(max-width: 680px)").matches, row = ".nx-lots:not(.nx-lots--work)";
  if (phone) $$(row).forEach(function (el) {
    gsap.from(el.children, { x: 90, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.09, clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  // Cards swing up from the floor as they arrive, and catch the light where the pointer is.
  $$(".nx-cells, .nx-markets, .nx-answers, .nx-trio, .nx-patterns, .nx-aims, .nx-tier ul, .nx-posts, .nx-lots, .nx-mosaic, .nx-terms__grid").forEach(function (grid) {
    if (phone && grid.matches(row)) return;
    grid.style.perspective = "1600px"; grid.style.position = "relative";
    [].slice.call(grid.children).forEach(function (el) {
      if (el.matches(".nx-head")) return;
      gsap.from(el, Object.assign({ y: 90, rotateX: -26, z: -160, transformOrigin: "50% 100%" }, follow({ trigger: grid, start: function () { return "top+=" + el.offsetTop + " 104%"; }, end: function () { return "top+=" + el.offsetTop + " 74%"; }, scrub: 0.5 })));
      if (!hover) return;
      el.classList.add("nx-shine");
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px"); });
    });
  });
  $$(".nx-desk").forEach(function (el) {
    gsap.from(el, Object.assign({ y: 120, rotateX: -16, scale: 0.94, transformOrigin: "50% 100%" }, follow({ trigger: ".nx-contact", start: "top 96%", end: "top 42%", scrub: 0.5 })));
  });
  $$(".nx-rows > li, .nx-rail > li, .nx-open__list > li, .nx-asks details").forEach(function (el) {
    gsap.from(el, { y: 46, opacity: 0, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 94%", once: true } });
  });
  $$("[data-line]").forEach(function (el) {
    gsap.fromTo(el, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 55%", scrub: 0.4 } });
  });
  $$("[data-article]").forEach(function (el) {
    gsap.fromTo(el, { "--read": 0 }, { "--read": 1, ease: "none", scrollTrigger: { trigger: $(".article__body", el), start: "top 60%", end: "bottom bottom", scrub: true } });
  });

  // Living products. Scrolling moves each story on: s1, s2, and s3 switch as thresholds pass,
  // --t is the story's progress, and cars follow their route.
  function world(root) {
    var at = root.getAttribute("data-world").split(",").map(Number), first = root.classList.contains("nx-world--first");
    var routes = $$("[data-route]", root).map(function (svg) { var path = $(".w-route", svg); return { path: path, car: $(".w-car", svg), length: path.getTotalLength() }; });
    var me = { root: root, first: first, p: 0, intro: first ? 0 : 1 };
    me.apply = function () {
      at.forEach(function (t, i) { root.classList.toggle("s" + (i + 1), me.p >= t); });
      root.style.setProperty("--t", me.p.toFixed(4));
      if (!routes.length) return;
      var drive = clamp(0.3 * me.intro + me.p / at[2] * 0.7, 0, 1);
      root.style.setProperty("--drive", drive.toFixed(4));
      routes.forEach(function (r) {
        var a = r.path.getPointAtLength(r.length * Math.max(0, drive - 0.012)), b = r.path.getPointAtLength(r.length * drive), c = r.path.getPointAtLength(r.length * Math.min(1, drive + 0.012));
        r.car.style.transform = "translate(" + b.x + "px," + b.y + "px) rotate(" + Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI + "deg)";
      });
    };
    me.play = function (trigger) {
      me.apply();
      gsap.fromTo(me, { p: 0 }, { p: 1, ease: "none", onUpdate: me.apply, scrollTrigger: Object.assign({ scrub: 0.5 }, trigger) });
    };
    if (first) gsap.fromTo(me, { intro: 0 }, { intro: 1, duration: 2.2, delay: 0.5, ease: "power2.inOut", onUpdate: me.apply });
    new IntersectionObserver(function (en) { root.classList.toggle("is-playing", en[0].isIntersecting); }).observe(root);
    lean(root);
    setTimeout(function () { root.classList.add("is-set"); }, 120);
    return me;
  }
  var mm = gsap.matchMedia(), wide = "(min-width: 1001px) and (min-height: 560px) and (min-aspect-ratio: 1/1)", small = "(max-width: 1000px), (max-height: 559px), (max-aspect-ratio: 9999/10000)";

  // The opening and the work share one pinned screen. The 3D object (stage.js) reads the same scroll.
  $$("[data-show]").forEach(function (wrap) {
    var parts = $$(".nx-part", wrap), dots = $$(".nx-dots li", wrap), live = false;
    // Where each part arrives and leaves, as shares of the scroll. The 3D object moves on in the gaps.
    var cut = wrap.getAttribute("data-show").split(",").map(Number), LONG = 0.04;
    var enter = [-1, cut[1] - LONG * 0.7, cut[3] - LONG * 0.7, cut[5] - LONG * 0.7], leave = [cut[0] * 0.7, cut[2] - LONG * 0.3, cut[4] - LONG * 0.3, 2], rest = [0, (cut[1] + cut[2]) / 2, (cut[3] + cut[4]) / 2, (cut[5] + 1) / 2];
    function set(p) {
      // Without the 3D city in the gaps, each part stays until the next one comes.
      var alone = document.documentElement.classList.contains("is-late");
      parts.forEach(function (el, i) {
        var a = i ? clamp((p - enter[i]) / LONG, 0, 1) : 1, b = clamp((p - (alone && i < 3 ? enter[i + 1] - LONG * 0.6 : leave[i])) / LONG, 0, 1);
        el.style.setProperty("--in", a.toFixed(4)); el.style.setProperty("--out", b.toFixed(4));
        var on = a > 0 && b < 1;
        if (i && on && !el.classList.contains("is-on")) el.dispatchEvent(new Event("nx:on"));
        el.classList.toggle("is-on", on);
        el.classList.toggle("is-leaving", b > 0);
      });
      dots.forEach(function (d, i) { d.style.setProperty("--p", clamp((p - enter[i + 1]) / ((enter[i + 2] || 1) - enter[i + 1]), 0, 1).toFixed(3)); });
    }
    function reveal(i) { scrollTo(wrap.getBoundingClientRect().top + window.scrollY + (wrap.offsetHeight - window.innerHeight) * rest[i]); }
    mm.add(wide, function () {
      var state = { p: 0 };
      live = true;
      wrap.classList.add("is-pinned");
      set(0);
      gsap.to(state, { p: 1, ease: "none", onUpdate: function () { set(state.p); }, scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: 0.3 } });
      return function () { live = false; wrap.classList.remove("is-pinned"); };
    });
    wrap.addEventListener("click", function (e) { if (live && e.target.closest('a[href="#work"]')) { e.preventDefault(); e.stopPropagation(); reveal(1); } });
    // Keyboard: Tab moves on to the next part's link, so none is out of reach.
    wrap.addEventListener("keydown", function (e) {
      if (!live || e.key !== "Tab") return;
      var links = parts.map(function (p, i) { return i ? $(".nx-btn", p) : $$("a", p).pop(); }), here = links.indexOf(document.activeElement);
      var next = here < 0 ? -1 : here + (e.shiftKey ? -1 : 1);
      if (next < 0 || next > 3 || (here === 0 && e.shiftKey)) return;
      e.preventDefault();
      reveal(next);
      // Shown at once, because a hidden part cannot take focus.
      parts[next].classList.add("is-on");
      links[next].focus({ preventScroll: true });
    });
  });
  // Services: the street moves with the scroll and waits at every building. The line below it jumps to any of them.
  $$("[data-street]").forEach(function (street) {
    var stops = $$(".nx-stop", street), line = $("[data-stops]", street), buttons = $$("button", line), last = stops.length - 1, live = false, now = -1;
    function set(v) {
      // The same slow-fast-slow as the 3D street (dwell in assets/js/src/stage/street.js).
      var n = Math.round(v), f = v - n, q = Math.abs(f), pos = n + f * (0.5 + q) * (0.35 + 1.3 * q);
      street.style.setProperty("--pos", pos.toFixed(4));
      stops.forEach(function (el, i) { el.style.setProperty("--d", (i - pos).toFixed(4)); el.style.setProperty("--a", clamp(1.6 - Math.abs(i - pos) * 4.4, 0, 1).toFixed(4)); });
      mark(n);
    }
    function mark(n) {
      if (n === now) return;
      now = n;
      stops.forEach(function (el, i) { el.classList.toggle("is-on", i === n); });
      buttons.forEach(function (b, i) { if (i === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      stops[n].dispatchEvent(new Event("nx:on"));
    }
    function go(i) { i = clamp(i, 0, last); scrollTo(street.getBoundingClientRect().top + window.scrollY + (street.offsetHeight - window.innerHeight) * i / last); }
    mm.add(wide, function () {
      var state = { p: 0 };
      live = true;
      street.classList.add("is-street");
      line.hidden = false;
      set(0);
      gsap.to(state, { p: last, ease: "none", onUpdate: function () { set(state.p); }, scrollTrigger: { trigger: street, start: "top top", end: "bottom bottom", scrub: 0.4 } });
      return function () { live = false; street.classList.remove("is-street"); line.hidden = true; now = -1; };
    });
    // On small screens the buildings are swiped, and the taxi on the route below keeps up.
    var row = $(".nx-street__row", street), frame = 0;
    function middle(i) { var r = stops[i].getBoundingClientRect(), w = row.getBoundingClientRect(); return r.left + r.width / 2 - w.left - w.width / 2; }
    function swipe() {
      frame = 0;
      var a = middle(0), step = middle(1) - a, end = row.scrollWidth - row.clientWidth, p = row.scrollLeft <= 1 ? 0 : row.scrollLeft >= end - 1 ? last : clamp(-a / step, 0, last);
      street.style.setProperty("--pos", p.toFixed(3));
      mark(Math.round(p));
    }
    mm.add(small, function () {
      if (row.scrollWidth <= row.clientWidth + 4) return;
      function moved() { if (!frame) frame = requestAnimationFrame(swipe); }
      line.hidden = false;
      row.addEventListener("scroll", moved, { passive: true });
      swipe();
      return function () { row.removeEventListener("scroll", moved); line.hidden = true; now = -1; };
    });
    buttons.forEach(function (b, i) { b.addEventListener("click", function () { if (live) go(i); else row.scrollBy({ left: middle(i), behavior: "smooth" }); }); });
    // Tab reaches every service's link, and the street follows.
    street.addEventListener("focusin", function (e) {
      var i = stops.findIndex(function (el) { return el.contains(e.target); });
      if (live && i > -1 && i !== now && e.target.matches(":focus-visible")) setTimeout(function () { go(i); }, 60);
    });
  });
  $$(".nx-make[data-world]").forEach(function (root) {
    var w = world(root);
    mm.add(wide, function () {
      root.classList.add("is-live");
      w.play({ trigger: root, start: "top top", end: "bottom bottom" });
      return function () { root.classList.remove("is-live"); };
    });
    // Small screens: the phone stays in view while the steps pass below or beside it. Each step that arrives moves it on.
    mm.add(small, function () {
      var items = $$(".nx-steps li", root), view = $(".nx-slot", root), on = -1, here, seen, was = 0;
      function to(n) {
        if (n === on) return;
        on = n; root.dataset.step = n;
        items.forEach(function (li, i) { li.classList.toggle("is-now", i === n); li.classList.toggle("is-past", i < n); });
      }
      // A step has arrived once its top is above the line, however fast the page was flicked.
      // The line lies below the phone, or lower in the window where the phone stands beside the steps. Turning the screen sets it anew.
      function watch() {
        if (window.innerWidth === was) return;
        was = window.innerWidth;
        if (seen) seen.disconnect();
        var line = was < 681 ? view.offsetHeight + 78 + 165 : window.innerHeight * 0.6;
        here = items.map(function () { return false; });
        seen = new IntersectionObserver(function (en) {
          en.forEach(function (e) { here[items.indexOf(e.target)] = e.isIntersecting; });
          to(Math.max(0, here.lastIndexOf(true)));
        }, { rootMargin: "99999px 0px " + -Math.round(Math.max(0, window.innerHeight - line)) + "px" });
        items.forEach(function (li) { seen.observe(li); });
      }
      root.classList.add("is-stepped");
      to(0);
      watch();
      window.addEventListener("resize", watch);
      return function () { window.removeEventListener("resize", watch); seen.disconnect(); root.classList.remove("is-stepped"); delete root.dataset.step; items.forEach(function (li) { li.classList.remove("is-now", "is-past"); }); };
    });
  });
  // Case pages: the product stays in view and moves on as each step is read.
  $$(".nx-walk[data-world]").forEach(function (root) {
    var w = world(root), steps = $(".nx-walk__steps", root);
    mm.add(wide, function () {
      root.classList.add("is-live");
      w.play({ trigger: steps, start: "top 55%", end: "bottom 55%" });
      return function () { root.classList.remove("is-live"); };
    });
    mm.add(small, function () { w.play({ trigger: $(".w-stage", root), start: "top 82%", end: "bottom 62%" }); });
  });
  // Work stories play as they cross the screen.
  $$(".nx-story[data-world]").forEach(function (root) {
    var w = world(root);
    mm.add(wide, function () { w.play({ trigger: root, start: "top 62%", end: "bottom 98%" }); });
    mm.add(small, function () { w.play({ trigger: $(".w-stage", root), start: "top 82%", end: "bottom 62%" }); });
  });

  // The 3D stage arrives after the words, and only where it can run well.
  function stage() {
    var c = window.SovassaStage;
    if (!c || saveData || !$("[data-stage]")) { late(); return; }
    var s = document.createElement("script");
    if (c.module) s.type = "module"; else s.async = true;
    s.src = c.src; s.onerror = late;
    document.head.appendChild(s);
    setTimeout(late, 4500);
  }
  window.addEventListener("load", function () { ScrollTrigger.refresh(); setTimeout(stage, 60); });
})();
