(function () {
  "use strict";
  var control = document.getElementById("pear-control");
  var hint = document.getElementById("interaction-hint");
  if (!control) return;

  // Hover/focus are temporary previews. Click/tap locks or unlocks the bite
  // and leaf state for touch devices, which do not have hover interaction.
  control.addEventListener("click", function () {
    var active = control.classList.toggle("is-active");
    control.setAttribute("aria-pressed", active ? "true" : "false");
    if (hint) {
      hint.textContent = active
        ? "Bite revealed · tap again to return"
        : "Hover, focus, or tap the emblem";
    }
  });
}());