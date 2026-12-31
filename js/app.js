/* Mara Voss register — the small behaviours that are not miniatures:
   copy-email, contact-form validation, footer year, and marking the
   entry nearest the viewport centre current. Miniatures live in
   artefacts.js; the cursor-follow preview lives in preview.js.
   One style, no switcher, no runtime re-render: the prerendered HTML
   is the site, and everything here is enhancement. */
(function () {
  "use strict";

  /* ---- current entry: the register row crossing the centre band
         gets the vermilion number (.entry.is-current in style.css).
         Colour only, so it is safe under reduced motion. ---- */
  var entries = document.querySelectorAll(".entry");
  if (entries.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (records) {
      records.forEach(function (record) {
        if (!record.isIntersecting) return;
        entries.forEach(function (entry) {
          entry.classList.toggle("is-current", entry === record.target);
        });
        var bar = document.querySelector("[data-bar-current]");
        var link = record.target.querySelector(".entry-link");
        if (bar && link) {
          var no = link.querySelector(".no");
          var title = link.querySelector("[data-entry-title]");
          if (no && title) bar.textContent = no.textContent + " \u2014 " + title.textContent;
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    entries.forEach(function (entry) { io.observe(entry); });
    var tiers = [];
    document.querySelectorAll(".tier-head").forEach(function (head) {
      var h2 = head.querySelector("h2");
      if (h2) tiers.push([head, h2.textContent]);
    });
    var archive = document.querySelector(".archive");
    if (archive) tiers.push([archive, "Earlier work"]);
    var colophon = document.querySelector(".colophon");
    if (colophon) tiers.push([colophon, "The colophon"]);
    if (tiers.length) {
      var tio = new IntersectionObserver(function (records) {
        records.forEach(function (record) {
          if (!record.isIntersecting) return;
          var bar = document.querySelector("[data-bar-current]");
          var hit = tiers.filter(function (t) { return t[0] === record.target; })[0];
          if (bar && hit) bar.textContent = hit[1];
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      tiers.forEach(function (t) { tio.observe(t[0]); });
    }
  }

  /* ---- copy email: label swaps to "Copied", then back ---- */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    var label = btn.textContent;
    var timer = null;
    btn.addEventListener("click", function () {
      var done = function () {
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = label; btn.classList.remove("is-copied");
        }, 1600);
      };
      var email = btn.getAttribute("data-copy-email");
      var fallback = function () {
        var ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
        if (ok) done();
        else btn.textContent = email; /* never claim a copy that failed */
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---- contact form: inline validation, success in place ---- */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      form.querySelectorAll("[required]").forEach(function (input) {
        var valid = input.value.trim().length > 0 &&
          (input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()));
        input.closest(".field").classList.toggle("invalid", !valid);
        input.setAttribute("aria-invalid", String(!valid));
        if (!valid && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      form.hidden = true;
      var success = document.querySelector("[data-form-success]");
      if (success) { success.hidden = false; success.querySelector("h2").focus(); }
    });
    form.querySelectorAll("[required]").forEach(function (input) {
      input.addEventListener("input", function () {
        input.closest(".field").classList.remove("invalid");
        input.removeAttribute("aria-invalid");
      });
    });
  }

  /* ---- live Hobart clock: masthead foot, register bar, footer ---- */
  var clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Hobart", hourCycle: "h23",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
    } catch (err) { fmt = null; }
    var tick = function () {
      var t = fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8);
      var html = t.replace(/:/g, '<span class="clock-colon">:</span>');
      clocks.forEach(function (c) { c.innerHTML = html; });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* register bar appears once the masthead has scrolled away */
  var bar = document.querySelector("[data-register-bar]");
  var foot = document.querySelector(".masthead-foot");
  if (bar && foot && "IntersectionObserver" in window) {
    new IntersectionObserver(function (records) {
      bar.classList.toggle("is-on", !records[0].isIntersecting &&
        records[0].boundingClientRect.top < 0);
    }, { rootMargin: "-60px 0px 0px 0px" }).observe(foot);
  } else if (bar) { bar.classList.add("is-on"); }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
