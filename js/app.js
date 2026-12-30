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
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    entries.forEach(function (entry) { io.observe(entry); });
  }

  /* ---- copy email: label swaps to "Copied", then back ---- */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    var label = btn.textContent;
    var timer = null;
    btn.addEventListener("click", function () {
      var done = function () {
        btn.textContent = "Copied";
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = label; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(btn.getAttribute("data-copy-email")).then(done, done);
      } else {
        done();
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

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
