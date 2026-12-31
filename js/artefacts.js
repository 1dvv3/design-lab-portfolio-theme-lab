/* portfolio-theme-lab v3 — hydrate the working miniatures + bespoke beats.
   One delegated listener set serves inline strips, preview clones and the
   full case-page artefact. Exposes MVArtefacts.hydrate(root) and
   MVArtefacts.demonstrate(layer, slug) -> stop() for the preview plane:
   the miniature demonstrates itself instead of showing dead controls. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var money = function (n) { return (n < 0 ? "−$" : "$") + Math.abs(n); };

  /* ---------- ferry: Hobart clock, countdown, route tabs ---------- */
  function hobartNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Hobart", hour12: false,
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = +p.value; });
      return o;
    } catch (e) {
      var d = new Date();
      return { hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
    }
  }
  function ferryTick(art) {
    var now = hobartNow();
    var clock = art.querySelector("[data-ferry-clock]");
    if (clock) {
      var hh = String(now.hour % 24).padStart(2, "0"), mm = String(now.minute).padStart(2, "0");
      clock.textContent = "Hobart " + hh + ":" + mm +
        (reduced.matches ? "" : ":" + String(now.second).padStart(2, "0"));
    }
    var list = art.querySelector("[data-ferry-list]:not([hidden])") ||
               art.querySelector("[data-ferry-list]");
    if (!list) return;
    var nowMin = (now.hour % 24) * 60 + now.minute;
    var next = null, nextMin = Infinity;
    list.querySelectorAll("[data-sailing]").forEach(function (t) {
      var row = t.closest(".art-row");
      if (row && row.classList.contains("is-cancelled")) return;
      var p = t.getAttribute("data-sailing").split(":");
      var m = +p[0] * 60 + +p[1];
      if (m >= nowMin && m < nextMin) { nextMin = m; next = t.getAttribute("data-sailing"); }
    });
    /* miniatures show a 4-sailing window from the next departure */
    if (!art.classList.contains("is-full")) {
      var rows = Array.prototype.slice.call(list.querySelectorAll(".art-row"));
      var start = rows.findIndex(function (r) {
        var t = r.querySelector("[data-sailing]").getAttribute("data-sailing").split(":");
        return +t[0] * 60 + +t[1] >= nowMin;
      });
      if (start < 0) start = 0;
      /* always 4: late evening wraps to tomorrow's first boats,
         reordered so the window reads chronologically */
      var order = rows.map(function (_, i) { return (start + i) % rows.length; });
      rows.forEach(function (r, i) {
        var pos = order.indexOf(i);
        r.hidden = pos >= 4;
        r.style.order = pos;
      });
    }
    var nextEl = art.querySelector("[data-ferry-next]");
    var cd = art.querySelector("[data-ferry-countdown]");
    /* countdown ring: the hour to the next boat, draining like a
       harbour clock; second hand ticks inside it */
    var ring = art.querySelector(".art-ring");
    if (!ring && nextEl) {
      ring = document.createElement("span");
      ring.className = "art-ring";
      ring.setAttribute("aria-hidden", "true");
      nextEl.parentNode.insertBefore(ring, nextEl);
    }
    if (next) {
      if (nextEl) nextEl.textContent = next;
      var diff = nextMin - nowMin;
      if (cd) cd.textContent = diff < 60
        ? "in " + diff + " min"
        : "in " + Math.floor(diff / 60) + "h " + String(diff % 60).padStart(2, "0") + "m";
      if (ring) {
        var frac = Math.max(0, Math.min(1, 1 - diff / 60));
        ring.style.setProperty("--ring", (frac * 360).toFixed(1) + "deg");
        ring.style.setProperty("--hand", (now.second * 6) + "deg");
      }
    } else {
      var first = list.querySelector("[data-sailing]");
      if (nextEl && first) nextEl.textContent = first.getAttribute("data-sailing");
      if (cd) cd.textContent = "first boat tomorrow";
      if (ring) {
        ring.style.setProperty("--ring", "0deg");
        ring.style.setProperty("--hand", (now.second * 6) + "deg");
      }
    }
    if (cd && next && nextMin === nowMin) cd.textContent = "now";
    /* statuses are computed, not baked in: past boats ran, the
       wrapped miniature window is tomorrow's boats */
    art.querySelectorAll("[data-ferry-list] .art-row").forEach(function (row) {
      if (row.classList.contains("is-cancelled")) return;
      var t = row.querySelector("[data-sailing]");
      var status = row.querySelector("span");
      if (!t || !status) return;
      var pp = t.getAttribute("data-sailing").split(":");
      var mm = +pp[0] * 60 + +pp[1];
      status.textContent = mm < nowMin
        ? (art.classList.contains("is-full") || row.hidden ? "Ran" : "Tomorrow")
        : "Running";
    });
  }
  var ferryArts = new Set(), ferryTimer = null;
  function ferryLoop() {
    ferryArts.forEach(function (art) {
      if (!art.isConnected) ferryArts.delete(art);
    });
    if (document.hidden || !ferryArts.size) { ferryTimer = null; return; }
    ferryArts.forEach(ferryTick);
    ferryTimer = setTimeout(ferryLoop, reduced.matches ? 30000 : 1000);
  }
  function ferryWatch(art) {
    ferryArts.add(art); ferryTick(art);
    if (!ferryTimer) ferryLoop();
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && ferryArts.size && !ferryTimer) ferryLoop();
  });

  /* ---------- night shelf: relative due dates ---------- */
  function fmtDate(d) {
    return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
  }
  function shelfInit(art) {
    art.querySelectorAll("[data-due-offset]").forEach(function (el) {
      if (el.dataset.done) return; el.dataset.done = "1";
      var off = +el.getAttribute("data-due-offset");
      var d = new Date(); d.setDate(d.getDate() + off);
      el.dataset.due = d.toISOString();
      el.textContent = off < 0 ? "Overdue — " + fmtDate(d) : "Due " + fmtDate(d);
      el.classList.toggle("is-overdue", off < 0);
    });
  }
  function renew(loan) {
    var due = loan.querySelector("[data-due-offset]");
    var btn = loan.querySelector("[data-renew]");
    if (!due || (btn && btn.disabled)) return;
    var d = due.dataset.due ? new Date(due.dataset.due) : new Date();
    if (d < new Date()) d = new Date();
    d.setDate(d.getDate() + 21);
    due.dataset.due = d.toISOString();
    due.textContent = "Renewed — due " + fmtDate(d);
    due.classList.remove("is-overdue");
    if (btn) { btn.disabled = true; btn.textContent = "Renewed"; }
    /* the stamp: vermilion, slightly rotated, settles like ink */
    if (!reduced.matches && !loan.querySelector(".art-stamp")) {
      var stamp = document.createElement("span");
      stamp.className = "art-stamp";
      stamp.textContent = "Renewed";
      stamp.setAttribute("aria-hidden", "true");
      loan.appendChild(stamp);
      stamp.animate([
        { transform: "rotate(-9deg) scale(1.5)", opacity: 0 },
        { transform: "rotate(-6deg) scale(.94)", opacity: 1, offset: .55 },
        { transform: "rotate(-6.5deg) scale(1)", opacity: 1 }
      ], { duration: 460, easing: "cubic-bezier(.25,.74,.22,.99)", fill: "both" });
      due.animate([
        { transform: "translateY(7px)", opacity: .2 },
        { transform: "translateY(0)", opacity: 1 }
      ], { duration: 420, easing: "cubic-bezier(.25,.74,.22,.99)" });
    }
  }

  /* ---------- signal garden: today + on-air ---------- */
  function signalInit(art) {
    /* the station broadcasts from Hobart, whatever timezone the reader is in */
    var now = hobartNow();
    var weekday = "Mon";
    try {
      weekday = new Intl.DateTimeFormat("en-AU",
        { timeZone: "Australia/Hobart", weekday: "short" }).format(new Date());
    } catch (e) { /* keep Monday */ }
    var today = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(weekday);
    if (today < 0) today = 0;
    var nowMin = (now.hour % 24) * 60 + now.minute;
    art.querySelectorAll("[data-day]").forEach(function (day) {
      var isToday = +day.getAttribute("data-day") === today;
      day.classList.toggle("is-today", isToday);
      if (!isToday) return;
      var current = null;
      day.querySelectorAll("[data-prog-time]").forEach(function (p) {
        var t = p.getAttribute("data-prog-time").split(":");
        if (+t[0] * 60 + +t[1] <= nowMin) current = p;
        p.classList.remove("is-now");
      });
      if (current) {
        current.classList.add("is-now");
        var label = art.querySelector("[data-signal-now]");
        if (label) label.textContent = "On air: " + current.querySelector("span").textContent;
      }
    });
  }

  var signalArts = new Set(), signalTimer = null;
  function hydrate(root) {
    (root || document).querySelectorAll("[data-artefact]").forEach(function (art) {
      var kind = art.getAttribute("data-artefact");
      if (kind === "ferry") ferryWatch(art);
      else if (kind === "shelf") shelfInit(art);
      else if (kind === "ledger") ledgerTotal(art, false);
      else if (kind === "signal") {
        signalInit(art);
        signalArts.add(art);
        if (!signalTimer) {
          signalTimer = setInterval(function () {
            signalArts.forEach(function (a) {
              if (!a.isConnected) signalArts.delete(a);
              else signalInit(a);
            });
          }, 30000);
        }
      }
    });
  }

  /* ---------- delegated interactions (work in clones too) ---------- */
  document.addEventListener("click", function (ev) {
    var tab = ev.target.closest("[data-ferry-tab]");
    if (tab) {
      var art = tab.closest("[data-artefact]");
      art.querySelectorAll("[data-ferry-tab]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === tab));
      });
      art.querySelectorAll("[data-ferry-list]").forEach(function (l) {
        l.hidden = l.getAttribute("data-ferry-list") !== tab.getAttribute("data-ferry-tab");
      });
      ferryTick(art);
      return;
    }
    var add = ev.target.closest("[data-ledger-add]");
    if (add) {
      var art2 = add.closest("[data-artefact]");
      var list = art2.querySelector("[data-ledger-list]");
      var li = document.createElement("li");
      li.className = "art-row";
      li.innerHTML = "<span></span><span class='art-amt'></span>";
      li.firstChild.textContent = add.getAttribute("data-ledger-add");
      var amt = +add.getAttribute("data-amt");
      li.lastChild.dataset.amt = amt;
      li.lastChild.textContent = money(amt);
      list.appendChild(li);
      /* stamped in: slight rotation, breathing settle, never rigid */
      if (!reduced.matches) {
        li.animate([
          { transform: "rotate(-1.4deg) translateY(-5px) scale(1.02)", opacity: 0 },
          { transform: "rotate(.35deg) translateY(1px) scale(.998)", opacity: 1, offset: .6 },
          { transform: "rotate(0) translateY(0) scale(1)", opacity: 1 }
        ], { duration: 480, easing: "cubic-bezier(.25,.74,.22,.99)" });
      }
      ledgerTotal(art2, true);
      return;
    }
    var undo = ev.target.closest("[data-ledger-undo]");
    if (undo) {
      var art3 = undo.closest("[data-artefact]");
      var rows = art3.querySelectorAll("[data-ledger-list] .art-row");
      if (rows.length) rows[rows.length - 1].remove();
      ledgerTotal(art3);
      return;
    }
    var csv = ev.target.closest("[data-ledger-csv]");
    if (csv) {
      var art4 = csv.closest("[data-artefact]");
      var lines = ["entry,amount"];
      art4.querySelectorAll("[data-ledger-list] .art-row").forEach(function (r) {
        lines.push('"' + r.firstChild.textContent.replace(/"/g, '""') + '",' +
                   r.querySelector("[data-amt]").dataset.amt);
      });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
      a.download = "ledger-and-lark.csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      return;
    }
    var renewBtn = ev.target.closest("[data-renew]");
    if (renewBtn) { renew(renewBtn.closest(".art-loan")); return; }
    var renewAll = ev.target.closest("[data-renew-all]");
    if (renewAll) {
      var art5 = renewAll.closest("[data-artefact]");
      art5.querySelectorAll(".art-loan").forEach(renew);
      var note = art5.querySelector("[data-shelf-note]");
      if (note) note.textContent = "All three renewed. See you in three weeks.";
    }
  });
  function ledgerTotal(art, roll) {
    var undoBtn = art.querySelector("[data-ledger-undo]");
    if (undoBtn) {
      undoBtn.disabled =
        !art.querySelector("[data-ledger-list] .art-row");
    }
    var total = 0;
    art.querySelectorAll("[data-ledger-list] [data-amt]").forEach(function (el) {
      total += +el.dataset.amt;
    });
    var el = art.querySelector("[data-ledger-total]");
    if (!el) return;
    var from = parseInt((el.textContent || "").replace(/[^0-9-]/g, ""), 10);
    if (el.textContent.indexOf("−") > -1) from = -Math.abs(from || 0);
    if (!roll || reduced.matches || isNaN(from) || from === total) {
      el.textContent = money(total);
      return;
    }
    /* odometer roll with a soft overshoot at the end */
    var start = performance.now(), dur = 620;
    var step = function (t) {
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3) + Math.sin(p * Math.PI) * 0.04 * (1 - p);
      el.textContent = money(Math.round(from + (total - from) * eased));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = money(total);
    };
    requestAnimationFrame(step);
  }
  document.addEventListener("input", function (ev) {
    var input = ev.target.closest("[data-canopy-search]");
    if (!input) return;
    var art = input.closest("[data-artefact]");
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    var rows = Array.prototype.slice.call(art.querySelectorAll("[data-street]"));
    /* FLIP: surviving trees glide to their new register lines */
    var before = rows.map(function (row) {
      return row.hidden ? null : row.getBoundingClientRect().top;
    });
    rows.forEach(function (row) {
      var hit = !q || row.getAttribute("data-street").indexOf(q) > -1;
      row.hidden = !hit;
      if (hit) shown++;
    });
    if (!reduced.matches) {
      rows.forEach(function (row, i) {
        if (row.hidden || before[i] === null) return;
        var dy = before[i] - row.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) {
          row.animate([
            { transform: "translateY(" + dy + "px)" },
            { transform: "translateY(0)" }
          ], { duration: 440, easing: "cubic-bezier(.25,.74,.22,.99)" });
        }
      });
    }
    var empty = art.querySelector("[data-canopy-empty]");
    if (empty) empty.hidden = shown > 0;
  });

  /* ---------- demonstrate-mode (preview plane) ----------
     The clone is inert, so it performs instead of displaying dead
     controls: ferry cycles routes, ledger total counts up, shelf
     overdue pulses once, signal on-air breathes (CSS). */
  function demonstrate(layer, slug) {
    var art = layer.querySelector("[data-artefact]");
    if (!art) return null;
    var timers = [];
    if (slug === "ferry-fieldnotes") {
      var tabs = art.querySelectorAll("[data-ferry-tab]");
      var idx = 0;
      timers.push(setInterval(function () {
        idx = (idx + 1) % tabs.length;
        tabs.forEach(function (b, i) {
          b.setAttribute("aria-pressed", String(i === idx));
        });
        art.querySelectorAll("[data-ferry-list]").forEach(function (l) {
          l.hidden = l.getAttribute("data-ferry-list") !== String(idx);
        });
        ferryTick(art);
      }, 2400));
    } else if (slug === "ledger-and-lark") {
      var el = art.querySelector("[data-ledger-total]");
      if (el) {
        var target = el.textContent;
        el.textContent = money(0);
        timers.push(setTimeout(function () { ledgerTotal(art, true); }, 260));
        timers.push(setTimeout(function () { el.textContent = target; }, 1400));
      }
    } else if (slug === "night-shelf") {
      art.querySelectorAll(".art-due.is-overdue").forEach(function (due) {
        due.animate([
          { transform: "scale(1)" },
          { transform: "scale(1.14)", offset: .4 },
          { transform: "scale(1)" }
        ], { duration: 700, delay: 350, easing: "cubic-bezier(.25,.74,.22,.99)" });
      });
    } else if (slug === "canopy-register") {
      var rows = art.querySelectorAll("[data-street]");
      rows.forEach(function (row, i) {
        row.animate([
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "translateY(0)" }
        ], { duration: 460, delay: 120 + i * 70,
             easing: "cubic-bezier(.25,.74,.22,.99)", fill: "backwards" });
      });
    }
    return function () { timers.forEach(function (t) {
      clearInterval(t); clearTimeout(t);
    }); };
  }

  window.MVArtefacts = { hydrate: hydrate, demonstrate: demonstrate };
  hydrate(document);
})();
