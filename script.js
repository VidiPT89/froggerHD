/* ==================== i18n ==================== */
const TRANSLATIONS = {
  pt: {
    introTitle: "Frogger HD",
    introText: "Um remake moderno do clássico arcade de 1981. Atravessa a estrada, cruza o rio e enche as casas de nenúfares antes que o relógio chegue a zero.",
    introSkipBtn: "Saltar",
    eyebrow: "TRAVESSIA CLÁSSICA",
    title1: "Salta. Foge.",
    title2: "Chega a casa.",
    tagline: "Atravessa a estrada, apanha boleia em troncos e tartarugas para cruzar o rio, e enche as cinco casas de nenúfares antes que o tempo se esgote. Cada nível é mais rápido que o anterior.",
    diffEasy: "Fácil",
    diffEasyMeta: "5 vidas",
    diffNormal: "Normal",
    diffNormalMeta: "4 vidas",
    diffHard: "Difícil",
    diffHardMeta: "3 vidas",
    scoreLabel: "Pontos",
    levelLabel: "Nível",
    livesLabel: "Vidas",
    bestLabel: "Melhor",
    timeLabel: "TEMPO",
    pressStartKicker: "TOCA OU PRIME",
    pressStart: "ESPAÇO PARA SALTAR",
    pausedTitle: "PAUSA",
    pausedSub: "Prime P ou toca para retomar",
    controlsHint: "⌨️ Setas ou WASD para saltar · P para pausar",
    consoleHint: "💡 Dica: abre a consola do navegador para veres pistas de desenvolvimento.",
    footerBy: "Desenvolvido por",
    playAgainBtn: "Jogar Novamente",
    closeBtn: "Fechar",
    levelClear: (n) => `NÍVEL ${n} CONCLUÍDO`,
    levelIncoming: (n) => `NÍVEL ${n}`,
    homeToast: "CASA!",
    squashToast: "ESMAGADO!",
    drownToast: "AFOGADO!",
    timeoutToast: "TEMPO ESGOTADO!",
    extraLifeToast: "🎉 VIDA EXTRA!",
    loseTitle: "Fim de Jogo",
    textGameOver: (lvl) => `O sapo não conseguiu chegar a casa no nível ${lvl}.`,
    statScore: "Pontos",
    statLevel: "Nível",
    statBest: "Recorde",
    newBest: "🏆 Novo recorde!",
    homeScoreToast: (n) => `+${n}`,
  },
  en: {
    introTitle: "Frogger HD",
    introText: "A modern remake of the 1981 arcade classic. Cross the road, ride the river and fill every lily-pad home before the clock hits zero.",
    introSkipBtn: "Skip",
    eyebrow: "CLASSIC CROSSING",
    title1: "Hop. Dodge.",
    title2: "Make it home.",
    tagline: "Cross the road, hitch a ride on logs and turtles across the river, and fill all five lily-pad homes before time runs out. Every level moves a little faster than the last.",
    diffEasy: "Easy",
    diffEasyMeta: "5 lives",
    diffNormal: "Normal",
    diffNormalMeta: "4 lives",
    diffHard: "Hard",
    diffHardMeta: "3 lives",
    scoreLabel: "Score",
    levelLabel: "Level",
    livesLabel: "Lives",
    bestLabel: "Best",
    timeLabel: "TIME",
    pressStartKicker: "TAP OR PRESS",
    pressStart: "SPACE TO HOP",
    pausedTitle: "PAUSED",
    pausedSub: "Press P or tap to resume",
    controlsHint: "⌨️ Arrows or WASD to hop · P to pause",
    consoleHint: "💡 Tip: open the browser console for developer hints.",
    footerBy: "Developed by",
    playAgainBtn: "Play Again",
    closeBtn: "Close",
    levelClear: (n) => `LEVEL ${n} CLEARED`,
    levelIncoming: (n) => `LEVEL ${n}`,
    homeToast: "HOME!",
    squashToast: "SQUASHED!",
    drownToast: "DROWNED!",
    timeoutToast: "TIME'S UP!",
    extraLifeToast: "🎉 EXTRA LIFE!",
    loseTitle: "Game Over",
    textGameOver: (lvl) => `The frog didn't make it home on level ${lvl}.`,
    statScore: "Score",
    statLevel: "Level",
    statBest: "Best",
    newBest: "🏆 New record!",
    homeScoreToast: (n) => `+${n}`,
  },
};

const DIFFICULTIES = {
  easy: { lives: 5, timeLimit: 28000, speedMul: 0.8, extraLifeScore: 4000 },
  normal: { lives: 4, timeLimit: 22000, speedMul: 1.0, extraLifeScore: 6000 },
  hard: { lives: 3, timeLimit: 16000, speedMul: 1.25, extraLifeScore: 8000 },
};

const STORAGE_LANG = "froggerhd:lang";
const STORAGE_SOUND = "froggerhd:sound";
const bestKey = (diff) => `froggerhd:best:${diff}`;

/* ==================== Board layout ====================
   Row 0  = home / goal (5 lily-pad slots over water)
   Row 1-5 = river lanes (logs & turtles)
   Row 6  = median (safe)
   Row 7-11 = road lanes (cars, trucks, bikes)
   Row 12 = start (safe) */
const COLS = 13;
const ROWS = 13;
const CELL = 40;
const CW = COLS * CELL;
const CH = ROWS * CELL;

const GOAL_ROW = 0;
const RIVER_ROWS = [1, 2, 3, 4, 5];
const MEDIAN_ROW = 6;
const ROAD_ROWS = [7, 8, 9, 10, 11];
const START_ROW = 12;
const HOME_SLOTS = [1, 3, 6, 9, 11];
const START_COL = 6;

const HOP_DURATION = 120;
const DEATH_ANIM_MS = 750;
const HOME_PAUSE_MS = 550;
const LEVEL_PAUSE_MS = 1600;
const INVULNERABLE_MS = 1400;

const DIVE_CYCLE = { up: 4000, warn: 1300, down: 1800 };
const DIVE_TOTAL = DIVE_CYCLE.up + DIVE_CYCLE.warn + DIVE_CYCLE.down;

/* Lane definitions: base speed in px/ms, dir +1 (rightward) / -1 (leftward) */
const LANE_DEFS = {
  1: { kind: "log", dir: 1, baseSpeed: 0.026, width: 3 * CELL, count: 3 },
  2: { kind: "turtle", dir: -1, baseSpeed: 0.034, width: 3 * CELL, count: 3, dive: true, diveOffset: 0 },
  3: { kind: "log", dir: 1, baseSpeed: 0.020, width: 4 * CELL, count: 2 },
  4: { kind: "turtle", dir: -1, baseSpeed: 0.040, width: 2 * CELL, count: 4, dive: true, diveOffset: DIVE_TOTAL / 2 },
  5: { kind: "log", dir: 1, baseSpeed: 0.052, width: 2 * CELL, count: 4 },
  7: { kind: "car", dir: 1, baseSpeed: 0.050, width: 1 * CELL, count: 3 },
  8: { kind: "truck", dir: -1, baseSpeed: 0.038, width: 2 * CELL, count: 2 },
  9: { kind: "car", dir: 1, baseSpeed: 0.065, width: 1 * CELL, count: 4 },
  10: { kind: "bike", dir: -1, baseSpeed: 0.046, width: 0.6 * CELL, count: 5 },
  11: { kind: "car", dir: 1, baseSpeed: 0.080, width: 1 * CELL, count: 3 },
};

const VEHICLE_COLORS = {
  car: ["#ff5f6d", "#4fc3ff", "#ffce54", "#b78bff"],
  truck: ["#ffb347"],
  bike: ["#ff8fd0", "#7ad9ff"],
};

/* ==================== DOM refs ==================== */
const el = (id) => document.getElementById(id);
const canvas = el("game-canvas");
const ctx = canvas.getContext("2d");

const scoreValueEl = el("score-value");
const levelValueEl = el("level-value");
const bestValueEl = el("best-value");
const livesTrack = el("lives-track");
const timerFillEl = el("timer-fill");
const startOverlay = el("start-overlay");
const pauseOverlay = el("pause-overlay");
const waveToast = el("wave-toast");
const gameCard = el("game-card");
const modalOverlay = el("modal-overlay");
const modalIcon = el("modal-icon");
const modalTitle = el("modal-title");
const modalText = el("modal-text");
const modalStats = el("modal-stats");

/* ==================== State ==================== */
const state = {
  lang: localStorage.getItem(STORAGE_LANG) || (navigator.language?.startsWith("pt") ? "pt" : "en"),
  soundOn: localStorage.getItem(STORAGE_SOUND) !== "off",
  difficulty: "normal",
  score: 0,
  level: 1,
  lives: 3,
  timeLeft: 0,
  bestRow: START_ROW,
  running: false,
  paused: false,
  over: false,
  transitioning: false,
  invulnerableTimer: 0,
  extraLifeThreshold: 0,
  hop: null,
  queuedMove: null,
  lastWarnTick: -1,
};

function t(key, ...args) {
  const value = TRANSLATIONS[state.lang][key];
  return typeof value === "function" ? value(...args) : value;
}

function applyTranslations() {
  document.documentElement.lang = state.lang === "pt" ? "pt-PT" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    const value = TRANSLATIONS[state.lang][key];
    if (typeof value === "string") node.textContent = value;
  });
  el("lang-label").textContent = state.lang.toUpperCase();
  el("lang-flag").textContent = state.lang === "pt" ? "🇵🇹" : "🇬🇧";
  updateBestDisplay();
}

function setLang(lang) {
  state.lang = lang;
  localStorage.setItem(STORAGE_LANG, lang);
  applyTranslations();
}

el("lang-toggle").addEventListener("click", () => {
  setLang(state.lang === "pt" ? "en" : "pt");
  playTone(520, 0.05);
});

/* ==================== Sound ==================== */
let audioCtx = null;
function ensureAudio() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playTone(freq, duration, type = "square", gainValue = 0.05, delay = 0) {
  if (!state.soundOn) return;
  try {
    const ac = ensureAudio();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainValue;
    osc.connect(gain).connect(ac.destination);
    const startAt = ac.currentTime + delay;
    osc.start(startAt);
    gain.gain.setValueAtTime(gainValue, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.stop(startAt + duration + 0.02);
  } catch (e) {
    /* audio unsupported */
  }
}

function playSequence(notes) {
  notes.forEach(([freq, delay, duration, type, gain]) => {
    playTone(freq, duration || 0.15, type || "square", gain || 0.05, delay / 1000);
  });
}

el("sound-toggle").addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  localStorage.setItem(STORAGE_SOUND, state.soundOn ? "on" : "off");
  el("sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
  if (state.soundOn) playTone(440, 0.08);
});

function playHop() { playTone(480, 0.04, "square", 0.045); }
function playBump() { playTone(180, 0.05, "square", 0.04); }
function playSplash() { playSequence([[420, 0, 0.08, "sine"], [280, 60, 0.1, "sine"], [160, 140, 0.18, "sine"]]); }
function playSquash() { playSequence([[220, 0, 0.12, "sawtooth"], [140, 90, 0.16, "sawtooth"], [80, 180, 0.22, "sawtooth"]]); }
function playHomeChime() { playSequence([[523, 0, 0.09], [659, 70, 0.09], [784, 140, 0.16]]); }
function playLevelFanfare() { playSequence([[523, 0], [659, 110], [784, 220], [1047, 360, 0.3]]); }
function playExtraLifeChime() { playSequence([[660, 0, 0.1], [880, 90, 0.1], [1100, 180, 0.18]]); }
function playTimeWarning() { playTone(880, 0.05, "square", 0.045); }
function playGameOverSequence() { playSequence([[300, 0, 0.14, "sawtooth"], [230, 140, 0.16, "sawtooth"], [170, 300, 0.2, "sawtooth"], [110, 480, 0.4, "sawtooth"]]); }

/* ==================== Difficulty picker ==================== */
document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".diff-btn").forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-checked", "true");
    newGame(btn.dataset.diff);
    playTone(360, 0.08);
  });
});

/* ==================== Entities ==================== */
let cfg = DIFFICULTIES.normal;
let frog;
let lanes = {};
let particles = [];

function makeFrog() {
  return {
    col: START_COL, row: START_ROW,
    x: START_COL * CELL, y: START_ROW * CELL,
    dir: { x: 0, y: -1 },
    squash: 0,
  };
}

function levelSpeedMul() {
  return Math.min(1.7, 1 + (state.level - 1) * 0.08);
}

function buildLanes() {
  const mul = cfg.speedMul * levelSpeedMul();
  lanes = {};
  Object.keys(LANE_DEFS).forEach((rowKey) => {
    const row = Number(rowKey);
    const def = LANE_DEFS[row];
    const speed = def.baseSpeed * mul;
    const spacing = CW / def.count;
    const obstacles = [];
    for (let i = 0; i < def.count; i++) {
      const startX = i * spacing + (Math.random() * spacing * 0.3);
      obstacles.push({
        x: startX,
        width: def.width,
        color: randomColorFor(def.kind),
      });
    }
    lanes[row] = {
      def,
      speed,
      vx: def.dir * speed,
      period: spacing * def.count,
      obstacles,
    };
  });
}

function randomColorFor(kind) {
  const palette = VEHICLE_COLORS[kind];
  if (!palette) return null;
  return palette[Math.floor(Math.random() * palette.length)];
}

function updateObstacles(dt) {
  Object.values(lanes).forEach((lane) => {
    lane.obstacles.forEach((o) => {
      o.x += lane.vx * dt;
      if (lane.vx > 0 && o.x > CW) o.x -= lane.period;
      if (lane.vx < 0 && o.x + o.width < 0) o.x += lane.period;
    });
  });
}

function turtleDiveState(row) {
  const def = LANE_DEFS[row];
  if (!def.dive) return { submerged: false, warn: false };
  const now = performance.now();
  const phase = (now + def.diveOffset) % DIVE_TOTAL;
  if (phase < DIVE_CYCLE.up) return { submerged: false, warn: false };
  if (phase < DIVE_CYCLE.up + DIVE_CYCLE.warn) return { submerged: false, warn: true };
  return { submerged: true, warn: false };
}

/* ==================== Movement ==================== */
function currentFrogCol() {
  return Math.round(frog.x / CELL);
}

function requestHop(dx, dy) {
  if (introOpen) return;
  if (!state.running || state.over) { tryStart(); return; }
  if (state.paused) return;
  if (state.transitioning) return;
  if (state.hop) { state.queuedMove = { dx, dy }; return; }
  doHop(dx, dy);
}

function doHop(dx, dy) {
  const fromCol = currentFrogCol();
  const fromRow = frog.row;
  const toCol = fromCol + dx;
  const toRow = fromRow + dy;
  if (toCol < 0 || toCol >= COLS || toRow < 0 || toRow >= ROWS) { playBump(); return; }
  if (toRow === GOAL_ROW) {
    const slotIdx = HOME_SLOTS.indexOf(toCol);
    if (slotIdx !== -1 && state.slots[slotIdx]) { playBump(); return; }
  }
  state.hop = { fromCol, fromRow, toCol, toRow, t: 0, dur: HOP_DURATION };
  if (dx || dy) frog.dir = { x: dx, y: dy };
  playHop();
}

function finishHop() {
  const h = state.hop;
  frog.col = h.toCol;
  frog.row = h.toRow;
  frog.x = h.toCol * CELL;
  frog.y = h.toRow * CELL;
  state.hop = null;
  resolveLanding(h.toCol, h.toRow);
  if (!state.hop && !state.transitioning && state.queuedMove) {
    const m = state.queuedMove;
    state.queuedMove = null;
    doHop(m.dx, m.dy);
  } else {
    state.queuedMove = null;
  }
}

function resolveLanding(col, row) {
  if (row < state.bestRow) {
    state.bestRow = row;
    state.score += 10;
    updateScoreUI();
    checkExtraLife();
  }
  if (row === GOAL_ROW) {
    const slotIdx = HOME_SLOTS.indexOf(col);
    if (slotIdx === -1 || state.slots[slotIdx]) {
      die("drown");
      return;
    }
    state.slots[slotIdx] = true;
    renderSlotsUI();
    const timeBonus = Math.round(state.timeLeft / 100);
    state.score += 50 + timeBonus;
    updateScoreUI();
    flashToast(`${t("homeToast")} ${t("homeScoreToast", 50 + timeBonus)}`);
    playHomeChime();
    checkExtraLife();
    spawnExplosion(col * CELL + CELL / 2, row * CELL + CELL / 2, "#b9ff8a", 16);
    state.transitioning = true;
    const allFilled = state.slots.every(Boolean);
    setTimeout(() => {
      if (allFilled) {
        levelComplete();
      } else {
        respawnFrog();
        state.transitioning = false;
      }
    }, HOME_PAUSE_MS);
  }
}

/* ==================== Life / death ==================== */
function die(reason) {
  if (state.transitioning) return;
  state.transitioning = true;
  state.queuedMove = null;
  const color = reason === "squash" ? "#ff5f6d" : "#8fd7ff";
  spawnExplosion(frog.x + CELL / 2, frog.y + CELL / 2, color, 20);
  gameCard.classList.add("shake");
  setTimeout(() => gameCard.classList.remove("shake"), 400);
  if (reason === "squash" || reason === "timeout") playSquash();
  else playSplash();
  const toastKey = reason === "squash" ? "squashToast" : reason === "timeout" ? "timeoutToast" : "drownToast";
  flashToast(t(toastKey));
  setTimeout(() => {
    state.lives--;
    renderLives();
    if (state.lives <= 0) {
      state.transitioning = false;
      endGame();
      return;
    }
    respawnFrog();
    state.invulnerableTimer = INVULNERABLE_MS;
    state.transitioning = false;
  }, DEATH_ANIM_MS);
}

function respawnFrog() {
  frog.col = START_COL; frog.row = START_ROW;
  frog.x = START_COL * CELL; frog.y = START_ROW * CELL;
  frog.dir = { x: 0, y: -1 };
  state.bestRow = START_ROW;
  state.hop = null;
  state.queuedMove = null;
  state.timeLeft = cfg.timeLimit;
  state.lastWarnTick = -1;
  updateTimerUI();
}

function checkExtraLife() {
  if (state.score >= state.extraLifeThreshold) {
    state.lives++;
    renderLives();
    flashToast(t("extraLifeToast"));
    playExtraLifeChime();
    state.extraLifeThreshold += cfg.extraLifeScore;
  }
}

function levelComplete() {
  flashToast(t("levelClear", state.level));
  playLevelFanfare();
  setTimeout(() => {
    state.level++;
    updateLevelUI();
    state.slots = HOME_SLOTS.map(() => false);
    renderSlotsUI();
    buildLanes();
    respawnFrog();
    state.transitioning = false;
    flashToast(t("levelIncoming", state.level));
  }, LEVEL_PAUSE_MS);
}

function endGame() {
  state.over = true;
  state.running = false;
  const best = parseInt(localStorage.getItem(bestKey(state.difficulty)) || "0", 10);
  let isNewBest = false;
  if (state.score > best) {
    localStorage.setItem(bestKey(state.difficulty), String(state.score));
    isNewBest = true;
  }
  modalIcon.textContent = "🐸";
  modalTitle.textContent = t("loseTitle");
  modalText.textContent = t("textGameOver", state.level);
  if (isNewBest) spawnConfetti();
  modalStats.innerHTML = `
    <div class="m-stat">
      <span class="m-stat-value">${state.score}</span>
      <span class="m-stat-label">${t("statScore")}</span>
    </div>
    <div class="m-stat">
      <span class="m-stat-value">${state.level}</span>
      <span class="m-stat-label">${t("statLevel")}</span>
    </div>
    <div class="m-stat">
      <span class="m-stat-value">${isNewBest ? t("newBest") : best}</span>
      <span class="m-stat-label">${t("statBest")}</span>
    </div>
  `;
  updateBestDisplay();
  openModal();
}

/* ==================== HUD ==================== */
function updateScoreUI() { scoreValueEl.textContent = String(state.score); }
function updateLevelUI() { levelValueEl.textContent = String(state.level); }

function renderLives() {
  livesTrack.innerHTML = "";
  for (let i = 0; i < state.lives; i++) {
    const span = document.createElement("span");
    span.className = "life-icon";
    span.textContent = "🐸";
    livesTrack.appendChild(span);
  }
}

function renderSlotsUI() { /* slots are drawn directly on canvas */ }

function updateBestDisplay() {
  const best = localStorage.getItem(bestKey(state.difficulty));
  bestValueEl.textContent = best ? best : "—";
}

function updateTimerUI() {
  const pct = Math.max(0, Math.min(100, (state.timeLeft / cfg.timeLimit) * 100));
  timerFillEl.style.width = `${pct}%`;
  timerFillEl.classList.toggle("is-low", pct <= 25);
}

function flashToast(text) {
  waveToast.textContent = text;
  waveToast.classList.add("is-visible");
  clearTimeout(flashToast._t);
  flashToast._t = setTimeout(() => waveToast.classList.remove("is-visible"), 1300);
}

/* ==================== Particles ==================== */
function spawnExplosion(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 160;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 350 + Math.random() * 250,
      color,
      size: 2 + Math.random() * 2.5,
    });
  }
}
function updateParticles(dt) {
  particles = particles.filter((p) => {
    p.life += dt;
    p.x += p.vx * (dt / 1000);
    p.y += p.vy * (dt / 1000);
    p.vy += 60 * (dt / 1000);
    return p.life < p.maxLife;
  });
}

/* ==================== Collisions ==================== */
function overlaps(ax, aw, bx, bw) {
  return ax < bx + bw && ax + aw > bx;
}

function handleGroundedRow() {
  const row = frog.row;
  if (RIVER_ROWS.includes(row)) {
    const lane = lanes[row];
    const dive = turtleDiveState(row);
    const frogMargin = 6;
    const fx = frog.x + frogMargin;
    const fw = CELL - frogMargin * 2;
    let riding = null;
    for (const o of lane.obstacles) {
      if (overlaps(fx, fw, o.x, o.width)) { riding = o; break; }
    }
    if (!riding || (lane.def.dive && dive.submerged)) {
      die("drown");
      return;
    }
    frog.x += lane.vx * lastDt;
    if (frog.x < -CELL * 0.5 || frog.x > CW - CELL * 0.5) {
      die("drown");
    }
  } else if (ROAD_ROWS.includes(row)) {
    const lane = lanes[row];
    const frogMargin = 8;
    const fx = frog.x + frogMargin;
    const fw = CELL - frogMargin * 2;
    for (const o of lane.obstacles) {
      const carMargin = 3;
      if (overlaps(fx, fw, o.x + carMargin, o.width - carMargin * 2)) {
        die("squash");
        return;
      }
    }
  }
}

/* ==================== Game setup ==================== */
function newGame(difficulty = state.difficulty) {
  cfg = DIFFICULTIES[difficulty];
  state.difficulty = difficulty;
  state.score = 0;
  state.level = 1;
  state.lives = cfg.lives;
  state.timeLeft = cfg.timeLimit;
  state.bestRow = START_ROW;
  state.running = false;
  state.paused = false;
  state.over = false;
  state.transitioning = false;
  state.invulnerableTimer = 0;
  state.extraLifeThreshold = cfg.extraLifeScore;
  state.hop = null;
  state.queuedMove = null;
  state.lastWarnTick = -1;
  state.slots = HOME_SLOTS.map(() => false);
  particles = [];

  buildLanes();
  frog = makeFrog();

  updateScoreUI();
  updateLevelUI();
  renderLives();
  updateBestDisplay();
  updateTimerUI();
  closeModal();
  showStartOverlay();
  console.log(`%c🐸 [dev] novo jogo — dificuldade: ${difficulty}`, "color:#5be23c;font-weight:bold");
}

/* ==================== Intro splash ==================== */
const INTRO_DURATION = 3200;
let introOpen = true;
let introTimer = null;
const introOverlay = el("intro-overlay");
const introProgressFill = el("intro-progress-fill");

function startIntroTimer() {
  introProgressFill.classList.add("is-running");
  introTimer = setTimeout(closeIntro, INTRO_DURATION);
}
function closeIntro() {
  if (!introOpen) return;
  introOpen = false;
  clearTimeout(introTimer);
  introOverlay.classList.remove("is-open");
  ensureAudio();
  playTone(440, 0.07);
}
el("intro-play").addEventListener("click", closeIntro);
introOverlay.addEventListener("click", (e) => { if (e.target === introOverlay) closeIntro(); });
startIntroTimer();

/* ==================== Input ==================== */
function showStartOverlay() {
  startOverlay.classList.remove("is-hidden");
  pauseOverlay.classList.add("is-hidden");
}
function hideStartOverlay() { startOverlay.classList.add("is-hidden"); }

function tryStart() {
  if (state.over) return;
  if (!state.running) {
    state.running = true;
    hideStartOverlay();
    ensureAudio();
  } else if (state.paused) {
    resumeGame();
  }
}
function pauseGame() {
  if (!state.running || state.over) return;
  state.paused = true;
  pauseOverlay.classList.remove("is-hidden");
}
function resumeGame() {
  state.paused = false;
  pauseOverlay.classList.add("is-hidden");
}
function togglePause() {
  if (!state.running || state.over) return;
  if (state.paused) resumeGame(); else pauseGame();
}

const DIR_KEYS = {
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
};

document.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "a", "d", "A", "D", "w", "W", "s", "S", "p", "P"].includes(e.key)) {
    e.preventDefault();
  }
  if (introOpen) {
    if (e.key === " " || e.key === "Enter") closeIntro();
    return;
  }
  const dir = DIR_KEYS[e.key];
  if (dir && !e.repeat) requestHop(dir.x, dir.y);
  else if (e.key === " ") tryStart();
  if (e.key === "p" || e.key === "P" || e.key === "Escape") togglePause();
});

startOverlay.addEventListener("click", tryStart);
pauseOverlay.addEventListener("click", resumeGame);

function bindDpad(button, dx, dy) {
  let repeatTimer = null;
  const fire = () => { tryStart(); requestHop(dx, dy); };
  const down = (e) => {
    e.preventDefault();
    button.classList.add("is-pressed");
    fire();
    clearInterval(repeatTimer);
    repeatTimer = setInterval(fire, 190);
  };
  const up = (e) => {
    if (e) e.preventDefault();
    button.classList.remove("is-pressed");
    clearInterval(repeatTimer);
  };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
}
bindDpad(el("btn-up"), 0, -1);
bindDpad(el("btn-down"), 0, 1);
bindDpad(el("btn-left"), -1, 0);
bindDpad(el("btn-right"), 1, 0);
el("btn-pause").addEventListener("click", (e) => { e.preventDefault(); togglePause(); });

/* ==================== Update loop ==================== */
let lastDt = 16;

function update(dt) {
  lastDt = dt;
  if (state.paused || state.over) return;

  updateParticles(dt);

  if (!state.running) return;

  updateObstacles(dt);

  if (!state.transitioning) {
    state.timeLeft -= dt;
    updateTimerUI();
    const secLeft = Math.ceil(state.timeLeft / 1000);
    if (state.timeLeft <= 5000 && secLeft !== state.lastWarnTick && secLeft >= 0) {
      state.lastWarnTick = secLeft;
      playTimeWarning();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      die("timeout");
      return;
    }
  }

  if (state.invulnerableTimer > 0) state.invulnerableTimer -= dt;

  if (state.hop) {
    state.hop.t += dt;
    if (state.hop.t >= state.hop.dur) finishHop();
  } else if (!state.transitioning) {
    if (state.invulnerableTimer <= 0) handleGroundedRow();
  }
}

/* ==================== Draw ==================== */
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawBackground() {
  for (let row = 0; row < ROWS; row++) {
    const y = row * CELL;
    if (row === GOAL_ROW) {
      const g = ctx.createLinearGradient(0, y, 0, y + CELL);
      g.addColorStop(0, "#0d3a63");
      g.addColorStop(1, "#124a7a");
      ctx.fillStyle = g;
    } else if (RIVER_ROWS.includes(row)) {
      const g = ctx.createLinearGradient(0, y, 0, y + CELL);
      g.addColorStop(0, "#0f4d82");
      g.addColorStop(1, "#136099");
      ctx.fillStyle = g;
    } else if (row === MEDIAN_ROW || row === START_ROW) {
      ctx.fillStyle = "#123b1e";
    } else {
      ctx.fillStyle = "#1c1f24";
    }
    ctx.fillRect(0, y, CW, CELL);
  }

  const time = performance.now();
  RIVER_ROWS.forEach((row) => {
    const y = row * CELL;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    const dir = LANE_DEFS[row].dir;
    for (let i = -1; i < 6; i++) {
      const offset = ((time * 0.02 * dir) % 60 + 60) % 60;
      const x = i * 60 + offset;
      ctx.beginPath();
      ctx.moveTo(x, y + CELL * 0.3);
      ctx.quadraticCurveTo(x + 15, y + CELL * 0.3 + 4, x + 30, y + CELL * 0.3);
      ctx.moveTo(x, y + CELL * 0.7);
      ctx.quadraticCurveTo(x + 15, y + CELL * 0.7 + 4, x + 30, y + CELL * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  });

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 14]);
  ROAD_ROWS.forEach((row) => {
    const y = row * CELL + CELL / 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CW, y);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.restore();

  [MEDIAN_ROW, START_ROW].forEach((row) => {
    const y = row * CELL;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < COLS; i++) {
      const cx = i * CELL + 10 + (i % 3) * 8;
      const cy = y + 12 + (i % 2) * 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  drawHomeSlots();
}

function drawHomeSlots() {
  const y = GOAL_ROW * CELL;
  HOME_SLOTS.forEach((col, i) => {
    const cx = col * CELL + CELL / 2;
    const cy = y + CELL / 2;
    const filled = state.slots && state.slots[i];
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = filled ? "rgba(20,60,20,0.35)" : "rgba(0,0,0,0.25)";
    ctx.arc(cx, cy, CELL * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = filled ? "#2f8f3a" : "#3fae4a";
    ctx.shadowColor = "rgba(91,226,60,0.5)";
    ctx.shadowBlur = 6;
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.ellipse(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, CELL * 0.34, CELL * 0.24, a, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = filled ? "#ffd76b" : "#ffe08a";
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (filled) {
      ctx.save();
      ctx.font = `${CELL * 0.5}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🐸", cx, cy + 1);
      ctx.restore();
    }
  });
}

function drawLog(o, y) {
  ctx.save();
  ctx.fillStyle = "#8a5a30";
  roundRect(ctx, o.x + 2, y + 6, o.width - 4, CELL - 12, 8);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  for (let gx = 8; gx < o.width - 8; gx += 14) {
    ctx.beginPath();
    ctx.arc(o.x + gx, y + CELL / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  roundRect(ctx, o.x + 2, y + 6, o.width - 4, CELL - 12, 8);
  ctx.stroke();
  ctx.restore();
}

function drawTurtle(o, y, row) {
  const dive = turtleDiveState(row);
  const cx = o.x + o.width / 2;
  const cy = y + CELL / 2;
  if (dive.submerged) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const flash = dive.warn && Math.floor(performance.now() / 120) % 2 === 0;
  ctx.save();
  ctx.fillStyle = flash ? "#eafff0" : "#3a9451";
  const segW = o.width / 2.2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(o.x + segW * (0.7 + i * 0.9), cy, segW * 0.6, CELL * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = flash ? "#d8ffe0" : "#2c7440";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function vehicleGlyph(kind, o, y) {
  const h = CELL - 14;
  const yy = y + 7;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 4;
  ctx.fillStyle = o.color;
  roundRect(ctx, o.x + 2, yy, o.width - 4, h, 7);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "rgba(180,230,255,0.55)";
  if (kind === "truck") {
    roundRect(ctx, o.x + o.width - 22, yy + 4, 16, h - 8, 3);
  } else {
    roundRect(ctx, o.x + o.width * 0.55, yy + 4, o.width * 0.35, h - 8, 3);
  }
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#141414";
  const wheelY = yy + h;
  ctx.beginPath();
  ctx.arc(o.x + o.width * 0.22, wheelY, 4, 0, Math.PI * 2);
  ctx.arc(o.x + o.width * 0.78, wheelY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLanes() {
  Object.entries(lanes).forEach(([rowStr, lane]) => {
    const row = Number(rowStr);
    const y = row * CELL;
    lane.obstacles.forEach((o) => {
      if (lane.def.kind === "log") drawLog(o, y);
      else if (lane.def.kind === "turtle") drawTurtle(o, y, row);
      else vehicleGlyph(lane.def.kind, o, y);
    });
  });
}

function frogHopOffset() {
  if (!state.hop) return { x: 0, y: 0, arc: 0, scaleX: 1, scaleY: 1 };
  const p = Math.min(1, state.hop.t / state.hop.dur);
  const fromX = state.hop.fromCol * CELL, fromY = state.hop.fromRow * CELL;
  const toX = state.hop.toCol * CELL, toY = state.hop.toRow * CELL;
  const x = fromX + (toX - fromX) * p;
  const y = fromY + (toY - fromY) * p;
  const arc = Math.sin(p * Math.PI) * 14;
  const squash = Math.sin(p * Math.PI);
  return { x, y, arc, scaleX: 1 + squash * 0.12, scaleY: 1 - squash * 0.12 };
}

function drawFrog() {
  const blinking = state.invulnerableTimer > 0 && Math.floor(performance.now() / 100) % 2 === 0;
  if (blinking) return;
  let x = frog.x, y = frog.y, arc = 0, scaleX = 1, scaleY = 1;
  if (state.hop) {
    const off = frogHopOffset();
    x = off.x; y = off.y; arc = off.arc; scaleX = off.scaleX; scaleY = off.scaleY;
  }
  const cx = x + CELL / 2, cy = y + CELL / 2 - arc;
  const r = CELL * 0.34;
  const angle = Math.atan2(frog.dir.y, frog.dir.x) + Math.PI / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scaleX, scaleY);

  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.9, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3fae4a";
  ctx.beginPath();
  ctx.ellipse(-r * 0.9, r * 0.55, r * 0.32, r * 0.2, -0.3, 0, Math.PI * 2);
  ctx.ellipse(r * 0.9, r * 0.55, r * 0.32, r * 0.2, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4dcf58";
  ctx.shadowColor = "rgba(91,226,60,0.7)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#eef7ee";
  ctx.beginPath();
  ctx.arc(-r * 0.42, -r * 0.5, r * 0.32, 0, Math.PI * 2);
  ctx.arc(r * 0.42, -r * 0.5, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#12210f";
  ctx.beginPath();
  ctx.arc(-r * 0.42, -r * 0.55, r * 0.15, 0, Math.PI * 2);
  ctx.arc(r * 0.42, -r * 0.55, r * 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1c3a17";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.25, r * 0.35);
  ctx.quadraticCurveTo(0, r * 0.5, r * 0.25, r * 0.35);
  ctx.stroke();

  ctx.restore();
}

function draw() {
  drawBackground();
  drawLanes();
  drawFrog();
  particles.forEach((p) => {
    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  });
  ctx.globalAlpha = 1;
}

/* ==================== Main loop ==================== */
let lastTime = 0;
function loop(ts) {
  const dt = Math.min(40, ts - lastTime || 16);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

/* ==================== Modal ==================== */
el("modal-replay").addEventListener("click", () => newGame());
el("modal-close").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => { if (e.target === modalOverlay) closeModal(); });
function openModal() { modalOverlay.classList.add("is-open"); }
function closeModal() { modalOverlay.classList.remove("is-open"); }

gameCard.addEventListener("pointermove", (e) => {
  const rect = gameCard.getBoundingClientRect();
  gameCard.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
  gameCard.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
});

/* ==================== Confetti ==================== */
const confettiCanvas = el("confetti-canvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiParticles = [];
let confettiRAF = null;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfettiCanvas);
resizeConfettiCanvas();

function spawnConfetti() {
  const colors = ["#5be23c", "#b9ff8a", "#2596ff", "#8fd7ff", "#ffce54", "#ff8fd0"];
  confettiParticles = Array.from({ length: 130 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: -20 - Math.random() * confettiCanvas.height * 0.5,
    size: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    speedY: 2 + Math.random() * 3,
    speedX: (Math.random() - 0.5) * 2,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    life: 0,
  }));
  if (!confettiRAF) confettiTick();
}

function confettiTick() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  let alive = false;
  confettiParticles.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;
    p.life++;
    if (p.y < confettiCanvas.height + 20 && p.life < 420) alive = true;
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    confettiCtx.restore();
  });
  if (alive) {
    confettiRAF = requestAnimationFrame(confettiTick);
  } else {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiRAF = null;
  }
}

/* ==================== Ambient background ==================== */
const bgCanvas = el("bg-canvas");
const bgCtx = bgCanvas.getContext("2d");
let motes = [];

function resizeBgCanvas() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeBgCanvas);
resizeBgCanvas();

function initMotes() {
  const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 16000));
  motes = Array.from({ length: count }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: 0.6 + Math.random() * 1.8,
    speed: 0.05 + Math.random() * 0.18,
    twinkle: Math.random() * Math.PI * 2,
  }));
}
initMotes();
window.addEventListener("resize", initMotes);

function bgTick() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  const g1 = bgCtx.createRadialGradient(
    bgCanvas.width * 0.15, bgCanvas.height * 0.1, 0,
    bgCanvas.width * 0.15, bgCanvas.height * 0.1, bgCanvas.width * 0.5
  );
  g1.addColorStop(0, "rgba(91,226,60,0.07)");
  g1.addColorStop(1, "rgba(91,226,60,0)");
  bgCtx.fillStyle = g1;
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

  const g2 = bgCtx.createRadialGradient(
    bgCanvas.width * 0.85, bgCanvas.height * 0.85, 0,
    bgCanvas.width * 0.85, bgCanvas.height * 0.85, bgCanvas.width * 0.5
  );
  g2.addColorStop(0, "rgba(37,150,255,0.07)");
  g2.addColorStop(1, "rgba(37,150,255,0)");
  bgCtx.fillStyle = g2;
  bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

  motes.forEach((s) => {
    s.y += s.speed;
    s.twinkle += 0.02;
    if (s.y > bgCanvas.height + 5) { s.y = -5; s.x = Math.random() * bgCanvas.width; }
    const alpha = 0.22 + Math.sin(s.twinkle) * 0.18;
    bgCtx.beginPath();
    bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(230,245,230,${Math.max(0.06, alpha)})`;
    bgCtx.fill();
  });

  requestAnimationFrame(bgTick);
}
bgTick();

/* ==================== Init ==================== */
el("sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
applyTranslations();
newGame(state.difficulty);
requestAnimationFrame(loop);
