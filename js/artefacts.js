/* portfolio-theme-lab v2 — hydrate the working miniatures.
   One delegated listener set serves inline strips, preview clones and the
   full case-page artefact. Exposes window.MVArtefacts.hydrate(root). */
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
      if (m > nowMin && m < nextMin) { nextMin = m; next = t.getAttribute("data-sailing"); }
    });
    /* miniatures show a 4-sailing window from the next departure */
    if (!art.classList.contains("is-full")) {
      var rows = Array.prototype.slice.call(list.querySelectorAll(".art-row"));
      var start = rows.findIndex(function (r) {
        var t = r.querySelector("[data-sailing]").getAttribute("data-sailing").split(":");
        return +t[0] * 60 + +t[1] > nowMin;
      });
      if (start < 0) start = 0;
      rows.forEach(function (r, i) { r.hidden = i < start || i >= start + 4; });
    }
    var nextEl = art.querySelector("[data-ferry-next]");
    var cd = art.querySelector("[data-ferry-countdown]");
    if (next) {
      if (nextEl) nextEl.textContent = next;
      var diff = nextMin - nowMin;
      if (cd) cd.textContent = diff < 60
        ? "in " + diff + " min"
        : "in " + Math.floor(diff / 60) + "h " + String(diff % 60).padStart(2, "0") + "m";
    } else {
      var first = list.querySelector("[data-sailing]");
      if (nextEl && first) nextEl.textContent = first.getAttribute("data-sailing");
      if (cd) cd.textContent = "first boat tomorrow";
    }
  }
  var ferryArts = new Set(), ferryTimer = null;
  function ferryLoop() {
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

  function hydrate(root) {
    (root || document).querySelectorAll("[data-artefact]").forEach(function (art) {
      var kind = art.getAttribute("data-artefact");
      if (kind === "ferry") ferryWatch(art);
      else if (kind === "shelf") shelfInit(art);
      else if (kind === "signal") signalInit(art);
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
      ledgerTotal(art2);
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
  function ledgerTotal(art) {
    var total = 0;
    art.querySelectorAll("[data-ledger-list] [data-amt]").forEach(function (el) {
      total += +el.dataset.amt;
    });
    var el = art.querySelector("[data-ledger-total]");
    if (el) el.textContent = money(total);
  }
  document.addEventListener("input", function (ev) {
    var input = ev.target.closest("[data-canopy-search]");
    if (!input) return;
    var art = input.closest("[data-artefact]");
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    art.querySelectorAll("[data-street]").forEach(function (row) {
      var hit = !q || row.getAttribute("data-street").indexOf(q) > -1;
      row.hidden = !hit;
      if (hit) shown++;
    });
    var empty = art.querySelector("[data-canopy-empty]");
    if (empty) empty.hidden = shown > 0;
  });

  window.MVArtefacts = { hydrate: hydrate };
  hydrate(document);
})();
