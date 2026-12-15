// Scene catalogue: 4 harbour themes x 6 variants = 24 scenes.
// Each scene carries its own palette, seeded layout and character cast,
// so no two scenes are a plain recolour of another.

export const PANEL_W = 616;
export const PANEL_H = 648;

export const THEMES = [
  {
    id: "festival", name: "Harbor Festival",
    sky: ["#2b2a6e", "#7a3b8f", "#e86a92", "#ffb26b"],
    sun: "#ffd98a", sunY: 150, sea: ["#2e6f9e", "#1d4e79"], seaGlint: "#ffd98a",
    building: ["#4a3a75", "#5b4486", "#3c2f66", "#6a4f92"], roof: "#2c2150",
    windowLit: "#ffd98a", windowDark: "#332a5c",
    plaza: ["#8a6a9e", "#75588c"], cobble: "rgba(255,235,200,.20)",
    stallWood: "#7a4a2b", awning: ["#e8590c", "#fff3e0"],
    tree: "#2f9e6e", trunk: "#5c3a21", rain: false, leaves: false, stars: true,
  },
  {
    id: "market", name: "Dawn Fish Market",
    sky: ["#7fb2e5", "#b8d8f2", "#ffe3ba", "#fff3d6"],
    sun: "#fff2b8", sunY: 96, sea: ["#4fa3c4", "#2e7ba6"], seaGlint: "#ffffff",
    building: ["#d9a066", "#c9854e", "#e8b57e", "#b87347"], roof: "#8a4b2a",
    windowLit: "#fff7d6", windowDark: "#7a5a3d",
    plaza: ["#c9b18c", "#b39a72"], cobble: "rgba(90,60,30,.18)",
    stallWood: "#8a5a33", awning: ["#1971c2", "#ffffff"],
    tree: "#57b368", trunk: "#6b4423", rain: false, leaves: false, stars: false,
  },
  {
    id: "pier", name: "Rainy Pier",
    sky: ["#3d4a63", "#5a6b8a", "#8aa0b8", "#b8c8d8"],
    sun: "#e8eef4", sunY: 84, sea: ["#3a6076", "#274b5e"], seaGlint: "#cfe3ee",
    building: ["#54627e", "#46536e", "#626f8c", "#3d4a63"], roof: "#2e3850",
    windowLit: "#ffe9a8", windowDark: "#2c364c",
    plaza: ["#6b7686", "#59636f"], cobble: "rgba(255,255,255,.16)",
    stallWood: "#5e4630", awning: ["#0ca678", "#e6fcf5"],
    tree: "#3d7a5c", trunk: "#4a3520", rain: true, leaves: false, stars: false,
  },
  {
    id: "fair", name: "Autumn Fair",
    sky: ["#5b3a8f", "#a04e7a", "#e8845c", "#ffc46b"],
    sun: "#ffe3a8", sunY: 132, sea: ["#3a6b8f", "#274e6e"], seaGlint: "#ffc46b",
    building: ["#7a4a5e", "#8f5a4a", "#663d54", "#9e6a4a"], roof: "#4a2c3d",
    windowLit: "#ffd98a", windowDark: "#4a2c44",
    plaza: ["#9e7a5c", "#86644a"], cobble: "rgba(255,230,190,.20)",
    stallWood: "#6e4526", awning: ["#d9480f", "#ffe8cc"],
    tree: "#e8842c", trunk: "#5c3a21", rain: false, leaves: true, stars: false,
  },
];

const VARIANT_NAMES = ["First Lights", "Market Rush", "Golden Hour", "Lantern Parade", "Harbor Breeze", "Festival Finale"];
const TIERS = ["Easy", "Easy", "Medium", "Medium", "Hard", "Expert"];

// Character roles; the first six carry difference anchors, the rest fill the plaza.
export const ANCHOR_ROLES = ["balloonKid", "chef", "granny", "pinwheelKid", "flowerSeller", "sailor"];
export const CROWD_ROLES = ["fisherman", "musician", "painter", "lanternKeeper", "cat", "dog", "baker", "captain"];

export function makeRng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Fixed plaza slots (x, groundY, scale). Anchor roles keep their slots so
// difference anchors always land on the drawn character; crowd permutes.
const SLOTS = [
  { x: 96,  y: 612, s: 1.06 }, { x: 196, y: 626, s: 1.14 }, { x: 306, y: 616, s: 1.10 },
  { x: 420, y: 628, s: 1.16 }, { x: 516, y: 610, s: 1.05 }, { x: 566, y: 560, s: 0.92 },
  { x: 52,  y: 548, s: 0.88 }, { x: 150, y: 536, s: 0.86 }, { x: 252, y: 548, s: 0.90 },
  { x: 356, y: 534, s: 0.85 }, { x: 456, y: 546, s: 0.89 }, { x: 548, y: 500, s: 0.78 },
  { x: 66,  y: 492, s: 0.76 }, { x: 330, y: 492, s: 0.74 },
];

function buildLayout(sceneIndex, rng) {
  const jitter = (amt) => (rng() - 0.5) * 2 * amt;
  const crowd = shuffled(CROWD_ROLES, rng);
  const cast = SLOTS.map((slot, i) => ({
    role: i < ANCHOR_ROLES.length ? ANCHOR_ROLES[i] : crowd[i - ANCHOR_ROLES.length],
    x: slot.x + (i < ANCHOR_ROLES.length ? jitter(6) : jitter(14)),
    y: slot.y + jitter(4),
    s: slot.s * (0.96 + rng() * 0.08),
    flip: rng() > 0.5 ? -1 : 1,
    skin: ["#f2c49b", "#e0a878", "#c68642", "#8d5524"][Math.floor(rng() * 4)],
    clothSeed: Math.floor(rng() * 6),
  }));
  const buildings = [];
  let bx = -14;
  while (bx < PANEL_W + 10) {
    const w = 58 + rng() * 46;
    buildings.push({ x: bx, w, h: 92 + rng() * 96, tone: Math.floor(rng() * 4), seed: rng() });
    bx += w + 4 + rng() * 8;
  }
  return {
    cast,
    buildings,
    towerX: 492 + jitter(26),
    boatX: 262 + jitter(52),
    stallLeftX: 26 + jitter(10),
    stallRightX: 428 + jitter(10),
    treeLeftX: 34 + jitter(8),
    treeRightX: 574 + jitter(8),
    signX: 300 + jitter(30),
    lanternPhase: rng() * Math.PI,
    goodsSeed: Math.floor(rng() * 1000),
  };
}

export function buildScene(index) {
  const theme = THEMES[Math.floor(index / 6)];
  const variant = index % 6;
  const rng = makeRng(1000 + index * 77);
  return {
    id: index + 1,
    name: `${theme.name} — ${VARIANT_NAMES[variant]}`,
    theme,
    variant,
    tier: TIERS[variant],
    layout: buildLayout(index, rng),
  };
}

export const SCENES = Array.from({ length: 24 }, (_, i) => buildScene(i));

export function castMember(scene, role) {
  return scene.layout.cast.find((c) => c.role === role);
}
