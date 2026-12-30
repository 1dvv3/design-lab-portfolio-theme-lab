/* portfolio-theme-lab v2 — cursor-follow miniature preview.
   Hover: lerped follow + velocity tilt + scale settle on swap.
   Keyboard focus: plane anchors to the entry row (v1 never showed it).
   Touch: inline strips (CSS) + first-tap summon on wide coarse pointers.
   Reduced motion: instant anchored preview, no follow, no tilt.
   The rAF loop stops when the plane is hidden and settled. */
(function () {
  "use strict";
  var fine = matchMedia("(hover:hover) and (pointer:fine)");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");

  var plane = document.querySelector("[data-preview], .preview");
  if (!plane) {
    plane = document.createElement("div");
    plane.className = "preview";
    plane.setAttribute("data-preview", "");
    document.body.appendChild(plane);
  }
  plane.setAttribute("aria-hidden", "true");
  plane.setAttribute("inert", "");

  /* anchors only: layout also puts data-entry="<slug>" on the row <li> */
  var entries = Array.prototype.slice.call(
    document.querySelectorAll("a[data-entry], a.sliver"));
  if (!entries.length) return;

  function slugOf(entry) {
    if (entry.getAttribute("data-slug")) return entry.getAttribute("data-slug");
    var m = (entry.getAttribute("href") || "").match(/projects\/([a-z0-9-]+)\.html/);
    return m ? m[1] : null;
  }
  function miniatureFor(slug) {
    var tpl = document.querySelector('template[data-artefact-template="' + slug + '"]');
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    var mount = document.querySelector('[data-artefact-mount="' + slug + '"] .artefact');
    return mount ? mount.cloneNode(true) : null;
  }

  var W = 340, H = 420;               /* plane size, re-measured on swap */
  var x = innerWidth / 2, y = innerHeight / 2;   /* plane centre */
  var tx = x, ty = y;                            /* target centre */
  var vx = 0, tilt = 0, scale = 1, scaleV = 0;
  var raf = null, active = null, mode = null;    /* mode: 'hover' | 'focus' */
  var mouseX = x, mouseY = y;

  function clampTarget(cx, cy) {
    var m = 16;
    return [
      Math.max(W / 2 + m, Math.min(innerWidth - W / 2 - m, cx)),
      Math.max(H / 2 + m, Math.min(innerHeight - H / 2 - m, cy))
    ];
  }
  function hoverTarget() {
    /* sit beside the cursor; flip sides near the right edge */
    var side = mouseX > innerWidth - W - 64 ? -1 : 1;
    return clampTarget(mouseX + side * (W / 2 + 30), mouseY);
  }
  function focusTarget(entry) {
    var r = entry.getBoundingClientRect();
    return clampTarget(r.right - W / 2, r.top + r.height / 2);
  }
  function render() {
    plane.style.transform =
      "translate(" + (x - W / 2) + "px," + (y - H / 2) + "px)" +
      " rotate(" + tilt.toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
  }
  function loop() {
    raf = null;
    var dx = tx - x, dy = ty - y;
    x += dx * 0.12; y += dy * 0.12;
    vx = vx * 0.82 + (dx * 0.12) * 0.18;
    var wantTilt = Math.max(-6, Math.min(6, vx * 0.55));
    tilt += (wantTilt - tilt) * 0.14;
    /* scale settle spring 0.96 -> 1 (keeps velocity if interrupted) */
    scaleV += (1 - scale) * 0.16; scaleV *= 0.72; scale += scaleV;
    render();
    var settled = Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4 &&
                  Math.abs(tilt) < 0.05 && Math.abs(1 - scale) < 0.002;
    if (plane.classList.contains("on") || !settled) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !reduced.matches) raf = requestAnimationFrame(loop); }

  function show(entry, how) {
    var slug = slugOf(entry);
    if (!slug) return;
    if (active !== entry) {
      var mini = miniatureFor(slug);
      if (!mini) return;
      plane.replaceChildren(mini);
      if (window.MVArtefacts) window.MVArtefacts.hydrate(plane);
      W = plane.offsetWidth || W;
      H = Math.min(plane.scrollHeight || H, innerHeight - 32);
      if (!reduced.matches && mode) scale = 0.96;   /* settle only on swap */
      active = entry;
    }
    mode = how;
    var t = how === "focus" ? focusTarget(entry) : hoverTarget();
    tx = t[0]; ty = t[1];
    if (reduced.matches || !plane.classList.contains("on") && how === "focus") {
      x = tx; y = ty; tilt = 0; scale = 1; render();
    }
    plane.classList.add("on");
    kick();
  }
  function hide(entry) {
    if (entry && active !== entry) return;
    active = null; mode = null;
    plane.classList.remove("on");
    kick(); /* loop runs out the settle, then stops */
  }

  entries.forEach(function (entry) {
    entry.addEventListener("pointerenter", function (ev) {
      if (!fine.matches || ev.pointerType !== "mouse") return;
      mouseX = ev.clientX; mouseY = ev.clientY;
      if (!plane.classList.contains("on")) { x = mouseX; y = mouseY; }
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
    /* wide coarse pointer: first tap summons inline miniature, second opens.
       Narrow/touch layouts already show the strip, so taps navigate. */
    entry.addEventListener("click", function (ev) {
      var row = entry.closest(".entry");
      var mount = row && row.querySelector("[data-artefact-mount]");
      if (mount && !fine.matches && innerWidth > 760 && !row.classList.contains("is-open")) {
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
      var t = hoverTarget(); tx = t[0]; ty = t[1]; kick();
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
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; }
  });

  /* Cross-document View Transitions: name the outgoing title + miniature so
     they morph into the case page's [data-vt-title] / [data-vt-artefact].
     Names must be unique per page or the whole transition aborts. */
  function assignTransitionNames(entry) {
    if (reduced.matches) return;
    document.querySelectorAll("[data-vt-out]").forEach(function (el) {
      el.style.viewTransitionName = ""; el.removeAttribute("data-vt-out");
    });
    var title = entry.querySelector("[data-entry-title], .entry-title, .title, .sliver-title");
    if (title) { title.style.viewTransitionName = "entry-title"; title.setAttribute("data-vt-out", ""); }
    var mini = null;
    if (plane.classList.contains("on") && active === entry) {
      mini = plane.querySelector(".artefact");
    } else {
      var row = entry.closest(".entry");
      var mount = row && row.querySelector("[data-artefact-mount] .artefact");
      if (mount && mount.offsetParent !== null) mini = mount;
    }
    if (mini) { mini.style.viewTransitionName = "artefact"; mini.setAttribute("data-vt-out", ""); }
  }
})();
