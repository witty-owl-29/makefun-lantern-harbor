// Market furniture: striped stalls with goods, the symbol signpost, trees,
// crates and barrels. Three of the twelve differences live here (fish count,
// sign symbol, crate label).

import { makeRng } from "./scene-data.js";
import { differenceValue } from "./difference-data.js";

export function drawSymbol(ctx, kind, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  if (kind === "fish") {
    ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.8, 0); ctx.lineTo(size * 1.35, -size * 0.55); ctx.lineTo(size * 1.35, size * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff7e8";
    ctx.beginPath(); ctx.arc(-size * 0.45, -size * 0.12, size * 0.14, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.48 : size;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (kind === "heart") {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.85);
    ctx.bezierCurveTo(-size * 1.25, -size * 0.1, -size * 0.62, -size * 1.05, 0, -size * 0.38);
    ctx.bezierCurveTo(size * 0.62, -size * 1.05, size * 1.25, -size * 0.1, 0, size * 0.85);
    ctx.fill();
  } else if (kind === "moon") {
    ctx.beginPath(); ctx.arc(0, 0, size * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(size * 0.45, -size * 0.3, size * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  } else if (kind === "anchor") {
    ctx.lineWidth = size * 0.3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, -size * 0.72, size * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -size * 0.42); ctx.lineTo(0, size * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-size * 0.55, -size * 0.05); ctx.lineTo(size * 0.55, -size * 0.05); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, size * 0.18, size * 0.72, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  ctx.restore();
}

function stripedAwning(ctx, scene, x, y, w) {
  const [a, b] = scene.theme.awning;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 34); ctx.lineTo(x + 14, y); ctx.lineTo(x + w - 14, y); ctx.lineTo(x + w + 8, y + 34);
  ctx.closePath(); ctx.clip();
  const stripeW = w / 8;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? b : a;
    ctx.fillRect(x - 12 + i * stripeW, y - 4, stripeW, 44);
  }
  ctx.restore();
  ctx.fillStyle = a;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(x + 4 + i * (w / 7.4), y + 34, 11, 0, Math.PI);
    ctx.fill();
  }
}

function goodsPile(ctx, x, y, colours, rng, rows = 3) {
  for (let r = 0; r < rows; r++) {
    const n = rows + 2 - r;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = colours[Math.floor(rng() * colours.length)];
      ctx.beginPath();
      ctx.arc(x + (i - (n - 1) / 2) * 17, y - r * 13, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.4)";
      ctx.beginPath();
      ctx.arc(x + (i - (n - 1) / 2) * 17 - 3, y - r * 13 - 3.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFishCrate(ctx, scene, side, cx, cy) {
  const count = differenceValue(scene, "fish", side);
  ctx.fillStyle = "#9a6a3d";
  ctx.beginPath(); ctx.roundRect(cx - 44, cy - 8, 88, 34, 5); ctx.fill();
  ctx.strokeStyle = "rgba(70,40,10,.55)"; ctx.lineWidth = 2.4;
  for (const dy of [3, 14]) {
    ctx.beginPath(); ctx.moveTo(cx - 44, cy + dy); ctx.lineTo(cx + 44, cy + dy); ctx.stroke();
  }
  ctx.fillStyle = "#cfe8f5";
  ctx.beginPath(); ctx.ellipse(cx, cy - 8, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < count; i++) {
    const fx = cx - 30 + i * (60 / Math.max(1, count - 1 || 1)) + (i % 2 ? 3 : -3);
    const fy = cy - 14 - (i % 2) * 7;
    drawSymbol(ctx, "fish", fx, fy, 13, i % 2 ? "#74c0e8" : "#4dabf7");
  }
}

function drawStall(ctx, scene, side, x, kind) {
  const t = scene.theme;
  const w = 168;
  const rng = makeRng(scene.layout.goodsSeed + (kind === "fish" ? 11 : 29));
  ctx.fillStyle = "rgba(30,18,50,.28)";
  ctx.beginPath(); ctx.ellipse(x + w / 2, 488, w / 2 + 8, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = t.stallWood;
  ctx.fillRect(x + 6, 370, 10, 112);
  ctx.fillRect(x + w - 16, 370, 10, 112);
  ctx.fillStyle = "#a9743f";
  ctx.beginPath(); ctx.roundRect(x, 424, w, 58, 6); ctx.fill();
  ctx.strokeStyle = "rgba(70,40,10,.5)"; ctx.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 4, 424 + i * 15); ctx.lineTo(x + w - 4, 424 + i * 15); ctx.stroke();
  }
  ctx.fillStyle = "#c98d4e";
  ctx.beginPath(); ctx.roundRect(x - 5, 416, w + 10, 13, 5); ctx.fill();
  // hanging goods under the awning
  for (let i = 0; i < 5; i++) {
    const hx = x + 24 + i * 32;
    ctx.strokeStyle = "rgba(60,36,12,.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, 374); ctx.lineTo(hx, 386); ctx.stroke();
    ctx.fillStyle = ["#ffd43b", "#ff8787", "#69db7c", "#ffa94d", "#f783ac"][i];
    ctx.beginPath(); ctx.arc(hx, 395, 9, 0, Math.PI * 2); ctx.fill();
  }
  if (kind === "fish") {
    drawFishCrate(ctx, scene, side, x + 54, 430);
    goodsPile(ctx, x + 128, 412, ["#ffd43b", "#fab005", "#ffe066"], rng);
    ctx.fillStyle = "#e8590c";
    ctx.beginPath(); ctx.roundRect(x + 104, 384, 48, 20, 5); ctx.fill();
    drawSymbol(ctx, "fish", x + 128, 394, 8, "#fff7e8");
  } else {
    goodsPile(ctx, x + 34, 412, ["#ff6b6b", "#e03131", "#ffa8a8"], rng);
    goodsPile(ctx, x + 80, 412, ["#ffa94d", "#fd7e14", "#ffd8a8"], rng);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#4dabf7", "#9775fa", "#2fbf71"][i];
      ctx.beginPath();
      ctx.ellipse(x + 108 + (i - 1) * 3, 406 - i * 14, 9.5, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.45)";
      ctx.fillRect(x + 102.5 + (i - 1) * 3, 400.5 - i * 14, 11, 3.2);
    }
  }
  stripedAwning(ctx, scene, x, 334, w);
}

function drawLabelledCrate(ctx, scene, side) {
  // On the right stall's counter end, clear of the crowd in front.
  const x = scene.layout.stallRightX + 140;
  const y = 398;
  ctx.fillStyle = "#9a6a3d";
  ctx.beginPath(); ctx.roundRect(x - 27, y - 21, 54, 42, 5); ctx.fill();
  ctx.strokeStyle = "rgba(70,40,10,.6)"; ctx.lineWidth = 2.6;
  ctx.strokeRect(x - 22, y - 16, 44, 32);
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 16); ctx.lineTo(x + 22, y + 16);
  ctx.moveTo(x + 22, y - 16); ctx.lineTo(x - 22, y + 16);
  ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.roundRect(x - 15, y - 15, 30, 30, 5); ctx.fill();
  drawSymbol(ctx, differenceValue(scene, "crate", side), x, y, 10, "#c2255c");
}

function drawSignpost(ctx, scene, side) {
  const x = scene.layout.signX;
  ctx.fillStyle = "rgba(30,18,50,.28)";
  ctx.beginPath(); ctx.ellipse(x, 496, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6e4526";
  ctx.fillRect(x - 5, 434, 10, 60);
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath(); ctx.roundRect(x - 37, 392, 74, 52, 10); ctx.fill();
  ctx.strokeStyle = "#5c3a1a"; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.roundRect(x - 30, 399, 60, 38, 8); ctx.fill();
  drawSymbol(ctx, differenceValue(scene, "sign", side), x, 418, 15, "#1971c2");
  ctx.fillStyle = "#ffd43b";
  ctx.beginPath(); ctx.arc(x, 386, 7, 0, Math.PI * 2); ctx.fill();
}

function drawTree(ctx, scene, x, groundY, scale) {
  const t = scene.theme;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(30,18,50,.28)";
  ctx.beginPath(); ctx.ellipse(0, 4, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = t.trunk;
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-4, -52, -14, -78);
  ctx.lineTo(-3, -82); ctx.quadraticCurveTo(0, -58, 3, -82);
  ctx.lineTo(13, -76); ctx.quadraticCurveTo(5, -50, 9, 0);
  ctx.closePath(); ctx.fill();
  const blobs = [[0, -112, 44], [-34, -88, 32], [34, -90, 33], [-14, -132, 30], [18, -130, 28]];
  for (const [bx, by, r] of blobs) {
    const g = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.4, 4, bx, by, r);
    g.addColorStop(0, t.tree);
    g.addColorStop(1, "rgba(0,0,0,.28)");
    ctx.fillStyle = t.tree;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
  }
  const rng = makeRng(Math.floor(x) + scene.id);
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2, d = rng() * 46;
    ctx.fillStyle = i % 3 ? "#ffd43b" : "#ff8787";
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, -108 + Math.sin(a) * d * 0.72, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBarrelsAndPots(ctx, scene) {
  const spots = [
    [scene.layout.stallLeftX + 186, 500], [scene.layout.stallRightX - 34, 504],
    [scene.layout.signX - 74, 512], [scene.layout.signX + 78, 508],
  ];
  for (const [x, y] of spots) {
    ctx.fillStyle = "#7a4a2b";
    ctx.beginPath(); ctx.ellipse(x, y - 22, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = 3;
    for (const dy of [-38, -22, -7]) {
      ctx.beginPath(); ctx.ellipse(x, y + dy + 16, 18.4, 5, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = "#a9743f";
    ctx.beginPath(); ctx.ellipse(x, y - 45, 17, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  const rng = makeRng(31 + scene.id);
  for (const x of [120, 238, 392, 500]) {
    ctx.fillStyle = "#c65a2e";
    ctx.beginPath();
    ctx.moveTo(x - 15, 520); ctx.lineTo(x + 15, 520); ctx.lineTo(x + 11, 544); ctx.lineTo(x - 11, 544);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#f783ac", "#ffd43b", "#ff8787", "#e599f7"][i % 4];
      ctx.beginPath();
      ctx.arc(x - 12 + i * 5 + rng() * 3, 512 - rng() * 9, 5.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = scene.theme.tree;
    ctx.beginPath(); ctx.ellipse(x, 518, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBunting(ctx, scene) {
  const y0 = 374;
  ctx.strokeStyle = "rgba(40,26,60,.7)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(scene.layout.stallLeftX + 168, y0);
  ctx.quadraticCurveTo(308, y0 + 44, scene.layout.stallRightX, y0);
  ctx.stroke();
  const colours = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#f783ac"];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = (1 - t) * (1 - t) * (scene.layout.stallLeftX + 168) + 2 * (1 - t) * t * 308 + t * t * scene.layout.stallRightX;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 44) + t * t * y0;
    ctx.fillStyle = colours[(i + scene.variant) % colours.length];
    ctx.beginPath();
    ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 22);
    ctx.closePath(); ctx.fill();
  }
}

export function drawProps(ctx, scene, side) {
  drawTree(ctx, scene, scene.layout.treeLeftX, 512, 1.02);
  drawTree(ctx, scene, scene.layout.treeRightX, 516, 1.08);
  drawStall(ctx, scene, side, scene.layout.stallLeftX, "fish");
  drawStall(ctx, scene, side, scene.layout.stallRightX, "goods");
  drawBunting(ctx, scene);
  drawSignpost(ctx, scene, side);
  drawBarrelsAndPots(ctx, scene);
  drawLabelledCrate(ctx, scene, side);
}
