// The 2x zoom lens: a round magnifier that follows the cursor over either
// panel and shows that patch of the picture enlarged, ring and all.

const LENS_SIZE = 220;
const MAGNIFY = 2;

export function positionZoomLens(lens, panelsEl, clientX, clientY) {
  const host = panelsEl.getBoundingClientRect();
  lens.style.left = `${clientX - host.left - LENS_SIZE / 2}px`;
  lens.style.top = `${clientY - host.top - LENS_SIZE / 2}px`;
}

export function drawZoomLens(lens, sourceCanvas, panelX, panelY) {
  const ctx = lens.getContext("2d");
  const view = LENS_SIZE / MAGNIFY;
  ctx.clearRect(0, 0, LENS_SIZE, LENS_SIZE);
  ctx.save();
  ctx.beginPath();
  ctx.arc(LENS_SIZE / 2, LENS_SIZE / 2, LENS_SIZE / 2 - 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    sourceCanvas,
    panelX - view / 2, panelY - view / 2, view, view,
    0, 0, LENS_SIZE, LENS_SIZE,
  );
  ctx.strokeStyle = "rgba(255,217,138,.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LENS_SIZE / 2 - 12, LENS_SIZE / 2);
  ctx.lineTo(LENS_SIZE / 2 + 12, LENS_SIZE / 2);
  ctx.moveTo(LENS_SIZE / 2, LENS_SIZE / 2 - 12);
  ctx.lineTo(LENS_SIZE / 2, LENS_SIZE / 2 + 12);
  ctx.stroke();
  ctx.restore();
}
