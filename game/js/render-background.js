// Back layers of a scene: sky, skyline, clock tower, lantern strings,
// sea with boats, and the cobbled plaza. Side 0 is the original picture,
// side 1 carries this scene's twelve changes.

import { PANEL_W, PANEL_H, makeRng } from "./scene-data.js";
import { LANTERN_STRINGS, lanternPoint, differenceValue } from "./difference-data.js";

function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

function drawSky(ctx, scene) {
  const t = scene.theme;
  ctx.fillStyle = verticalGradient(ctx, 0, 300, t.sky);
  ctx.fillRect(0, 0, PANEL_W, 300);
  if (t.stars) {
    const rng = makeRng(41 + scene.id);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 70; i++) {
      const x = rng() * PANEL_W, y = rng() * 150, r = 0.8 + rng() * 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // low sun / moon with a soft halo
  const sx = 108 + scene.variant * 16, sy = t.sunY;
  const halo = ctx.createRadialGradient(sx, sy, 6, sx, sy, 86);
  halo.addColorStop(0, "rgba(255,220,150,.75)");
  halo.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 90, sy - 90, 180, 180);
  ctx.fillStyle = t.sun;
  ctx.beginPath(); ctx.arc(sx, sy, 27, 0, Math.PI * 2); ctx.fill();
  // rounded clouds
  ctx.fillStyle = "rgba(255,255,255,.55)";
  const rng = makeRng(97 + scene.id * 3);
  for (let i = 0; i < 6; i++) {
    const cx = rng() * PANEL_W, cy = 34 + rng() * 96, s = 0.7 + rng() * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 26 * s, cy + 5 * s, 28 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 28 * s, cy + 5 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = "rgba(30,24,60,.65)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const bx = 150 + i * 86 + rng() * 30, by = 58 + rng() * 54, w = 9 + rng() * 5;
    ctx.beginPath();
    ctx.moveTo(bx - w, by); ctx.quadraticCurveTo(bx - w / 2, by - w * 0.7, bx, by);
    ctx.quadraticCurveTo(bx + w / 2, by - w * 0.7, bx + w, by);
    ctx.stroke();
  }
}

function drawSkyline(ctx, scene) {
  const t = scene.theme;
  const base = 264;
  for (const b of scene.layout.buildings) {
    ctx.fillStyle = t.building[b.tone];
    ctx.fillRect(b.x, base - b.h, b.w, b.h);
    ctx.fillStyle = t.roof;
    ctx.beginPath();
    ctx.moveTo(b.x - 3, base - b.h);
    ctx.lineTo(b.x + b.w / 2, base - b.h - 20);
    ctx.lineTo(b.x + b.w + 3, base - b.h);
    ctx.closePath(); ctx.fill();
    const rng = makeRng(Math.floor(b.seed * 100000) + scene.id);
    const cols = Math.max(2, Math.floor(b.w / 22));
    const rows = Math.max(2, Math.floor(b.h / 30));
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const lit = rng() > 0.42;
        ctx.fillStyle = lit ? t.windowLit : t.windowDark;
        const wx = b.x + 8 + c * ((b.w - 14) / cols);
        const wy = base - b.h + 14 + r * ((b.h - 26) / rows);
        ctx.beginPath(); ctx.roundRect(wx, wy, 10, 14, 4); ctx.fill();
      }
    }
  }
}

function drawClockTower(ctx, scene, side) {
  const t = scene.theme;
  const x = scene.layout.towerX;
  ctx.fillStyle = t.building[1];
  ctx.beginPath(); ctx.roundRect(x - 34, 92, 68, 174, 8); ctx.fill();
  ctx.fillStyle = t.roof;
  ctx.beginPath();
  ctx.moveTo(x - 42, 96); ctx.lineTo(x, 44); ctx.lineTo(x + 42, 96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(x, 40, 6, 0, Math.PI * 2); ctx.fill();
  // clock face — hands are one of the twelve differences
  ctx.fillStyle = "#fff7e0";
  ctx.beginPath(); ctx.arc(x, 116, 25, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#7a4a2b"; ctx.stroke();
  ctx.fillStyle = "#4a2c10";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.sin(a) * 19, 116 - Math.cos(a) * 19, i % 3 === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const hours = differenceValue(scene, "clock", side);
  const hourA = ((hours % 12) / 12) * Math.PI * 2;
  const minA = ((hours % 1) * 60 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#33220e"; ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, 116);
  ctx.lineTo(x + Math.sin(hourA) * 13, 116 - Math.cos(hourA) * 13); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, 116);
  ctx.lineTo(x + Math.sin(minA) * 19, 116 - Math.cos(minA) * 19); ctx.stroke();
  // tower windows — how many are lit is another difference
  const litCount = differenceValue(scene, "windows", side);
  const litOrder = [0, 3, 5, 2, 7, 4, 1, 6];
  let slot = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      ctx.fillStyle = litOrder.indexOf(slot) < litCount ? t.windowLit : t.windowDark;
      ctx.beginPath();
      ctx.roundRect(x - 22 + c * 28, 152 + r * 24, 16, 18, 7);
      ctx.fill();
      slot++;
    }
  }
}

const LANTERN_COLOURS = ["#ff6b6b", "#ffd43b", "#ffa94d", "#f783ac", "#69db7c", "#4dabf7"];

function drawLanternStrings(ctx, scene, side) {
  const keepMiddle = differenceValue(scene, "lantern", side);
  LANTERN_STRINGS.forEach((s, si) => {
    ctx.strokeStyle = "rgba(30,20,50,.75)"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const p = lanternPoint(scene, si, i / 40);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    for (let i = 0; i < s.count; i++) {
      if (si === 1 && i === 4 && !keepMiddle) continue;
      const p = lanternPoint(scene, si, (i + 0.5) / s.count);
      const colour = LANTERN_COLOURS[(i + si * 2 + scene.variant) % LANTERN_COLOURS.length];
      const glow = ctx.createRadialGradient(p.x, p.y + 14, 2, p.x, p.y + 14, 30);
      glow.addColorStop(0, "rgba(255,214,140,.55)");
      glow.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - 32, p.y - 18, 64, 64);
      ctx.strokeStyle = "rgba(30,20,50,.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + 6); ctx.stroke();
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(90,40,0,.35)"; ctx.lineWidth = 1.4;
      for (const dx of [-6, 0, 6]) {
        ctx.beginPath();
        ctx.ellipse(p.x + dx * 0.4, p.y + 16, Math.max(2, 11 - Math.abs(dx) * 1.2), 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#7a4a2b";
      ctx.fillRect(p.x - 5, p.y + 2, 10, 4);
      ctx.fillRect(p.x - 5, p.y + 27, 10, 4);
    }
  });
}

function drawBoat(ctx, scene, side, x, waterY, scale, withPatch) {
  ctx.save();
  ctx.translate(x, waterY);
  ctx.scale(scale, scale);
  // reflection
  ctx.fillStyle = "rgba(255,255,255,.18)";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse((i - 2) * 22, 16 + i * 7, 26 - i * 3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // mast and sails
  ctx.strokeStyle = "#5c3a21"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -138); ctx.stroke();
  ctx.fillStyle = "#fff7e8";
  ctx.beginPath();
  ctx.moveTo(4, -134); ctx.quadraticCurveTo(52, -86, 58, -18); ctx.lineTo(4, -18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(122,74,43,.5)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffe8cc";
  ctx.beginPath();
  ctx.moveTo(-4, -126); ctx.quadraticCurveTo(-40, -84, -44, -18); ctx.lineTo(-4, -18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (withPatch) {
    const patch = differenceValue(scene, "sailPatch", side);
    if (patch) {
      ctx.fillStyle = patch;
      ctx.save();
      ctx.translate(26, -76); ctx.rotate(0.12);
      ctx.beginPath(); ctx.roundRect(-15, -13, 30, 26, 4); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]); ctx.strokeRect(-11, -9, 22, 18);
      ctx.restore();
    }
  }
  // pennant
  ctx.fillStyle = "#e8590c";
  ctx.beginPath();
  ctx.moveTo(0, -138); ctx.lineTo(30, -131); ctx.lineTo(0, -123);
  ctx.closePath(); ctx.fill();
  // hull
  ctx.fillStyle = "#8a4b2a";
  ctx.beginPath();
  ctx.moveTo(-62, -14); ctx.lineTo(66, -14); ctx.lineTo(48, 14); ctx.lineTo(-42, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8590c";
  ctx.fillRect(-62, -18, 128, 7);
  ctx.fillStyle = "#ffd98a";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(-36 + i * 24, 0, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSea(ctx, scene, side) {
  const t = scene.theme;
  ctx.fillStyle = verticalGradient(ctx, 258, 372, t.sea);
  ctx.fillRect(0, 258, PANEL_W, 114);
  const rng = makeRng(7 + scene.id);
  ctx.strokeStyle = t.seaGlint; ctx.globalAlpha = 0.5; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = rng() * PANEL_W, y = 268 + rng() * 96, w = 12 + rng() * 26;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // lantern light smeared on the water
  const reflectColours = ["#ff6b6b", "#ffd43b", "#ffa94d", "#f783ac", "#69db7c"];
  for (let i = 0; i < 22; i++) {
    const rx = 24 + i * 27 + rng() * 12;
    ctx.fillStyle = reflectColours[i % reflectColours.length];
    ctx.globalAlpha = 0.34;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.ellipse(rx + (rng() - 0.5) * 8, 282 + j * 19 + rng() * 6, 9 - j * 1.4, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // striped buoys bobbing between the boats
  for (const bx of [scene.layout.boatX - 118, scene.layout.boatX + 128, 66, 556]) {
    ctx.fillStyle = "#e8590c";
    ctx.beginPath(); ctx.ellipse(bx, 356, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx - 11, 352, 22, 5);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.ellipse(bx, 366, 15, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawBoat(ctx, scene, side, scene.layout.boatX - 196, 338, 0.62, false);
  drawBoat(ctx, scene, side, scene.layout.boatX + 208, 344, 0.78, false);
  drawBoat(ctx, scene, side, scene.layout.boatX, 348, 1, true);
  // harbour wall
  ctx.fillStyle = "#6e5a7e";
  ctx.fillRect(0, 366, PANEL_W, 14);
  ctx.fillStyle = "rgba(255,255,255,.25)";
  ctx.fillRect(0, 366, PANEL_W, 3);
  for (let x = 18; x < PANEL_W; x += 74) {
    ctx.fillStyle = "#4a3a5e";
    ctx.beginPath(); ctx.roundRect(x, 352, 12, 22, 4); ctx.fill();
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 6, 356, 7, 0, Math.PI); ctx.stroke();
  }
}

function drawPlaza(ctx, scene) {
  const t = scene.theme;
  ctx.fillStyle = verticalGradient(ctx, 380, PANEL_H, t.plaza);
  ctx.fillRect(0, 380, PANEL_W, PANEL_H - 380);
  ctx.strokeStyle = t.cobble; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 402 + row * 38;
    const offset = row % 2 ? 34 : 0;
    for (let x = -30 + offset; x < PANEL_W + 30; x += 68) {
      ctx.beginPath();
      ctx.ellipse(x, y, 31, 13 + row * 1.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (t.rain) {
    ctx.fillStyle = "rgba(190,220,240,.35)";
    for (const [x, y, w] of [[140, 586, 90], [392, 620, 120], [520, 540, 70]]) {
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawWeather(ctx, scene) {
  const t = scene.theme;
  const rng = makeRng(555 + scene.id);
  if (t.rain) {
    ctx.strokeStyle = "rgba(210,230,245,.55)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < 130; i++) {
      const x = rng() * (PANEL_W + 60) - 30, y = rng() * PANEL_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 17); ctx.stroke();
    }
  }
  if (t.leaves) {
    const colours = ["#e8842c", "#d9480f", "#fab005", "#c2255c"];
    for (let i = 0; i < 46; i++) {
      ctx.fillStyle = colours[i % colours.length];
      ctx.save();
      ctx.translate(rng() * PANEL_W, rng() * PANEL_H);
      ctx.rotate(rng() * Math.PI);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

export function drawBackground(ctx, scene, side) {
  drawSky(ctx, scene);
  drawSkyline(ctx, scene);
  drawClockTower(ctx, scene, side);
  drawSea(ctx, scene, side);
  drawPlaza(ctx, scene);
  drawLanternStrings(ctx, scene, side);
}
