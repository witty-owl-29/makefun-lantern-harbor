// The 12 difference slots every scene carries. The left panel always shows
// the first value, the right panel the second; higher tiers shrink the gap
// between the pair so Expert scenes hide their changes by design.

import { castMember } from "./scene-data.js";

export const LANTERN_STRINGS = [
  { x0: -12, y0: 64, x1: 628, y1: 44, sag: 48, count: 9 },
  { x0: -12, y0: 126, x1: 628, y1: 104, sag: 42, count: 8 },
  { x0: -12, y0: 184, x1: 628, y1: 168, sag: 34, count: 7 },
];

export function lanternPoint(scene, stringIndex, t) {
  const s = LANTERN_STRINGS[stringIndex];
  const x = s.x0 + (s.x1 - s.x0) * t;
  const y = s.y0 + (s.y1 - s.y0) * t + Math.sin(t * Math.PI) * s.sag;
  return { x, y };
}

const COLOR_PAIRS = {
  balloon: { Easy: ["#ff5252", "#4dabf7"], Medium: ["#ff8787", "#ffa94d"], Hard: ["#e8590c", "#d9480f"], Expert: ["#f08c00", "#e67700"] },
  chefScarf: { Easy: ["#e03131", "#1971c2"], Medium: ["#e8590c", "#2f9e44"], Hard: ["#c2255c", "#a61e4d"], Expert: ["#862e9c", "#7048e8"] },
  grannyScarf: { Easy: ["#ffd43b", "#9775fa"], Medium: ["#69db7c", "#4dabf7"], Hard: ["#f783ac", "#e599f7"], Expert: ["#ffa8a8", "#ffc9c9"] },
  pinwheel: { Easy: ["#ff5252", "#ffd43b"], Medium: ["#4dabf7", "#69db7c"], Hard: ["#9775fa", "#748ffc"], Expert: ["#ffa94d", "#fab005"] },
  sailPatch: { Easy: ["#e8590c", null], Medium: ["#1971c2", null], Hard: ["#e8590c", "#f08c00"], Expert: ["#fff3e0", "#ffe8cc"] },
};
const COUNT_PAIRS = {
  fish: { Easy: [5, 3], Medium: [6, 4], Hard: [6, 5], Expert: [7, 6] },
  flowers: { Easy: [7, 4], Medium: [8, 6], Hard: [8, 7], Expert: [9, 8] },
  windows: { Easy: [6, 3], Medium: [6, 4], Hard: [7, 6], Expert: [8, 7] },
};
const SYMBOL_PAIRS = {
  sign: { Easy: ["fish", "star"], Medium: ["anchor", "heart"], Hard: ["star", "moon"], Expert: ["fish", "anchor"] },
  crate: { Easy: ["star", "heart"], Medium: ["fish", "moon"], Hard: ["anchor", "star"], Expert: ["heart", "star"] },
};
const CLOCK_PAIRS = {
  Easy: [4.0, 7.5], Medium: [6.0, 6.75], Hard: [3.0, 3.42], Expert: [9.0, 9.25],
};

function neckAnchor(scene, role) {
  const c = castMember(scene, role);
  return { x: c.x, y: c.y - 74 * c.s, r: 30 };
}

export const DIFFERENCE_SLOTS = [
  {
    id: "balloon", label: "Balloon colour",
    anchor: (scene) => { const c = castMember(scene, "balloonKid"); return { x: c.x + 40 * c.s, y: c.y - 132 * c.s, r: 34 }; },
    value: (scene, side) => COLOR_PAIRS.balloon[scene.tier][side],
  },
  {
    id: "lantern", label: "Missing lantern",
    anchor: (scene) => ({ ...lanternPoint(scene, 1, 4.5 / 8), r: 32 }),
    value: (scene, side) => side === 0,
  },
  {
    id: "sign", label: "Sign symbol",
    anchor: (scene) => ({ x: scene.layout.signX, y: 418, r: 34 }),
    value: (scene, side) => SYMBOL_PAIRS.sign[scene.tier][side],
  },
  {
    id: "fish", label: "Fish in the crate",
    anchor: (scene) => ({ x: scene.layout.stallLeftX + 54, y: 430, r: 36 }),
    value: (scene, side) => COUNT_PAIRS.fish[scene.tier][side],
  },
  {
    id: "chefScarf", label: "Chef's scarf",
    anchor: (scene) => neckAnchor(scene, "chef"),
    value: (scene, side) => COLOR_PAIRS.chefScarf[scene.tier][side],
  },
  {
    id: "windows", label: "Lit tower windows",
    anchor: (scene) => ({ x: scene.layout.towerX, y: 196, r: 46 }),
    value: (scene, side) => COUNT_PAIRS.windows[scene.tier][side],
  },
  {
    id: "sailPatch", label: "Sail patch",
    anchor: (scene) => ({ x: scene.layout.boatX + 26, y: 272, r: 36 }),
    value: (scene, side) => COLOR_PAIRS.sailPatch[scene.tier][side],
  },
  {
    id: "crate", label: "Crate label",
    anchor: (scene) => ({ x: scene.layout.stallRightX + 140, y: 398, r: 32 }),
    value: (scene, side) => SYMBOL_PAIRS.crate[scene.tier][side],
  },
  {
    id: "flowers", label: "Flowers in the bucket",
    anchor: (scene) => { const c = castMember(scene, "flowerSeller"); return { x: c.x - 36 * c.s, y: c.y - 44 * c.s, r: 34 }; },
    value: (scene, side) => COUNT_PAIRS.flowers[scene.tier][side],
  },
  {
    id: "grannyScarf", label: "Granny's scarf",
    anchor: (scene) => neckAnchor(scene, "granny"),
    value: (scene, side) => COLOR_PAIRS.grannyScarf[scene.tier][side],
  },
  {
    id: "clock", label: "Clock hands",
    anchor: (scene) => ({ x: scene.layout.towerX, y: 116, r: 34 }),
    value: (scene, side) => CLOCK_PAIRS[scene.tier][side],
  },
  {
    id: "pinwheel", label: "Pinwheel colour",
    anchor: (scene) => { const c = castMember(scene, "pinwheelKid"); return { x: c.x + 34 * c.s, y: c.y - 104 * c.s, r: 32 }; },
    value: (scene, side) => COLOR_PAIRS.pinwheel[scene.tier][side],
  },
];

export function differenceValue(scene, slotId, side) {
  const slot = DIFFERENCE_SLOTS.find((s) => s.id === slotId);
  return slot.value(scene, side);
}

export function allDifferences(scene) {
  return DIFFERENCE_SLOTS.map((slot) => ({ ...slot, ...slot.anchor(scene) }));
}
