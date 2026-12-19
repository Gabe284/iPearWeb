(function () {
  "use strict";
  var control = document.getElementById("pear-control");
  var hint = document.getElementById("interaction-hint");
  if (!control) return;

  // Pointer hover is a temporary preview. Click/tap toggles a persistent state,
  // so touch users can reveal the bite without hover support.
  control.addEventListener("click", function () {
    var active = control.classList.toggle("is-active");
    control.setAttribute("aria-pressed", active ? "true" : "false");
    if (hint) hint.textContent = active ? "Bite revealed · tap again to reset" : "Hover or tap the pear";
  });

  control.addEventListener("pointerleave", function () {
    if (document.activeElement !== control && !control.classList.contains("is-active")) {
      control.setAttribute("aria-pressed", "false");
    }
  });
}());