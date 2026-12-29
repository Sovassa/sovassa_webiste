/**
 * New Year pop-up: opens once for each browser, and again from any [data-season-open] link.
 */
(function () {
  "use strict";
  var box = document.getElementById("season"), SEEN = "sovassa_offer_seen", FRAMES = 20;
  var links = document.querySelectorAll("[data-season-open]");
  function over() { return Date.now() > Number(box.dataset.until) * 1000; }
  if (!box || !box.showModal || over()) {
    // A cached page can be older than the offer. Without a pop-up on the page, the link goes to the form.
    if (box) links.forEach(function (link) { if (over()) link.hidden = true; });
    return;
  }

  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, art = box.querySelector(".ny__art"), sheet = box.querySelector(".ny-part--turn i");
  var ready = null, timer = 0, frame = 0, last = null;

  function seen(set) {
    try {
      if (set) localStorage.setItem(SEEN, box.dataset.id);
      return localStorage.getItem(SEEN) === box.dataset.id;
    } catch (ignore) { return false; }
  }
  function track(name, choice) {
    if (typeof window.sovassaTrack === "function") window.sovassaTrack(name, { event_category: "Lead Generation", offer: box.dataset.id, choice: choice || "" });
  }

  // Every picture is ready before the pop-up shows, so nothing appears half drawn.
  function load() {
    if (ready) return ready;
    var wait = [];
    function get(img, src) { img.src = src; wait.push(img.decode().catch(function () {})); }
    if (calm) {
      var still = box.querySelector("[data-still]");
      get(still, still.dataset.still);
    } else {
      box.querySelectorAll("[data-src]").forEach(function (img) { get(img, img.dataset.src); });
      get(new Image(), art.dataset.turn);
      sheet.style.setProperty("--turn", 'url("' + art.dataset.turn + '")');
    }
    ready = Promise.race([Promise.all(wait), new Promise(function (done) { setTimeout(done, 6000); })]);
    return ready;
  }

  function show(i) { sheet.style.backgroundPosition = (i % 5) * 25 + "% " + Math.floor(i / 5) * 100 / 3 + "%"; }
  function turn() {
    var from = performance.now();
    (function step(now) {
      var t = Math.min(1, Math.max(0, (now - from) / 850));
      show(Math.round(t * (FRAMES - 1)));
      if (t < 1) frame = requestAnimationFrame(step);
    })(from);
  }

  function open() {
    return load().then(function () {
      if (box.open || document.body.classList.contains("modal-open")) return;
      last = document.activeElement;
      show(0);
      box.showModal();
      document.body.classList.add("modal-open");
      seen(true);
      void box.offsetWidth;
      box.classList.add("is-in");
      if (!calm) timer = setTimeout(turn, 1250);
      track("offer_opened");
    });
  }
  function close() {
    if (!box.open) return;
    clearTimeout(timer); cancelAnimationFrame(frame);
    box.classList.remove("is-in");
    box.close();
  }
  box.addEventListener("close", function () {
    box.classList.remove("is-in");
    clearTimeout(timer); cancelAnimationFrame(frame);
    document.body.classList.remove("modal-open");
    if (last && last !== document.body && last.focus) last.focus({ preventScroll: true });
  });
  box.addEventListener("click", function (event) {
    var go = event.target.closest("[data-season-go]");
    if (go) {
      try { sessionStorage.setItem("sovassa_offer", box.dataset.id); } catch (ignore) {}
      track("offer_chosen", go.dataset.seasonGo);
      if (go.dataset.seasonGo === "whatsapp") close();
      return;
    }
    if (event.target === box || event.target.closest("[data-season-close]")) { track("offer_closed"); close(); }
  });
  links.forEach(function (link) {
    link.addEventListener("click", function (event) { event.preventDefault(); open(); });
  });
  if (!calm && matchMedia("(hover: hover)").matches) {
    box.addEventListener("pointermove", function (event) {
      box.style.setProperty("--mx", (event.clientX / innerWidth - 0.5).toFixed(3));
      box.style.setProperty("--my", (event.clientY / innerHeight - 0.5).toFixed(3));
    });
  }

  if (seen() || /[?&](form_error|check_error|result)=/.test(location.search)) return;
  // Let the page be seen first: after 2.5 seconds once the visitor moves, or after 5 seconds.
  var moved = false, waited = false, done = false, MOVES = ["scroll", "pointermove", "pointerdown", "keydown", "touchstart"];
  function busy() {
    var on = document.activeElement;
    return document.hidden || document.body.classList.contains("modal-open") || document.body.classList.contains("nav-open") || (on && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(on.tagName)) || document.querySelector("#ai-copilot-drawer:not([hidden])");
  }
  function attempt() {
    if (done || box.open || seen()) return;
    if (busy()) { setTimeout(attempt, 2000); return; }
    done = true;
    open().then(function () { if (!box.open && !seen()) { done = false; setTimeout(attempt, 2000); } });
  }
  MOVES.forEach(function (name) { addEventListener(name, function () { moved = true; if (waited) attempt(); }, { passive: true, once: true }); });
  setTimeout(function () { waited = true; if (moved) attempt(); }, 2500);
  setTimeout(attempt, 5000);
})();
