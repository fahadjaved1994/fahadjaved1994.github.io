// Fahad Javed — portfolio interactions. No libraries, no build step.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Footer year
  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Footer: local time in Lahore
  var lahore = $("[data-lahore-time]");
  if (lahore && window.Intl) {
    var tick = function () {
      try {
        lahore.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()).replace(/\s?([ap])m$/i, function (m, p) { return " " + p.toUpperCase() + "M"; }) + " local time";
      } catch (e) { /* keep the static text */ }
    };
    tick();
    setInterval(tick, 30000);
  }

  // Header border once the page scrolls
  var header = $(".header");
  var heroEl = $(".hero, .cs-hero");
  var footerEl = $(".footer");
  var onScroll = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    // Light-on-dark header while it sits over the dark hero or the dark footer
    var h = header.offsetHeight;
    var overHero = !!heroEl && heroEl.getBoundingClientRect().bottom > h;
    var overFooter = !!footerEl && footerEl.getBoundingClientRect().top < h / 2;
    header.classList.toggle("is-over", overHero || overFooter);
    header.classList.toggle("is-on-footer", overFooter && !overHero);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  var menuBtn = $("#menu-btn");
  var nav = $("#pillnav");
  var closeMenu = function () {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  };
  menuBtn.addEventListener("click", function () {
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
  });

  // Highlight the nav link of the section in view
  var navLinks = $$('.pillnav a[href^="#"]:not(.pillnav__cta-mobile)');
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) {
      var target = $(a.getAttribute("href"));
      if (target) sectionObserver.observe(target);
    });
    // Sections with no nav link (contact, footer) clear the highlight
    [$("#contact"), footerEl].forEach(function (el) { if (el) sectionObserver.observe(el); });
  }

  // Hero spotlight slider: plays on its own, pauses only with the pause button,
  // when the tab is hidden or when the hero is scrolled out of view.
  var slides = $$("#spotlight .spot");
  var hero = $(".hero");
  if (slides.length && hero) {
    var bgs = $$(".hero__bg");
    var segs = $$(".hero__seg");
    var spotName = $("#spot-name");
    var spotDesc = $("#spot-desc");
    var pauseBtn = $("#spot-pause");
    var SLIDE_MS = 6500;
    hero.style.setProperty("--slide-ms", SLIDE_MS + "ms");
    var current = 0, timer = null, startedAt = 0, remaining = SLIDE_MS;
    var userPaused = reduceMotion, inView = true;

    var running = function () { return !userPaused && inView && !document.hidden; };
    var clear = function () { if (timer) { clearTimeout(timer); timer = null; remaining -= Date.now() - startedAt; } };
    var schedule = function () {
      if (timer || !running()) return;
      startedAt = Date.now();
      timer = setTimeout(function () { timer = null; show(current + 1); }, Math.max(0, remaining));
    };
    var sync = function () {
      hero.classList.toggle("is-paused", userPaused);
      hero.classList.toggle("is-idle", !running());
      if (running()) schedule(); else clear();
    };
    var show = function (i) {
      if (timer) { clearTimeout(timer); timer = null; }
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        var on = n === current;
        s.classList.toggle("is-active", on);
        if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      });
      bgs.forEach(function (b, n) { b.classList.toggle("is-active", n === current); });
      segs.forEach(function (seg, n) {
        seg.classList.remove("is-active");
        seg.classList.toggle("is-done", n < current);
        if (n === current) seg.setAttribute("aria-current", "true"); else seg.removeAttribute("aria-current");
      });
      var seg = segs[current];
      if (seg) { void seg.offsetWidth; seg.classList.add("is-active"); } // restart its progress bar
      var slide = slides[current];
      spotName.firstChild.nodeValue = slide.getAttribute("data-name") + " ";
      spotName.setAttribute("href", slide.getAttribute("data-href"));
      spotDesc.textContent = slide.getAttribute("data-desc");
      remaining = SLIDE_MS;
      sync();
    };

    $("#spot-next").addEventListener("click", function () { show(current + 1); });
    $("#spot-prev").addEventListener("click", function () { show(current - 1); });
    segs.forEach(function (seg, n) { seg.addEventListener("click", function () { show(n); }); });
    pauseBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      pauseBtn.setAttribute("aria-pressed", String(userPaused));
      pauseBtn.setAttribute("aria-label", userPaused ? "Play the slideshow" : "Pause the slideshow");
      if (!userPaused) remaining = Math.max(remaining, 1200);
      sync();
    });
    pauseBtn.setAttribute("aria-pressed", String(userPaused));
    if (userPaused) pauseBtn.setAttribute("aria-label", "Play the slideshow");
    document.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(hero);
    }

    // Swipe on touch screens
    var stage = $("#spotlight"), x0 = null, y0 = null;
    stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });

    show(0);
  }

  // Mehfil showcase: play the opening video only while it is on screen
  var mVideo = $(".mehfil__video");
  if (mVideo && !reduceMotion && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var p = mVideo.play(); if (p && p.catch) p.catch(function () {}); }
        else mVideo.pause();
      });
    }, { threshold: 0.35 }).observe(mVideo);
  } else if (mVideo) {
    mVideo.setAttribute("controls", "");
  }
  // Design wall: repeat the covers so the strip loops without a gap
  var wall = $(".mwall");
  if (wall && !reduceMotion) {
    $$("figure", wall).forEach(function (f) { var c = f.cloneNode(true); c.setAttribute("aria-hidden", "true"); wall.appendChild(c); });
  }

  // Services tabs
  var tabs = $$(".svc__tab");
  var activateTab = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    if (focus) tab.focus();
  };
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activateTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); activateTab(next, true); }
    });
  });

  // Work filters
  var filters = $$(".filter");
  var cards = $$(".work-card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(" ");
        var show = f === "all" || cats.indexOf(f) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });

  // Reveal on scroll
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Contact form: sends through Web3Forms to Fahad's inbox.
  var form = $("#contact-form");
  if (form) {
    var status = $("#form-status");
    var submit = $(".form__submit", form);
    var label = $(".form__label", form);
    var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
    var setStatus = function (text, kind) {
      status.textContent = text;
      status.className = "form__status" + (kind ? " is-" + kind : "");
    };
    var validate = function () {
      var ok = true;
      $$("[required]", form).forEach(function (el) {
        var valid = el.value.trim() !== "" && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.closest(".field").classList.toggle("is-invalid", !valid);
        el.setAttribute("aria-invalid", String(!valid));
        if (!valid && ok) { el.focus(); ok = false; }
      });
      return ok;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements.botcheck && form.elements.botcheck.checked) return; // bot
      if (!validate()) { setStatus("Please fill in your name, a valid email and a few words about the project.", "error"); return; }
      if (isLocal) { setStatus("Preview only: on the live site this message goes straight to Fahad's inbox.", "ok"); return; }

      var data = {};
      // Chips with the same name (Expertise) are joined into one line
      new FormData(form).forEach(function (value, key) { data[key] = data[key] ? data[key] + ", " + value : value; });
      var picked = [data["Looking to"], data.Expertise].filter(Boolean).join(" · ");
      if (picked) data.subject = "New project enquiry: " + picked;
      submit.disabled = true;
      label.textContent = "Sending…";
      setStatus("", "");
      // If sending is slow, say so after a while, and give up after 45 seconds
      var slowTimer = setTimeout(function () { setStatus("Still sending, this can take up to a minute…", ""); }, 12000);
      var controller = "AbortController" in window ? new AbortController() : null;
      var stopTimer = controller ? setTimeout(function () { controller.abort(); }, 45000) : null;
      delete data.redirect; // only for the no-JavaScript fallback
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) { return res.json().then(function (body) { return { ok: res.ok, body: body }; }); })
        .then(function (r) {
          if (!r.ok || r.body.success !== true) throw new Error(r.body.message || "Send failed");
          form.reset();
          setStatus("Thank you! Your message is on its way. I'll reply by email soon.", "ok");
        })
        .catch(function () {
          // Never lose the message: offer the same text by email or WhatsApp
          var text = "Hi Fahad, I'm " + (data.name || "") + " (" + (data.email || "") + ").\n" +
            (data["Looking to"] ? "Looking to: " + data["Looking to"] + "\n" : "") + (data.Expertise ? "Expertise: " + data.Expertise + "\n" : "") +
            (data.Budget ? "Budget: " + data.Budget + "\n" : "") + "\n" + (data.message || "");
          setStatus("The form could not send just now. Your message is still here: send it with one tap instead.", "error");
          var links = document.createElement("span");
          links.className = "form__fallback";
          var mail = document.createElement("a");
          mail.href = "mailto:fahadjaved1994@gmail.com?subject=" + encodeURIComponent("Project enquiry from " + (data.name || "your portfolio")) + "&body=" + encodeURIComponent(text);
          mail.textContent = "Send by email";
          var wa = document.createElement("a");
          wa.href = "https://wa.me/923344333222?text=" + encodeURIComponent(text);
          wa.target = "_blank"; wa.rel = "noopener";
          wa.textContent = "Send on WhatsApp";
          links.appendChild(mail); links.appendChild(wa);
          status.appendChild(links);
        })
        .then(function () {
          clearTimeout(slowTimer); if (stopTimer) clearTimeout(stopTimer);
          submit.disabled = false;
          label.textContent = "Send message";
        });
    });
    $$("[required]", form).forEach(function (el) {
      el.addEventListener("input", function () { el.closest(".field").classList.remove("is-invalid"); el.removeAttribute("aria-invalid"); });
    });

    // Links such as /#contact-ai arrive with that expertise chip already chosen
    var pickFromHash = function (hash) {
      var m = /^#contact-(ai|web|mobile|payments)$/.exec(hash || "");
      var box = m && $('input[data-need="' + m[1] + '"]', form);
      if (box) box.checked = true;
    };
    pickFromHash(location.hash);
    window.addEventListener("hashchange", function () { pickFromHash(location.hash); });
    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#contact-"]');
      if (link) pickFromHash(link.getAttribute("href"));
    });
  }
})();
