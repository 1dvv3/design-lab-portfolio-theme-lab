/* Portfolio Theme Lab — theme switcher, motion preference, cursor preview,
   CMS rendering from data/content.json (prerendered HTML is the fallback). */
(function () {
  "use strict";
  var THEMES = ["minimal", "swiss", "brutalist", "y2k", "terminal"];
  var root = document.documentElement;
  var base = root.getAttribute("data-base") || "./";

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---- theme: hash wins, then saved choice, then colour scheme ---- */
  function themeFromHash() {
    var m = location.hash.match(/theme=([a-z0-9]+)/i);
    return m && THEMES.indexOf(m[1].toLowerCase()) > -1 ? m[1].toLowerCase() : null;
  }
  function applyTheme(name, save) {
    if (THEMES.indexOf(name) < 0) name = "minimal";
    root.setAttribute("data-theme", name);
    if (save) store("ptl-theme", name);
    document.querySelectorAll("[data-set-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-theme") === name));
    });
    var label = document.querySelector("[data-theme-name]");
    if (label) label.textContent = name;
  }
  applyTheme(themeFromHash() || read("ptl-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "terminal" : "minimal"), false);
  window.addEventListener("hashchange", function () {
    var t = themeFromHash(); if (t) applyTheme(t, true);
  });

  /* ---- motion preference: saved choice, else OS setting ---- */
  var osReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function applyMotion(reduced, save) {
    root.setAttribute("data-motion", reduced ? "reduced" : "full");
    root.classList.toggle("motion", !reduced);
    if (save) store("ptl-motion", reduced ? "reduced" : "full");
    var btn = document.querySelector("[data-motion-toggle]");
    if (btn) {
      btn.setAttribute("aria-pressed", String(reduced));
      btn.textContent = reduced ? "Reduced" : "Full";
    }
    if (reduced) document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }
  var savedMotion = read("ptl-motion");
  applyMotion(savedMotion ? savedMotion === "reduced" : osReduced, false);

  /* ---- switcher panel ---- */
  var panel = document.querySelector(".switcher");
  var openBtn = document.querySelector("[data-switcher-open]");
  function setPanel(open) {
    if (!panel) return;
    panel.hidden = !open;
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open) { var f = panel.querySelector("button"); if (f) f.focus(); }
  }
  if (openBtn) openBtn.addEventListener("click", function () { setPanel(panel.hidden); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel && !panel.hidden) { setPanel(false); if (openBtn) openBtn.focus(); }
    if ((e.key === "t" || e.key === "T") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      var next = THEMES[(THEMES.indexOf(root.getAttribute("data-theme")) + 1) % THEMES.length];
      applyTheme(next, true);
    }
  });
  document.querySelectorAll("[data-set-theme]").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-set-theme");
      applyTheme(name, true);
      history.replaceState(null, "", "#theme=" + name);
    });
  });
  var motionBtn = document.querySelector("[data-motion-toggle]");
  if (motionBtn) motionBtn.addEventListener("click", function () {
    applyMotion(root.getAttribute("data-motion") !== "reduced", true);
  });

  /* ---- CMS: re-render the work list from data/content.json when reachable.
         Prerendered rows stay if fetch fails (for example on file://). ---- */
  var list = document.querySelector("[data-work-list]");
  if (list && window.fetch) {
    fetch(base + "data/content.json").then(function (r) {
      if (!r.ok) throw new Error(r.status); return r.json();
    }).then(function (data) {
      list.innerHTML = data.projects.map(function (p, i) {
        return '<li class="work-row"><a href="projects/' + p.slug + '.html" data-hue="' + p.hue +
          '" data-mark="' + p.mark + '"><span class="idx">' + String(i + 1).padStart(2, "0") +
          '</span><span class="title">' + p.title + '</span><span class="kind">' + p.kind +
          '</span><span class="year">' + p.year + "</span></a></li>";
      }).join("");
      bindPreview();
    }).catch(function () { /* keep prerendered core */ });
  }

  /* ---- cursor-follow preview on the work list ---- */
  var preview = document.querySelector(".preview");
  var px = innerWidth / 2, py = innerHeight / 2, tx = px, ty = py, raf = null;
  function loop() {
    px += (tx - px) * 0.1; py += (ty - py) * 0.1;
    if (preview) preview.style.transform =
      "translate(" + (px - 150) + "px," + (py - 190) + "px) scale(1) rotate(-2deg)";
    raf = requestAnimationFrame(loop);
  }
  function bindPreview() {
    if (!preview || !window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    document.querySelectorAll(".work-row a").forEach(function (a) {
      a.addEventListener("mouseenter", function () {
        if (root.getAttribute("data-motion") === "reduced") return;
        preview.setAttribute("data-hue", a.getAttribute("data-hue") || "harbour");
        preview.querySelector(".mark").textContent = a.getAttribute("data-mark") || "";
        preview.classList.add("on");
        if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener("mouseleave", function () { preview.classList.remove("on"); });
      a.addEventListener("focus", function () {
        preview.setAttribute("data-hue", a.getAttribute("data-hue") || "harbour");
        preview.querySelector(".mark").textContent = a.getAttribute("data-mark") || "";
      });
    });
  }
  window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
  bindPreview();

  /* ---- scroll reveals ---- */
  if ("IntersectionObserver" in window && root.getAttribute("data-motion") !== "reduced") {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- copy email, width-locked label swap ---- */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-copy-email");
      var done = function () {
        var old = btn.textContent; btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, done);
      else done();
    });
  });

  /* ---- contact form: inline validation, success in place ---- */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (input) {
        var field = input.closest(".field");
        var valid = input.value.trim().length > 0 &&
          (input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
        field.classList.toggle("invalid", !valid);
        input.setAttribute("aria-invalid", String(!valid));
        if (!valid && ok) { input.focus(); ok = false; }
      });
      if (!ok) return;
      form.hidden = true;
      var success = document.querySelector("[data-form-success]");
      if (success) { success.hidden = false; success.querySelector("h2").focus(); }
    });
    form.querySelectorAll("[required]").forEach(function (input) {
      input.addEventListener("input", function () {
        input.closest(".field").classList.remove("invalid");
      });
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
