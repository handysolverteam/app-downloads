/* Light / dark theme. Loaded in <head> (not as a module) so the right colours are there before the first paint.
   Default follows the computer's setting; a click on the button is remembered in this browser. */
(function () {
  var KEY = "hs-theme", root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: light)");
  var saved = function () { try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch (e) { return null; } };
  var SUN = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var b = document.getElementById("theme");
    if (!b) return;
    var label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";
    b.innerHTML = theme === "light" ? MOON : SUN;
    b.setAttribute("aria-label", label);
    b.title = label;
  }
  apply(saved() || (mq.matches ? "light" : "dark"));
  if (mq.addEventListener) mq.addEventListener("change", function () { if (!saved()) apply(mq.matches ? "light" : "dark"); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(saved() || (mq.matches ? "light" : "dark")); });
  document.addEventListener("DOMContentLoaded", function () {
    apply(root.getAttribute("data-theme"));
    var b = document.getElementById("theme");
    if (b) b.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
    });
  });
})();
