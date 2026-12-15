// Game rules and state: four modes, timer, score, streaks, hints,
// misses and per-scene stars. Rendering and input live elsewhere.

import { SCENES } from "./scene-data.js";
import { allDifferences } from "./difference-data.js";

export const MODES = [
  { id: "classic", name: "Classic", seconds: 0, hints: 3 },
  { id: "timed", name: "Timed 3:00", seconds: 180, hints: 3 },
  { id: "nohint", name: "No-Hint", seconds: 0, hints: 0 },
  { id: "marathon", name: "Marathon", seconds: 600, hints: 5 },
];

export function createGame() {
  return {
    sceneIndex: 0,
    modeIndex: 0,
    found: new Set(),
    misses: [],
    hintsLeft: 3,
    hintId: null,
    hintUntil: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    missCount: 0,
    secondsLeft: 0,
    elapsed: 0,
    paused: false,
    won: false,
    lost: false,
    zoomOn: false,
    stars: new Map(),
    confetti: [],
    message: "Find all 12 differences!",
  };
}

export function currentScene(game) {
  return SCENES[game.sceneIndex];
}

export function currentMode(game) {
  return MODES[game.modeIndex];
}

export function startScene(game, sceneIndex) {
  game.sceneIndex = ((sceneIndex % SCENES.length) + SCENES.length) % SCENES.length;
  const mode = currentMode(game);
  game.found = new Set();
  game.misses = [];
  game.hintsLeft = mode.hints;
  game.hintId = null;
  game.streak = 0;
  game.missCount = 0;
  game.secondsLeft = mode.seconds;
  game.elapsed = 0;
  game.paused = false;
  game.won = false;
  game.lost = false;
  game.confetti = [];
  game.message = mode.id === "timed"
    ? "Beat the clock — 12 differences in 3:00!"
    : "Find all 12 differences!";
}

export function setMode(game, modeIndex) {
  game.modeIndex = ((modeIndex % MODES.length) + MODES.length) % MODES.length;
  const keepScore = game.score;
  startScene(game, game.sceneIndex);
  game.score = keepScore;
}

export function remainingCount(game) {
  return 12 - game.found.size;
}

// Returns "found", "already", "miss" or "ignored".
export function registerClick(game, side, x, y, now) {
  if (game.won || game.lost || game.paused) return "ignored";
  const diffs = allDifferences(currentScene(game));
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of diffs) {
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d < nearestDist) { nearestDist = d; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.r + 8) {
    if (game.found.has(nearest.id)) return "already";
    game.found.add(nearest.id);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = 100 + (game.streak - 1) * 25;
    game.score += gained;
    if (game.hintId === nearest.id) game.hintId = null;
    game.message = remainingCount(game) === 0
      ? "All 12 found!"
      : `${nearest.label} — +${gained} · ${remainingCount(game)} to go`;
    if (remainingCount(game) === 0) finishScene(game, true);
    return "found";
  }
  game.missCount += 1;
  game.streak = 0;
  game.score = Math.max(0, game.score - 40);
  if (currentMode(game).seconds > 0) game.secondsLeft = Math.max(0, game.secondsLeft - 5);
  game.misses.push({ side, x, y, at: now });
  game.message = currentMode(game).seconds > 0
    ? "Not there — −40 points, −5 seconds"
    : "Not there — −40 points";
  return "miss";
}

export function useHint(game, now) {
  if (game.won || game.lost || game.paused) return null;
  if (game.hintsLeft <= 0) {
    game.message = currentMode(game).id === "nohint"
      ? "No-Hint mode — trust your eyes!"
      : "No hints left";
    return null;
  }
  const open = allDifferences(currentScene(game)).filter((d) => !game.found.has(d.id));
  if (!open.length) return null;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hintsLeft -= 1;
  game.hintId = pick.id;
  game.hintUntil = now + 2600;
  game.score = Math.max(0, game.score - 60);
  game.message = `Hint: look near the ${pick.label.toLowerCase()}`;
  return pick;
}

export function tickGame(game, dtSeconds, now) {
  if (game.paused || game.won || game.lost) return;
  game.elapsed += dtSeconds;
  if (game.hintId && now > game.hintUntil) game.hintId = null;
  game.misses = game.misses.filter((m) => now - m.at < 1000);
  if (currentMode(game).seconds > 0) {
    game.secondsLeft -= dtSeconds;
    if (game.secondsLeft <= 0) {
      game.secondsLeft = 0;
      finishScene(game, false);
    }
  }
  stepConfetti(game, dtSeconds);
}

function finishScene(game, won) {
  game.won = won;
  game.lost = !won;
  if (won) {
    const timeBonus = currentMode(game).seconds > 0 ? Math.round(game.secondsLeft) * 2 : 0;
    game.score += 300 + timeBonus;
    const stars = game.missCount === 0 && game.hintsLeft === currentMode(game).hints ? 3
      : game.missCount <= 3 ? 2 : 1;
    const prev = game.stars.get(game.sceneIndex) || 0;
    game.stars.set(game.sceneIndex, Math.max(prev, stars));
    game.message = `Scene complete! +${300 + timeBonus} bonus`;
    launchConfetti(game);
  } else {
    game.message = "Time up! Press R to retry this scene";
  }
}

export function launchConfetti(game) {
  const colours = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#f783ac", "#ffa94d"];
  game.confetti = Array.from({ length: 130 }, (_, i) => ({
    x: Math.random() * 616,
    y: -20 - Math.random() * 260,
    w: 7 + Math.random() * 7,
    h: 4 + Math.random() * 6,
    vy: 90 + Math.random() * 130,
    vx: (Math.random() - 0.5) * 46,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 7,
    colour: colours[i % colours.length],
  }));
}

function stepConfetti(game, dt) {
  if (!game.confetti.length) return;
  for (const piece of game.confetti) {
    piece.y += piece.vy * dt;
    piece.x += piece.vx * dt;
    piece.rot += piece.vr * dt;
    if (piece.y > 680) piece.y = -24;
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
