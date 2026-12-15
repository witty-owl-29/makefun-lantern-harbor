// Composes one panel: background, props, cast, weather, then the game
// marks — green rings with checks on found differences, a pulsing hint
// ring, red miss crosses and win confetti.

import { drawBackground, drawWeather } from "./render-background.js";
import { drawProps } from "./render-props.js";
import { drawCast } from "./render-characters.js";
import { allDifferences } from "./difference-data.js";

export function drawScenePicture(ctx, scene, side) {
  drawBackground(ctx, scene, side);
  drawProps(ctx, scene, side);
  drawCast(ctx, scene, side);
  drawWeather(ctx, scene);
}

function drawFoundRing(ctx, diff, now) {
  const pulse = 1 + Math.sin(now / 320) * 0.045;
  const r = Math.max(24, diff.r * 0.92) * pulse;
  ctx.save();
  ctx.strokeStyle = "#2fbf71";
  ctx.lineWidth = 6;
  ctx.shadowColor = "rgba(47,191,113,.85)";
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#2fbf71";
  ctx.beginPath(); ctx.arc(diff.x + r * 0.72, diff.y - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(diff.x + r * 0.72 - 6, diff.y - r * 0.72);
  ctx.lineTo(diff.x + r * 0.72 - 1.6, diff.y - r * 0.72 + 5);
  ctx.lineTo(diff.x + r * 0.72 + 7, diff.y - r * 0.72 - 6);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, diff, now) {
  const phase = (now % 1100) / 1100;
  ctx.save();
  for (const grow of [0, 0.5]) {
    const p = (phase + grow) % 1;
    ctx.strokeStyle = `rgba(255,212,59,${0.95 - p * 0.8})`;
    ctx.lineWidth = 5 - p * 2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r + 6 + p * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMissCross(ctx, miss, now) {
  const age = now - miss.at;
  if (age > 900) return;
  ctx.save();
  ctx.globalAlpha = 1 - age / 900;
  ctx.strokeStyle = "#ff5252";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  const r = 15;
  ctx.beginPath();
  ctx.moveTo(miss.x - r, miss.y - r); ctx.lineTo(miss.x + r, miss.y + r);
  ctx.moveTo(miss.x + r, miss.y - r); ctx.lineTo(miss.x - r, miss.y + r);
  ctx.stroke();
  ctx.restore();
}

export function drawPanel(ctx, scene, side, view, now) {
  drawScenePicture(ctx, scene, side);
  const diffs = allDifferences(scene);
  for (const diff of diffs) {
    if (view.found.has(diff.id)) drawFoundRing(ctx, diff, now);
  }
  if (view.hintId) {
    const diff = diffs.find((d) => d.id === view.hintId);
    if (diff && !view.found.has(diff.id)) drawHintRing(ctx, diff, now);
  }
  for (const miss of view.misses) {
    if (miss.side === side) drawMissCross(ctx, miss, now);
  }
  if (view.confetti && view.confetti.length) {
    for (const piece of view.confetti) {
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rot);
      ctx.fillStyle = piece.colour;
      ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
      ctx.restore();
    }
  }
}
