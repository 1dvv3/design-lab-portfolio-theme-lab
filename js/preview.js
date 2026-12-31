/* portfolio-theme-lab v3 — builder B: preview plane with spring physics.
   One fixed 360x460 plate for every project; the miniature is composed
   inside it (plate, head, a window of the register — ferry shows the
   next 4 sailings, never all 11). The plane follows on an underdamped
   spring: momentum, breathing overshoot, velocity tilt + stretch,
   soft stop. Swaps clip-wipe bottom-to-top while the plane keeps its
   physics. The plane never covers the active title; keyboard focus
   parks it aligned to the row. Demonstrate-mode lives in artefacts.js
   (MVArtefacts.demonstrate). Reduced motion: anchored, no follow. */
(function () {
  "use strict";
  var fine = matchMedia("(hover:hover) and (pointer:fine)");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /* masthead engine + cut-outs ride along (keeps build.py C's) */
  var self = document.currentScript;
  if (self && self.src) {
    var m = document.createElement("script");
    m.src = self.src.replace(/preview\.js(\?.*)?$/, "masthead.js");
    m.defer = true;
    document.head.appendChild(m);
  }

  var plane = document.querySelector("[data-preview], .preview");
  if (!plane) {
    plane = document.createElement("div");
    plane.className = "preview";
    plane.setAttribute("data-preview", "");
    document.body.appendChild(plane);
  }
  plane.setAttribute("aria-hidden", "true");
  plane.setAttribute("inert", "");

  var entries = Array.prototype.slice.call(
    document.querySelectorAll("a[data-entry]"));
  if (!entries.length) return;

  var W = 360, H = 460;
  function slugOf(entry) {
    if (entry.getAttribute("data-slug")) return entry.getAttribute("data-slug");
    var m2 = (entry.getAttribute("href") || "").match(/projects\/([a-z0-9-]+)\.html/);
    return m2 ? m2[1] : null;
  }
  function miniatureFor(slug) {
    var tpl = document.querySelector('template[data-artefact-template="' + slug + '"]');
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    var mount = document.querySelector('[data-artefact-mount="' + slug + '"] .artefact');
    return mount ? mount.cloneNode(true) : null;
  }

  var x = innerWidth / 2, y = innerHeight / 2, vx = 0, vy = 0;
  var tx = x, ty = y;
  var raf = null, lastT = 0, active = null, mode = null;
  var mouseX = x, mouseY = y, stopDemo = null;

  function clampTarget(cx, cy) {
    return [
      Math.max(16, Math.min(innerWidth - W - 16, cx)),
      Math.max(66, Math.min(innerHeight - H - 16, cy))
    ];
  }
  function titleRight(entry) {
    var t = entry.querySelector("[data-entry-title], .title");
    return t ? t.getBoundingClientRect().right
             : entry.getBoundingClientRect().left;
  }
  function hoverTarget(entry) {
    var wantX = Math.max(titleRight(entry) + 28, mouseX + 40);
    return clampTarget(wantX, mouseY - H / 2);
  }
  function focusTarget(entry) {
    var r = entry.getBoundingClientRect();
    return clampTarget(titleRight(entry) + 28, r.top);
  }
  function render() {
    var tilt = Math.max(-5, Math.min(5, vx * 0.0035));
    var stretch = 1 + Math.min(0.03, Math.abs(vx) * 0.000022);
    var squash = 1 - Math.min(0.018, Math.abs(vy) * 0.000014);
    plane.style.transform =
      "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)" +
      " rotate(" + tilt.toFixed(2) + "deg)" +
      " scale(" + stretch.toFixed(3) + "," + squash.toFixed(3) + ")";
    plane.style.setProperty("--plate-x",
      Math.max(-6, Math.min(6, -vx * 0.004)).toFixed(1) + "px");
    plane.style.setProperty("--plate-y",
      Math.max(-6, Math.min(6, -vy * 0.004)).toFixed(1) + "px");
  }
  function loop(t) {
    raf = null;
    var dt = Math.min(0.032, (t - (lastT || t)) / 1000) || 0.016;
    lastT = t;
    var steps = 3, h = dt / steps, K = 105, C = 15.5;
    for (var i = 0; i < steps; i++) {
      vx += ((tx - x) * K - vx * C) * h;
      vy += ((ty - y) * K - vy * C) * h;
      x += vx * h;
      y += vy * h;
    }
    render();
    var settled = Math.abs(tx - x) < 0.3 && Math.abs(ty - y) < 0.3 &&
                  Math.abs(vx) < 4 && Math.abs(vy) < 4;
    if (plane.classList.contains("on") || !settled) {
      raf = requestAnimationFrame(loop);
    }
  }
  function kick() { if (!raf && !reduced.matches) raf = requestAnimationFrame(loop); }

  function setActiveRow(entry) {
    document.querySelectorAll(".entry.is-preview-active").forEach(function (r) {
      r.classList.remove("is-preview-active");
    });
    var list = entry && entry.closest(".entries");
    document.querySelectorAll(".entries.has-preview").forEach(function (l) {
      if (l !== list) l.classList.remove("has-preview");
    });
    if (entry) {
      var row = entry.closest(".entry");
      if (row) row.classList.add("is-preview-active");
      if (list) list.classList.add("has-preview");
    }
  }

  function show(entry, how) {
    var slug = slugOf(entry);
    if (!slug) return;
    var firstShow = !plane.classList.contains("on");
    if (active !== entry) {
      var mini = miniatureFor(slug);
      if (!mini) return;
      var layer = document.createElement("div");
      layer.className = "preview-layer";
      layer.appendChild(mini);
      if (stopDemo) { stopDemo(); stopDemo = null; }
      if (firstShow || reduced.matches || !plane.firstChild) {
        plane.replaceChildren(layer);
      } else {
        plane.appendChild(layer);
        var anim = layer.animate(
          [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
          { duration: 420, easing: "cubic-bezier(.19,1,.22,1)", fill: "both" });
        var outgoing = plane.firstChild;
        anim.onfinish = function () {
          if (outgoing !== layer && outgoing.parentNode === plane) outgoing.remove();
          layer.style.clipPath = "";
        };
        while (plane.children.length > 2) plane.firstChild.remove();
      }
      if (window.MVArtefacts) {
        window.MVArtefacts.hydrate(plane);
        if (!reduced.matches && window.MVArtefacts.demonstrate) {
          stopDemo = window.MVArtefacts.demonstrate(layer, slug);
        }
      }
      active = entry;
    }
    mode = how;
    var t = how === "focus" ? focusTarget(entry) : hoverTarget(entry);
    tx = t[0]; ty = t[1];
    if (firstShow) {
      x = tx - 26; y = ty + 14; vx = 260; vy = -120;
      if (reduced.matches || how === "focus") { x = tx; y = ty; vx = vy = 0; }
      render();
    }
    if (reduced.matches) { x = tx; y = ty; render(); }
    plane.classList.add("on");
    setActiveRow(entry);
    kick();
  }
  function hide(entry) {
    if (entry && active !== entry) return;
    active = null; mode = null;
    if (stopDemo) { stopDemo(); stopDemo = null; }
    plane.classList.remove("on");
    setActiveRow(null);
    kick();
  }

  entries.forEach(function (entry) {
    entry.addEventListener("pointerenter", function (ev) {
      if (!fine.matches || ev.pointerType !== "mouse") return;
      mouseX = ev.clientX; mouseY = ev.clientY;
      show(entry, "hover");
    });
    entry.addEventListener("pointerleave", function (ev) {
      if (ev.pointerType === "mouse" && mode === "hover") hide(entry);
    });
    entry.addEventListener("focus", function () {
      if (fine.matches) show(entry, "focus");
    });
    entry.addEventListener("blur", function () {
      if (mode === "focus") hide(entry);
    });
    entry.addEventListener("click", function (ev) {
      var row = entry.closest(".entry");
      var mount = row && row.querySelector("[data-artefact-mount]");
      if (mount && !fine.matches && innerWidth > 760 &&
          !row.classList.contains("is-open")) {
        ev.preventDefault();
        document.querySelectorAll(".entry.is-open").forEach(function (r) {
          r.classList.remove("is-open");
        });
        row.classList.add("is-open");
        return;
      }
      assignTransitionNames(entry);
    });
  });

  addEventListener("pointermove", function (ev) {
    if (ev.pointerType !== "mouse") return;
    mouseX = ev.clientX; mouseY = ev.clientY;
    if (mode === "hover" && active) {
      var t = hoverTarget(active); tx = t[0]; ty = t[1]; kick();
    }
  }, { passive: true });
  addEventListener("scroll", function () {
    if (mode === "focus" && active) {
      var t = focusTarget(active); tx = t[0]; ty = t[1];
      if (reduced.matches) { x = tx; y = ty; render(); } else kick();
    }
  }, { passive: true });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") hide();
  });
  /* keyboard focus leaving the register dismisses a hover plane */
  document.addEventListener("focusin", function (ev) {
    if (!ev.target.closest || !ev.target.closest("a[data-entry]")) hide();
  });
  /* plate images ready before the first hover, no blank strip */
  if (fine.matches) {
    var preload = function () {
      document.querySelectorAll("template[data-artefact-template]")
        .forEach(function (tpl) {
          var img = tpl.content.querySelector(".art-plate img");
          if (img) { var i = new Image(); i.src = img.getAttribute("src"); }
        });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(preload, { timeout: 2500 });
    else setTimeout(preload, 1200);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; }
  });

  function assignTransitionNames(entry) {
    if (reduced.matches) return;
    document.querySelectorAll("[data-vt-out]").forEach(function (el) {
      el.style.viewTransitionName = ""; el.removeAttribute("data-vt-out");
    });
    var title = entry.querySelector("[data-entry-title], .title");
    if (title) {
      title.style.viewTransitionName = "entry-title";
      title.setAttribute("data-vt-out", "");
    }
    var mini = null;
    if (plane.classList.contains("on") && active === entry) {
      mini = plane.querySelector(".artefact");
    } else {
      var row = entry.closest(".entry");
      var mount = row && row.querySelector("[data-artefact-mount] .artefact");
      if (mount && mount.offsetParent !== null) mini = mount;
    }
    if (mini) {
      mini.style.viewTransitionName = "artefact";
      mini.setAttribute("data-vt-out", "");
    }
  }
})();
