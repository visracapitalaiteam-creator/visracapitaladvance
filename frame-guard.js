/* Refuses to appear inside another site's frame (anti-clickjacking).
   Loaded first, before anything is drawn. The page hides itself straight away,
   then tries to move the visitor to the real site; if that is refused it stays hidden. */
(function () {
  "use strict";
  if (window.top === window.self) return;
  document.documentElement.style.setProperty("display", "none", "important");
  try { window.top.location.replace(window.location.href); } catch (e) { /* stays hidden */ }
})();
