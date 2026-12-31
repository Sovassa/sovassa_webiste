/*
 * Page changes. The building a visitor clicks grows into the opening of the next page, and on the way back it returns to its
 * card. The header stays where it is. functions.php prints this in the head, because the first look of a page must already
 * know its parts. Browsers without page transitions simply open the page. The movement itself is in parts.css.
 */
(function () {
  if (!("onpagereveal" in window)) return;
  var root = document.documentElement, named = [], link = null, from = null, box = null;
  // The browser must have read the switch for page changes before the first look.
  getComputedStyle(root).opacity;
  function name(el, as) { if (el) { el.style.viewTransitionName = as; named.push(el); } }
  function clear() { named.forEach(function (el) { el.style.viewTransitionName = ""; }); named = []; if (box) box.remove(); box = null; root.classList.remove("is-turning", "is-covered"); }
  function seen(el) {
    if (!el) return null; var r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 8 && r.height > 8 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 20 && r.left < innerWidth - 20 && s.visibility !== "hidden" && +s.opacity > 0.1 ? el : null;
  }
  function opening() { return seen(document.querySelector("#nx-opened :is(.nx-slot, .nx-fan--photo)")); }
  // Where a link's building stands: its picture in the menu, on its card, or its place in the 3D city.
  function find(a) {
    var menu = a.closest(".nx-mega"), card = a.closest("li, article, .nx-lot, .nx-stop"), r = a.getBoundingClientRect(), el = null, city, side;
    function at(x, y, w) { return { x: x - w / 2, y: y - w / 2, w: w, h: w }; }
    if (menu) el = seen(menu.querySelector(".nx-mega__view .is-on"));
    [a, card].forEach(function (e) { if (e && !el) [].some.call(e.querySelectorAll("img"), function (img) { return (el = seen(img)); }); });
    if (el) { r = el.getBoundingClientRect(); return { el: el, x: r.left, y: r.top, w: r.width, h: r.height }; }
    if ((city = a.closest(".nx-names"))) { side = city.offsetHeight * 0.27; return at(r.left, r.top + side * (a.classList.contains("is-low") ? -0.36 : 0.4), side); }
    if ((city = a.closest(".nx-tags"))) { side = city.offsetHeight * 0.24; return at(r.left + (parseFloat(a.style.getPropertyValue("--hx")) || 0), r.top + (parseFloat(a.style.getPropertyValue("--hy")) || 0), side); }
    if (a.closest(".is-street")) return at(innerWidth * 0.7, innerHeight * 0.5, innerHeight * 0.72);
    return null;
  }
  // The picture itself, or an empty box where it was: a menu may have closed by now, and a 3D building has no picture on the page.
  function stand(spot) {
    if (!spot) return null; if (seen(spot.el)) return spot.el;
    box = document.createElement("div"); box.style.cssText = "position:fixed;pointer-events:none;left:" + spot.x + "px;top:" + spot.y + "px;width:" + spot.w + "px;height:" + spot.h + "px"; document.body.append(box); return seen(box);
  }
  function linked(url) {
    var spot = null; [].some.call(document.querySelectorAll("main a[href]"), function (a) { return a.href.split(/[?#]/)[0] === url && (spot = find(a)) && (spot.el || (spot.y > 0 && spot.y < innerHeight)); }); return stand(spot);
  }
  function still() { name(document.querySelector(".nx-header"), "nx-header"); name(document.querySelector(".nx-dock"), "nx-dock"); }
  // An open menu fades on its own, so the header under it does not blink.
  function menu() { if (document.body.classList.contains("nav-open")) root.classList.add("is-covered"); name(document.querySelector(".nav-open .nx-nav, body:not(.nav-open) .nav-drop.is-open .nav-panel"), "nx-menu"); if (document.querySelector("body:not(.nav-open) .nav-drop.is-open")) name(document.querySelector(".nx-sheet"), "nx-sheet"); }
  // The browser would change the building's width and height step by step. Moving and scaling it instead is work for the graphics
  // card alone, so it stays smooth while the next page is still being put together. Both boxes share their middle point.
  function glide() {
    var part = "::view-transition-group(nx-place)", move = document.getAnimations().filter(function (a) { return a.effect && a.effect.pseudoElement === part; })[0]; if (!move) return;
    var first = move.effect.getKeyframes()[0], time = move.effect.getComputedTiming().duration, a = new DOMMatrix(first.transform), w = parseFloat(first.width), h = parseFloat(first.height); move.cancel();
    var end = getComputedStyle(root, part), b = new DOMMatrix(end.transform), W = parseFloat(end.width), H = parseFloat(end.height), k = Math.min(w / W, h / H) * a.a;
    root.animate([{ transform: "matrix(" + [k, 0, 0, k, a.e + (w - W) / 2, a.f + (h - H) / 2] + ")" }, { transform: b.toString() }], { duration: time, easing: "cubic-bezier(0.3, 0.7, 0.15, 1)", fill: "both", pseudoElement: part });
  }
  function bar(on) { document.body.classList.toggle("is-scrolled", on); }

  document.addEventListener("click", function (e) { link = e.target.closest ? e.target.closest("a[href]") : null; from = link && find(link); }, true);
  addEventListener("pageswap", function (e) {
    if (!e.viewTransition) return; clear(); still(); menu();
    var go = e.activation, next = go && go.entry && go.entry.url, top, img;
    try { sessionStorage.setItem("nx-bar", document.body.classList.contains("is-scrolled") ? "1" : ""); } catch (x) {}
    if (go && go.navigationType === "traverse") {
      // On the way back the still picture stands in for the 3D behind the page, so the building can leave. On phones the 3D is inside its place.
      top = opening(); img = top && !top.querySelector("canvas") && top.querySelector("img"); if (img) { img.decoding = "sync"; root.classList.add("is-turning"); } name(top, "nx-place");
    } else if (link && next && link.href.split("#")[0] === next.split("#")[0]) name(stand(from), "nx-place");
  });
  addEventListener("pagereveal", function (e) {
    clear(); link = from = null; if (!e.viewTransition) return; still();
    // The header arrives in the shape it had and then takes the shape this page needs, so it is never seen twice.
    try {
      var awake = root.classList.contains("is-awake"); root.classList.remove("is-awake"); bar(!!sessionStorage.getItem("nx-bar")); document.body.offsetWidth; root.classList.add(awake ? "is-awake" : "is-turned");
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar(scrollY > 8); }); });
    } catch (x) {}
    var go = window.navigation && navigation.activation, last = go && go.from && go.from.url;
    name((go && go.navigationType === "traverse" && last && linked(last.split(/[?#]/)[0])) || opening(), "nx-place");
    // The 3D takes over from the still picture once everything has arrived.
    e.viewTransition.ready.then(glide).catch(function () {});
    window.nxTurn = e.viewTransition.finished.then(clear, clear);
  });
})();
