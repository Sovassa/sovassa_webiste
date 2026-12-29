(function () {
  'use strict';

  // Global GA4 micro-conversion helper compatible with Site Kit, GTM, and standalone gtag.js
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  window.sovassaTrack = function (eventName, params) {
    try {
      params = params || {};
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      } else if (window.dataLayer && typeof window.dataLayer.push === 'function') {
        var eventObj = { event: eventName };
        for (var key in params) {
          if (Object.prototype.hasOwnProperty.call(params, key)) {
            eventObj[key] = params[key];
          }
        }
        window.dataLayer.push(eventObj);
      }
    } catch (err) {
      // Graceful fallback
    }
  };

  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");
  var desktop = window.matchMedia("(min-width: 1181px)");

  function cancelClose(drop) {
    if (drop._closeTimer) {
      window.clearTimeout(drop._closeTimer);
      drop._closeTimer = null;
    }
  }

  function closeDrops(except) {
    document.querySelectorAll(".nav-drop").forEach(function (drop) {
      if (drop === except) return;
      cancelClose(drop);
      var button = drop.querySelector(":scope > button");
      var panel = drop.querySelector(":scope > .nav-panel");
      drop.classList.remove("is-open");
      if (button) button.setAttribute("aria-expanded", "false");
      if (panel) panel.hidden = true;
    });
  }

  document.querySelectorAll(".nav-drop").forEach(function (drop) {
    var button = drop.querySelector(":scope > button");
    var panel = drop.querySelector(":scope > .nav-panel");
    if (!button || !panel) return;
    function openDrop() {
      cancelClose(drop);
      closeDrops(drop);
      drop.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
      panel.hidden = false;
    }
    function shutDrop() {
      drop._closeTimer = null;
      drop.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
      panel.hidden = true;
    }
    function scheduleClose() {
      cancelClose(drop);
      drop._closeTimer = window.setTimeout(shutDrop, 320);
    }
    button.addEventListener("click", function () {
      if (drop.classList.contains("is-open")) shutDrop();
      else openDrop();
    });
    drop.addEventListener("mouseenter", function () {
      if (desktop.matches) openDrop();
    });
    drop.addEventListener("mouseleave", function () {
      if (desktop.matches) scheduleClose();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeDrops();
    if (toggle && toggle.getAttribute("aria-expanded") === "true") {
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      var label = toggle.querySelector(".menu-toggle__label");
      if (label) label.textContent = "Menu";
    }
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-drop")) closeDrops();
  });

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      document.body.classList.toggle("nav-open", !open);
      toggle.querySelector(".menu-toggle__label").textContent = open ? "Menu" : "Close";
      if (open) closeDrops();
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-open");
        toggle.querySelector(".menu-toggle__label").textContent = "Menu";
        closeDrops();
      }
    });
  }

  document.querySelectorAll("video.brand-video").forEach(function (video) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    function arm() {
      video.querySelectorAll("source[data-src]").forEach(function (source) {
        if (!source.getAttribute("src")) source.setAttribute("src", source.getAttribute("data-src"));
      });
      video.load();
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    }
    if (!("IntersectionObserver" in window)) {
      arm();
      return;
    }
    var margin = window.matchMedia("(max-width: 980px)").matches ? "0px" : "200px";
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        arm();
        observer.disconnect();
      });
    }, { rootMargin: margin });
    observer.observe(video);
  });

  var barTicking = false;
  function updateBar() {
    document.body.classList.toggle("is-scrolled", window.scrollY > 8);
    barTicking = false;
  }
  window.addEventListener("scroll", function () {
    if (barTicking) return;
    barTicking = true;
    window.requestAnimationFrame(updateBar);
  }, { passive: true });
  updateBar();

  var rotator = document.querySelector("[data-rotate]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rotator && !reduce) {
    var words = rotator.getAttribute("data-rotate").split("|").filter(Boolean);
    var index = 0;
    var word = rotator.querySelector(".hero__rotate-word") || rotator;
    var swapping = false;
    function settle(next) {
      word.textContent = next;
      word.style.opacity = "1";
      swapping = false;
    }
    function cycleWord() {
      if (words.length < 2 || swapping) return;
      swapping = true;
      index = (index + 1) % words.length;
      var next = words[index];
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        settle(next);
      }
      if (word.animate) {
        var fade = word.animate(
          [{ opacity: 1 }, { opacity: 0.15, offset: 0.45 }, { opacity: 1 }],
          { duration: 420, easing: "ease-in-out", fill: "none" }
        );
        window.setTimeout(function () {
          word.textContent = next;
        }, 180);
        fade.onfinish = finish;
      } else {
        word.textContent = next;
      }
      window.setTimeout(finish, 520);
    }
    window.setInterval(cycleWord, 2600);
  }

  var cookieBar = document.getElementById("cookie-bar");
  function cookieChoice() {
    var match = document.cookie.match(/(?:^|; )sovassa_cookie=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
  }
  function saveCookieChoice(value) {
    document.cookie = "sovassa_cookie=" + value + "; path=/; max-age=" + (60 * 60 * 24 * 180) + "; SameSite=Lax";
    if (cookieBar) cookieBar.hidden = true;
    if (value === "all") document.dispatchEvent(new CustomEvent("sovassa-consent"));
  }
  if (cookieBar) {
    if (cookieChoice()) cookieBar.hidden = true;
    cookieBar.addEventListener("submit", function (event) {
      var submitter = event.submitter;
      var choice = submitter && submitter.getAttribute("value") === "all" ? "all" : "essential";
      event.preventDefault();
      saveCookieChoice(choice);
    });
  }
  document.querySelectorAll("[data-cookie-settings]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (cookieBar) cookieBar.hidden = false;
    });
  });

  document.querySelectorAll("[data-switcher]").forEach(function (root) {
    var nav = root.querySelector(".switcher__nav");
    var buttons = nav ? nav.querySelectorAll("[data-switch]") : [];
    var items = root.querySelectorAll("[data-switch-item]");
    if (!nav || !buttons.length || !items.length) return;
    function select(id) {
      var known = false;
      items.forEach(function (item) {
        if (item.getAttribute("data-switch-item") === id) known = true;
      });
      if (!known) id = buttons[0].getAttribute("data-switch");
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-switch") === id;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
      items.forEach(function (item) {
        item.classList.toggle("is-current", item.getAttribute("data-switch-item") === id);
      });
    }
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var id = button.getAttribute("data-switch");
        select(id);
        if (typeof window.sovassaTrack === "function") {
          window.sovassaTrack("tab_switched", {
            event_category: "Engagement",
            tab_id: id,
            page_path: window.location.pathname
          });
        }
      });
    });
    root.classList.add("is-ready");
    nav.hidden = false;
    var hash = window.location.hash ? window.location.hash.slice(1) : "";
    select(hash || buttons[0].getAttribute("data-switch"));
  });

  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    var buttons = group.querySelectorAll("[data-filter]");
    var cards = document.querySelectorAll("[data-tags]");
    var groupName = group.getAttribute("data-filter-group") || "tech_stack";
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter");
        buttons.forEach(function (item) { item.classList.remove("is-active"); });
        button.classList.add("is-active");
        cards.forEach(function (card) {
          var tags = (card.getAttribute("data-tags") || "").split("|");
          card.hidden = filter !== "all" && tags.indexOf(filter) === -1;
        });
        if (typeof window.sovassaTrack === "function") {
          window.sovassaTrack("filter_applied", {
            event_category: "Navigation",
            filter_group: groupName,
            filter_value: filter,
            page_path: window.location.pathname
          });
        }
      });
    });
  });

  // Direct Contact & Lead Generation Micro-Conversions
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="tel:"], a[href*="wa.me"], a[href*="whatsapp.com"], a[href^="mailto:"]');
    if (link) {
      var href = link.getAttribute("href") || "";
      var method = "link";
      var destination = href;
      if (href.indexOf("tel:") === 0) {
        method = "phone";
        destination = href.replace("tel:", "");
      } else if (href.indexOf("wa.me") !== -1 || href.indexOf("whatsapp.com") !== -1) {
        method = "whatsapp";
      } else if (href.indexOf("mailto:") === 0) {
        method = "email";
        destination = href.replace("mailto:", "");
      }
      var locationTag = link.closest(".mobile-cta-bar") ? "mobile_dock" :
                        link.closest(".edge-dock") ? "edge_dock" :
                        link.closest(".site-header") ? "header" :
                        link.closest(".site-footer") ? "footer" : "content";
      if (typeof window.sovassaTrack === "function") {
        window.sovassaTrack("contact_click", {
          event_category: "Lead Generation",
          contact_method: method,
          contact_location: locationTag,
          destination: destination
        });
      }
      return;
    }

    // Key CTA clicks (Book Consultation, Scope Project, etc.)
    var cta = event.target.closest("a.btn, a.estimator-whatsapp, a.post-cta__btn");
    if (cta) {
      var ctaHref = cta.getAttribute("href") || "";
      var ctaText = (cta.textContent || "").trim().slice(0, 50);
      if (typeof window.sovassaTrack === "function") {
        window.sovassaTrack("cta_click", {
          event_category: "Engagement",
          cta_text: ctaText,
          cta_url: ctaHref,
          page_path: window.location.pathname
        });
      }
    }
  });

  var revealSelector = ".section .section-head, .section .link-card, .section .plain-card, .section .post-card, .section .role-card, .section .step, .section .checklist li, .section .faq__item, .section .bento__card, .section .alt-row, .section .feature-lead, .section .together-still, .section .split-still, [data-reveal]";
  function revealInView() {
    document.querySelectorAll(revealSelector).forEach(function (el) {
      if (el.classList.contains("is-shown")) return;
      var rect = el.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight * 0.94) return;
      el.classList.add("is-shown");
    });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-shown");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "80px 0px 80px 0px", threshold: 0 });
    document.querySelectorAll(revealSelector).forEach(function (el) { io.observe(el); });
  }
  revealInView();
  window.addEventListener("scroll", revealInView, { passive: true });

  document.querySelectorAll("[data-rail]").forEach(function (rail) {
    if (reduce || !("IntersectionObserver" in window)) {
      rail.classList.add("is-drawn");
      return;
    }
    var rails = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-drawn");
        rails.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -20% 0px", threshold: 0 });
    rails.observe(rail);
  });

  // Modals Controller (Architecture Audit & 1-Click Discovery Booking)
  var auditModal = document.getElementById("audit-modal");
  var bookingModal = document.getElementById("booking-modal");

  function openAuditModal() {
    if (!auditModal) return;
    auditModal.classList.add("is-active");
    auditModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    var firstInput = auditModal.querySelector("input:not([type='hidden'])");
    if (firstInput) firstInput.focus();
    if (typeof window.sovassaTrack === "function") {
      window.sovassaTrack("audit_modal_opened", {
        event_category: "Lead Generation",
        source_url: window.location.pathname
      });
    }
  }

  function closeAuditModal() {
    if (!auditModal) return;
    auditModal.classList.remove("is-active");
    auditModal.setAttribute("aria-hidden", "true");
    if (!bookingModal || !bookingModal.classList.contains("is-active")) {
      document.body.classList.remove("modal-open");
    }
  }

  function openBookingModal() {
    if (!bookingModal) return;
    bookingModal.classList.add("is-active");
    bookingModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    // Google's calendar loads only when somebody wants it.
    var calendar = bookingModal.querySelector("[data-calendar]");
    if (calendar && !calendar.querySelector("iframe")) {
      var frame = document.createElement("iframe");
      frame.src = calendar.getAttribute("data-calendar");
      frame.title = "Choose a time for your Google Meet call";
      calendar.insertBefore(frame, calendar.firstChild);
    }
    var day = bookingModal.querySelector('[name="call_date"]');
    if (day) {
      var tomorrow = new Date(Date.now() + 864e5), zone = "";
      day.min = tomorrow.getFullYear() + "-" + ("0" + (tomorrow.getMonth() + 1)).slice(-2) + "-" + ("0" + tomorrow.getDate()).slice(-2);
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (ignore) {}
      bookingModal.querySelector('[name="call_zone"]').value = zone;
      if (zone) document.getElementById("booking-zone").textContent = "(" + zone.split("/").pop().replace(/_/g, " ").replace(/Calcutta|Kolkata/, "India") + " time)";
    }
    var firstInput = bookingModal.querySelector("input:not([type='hidden'])");
    if (firstInput) firstInput.focus();
    if (typeof window.sovassaTrack === "function") {
      window.sovassaTrack("booking_modal_opened", {
        event_category: "Lead Generation",
        source_url: window.location.pathname
      });
    }
  }

  function closeBookingModal() {
    if (!bookingModal) return;
    bookingModal.classList.remove("is-active");
    bookingModal.setAttribute("aria-hidden", "true");
    if (!auditModal || !auditModal.classList.contains("is-active")) {
      document.body.classList.remove("modal-open");
    }
  }

  document.addEventListener("click", function (event) {
    var auditTrigger = event.target.closest('[data-open-modal="audit"]');
    if (auditTrigger) {
      event.preventDefault();
      openAuditModal();
      return;
    }
    var auditClose = event.target.closest('[data-close-modal="audit"]');
    if (auditClose) {
      event.preventDefault();
      closeAuditModal();
      return;
    }

    var bookingTrigger = event.target.closest('[data-open-modal="booking"]');
    if (bookingTrigger) {
      event.preventDefault();
      openBookingModal();
      return;
    }
    var bookingClose = event.target.closest('[data-close-modal="booking"]');
    if (bookingClose) {
      event.preventDefault();
      closeBookingModal();
      return;
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (auditModal && auditModal.classList.contains("is-active")) {
        closeAuditModal();
      }
      if (bookingModal && bookingModal.classList.contains("is-active")) {
        closeBookingModal();
      }
    }
  });

  var auditForm = document.getElementById("audit-form");
  if (auditForm) {
    auditForm.addEventListener("submit", function () {
      if (typeof window.sovassaTrack === "function") {
        window.sovassaTrack("generate_lead_attempt", {
          event_category: "Lead Generation",
          form_type: "technical_audit",
          page_path: window.location.pathname
        });
      }
    });
  }

  var bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", function () {
      if (typeof window.sovassaTrack === "function") {
        window.sovassaTrack("generate_lead_attempt", {
          event_category: "Lead Generation",
          form_type: "calendar_discovery",
          page_path: window.location.pathname
        });
      }
    });
  }

  // Cursor-Following Glow for Inner Page Interactive Cards
  document.addEventListener("mousemove", function (e) {
    var innerCards = document.querySelectorAll(".tech-tier-card, .showcase-lead, .audit-callout-card, .plain-card, .link-card");
    innerCards.forEach(function (card) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", x + "px");
      card.style.setProperty("--mouse-y", y + "px");
    });
  }, { passive: true });

  // The chat lives in chat.js. The search window can open it.
  function toggleAiDrawer(open) {
    if (window.sovassaChat) window.sovassaChat(open);
  }

  // Global Command Palette (Cmd + K / Ctrl + K)
  var cmdPalette = document.getElementById("command-palette");
  var cmdInput = document.getElementById("cmd-palette-input");
  var cmdTrigger = document.getElementById("cmd-k-trigger");
  var cmdItems = cmdPalette ? Array.prototype.slice.call(cmdPalette.querySelectorAll(".cmd-item")) : [];
  var cmdGroups = cmdPalette ? Array.prototype.slice.call(cmdPalette.querySelectorAll(".cmd-group")) : [];
  var selectedCmdIdx = 0;

  function getVisibleCmdItems() {
    return cmdItems.filter(function (item) {
      return item.style.display !== "none";
    });
  }

  function setCmdSelected(idx) {
    var visible = getVisibleCmdItems();
    if (!visible.length) {
      selectedCmdIdx = -1;
      return;
    }
    if (idx < 0) idx = 0;
    if (idx >= visible.length) idx = visible.length - 1;
    selectedCmdIdx = idx;

    cmdItems.forEach(function (item) {
      item.classList.remove("is-selected");
    });
    var activeItem = visible[selectedCmdIdx];
    if (activeItem) {
      activeItem.classList.add("is-selected");
      activeItem.scrollIntoView({ block: "nearest" });
    }
  }

  function openCmdPalette() {
    if (!cmdPalette) return;
    cmdPalette.hidden = false;
    cmdPalette.classList.add("is-active");
    cmdPalette.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (cmdInput) {
      cmdInput.value = "";
      cmdInput.focus();
    }
    cmdItems.forEach(function (item) { item.style.display = ""; });
    cmdGroups.forEach(function (group) { group.style.display = ""; });
    setCmdSelected(0);

    if (typeof window.sovassaTrack === "function") {
      window.sovassaTrack("command_palette_opened", { page_path: window.location.pathname });
    }
  }

  function closeCmdPalette() {
    if (!cmdPalette) return;
    cmdPalette.classList.remove("is-active");
    cmdPalette.setAttribute("aria-hidden", "true");
    cmdPalette.hidden = true;
    if ((!auditModal || !auditModal.classList.contains("is-active")) &&
        (!bookingModal || !bookingModal.classList.contains("is-active"))) {
      document.body.classList.remove("modal-open");
    }
    selectedCmdIdx = -1;
  }

  function filterCmdPalette(q) {
    var query = (q || "").trim().toLowerCase();
    cmdGroups.forEach(function (group) {
      var itemsInGroup = Array.prototype.slice.call(group.querySelectorAll(".cmd-item"));
      var hasVisible = false;
      itemsInGroup.forEach(function (item) {
        var title = (item.getAttribute("data-title") || item.textContent || "").toLowerCase();
        if (!query || title.indexOf(query) !== -1) {
          item.style.display = "";
          hasVisible = true;
        } else {
          item.style.display = "none";
        }
      });
      group.style.display = hasVisible ? "" : "none";
    });
    setCmdSelected(0);
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener("click", function (e) {
      e.preventDefault();
      openCmdPalette();
    });
  }

  if (cmdPalette) {
    cmdPalette.addEventListener("click", function (e) {
      var closeBtn = e.target.closest("[data-close-cmd]");
      if (closeBtn || e.target.classList.contains("cmd-palette__backdrop")) {
        e.preventDefault();
        closeCmdPalette();
        return;
      }
      var item = e.target.closest(".cmd-item");
      if (item) {
        if (item.id === "cmd-item-copilot") {
          e.preventDefault();
          closeCmdPalette();
          toggleAiDrawer(true);
          return;
        }
        if (item.getAttribute("data-open-modal") === "audit") {
          e.preventDefault();
          closeCmdPalette();
          openAuditModal();
          return;
        }
        if (item.getAttribute("data-open-modal") === "booking") {
          e.preventDefault();
          closeCmdPalette();
          openBookingModal();
          return;
        }
        closeCmdPalette();
      }
    });

    if (cmdInput) {
      cmdInput.addEventListener("input", function () {
        filterCmdPalette(this.value);
      });
    }
  }

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (cmdPalette && !cmdPalette.hidden && cmdPalette.classList.contains("is-active")) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
      return;
    }

    if (cmdPalette && !cmdPalette.hidden && cmdPalette.classList.contains("is-active")) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCmdPalette();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCmdSelected(selectedCmdIdx + 1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setCmdSelected(selectedCmdIdx - 1);
        return;
      }
      if (e.key === "Enter") {
        var visible = getVisibleCmdItems();
        if (visible[selectedCmdIdx]) {
          e.preventDefault();
          visible[selectedCmdIdx].click();
        }
        return;
      }
    }
  });
})();

// Article tables stack into cards on phones. Copy each column heading onto its
// cells so every value keeps its label once the header row is hidden.
document.querySelectorAll(".article__body table").forEach(function (table) {
  var labels = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) {
    return th.textContent.trim();
  });
  if (!labels.length) return;
  table.classList.add("is-labelled");
  table.querySelectorAll("tbody tr").forEach(function (row) {
    Array.prototype.forEach.call(row.children, function (cell, i) {
      if (labels[i]) cell.setAttribute("data-label", labels[i]);
    });
  });
});

// Enquiry forms: say how long they took and which campaign brought the visitor, and bring back what was typed after an error.
(function () {
  var forms = Array.prototype.filter.call(document.querySelectorAll('form[action*="admin-post.php"]'), function (form) {
    return form.querySelector('[name="action"][value="sovassa_enquiry"]');
  });
  var DRAFT = "sovassa_draft", CAMPAIGN = "sovassa_campaign", opened = Date.now();

  function store(key, value) {
    try {
      if (value === undefined) return sessionStorage.getItem(key);
      if (value === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, value);
    } catch (ignore) {}
    return null;
  }

  // The campaign is remembered between pages only for visitors who accepted optional cookies.
  function allowed() {
    try {
      var choice = window.surecookieManager && window.surecookieManager.storedPreferences && window.surecookieManager.storedPreferences();
      if (choice) return !!(choice.analytics || choice.marketing);
    } catch (ignore) {}
    return document.cookie.indexOf("sovassa_cookie=all") !== -1;
  }

  function campaign() {
    var found = [];
    new URLSearchParams(location.search).forEach(function (value, key) {
      if (/^(utm_[a-z]+|gclid|fbclid|msclkid)$/.test(key)) found.push(key + "=" + value);
    });
    return found.join("&").slice(0, 500);
  }

  var here = campaign();
  function remember() { if (here && allowed()) store(CAMPAIGN, here); }
  remember();
  window.addEventListener("surecookie_gcm_updated", remember);

  // The visitor chose the seasonal offer: from its pop-up, or by opening a link with ?offer=. The server checks that it still runs.
  var OFFER = "sovassa_offer", asked = new URLSearchParams(location.search).get("offer");
  if (asked && /^[a-z0-9-]{1,40}$/.test(asked)) store(OFFER, asked);
  document.querySelectorAll("[data-offer-added]").forEach(function (note) {
    note.hidden = store(OFFER) !== note.getAttribute("data-offer-added") || Date.now() > Number(note.getAttribute("data-until")) * 1000;
  });

  if (location.pathname.indexOf("/thank-you") === 0) { store(DRAFT, null); store(OFFER, null); }

  function typed(form) {
    return Array.prototype.filter.call(form.elements, function (field) {
      return field.name && !/^(hidden|submit|button)$/.test(field.type) && field.name !== "sovassa_company_website" && field.name !== "consent" && !field.closest("[hidden]");
    });
  }

  forms.forEach(function (form, index) {
    form.addEventListener("submit", function () {
      form.elements.sovassa_seconds.value = ((Date.now() - opened) / 1000).toFixed(1);
      form.elements.sovassa_campaign.value = here || (allowed() && store(CAMPAIGN)) || "";
      if (form.elements.sovassa_offer) form.elements.sovassa_offer.value = store(OFFER) || asked || "";
      store(DRAFT, JSON.stringify({ form: index, path: location.pathname, values: typed(form).map(function (field) {
        return [field.name, /^(radio|checkbox)$/.test(field.type) ? field.checked : field.value];
      }) }));
    });
  });

  var error = new URLSearchParams(location.search).get("form_error");
  if (!error) return;
  opened = 0; // A second try is quick because the form is already filled.
  var draft = null;
  try { draft = JSON.parse(store(DRAFT)); } catch (ignore) {}
  store(DRAFT, null);
  var form = draft && draft.path === location.pathname && forms[draft.form];
  if (form) {
    typed(form).forEach(function (field, i) {
      var was = draft.values[i];
      if (!was || was[0] !== field.name) return;
      if (typeof was[1] === "boolean") field.checked = was[1]; else field.value = was[1];
    });
  }
  // The page prints the message in its own form. Move it to the one that was sent, such as a pop-up.
  var note = document.querySelector(".form-error");
  if (form && !form.contains(note)) {
    if (!note) {
      note = document.createElement("p");
      note.className = "form-error";
      note.setAttribute("role", "alert");
      note.textContent = "That did not go through. Please check the form and send it again.";
    }
    form.prepend(note);
  }
  var modal = form && form.closest(".audit-modal, .booking-modal");
  if (modal) {
    modal.classList.add("is-active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  } else if (note) {
    note.scrollIntoView({ block: "center" });
  }
})();
