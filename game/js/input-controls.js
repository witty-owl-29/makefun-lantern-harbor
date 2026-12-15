// Mouse and keyboard controls. Pointer positions are converted into panel
// coordinates here so the rules layer never touches DOM geometry.

import { PANEL_W, PANEL_H } from "./scene-data.js";

export function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

export function attachPanelInput(canvas, side, handlers) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = panelPoint(canvas, event);
    handlers.onPanelClick(side, p.x, p.y);
  });
  canvas.addEventListener("pointermove", (event) => {
    const p = panelPoint(canvas, event);
    handlers.onPanelHover(side, p.x, p.y, event.clientX, event.clientY);
  });
  canvas.addEventListener("pointerleave", () => handlers.onPanelLeave());
}

export function attachKeyboard(handlers) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "h") handlers.onHint();
    else if (key === "z") handlers.onZoomToggle();
    else if (key === "n") handlers.onNext();
    else if (key === "g") handlers.onGalleryToggle();
    else if (key === "p") handlers.onPauseToggle();
    else if (key === "r") handlers.onRestart();
    else if (key === "escape") handlers.onEscape();
    else if (["1", "2", "3", "4"].includes(key)) handlers.onMode(Number(key) - 1);
  });
}
