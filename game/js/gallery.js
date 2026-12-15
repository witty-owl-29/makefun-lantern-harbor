// Scene gallery: all 24 scenes as live-rendered thumbnails with their
// difficulty tier and the stars earned so far. Click one to play it.

import { SCENES, PANEL_W, PANEL_H } from "./scene-data.js";
import { drawScenePicture } from "./render-scene.js";

export function buildGallery(gridEl, game, onPick) {
  gridEl.innerHTML = "";
  SCENES.forEach((scene, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "galleryCard";
    const thumb = document.createElement("canvas");
    thumb.width = PANEL_W;
    thumb.height = PANEL_H;
    drawScenePicture(thumb.getContext("2d"), scene, 0);
    const name = document.createElement("div");
    name.className = "gName";
    name.textContent = `${scene.id}. ${scene.name}`;
    const meta = document.createElement("div");
    meta.className = "gMeta";
    const stars = game.stars.get(index) || 0;
    meta.innerHTML = `<span class="tier${scene.tier}">${scene.tier} · 12 diffs</span>` +
      `<span>${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`;
    card.append(thumb, name, meta);
    card.addEventListener("click", () => onPick(index));
    gridEl.append(card);
  });
}
