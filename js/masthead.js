/* portfolio-theme-lab v3 — builder B: the register is alive.
   Masthead engine (justify-to-measure, per-letter cursor proximity on
   the Archivo wdth/wght axes, idle breathing wave, touch-drag),
   generated cut-outs resting on row seams with lagged parallax, and
   plate inner parallax. Loaded by preview.js so build.py's script
   list stays builder C's; everything here is enhancement — with no
   JS the name, register and artefacts are already complete. */
(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var fine = matchMedia("(hover:hover) and (pointer:fine)");
  var base = document.documentElement.getAttribute("data-base") || "./";

  /* ================= cut-outs =================
     One generated transparent object per project, resting on the
     row rule / plate seam. Slots are builder C's contract:
     .cutout-slot[data-cutout="<slug>"] in entries + case stage. */
  var CUTOUTS = {
    "ferry-fieldnotes": ["ferry.webp", ""],
    "ledger-and-lark": ["jam-tin.webp", ""],
    "canopy-register": ["branch.webp", ""],
    "night-shelf": ["lamp.webp", ""],
    "signal-garden": ["mic.webp", ""]
  };
  var cutImgs = [];
  document.querySelectorAll(".cutout-slot[data-cutout]").forEach(function (slot) {
    var spec = CUTOUTS[slot.getAttribute("data-cutout")];
    if (!spec || slot.querySelector("img")) return;
    var img = document.createElement("img");
    img.src = base + "assets/cutouts/" + spec[0];
    img.alt = "";
    img.loading = "eager"; /* ready before its row arrives */
    img.decoding = "async";
    slot.appendChild(img);
    cutImgs.push(slot);
  });
  /* About: steel ruler + red pencil resting on the desk plate seam. */
  var aboutPlate = document.querySelector(".plate:not(.case-plate)");
  if (aboutPlate && !aboutPlate.querySelector(".cutout-slot")) {
    var slot = document.createElement("span");
    slot.className = "cutout-slot cutout-slot--about";
    slot.setAttribute("aria-hidden", "true");
    var rimg = document.createElement("img");
    rimg.src = base + "assets/cutouts/ruler-pencil.webp";
    rimg.alt = ""; rimg.loading = "eager"; /* ready before its row arrives */ rimg.decoding = "async";
    slot.appendChild(rimg);
    aboutPlate.appendChild(slot);
    cutImgs.push(slot);
  }

  /* settle-in as each row enters: a soft drop with breathing stop */
  if (!reduced.matches && "IntersectionObserver" in window) {
    cutImgs.forEach(function (s) { s.classList.add("cutout-wait"); });
    var cio = new IntersectionObserver(function (records) {
      records.forEach(function (r) {
        if (r.isIntersecting) {
          r.target.classList.remove("cutout-wait");
          r.target.classList.add("cutout-settled");
          cio.unobserve(r.target);
        }
      });
    }, { threshold: 0.2 });
    cutImgs.forEach(function (s) { cio.observe(s); });
  }

  /* lagged mouse parallax: each cut-out drifts a few px against the
     cursor, spring-lagged so it feels like paper, not a sticker */
  if (fine.matches && !reduced.matches && cutImgs.length) {
    var px = 0, py = 0, tx = 0, ty = 0, pRaf = null;
    var pLoop = function () {
      pRaf = null;
      px += (tx - px) * 0.055;
      py += (ty - py) * 0.055;
      cutImgs.forEach(function (s, i) {
        var depth = 0.6 + (i % 3) * 0.25;
        s.style.setProperty("--cut-x", (px * depth).toFixed(2) + "px");
        s.style.setProperty("--cut-y", (py * depth).toFixed(2) + "px");
      });
      if (Math.abs(tx - px) > 0.05 || Math.abs(ty - py) > 0.05) {
        pRaf = requestAnimationFrame(pLoop);
      }
    };
    addEventListener("pointermove", function (ev) {
      if (ev.pointerType !== "mouse") return;
      tx = (ev.clientX / innerWidth - 0.5) * -14;
      ty = (ev.clientY / innerHeight - 0.5) * -9;
      if (!pRaf) pRaf = requestAnimationFrame(pLoop);
    }, { passive: true });
  }

  /* ================= masthead engine ================= */
  var name = document.querySelector(".masthead-name");
  if (!name) return;
  var words = Array.prototype.slice.call(name.querySelectorAll(".name-word"));
  var letters = Array.prototype.slice.call(name.querySelectorAll(".name-letter"));
  if (!letters.length) return;
  name.classList.add("masthead-live");

  /* per-letter state: base axes are the kept logotype win —
     Mara upright expanded 118/640, Voss italic narrower 94/470 */
  var state = letters.map(function (el) {
    var first = !!el.closest(".name-first");
    return {
      el: el, first: first,
      baseWdth: first ? 118 : 94,
      baseWght: first ? 640 : 470,
      wdth: first ? 118 : 94,
      wght: first ? 640 : 470,
      vWdth: 0, vWght: 0, cx: 0, cy: 0
    };
  });

  function measureCentres() {
    state.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      s.cx = r.left + r.width / 2;
      s.cy = r.top + r.height / 2 + scrollY;
    });
  }

  /* ---- justify to the measure ----
     Desktop: "Mara Voss." spans title-column left edge to the right
     margin, stop flush. Mobile: Mara flush to the margin, Voss
     indented one number column, each word justified to the right
     margin. Font-size is the lever (wdth stays the logotype's);
     measured with Range so letter-spacing/italics are honest. */
  function rangeWidth(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().width;
  }
  var justifyTarget = null; /* measured width the name must stay inside */
  function justify() {
    name.style.letterSpacing = "";
    var cs = getComputedStyle(name);
    var padL = parseFloat(cs.paddingLeft) || 0;
    var padR = parseFloat(cs.paddingRight) || 0;
    var inner = name.clientWidth - padL - padR;
    if (inner <= 0) return;
    name.style.fontSize = "";
    words.forEach(function (w) { w.style.fontSize = ""; });
    if (innerWidth > 860) {
      justifyTarget = { mode: "one", inner: inner };
      for (var i = 0; i < 3; i++) {
        var w = rangeWidth(name);
        if (!w) break;
        var size = parseFloat(getComputedStyle(name).fontSize);
        var next = Math.min(280, size * (inner / w));
        if (Math.abs(next - size) < 0.4) break;
        name.style.fontSize = next.toFixed(2) + "px";
      }
    } else {
      justifyTarget = { mode: "words", targets: [] };
      words.forEach(function (word) {
        var indent = word.classList.contains("name-last") ? 44 : 0;
        var target = inner - indent - (indent ? 0 : 3);
        justifyTarget.targets.push(target);
        for (var i = 0; i < 3; i++) {
          var w = rangeWidth(word);
          if (!w) break;
          var size = parseFloat(getComputedStyle(word).fontSize);
          var next = Math.min(200, size * (target / w));
          if (Math.abs(next - size) < 0.4) break;
          word.style.fontSize = next.toFixed(2) + "px";
        }
      });
    }
    measureCentres();
  }
  justify();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(justify);
    /* Archivo may arrive after fonts.ready (swap): re-justify on the
       real metrics or the name can overflow the measure. */
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", justify);
    }
  }
  var resizeTimer = null;
  addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(justify, 90);
  }, { passive: true });
  addEventListener("scroll", measureCentres, { passive: true });

  if (reduced.matches) return; /* static justified name: designed */

  /* ---- cursor proximity + idle breathing wave ----
     Letters near the cursor: Mara widens/heavies, Voss narrows/
     lightens — the v2 hover idea made continuous, spring-lagged.
     After 4s without a pointer, one slow wave passes through. */
  var pointer = null, lastPointer = performance.now(), waveStart = 0;
  var raf = null, lastT = 0;

  function apply() {
    var drift = 0;
    state.forEach(function (s) {
      s.el.style.fontVariationSettings =
        '"wdth" ' + s.wdth.toFixed(1) + ', "wght" ' + Math.round(s.wght);
      drift += (s.wdth - s.baseWdth) * (s.first ? 1 : 0.8);
    });
    /* compensate total width so the stop never crosses the margin:
       estimate from drift, then measure and correct exactly */
    var spacing = -0.035 - drift * 0.0011;
    name.style.letterSpacing = spacing.toFixed(4) + "em";
    if (justifyTarget) {
      /* letter-spacing bites on fewer glyphs than there are letters
         (inline-block words), so correct iteratively to convergence */
      var per = justifyTarget.mode === "one" ? 5 : 2.5;
      var size = parseFloat(getComputedStyle(name).fontSize) || 100;
      for (var pass = 0; pass < 3; pass++) {
        var excess = 0;
        if (justifyTarget.mode === "one") {
          excess = rangeWidth(name) - justifyTarget.inner;
        } else {
          words.forEach(function (word, i) {
            excess = Math.max(excess,
              rangeWidth(word) - (justifyTarget.targets[i] || 0));
          });
        }
        if (excess <= 0.5) break;
        spacing -= excess / (per * size);
        name.style.letterSpacing = spacing.toFixed(4) + "em";
      }
    }
  }
  function frame(t) {
    raf = null;
    var dt = Math.min(32, t - (lastT || t)) / 16.667;
    lastT = t;
    var idleFor = t - lastPointer;
    if (idleFor > 4000 && !waveStart) waveStart = t;
    var waveAge = waveStart ? (t - waveStart) / 1000 : -1;
    if (waveAge > 3.4) { waveStart = 0; lastPointer = t; waveAge = -1; }
    var moving = false;
    state.forEach(function (s, i) {
      var wantWdth = s.baseWdth, wantWght = s.baseWght;
      if (pointer) {
        var dx = pointer.x - s.cx;
        var dy = pointer.y - (s.cy - scrollY);
        var d = Math.sqrt(dx * dx + dy * dy);
        var influence = Math.exp(-(d * d) / (2 * 240 * 240));
        if (s.first) {
          wantWdth += 7 * influence;
          wantWght += 110 * influence;
        } else {
          wantWdth -= 10 * influence;
          wantWght -= 70 * influence;
        }
      } else if (waveAge >= 0) {
        var phase = waveAge * 2.1 - i * 0.55;
        var bell = Math.exp(-Math.pow(waveAge - 1.7, 2) / 1.4);
        wantWdth += Math.sin(phase) * 4.5 * bell * (s.first ? 1 : -1);
        wantWght += Math.sin(phase) * 26 * bell * (s.first ? 1 : -1);
      }
      /* spring toward target: momentum + breathing overshoot */
      var k = 0.085 * dt, damp = Math.pow(0.78, dt);
      s.vWdth = (s.vWdth + (wantWdth - s.wdth) * k) * damp;
      s.vWght = (s.vWght + (wantWght - s.wght) * k) * damp;
      s.wdth += s.vWdth * dt;
      s.wght += s.vWght * dt;
      if (Math.abs(s.vWdth) > 0.01 || Math.abs(wantWdth - s.wdth) > 0.05) {
        moving = true;
      }
    });
    apply();
    if (moving || pointer || waveAge >= 0) {
      raf = requestAnimationFrame(frame);
    } else {
      /* settle exactly on the logotype, then stop the loop */
      state.forEach(function (s) { s.wdth = s.baseWdth; s.wght = s.baseWght; });
      apply();
      name.style.letterSpacing = "";
      /* schedule the idle wave without a running loop */
      setTimeout(function () {
        if (!raf && !pointer) { lastPointer = performance.now() - 4001; kick(); }
      }, 4200);
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  name.addEventListener("pointermove", function (ev) {
    pointer = { x: ev.clientX, y: ev.clientY };
    lastPointer = performance.now();
    waveStart = 0;
    kick();
  }, { passive: true });
  name.addEventListener("pointerleave", function () {
    pointer = null;
    lastPointer = performance.now();
    kick();
  }, { passive: true });
  /* touch: drag across the name; one gentle wave on first view */
  name.addEventListener("touchmove", function (ev) {
    var t = ev.touches[0];
    if (t) {
      pointer = { x: t.clientX, y: t.clientY };
      lastPointer = performance.now();
      waveStart = 0;
      kick();
    }
  }, { passive: true });
  name.addEventListener("touchend", function () {
    pointer = null; lastPointer = performance.now(); kick();
  }, { passive: true });
  if ("IntersectionObserver" in window) {
    var mio = new IntersectionObserver(function (records) {
      if (records[0].isIntersecting) {
        mio.disconnect();
        setTimeout(function () {
          lastPointer = performance.now() - 4001;
          kick();
        }, 900);
      }
    }, { threshold: 0.4 });
    mio.observe(name);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; }
  });
})();
