// Chunky harbour folk: rounded shaded bodies, distinct silhouettes and
// role props, contact shadows so everyone stands on the plaza.
// Five of the twelve differences are worn or held by these characters.

import { differenceValue } from "./difference-data.js";
import { drawSymbol } from "./render-props.js";

const CLOTH = [
  ["#e8590c", "#7048e8"], ["#1971c2", "#e8590c"], ["#2f9e44", "#c2255c"],
  ["#c2255c", "#1971c2"], ["#7048e8", "#f08c00"], ["#0ca678", "#e03131"],
];
const HAIR = ["#3a2410", "#6e4526", "#191919", "#b8b0a4", "#8a4b2a", "#e8dcc4"];

function shade(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.15, x, y, r * 1.25);
  g.addColorStop(0, "rgba(255,255,255,.38)");
  g.addColorStop(0.55, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(0,0,0,.26)");
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function limb(ctx, x0, y0, x1, y1, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

function drawFace(ctx, member, headY, headR) {
  ctx.fillStyle = "#2b1a10";
  for (const dx of [-0.34, 0.34]) {
    ctx.beginPath();
    ctx.ellipse(dx * headR, headY - headR * 0.08, headR * 0.11, headR * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#8a4b2a"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, headY + headR * 0.22, headR * 0.34, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,120,120,.5)";
  for (const dx of [-0.58, 0.58]) {
    ctx.beginPath();
    ctx.ellipse(dx * headR, headY + headR * 0.28, headR * 0.2, headR * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  void member;
}

function drawHat(ctx, role, headY, headR, cloth) {
  if (role === "chef" || role === "baker") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.roundRect(-headR * 0.82, headY - headR * 0.98, headR * 1.64, headR * 0.52, 7); ctx.fill();
    for (const dx of [-0.5, 0, 0.5]) shade(ctx, dx * headR, headY - headR * 1.12, headR * 0.52, "#ffffff");
  } else if (role === "sailor" || role === "captain") {
    ctx.fillStyle = role === "captain" ? "#1c3d6e" : "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, headY - headR * 0.72, headR * 0.98, headR * 0.42, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-headR * 1.02, headY - headR * 0.78, headR * 2.04, headR * 0.2);
    if (role === "captain") drawSymbol(ctx, "anchor", 0, headY - headR * 0.95, headR * 0.3, "#ffd43b");
  } else if (role === "fisherman") {
    ctx.fillStyle = "#e8c96a";
    ctx.beginPath(); ctx.ellipse(0, headY - headR * 0.66, headR * 1.3, headR * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, headY - headR * 0.86, headR * 0.78, headR * 0.46, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#c2255c";
    ctx.fillRect(-headR * 0.78, headY - headR * 0.92, headR * 1.56, headR * 0.2);
  } else if (role === "painter") {
    ctx.fillStyle = "#862e9c";
    ctx.beginPath(); ctx.ellipse(headR * 0.14, headY - headR * 0.82, headR * 1.02, headR * 0.4, -0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(headR * 0.1, headY - headR * 1.32, 4, 9);
  } else if (role === "granny") {
    shade(ctx, 0, headY - headR * 1.02, headR * 0.44, "#d8d2c8");
    ctx.strokeStyle = "#5c4a3a"; ctx.lineWidth = 2.2;
    for (const dx of [-0.34, 0.34]) {
      ctx.beginPath(); ctx.arc(dx * headR, headY - headR * 0.08, headR * 0.3, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (role === "flowerSeller") {
    ctx.fillStyle = cloth[1];
    ctx.beginPath();
    ctx.moveTo(-headR * 0.95, headY - headR * 0.42);
    ctx.quadraticCurveTo(0, headY - headR * 1.5, headR * 0.95, headY - headR * 0.42);
    ctx.quadraticCurveTo(0, headY - headR * 0.78, -headR * 0.95, headY - headR * 0.42);
    ctx.fill();
    drawSymbol(ctx, "heart", 0, headY - headR * 0.92, headR * 0.26, "#ffffff");
  } else if (role === "lanternKeeper") {
    ctx.fillStyle = "#e03131";
    ctx.beginPath(); ctx.ellipse(0, headY - headR * 0.8, headR * 0.95, headR * 0.5, 0, Math.PI, 0); ctx.fill();
    shade(ctx, 0, headY - headR * 1.28, headR * 0.3, "#ffd43b");
  } else {
    const hair = HAIR[memberSeed(ctx) % HAIR.length];
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(0, headY - headR * 0.52, headR * 1.02, headR * 0.66, 0, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    shade(ctx, -headR * 0.55, headY - headR * 0.9, headR * 0.42, hair);
  }
}

let seedStash = 0;
function memberSeed() { return seedStash; }

function drawProp(ctx, scene, side, member, cloth) {
  const role = member.role;
  if (role === "balloonKid") {
    const colour = differenceValue(scene, "balloon", side);
    ctx.strokeStyle = "rgba(60,40,80,.75)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, -66);
    ctx.quadraticCurveTo(38, -92, 40, -108);
    ctx.stroke();
    shade(ctx, 40, -132, 25, colour);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(35, -109); ctx.lineTo(45, -109); ctx.lineTo(40, -102);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(40, -132, 17, Math.PI * 0.9, Math.PI * 1.45); ctx.stroke();
  } else if (role === "pinwheelKid") {
    const colour = differenceValue(scene, "pinwheel", side);
    ctx.strokeStyle = "#6e4526"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(26, -62); ctx.lineTo(34, -104); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.fillStyle = i % 2 ? "#ffffff" : colour;
      ctx.beginPath();
      ctx.moveTo(34, -104);
      ctx.quadraticCurveTo(34 + Math.cos(a) * 22, -104 + Math.sin(a) * 22,
        34 + Math.cos(a + 0.62) * 15, -104 + Math.sin(a + 0.62) * 15);
      ctx.closePath(); ctx.fill();
    }
    shade(ctx, 34, -104, 5.4, "#ffd43b");
  } else if (role === "flowerSeller") {
    const count = differenceValue(scene, "flowers", side);
    ctx.fillStyle = "#4a7a9e";
    ctx.beginPath();
    ctx.moveTo(-52, -30); ctx.lineTo(-20, -30); ctx.lineTo(-25, -2); ctx.lineTo(-47, -2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6aa6c9";
    ctx.fillRect(-53, -35, 34, 7);
    const colours = ["#f783ac", "#ffd43b", "#ff8787", "#e599f7", "#ffa94d"];
    for (let i = 0; i < count; i++) {
      const fx = -48 + (i % 5) * 7 + (i > 4 ? 3 : 0);
      const fy = -44 - Math.floor(i / 5) * 11 - (i % 2) * 5;
      ctx.strokeStyle = "#2f9e44"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-36, -32); ctx.lineTo(fx, fy + 5); ctx.stroke();
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.fillStyle = colours[i % colours.length];
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff3bf";
      ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (role === "chef" || role === "baker") {
    ctx.fillStyle = "#c9ced6";
    ctx.beginPath(); ctx.ellipse(34, -58, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 1 ? "#e8a34e" : "#f2c078";
      ctx.beginPath();
      ctx.ellipse(22 + i * 13, -66 - (i === 1 ? 4 : 0), 10, 7.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(140,80,20,.6)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(17 + i * 13, -69 - (i === 1 ? 4 : 0)); ctx.lineTo(27 + i * 13, -63 - (i === 1 ? 4 : 0)); ctx.stroke();
    }
  } else if (role === "granny") {
    ctx.fillStyle = "#a9743f";
    ctx.beginPath();
    ctx.moveTo(18, -40); ctx.lineTo(52, -40); ctx.lineTo(46, -8); ctx.lineTo(24, -8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#6e4526"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(35, -40, 15, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#ff6b6b", "#ffd43b", "#ffa94d", "#69db7c"][i];
      ctx.beginPath(); ctx.arc(25 + i * 7.5, -43 - (i % 2) * 4, 6.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (role === "musician") {
    ctx.save();
    ctx.translate(16, -46); ctx.rotate(-0.5);
    shade(ctx, 0, 0, 21, "#c47a3a");
    shade(ctx, 10, -8, 14, "#a85f28");
    ctx.fillStyle = "#3a2410";
    ctx.beginPath(); ctx.arc(2, -3, 7.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e4526";
    ctx.fillRect(14, -22, 34, 7);
    ctx.fillStyle = "#3a2410";
    ctx.fillRect(44, -24, 10, 11);
    ctx.restore();
    ctx.fillStyle = "#4a2c6e";
    ctx.font = "bold 19px Trebuchet MS, sans-serif";
    ctx.fillText("♪", 40, -96);
    ctx.fillText("♫", -52, -82);
  } else if (role === "fisherman") {
    ctx.strokeStyle = "#8a6a3d"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(24, -60); ctx.lineTo(52, -108); ctx.stroke();
    ctx.strokeStyle = "rgba(240,240,230,.85)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(52, -108); ctx.quadraticCurveTo(58, -84, 54, -66); ctx.stroke();
    drawSymbol(ctx, "fish", 54, -58, 11, "#74c0e8");
    ctx.fillStyle = "#5e8a6e";
    ctx.beginPath(); ctx.roundRect(-52, -34, 30, 32, 5); ctx.fill();
    drawSymbol(ctx, "fish", -37, -18, 8, "#ffffff");
  } else if (role === "painter") {
    ctx.strokeStyle = "#6e4526"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(30, -74); ctx.lineTo(20, 0);
    ctx.moveTo(30, -74); ctx.lineTo(48, 0);
    ctx.moveTo(30, -74); ctx.lineTo(34, 0);
    ctx.stroke();
    ctx.fillStyle = "#fff7e8";
    ctx.beginPath(); ctx.roundRect(8, -96, 46, 38, 4); ctx.fill();
    ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#7fb2e5"; ctx.fillRect(12, -92, 38, 16);
    ctx.fillStyle = "#ffd43b";
    ctx.beginPath(); ctx.arc(40, -86, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e7ba6"; ctx.fillRect(12, -76, 38, 9);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(24, -76); ctx.lineTo(34, -76); ctx.lineTo(29, -86);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#57b368"; ctx.fillRect(12, -67, 38, 5);
    ctx.fillStyle = "#e8c96a";
    ctx.beginPath(); ctx.ellipse(-34, -52, 15, 11, 0.3, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#e03131", "#1971c2", "#ffd43b", "#2f9e44"][i];
      ctx.beginPath(); ctx.arc(-42 + i * 6, -56 + (i % 2) * 7, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (role === "lanternKeeper") {
    ctx.strokeStyle = "#6e4526"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(34, -118); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(34, -118); ctx.lineTo(54, -112); ctx.stroke();
    const glow = ctx.createRadialGradient(54, -92, 3, 54, -92, 34);
    glow.addColorStop(0, "rgba(255,214,140,.7)");
    glow.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(18, -128, 72, 72);
    shade(ctx, 54, -92, 16, "#ff8787");
    ctx.fillStyle = "#7a4a2b";
    ctx.fillRect(47, -110, 14, 5);
    ctx.fillRect(47, -79, 14, 5);
  } else if (role === "sailor") {
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-34, -52, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-34, -52, 8.4, 0, Math.PI * 2); ctx.stroke();
  } else if (role === "captain") {
    ctx.save();
    ctx.translate(30, -84); ctx.rotate(-0.24);
    ctx.fillStyle = "#c9973f";
    ctx.beginPath(); ctx.roundRect(-4, -6, 40, 12, 5); ctx.fill();
    ctx.fillStyle = "#8a6420";
    ctx.fillRect(28, -7.4, 9, 14.8);
    ctx.fillStyle = "#bfe3f5";
    ctx.beginPath(); ctx.ellipse(37, 0, 3, 6.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  void cloth;
}

function drawAnimal(ctx, member) {
  const cat = member.role === "cat";
  const fur = cat ? "#f2a65a" : "#b08968";
  ctx.fillStyle = "rgba(30,18,50,.3)";
  ctx.beginPath(); ctx.ellipse(0, 3, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = fur; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-26, -26);
  ctx.quadraticCurveTo(-46, -44, -38, cat ? -66 : -52);
  ctx.stroke();
  if (cat) {
    ctx.strokeStyle = "#d97f36"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-42, -56); ctx.lineTo(-38, -66); ctx.stroke();
  }
  for (const dx of [-18, 16]) {
    limb(ctx, dx, -22, dx, -4, 11, fur);
    ctx.fillStyle = "#fff7e8";
    ctx.beginPath(); ctx.ellipse(dx + 3, -3, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  shade(ctx, 0, -34, 27, fur);
  ctx.save();
  ctx.translate(0, -34); ctx.scale(1.18, 0.82);
  shade(ctx, 0, 0, 27, fur);
  ctx.restore();
  if (cat) {
    ctx.strokeStyle = "#d97f36"; ctx.lineWidth = 4;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(dx, -58); ctx.lineTo(dx + 3, -44); ctx.stroke();
    }
  }
  shade(ctx, 30, -52, 19, fur);
  if (cat) {
    ctx.fillStyle = fur;
    for (const dx of [18, 42]) {
      ctx.beginPath();
      ctx.moveTo(dx - 7, -64); ctx.lineTo(dx, -82); ctx.lineTo(dx + 8, -63);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f7c8d8";
      ctx.beginPath();
      ctx.moveTo(dx - 3.4, -65); ctx.lineTo(dx, -75); ctx.lineTo(dx + 4, -64);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = fur;
    }
  } else {
    ctx.fillStyle = "#8a6a4a";
    ctx.beginPath(); ctx.ellipse(18, -58, 9, 17, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8dcc8";
    ctx.beginPath(); ctx.ellipse(44, -44, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
    shade(ctx, 54, -47, 5, "#3a2410");
    ctx.fillStyle = "#e03131";
    ctx.fillRect(16, -40, 26, 7);
    shade(ctx, 29, -30, 5, "#ffd43b");
  }
  ctx.fillStyle = "#2b1a10";
  ctx.beginPath(); ctx.ellipse(36, -56, 2.8, 4, 0, 0, Math.PI * 2); ctx.fill();
  if (cat) {
    ctx.fillStyle = "#e56b8c";
    ctx.beginPath(); ctx.ellipse(47, -48, 3.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,20,.7)"; ctx.lineWidth = 1.6;
    for (const dy of [-3, 1, 5]) {
      ctx.beginPath(); ctx.moveTo(44, -48 + dy * 0.4); ctx.lineTo(60, -50 + dy); ctx.stroke();
    }
  }
}

const KID_ROLES = new Set(["balloonKid", "pinwheelKid"]);

export function drawCharacter(ctx, scene, side, member) {
  ctx.save();
  ctx.translate(member.x, member.y);
  ctx.scale(member.s, member.s);
  if (member.role === "cat" || member.role === "dog") {
    drawAnimal(ctx, member);
    ctx.restore();
    return;
  }
  seedStash = member.clothSeed;
  const cloth = CLOTH[member.clothSeed % CLOTH.length];
  const kid = KID_ROLES.has(member.role);
  ctx.fillStyle = "rgba(30,18,50,.32)";
  ctx.beginPath(); ctx.ellipse(0, 4, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  // legs and shoes
  const trousers = member.role === "sailor" ? "#e8eef4" : cloth[1];
  limb(ctx, -11, -34, -13, -8, 15, trousers);
  limb(ctx, 11, -34, 14, -8, 15, trousers);
  for (const dx of [-14, 15]) {
    ctx.fillStyle = "#3a2410";
    ctx.beginPath(); ctx.ellipse(dx + 3, -4, 13, 6.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // rounded body with soft top light
  const bodyGrad = ctx.createLinearGradient(0, -84, 0, -26);
  bodyGrad.addColorStop(0, cloth[0]);
  bodyGrad.addColorStop(1, "rgba(0,0,0,.22)");
  ctx.fillStyle = cloth[0];
  ctx.beginPath();
  ctx.moveTo(-25, -30);
  ctx.quadraticCurveTo(-31, -74, -16, -82);
  ctx.quadraticCurveTo(0, -88, 16, -82);
  ctx.quadraticCurveTo(31, -74, 25, -30);
  ctx.quadraticCurveTo(0, -22, -25, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = bodyGrad;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(-25, -30);
  ctx.quadraticCurveTo(-31, -74, -16, -82);
  ctx.quadraticCurveTo(0, -88, 16, -82);
  ctx.quadraticCurveTo(31, -74, 25, -30);
  ctx.quadraticCurveTo(0, -22, -25, -30);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  if (member.role === "sailor") {
    ctx.strokeStyle = "#1971c2"; ctx.lineWidth = 5;
    for (const y of [-68, -54, -40]) {
      ctx.beginPath(); ctx.moveTo(-24, y); ctx.quadraticCurveTo(0, y + 6, 24, y); ctx.stroke();
    }
  }
  if (member.role === "flowerSeller" || member.role === "chef" || member.role === "baker") {
    ctx.fillStyle = "#fff7e8";
    ctx.beginPath();
    ctx.moveTo(-15, -76); ctx.lineTo(15, -76); ctx.lineTo(19, -30); ctx.quadraticCurveTo(0, -24, -19, -30);
    ctx.closePath(); ctx.fill();
  }
  if (member.role === "captain") {
    ctx.fillStyle = "#ffd43b";
    for (const y of [-66, -52, -38]) {
      ctx.beginPath(); ctx.arc(0, y, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(40,22,8,.85)";
  ctx.fillRect(-24, -36, 48, 7);
  ctx.fillStyle = "#ffd43b";
  ctx.beginPath(); ctx.roundRect(-6, -37.4, 12, 9.6, 2.4); ctx.fill();
  // arms in role poses (never a stiff T-pose)
  const armColour = cloth[0];
  const poses = {
    balloonKid: [[-24, -72, -38, -44], [24, -72, 26, -64]],
    pinwheelKid: [[-24, -72, -36, -48], [24, -72, 27, -60]],
    chef: [[-24, -72, -38, -50], [24, -72, 30, -58]],
    baker: [[-24, -72, -38, -50], [24, -72, 30, -58]],
    granny: [[-24, -72, -34, -46], [24, -72, 30, -44]],
    flowerSeller: [[-24, -72, -34, -40], [24, -72, 38, -52]],
    sailor: [[-24, -72, -33, -54], [24, -72, 40, -66]],
    fisherman: [[-24, -72, -36, -44], [24, -72, 26, -60]],
    musician: [[-24, -72, -8, -52], [24, -72, 34, -62]],
    painter: [[-24, -72, -32, -54], [24, -72, 36, -66]],
    lanternKeeper: [[-24, -72, -36, -46], [24, -72, 28, -52]],
    captain: [[-24, -72, -38, -44], [24, -72, 28, -82]],
  };
  const pose = poses[member.role] || [[-24, -72, -36, -46], [24, -72, 36, -46]];
  for (const [x0, y0, x1, y1] of pose) {
    limb(ctx, x0, y0, x1, y1, 13, armColour);
    shade(ctx, x1, y1, 7.4, member.skin);
  }
  // head, face, hat or hair
  const headY = kid ? -94 : -98, headR = kid ? 24 : 21;
  shade(ctx, 0, headY, headR, member.skin);
  drawFace(ctx, member, headY, headR);
  drawHat(ctx, member.role, headY, headR, cloth);
  // scarves carry two of the differences
  if (member.role === "chef" || member.role === "granny") {
    const colour = differenceValue(scene, member.role === "chef" ? "chefScarf" : "grannyScarf", side);
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(0, -76, 17, 8.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(6, -74, 11, 24, 5); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2;
    for (const dy of [-66, -58]) {
      ctx.beginPath(); ctx.moveTo(7, dy); ctx.lineTo(16, dy); ctx.stroke();
    }
  }
  drawProp(ctx, scene, side, member, cloth);
  ctx.restore();
}

export function drawCast(ctx, scene, side) {
  const ordered = scene.layout.cast.slice().sort((a, b) => a.y - b.y);
  for (const member of ordered) drawCharacter(ctx, scene, side, member);
}
