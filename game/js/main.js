// Lantern Harbor boot: wires state, rendering, input, HUD and gallery
// together and runs the frame loop. Query parameters (?scene=1&found=5&
// mode=timed&view=gallery) set up a starting position, which is also how
// the entry screenshots were staged.

import {
  createGame, currentScene, currentMode, startScene, setMode,
  registerClick, useHint, tickGame, remainingCount, formatClock, MODES,
} from "./game-state.js";
import { drawPanel } from "./render-scene.js";
import { allDifferences } from "./difference-data.js";
import { attachPanelInput, attachKeyboard } from "./input-controls.js";
import { positionZoomLens, drawZoomLens } from "./hint-zoom.js";
import { buildGallery } from "./gallery.js";
import {
  playFindSound, playMissSound, playHintSound, playWinSound, playClickSound,
} from "./audio-feedback.js";

const el = (id) => document.getElementById(id);
const game = createGame();
const canvases = [el("panelLeft"), el("panelRight")];
const contexts = canvases.map((c) => c.getContext("2d"));
let galleryOpen = false;

function syncHud() {
  const scene = currentScene(game);
  const mode = currentMode(game);
  el("sceneLabel").textContent =
    `Scene ${scene.id} of 24 · ${scene.name} · ${scene.tier}`;
  el("leftCount").textContent = `${remainingCount(game)} LEFT`;
  el("foundCount").textContent = `${game.found.size} of 12 found`;
  const dots = el("progressDots");
  if (dots.childElementCount !== 12) {
    dots.innerHTML = Array.from({ length: 12 }, () => "<i></i>").join("");
  }
  [...dots.children].forEach((dot, i) => dot.classList.toggle("on", i < game.found.size));
  el("scoreLabel").textContent = `Score ${game.score} · Streak ×${game.streak}`;
  el("messageLabel").textContent = game.message;
  el("modeBtn").textContent = `Mode: ${mode.name}`;
  el("hintBtn").textContent = mode.id === "nohint" ? "Hint: off" : `Hint ×${game.hintsLeft}`;
  el("hintBtn").disabled = game.hintsLeft <= 0;
  el("zoomBtn").classList.toggle("active", game.zoomOn);
  el("pauseBtn").textContent = game.paused ? "Resume" : "Pause";
  el("pauseOverlay").hidden = !game.paused;
  if (mode.seconds > 0) {
    el("timerLabel").textContent = formatClock(game.secondsLeft);
    const frac = Math.max(0, game.secondsLeft / mode.seconds);
    const fill = el("timerFill");
    fill.style.width = `${frac * 100}%`;
    fill.className = frac < 0.18 ? "danger" : frac < 0.4 ? "warn" : "";
    fill.id = "timerFill";
  } else {
    el("timerLabel").textContent = formatClock(game.elapsed);
    el("timerFill").style.width = "100%";
    el("timerFill").className = "";
  }
  const win = el("winOverlay");
  win.hidden = !game.won;
  if (game.won) {
    el("winTitle").textContent = game.sceneIndex === 23 ? "Harbor Master!" : "Scene Complete!";
    el("winStats").textContent =
      `12 of 12 found · ${game.missCount} misses · score ${game.score}`;
    const stars = game.stars.get(game.sceneIndex) || 1;
    el("winStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  }
}

function render(now) {
  const scene = currentScene(game);
  const view = {
    found: game.found, hintId: game.hintId,
    misses: game.misses, confetti: game.confetti,
  };
  drawPanel(contexts[0], scene, 0, view, now);
  drawPanel(contexts[1], scene, 1, view, now);
}

const handlers = {
  onPanelClick(side, x, y) {
    const result = registerClick(game, side, x, y, performance.now());
    if (result === "found") {
      playFindSound(game.streak);
      if (game.won) playWinSound();
    } else if (result === "miss") {
      playMissSound();
    }
    syncHud();
  },
  onPanelHover(side, x, y, clientX, clientY) {
    const lens = el("zoomLens");
    if (!game.zoomOn) { lens.hidden = true; return; }
    lens.hidden = false;
    positionZoomLens(lens, el("panels"), clientX, clientY);
    drawZoomLens(lens, canvases[side], x, y);
  },
  onPanelLeave() { el("zoomLens").hidden = true; },
  onHint() {
    if (useHint(game, performance.now())) playHintSound();
    syncHud();
  },
  onZoomToggle() {
    game.zoomOn = !game.zoomOn;
    if (!game.zoomOn) el("zoomLens").hidden = true;
    game.message = game.zoomOn ? "Zoom lens on — hover a picture" : "Zoom lens off";
    syncHud();
  },
  onNext() {
    playClickSound();
    startScene(game, game.sceneIndex + 1);
    syncHud();
  },
  onGalleryToggle() { toggleGallery(!galleryOpen); },
  onPauseToggle() {
    if (currentMode(game).seconds > 0 || game.paused) {
      game.paused = !game.paused;
      game.message = game.paused ? "Paused" : "Back to the hunt!";
    } else {
      game.message = "Pause works in Timed and Marathon modes";
    }
    syncHud();
  },
  onRestart() {
    startScene(game, game.sceneIndex);
    syncHud();
  },
  onEscape() {
    if (galleryOpen) toggleGallery(false);
    else if (game.zoomOn) handlers.onZoomToggle();
  },
  onMode(index) {
    setMode(game, index);
    syncHud();
  },
};

function toggleGallery(open) {
  galleryOpen = open;
  el("gallery").hidden = !open;
  if (open) {
    buildGallery(el("galleryGrid"), game, (index) => {
      startScene(game, index);
      toggleGallery(false);
      syncHud();
    });
  }
}

function applyQuerySetup() {
  const params = new URLSearchParams(location.search);
  const modeId = params.get("mode");
  const modeIndex = MODES.findIndex((m) => m.id === modeId);
  if (modeIndex >= 0) game.modeIndex = modeIndex;
  const sceneParam = Number(params.get("scene") || 1);
  startScene(game, Number.isFinite(sceneParam) ? sceneParam - 1 : 0);
  const foundParam = Math.max(0, Math.min(12, Number(params.get("found") || 0)));
  if (foundParam > 0) {
    const diffs = allDifferences(currentScene(game));
    const spreadOrder = [0, 1, 2, 10, 6, 4, 3, 5, 7, 8, 9, 11];
    for (let i = 0; i < foundParam; i++) {
      const diff = diffs[spreadOrder[i]];
      registerClick(game, i % 2, diff.x, diff.y, performance.now());
    }
  }
  const timeParam = Number(params.get("time"));
  if (Number.isFinite(timeParam) && timeParam > 0 && currentMode(game).seconds > 0) {
    game.secondsLeft = Math.min(currentMode(game).seconds, timeParam);
  }
  if (params.get("hint") === "1") useHint(game, performance.now());
  if (params.get("view") === "gallery") toggleGallery(true);
  game.message = remainingCount(game) === 0
    ? game.message
    : `Find the ${remainingCount(game)} remaining differences!`;
}

attachPanelInput(canvases[0], 0, handlers);
attachPanelInput(canvases[1], 1, handlers);
attachKeyboard(handlers);
el("modeBtn").addEventListener("click", () => handlers.onMode((game.modeIndex + 1) % MODES.length));
el("hintBtn").addEventListener("click", handlers.onHint);
el("zoomBtn").addEventListener("click", handlers.onZoomToggle);
el("galleryBtn").addEventListener("click", handlers.onGalleryToggle);
el("galleryCloseBtn").addEventListener("click", () => toggleGallery(false));
el("pauseBtn").addEventListener("click", handlers.onPauseToggle);
el("nextBtn").addEventListener("click", handlers.onNext);
el("winNextBtn").addEventListener("click", handlers.onNext);

applyQuerySetup();
syncHud();

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  tickGame(game, dt, now);
  render(now);
  if ((currentMode(game).seconds > 0 && !game.won && !game.lost) || game.won || game.lost) syncHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handle for automated playtests: the same state and handlers a player uses.
window.__lantern = { game, handlers, startScene, setMode, registerClick, useHint, allDifferences, currentScene };
