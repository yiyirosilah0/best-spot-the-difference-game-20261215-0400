// Mirror Market — Spot the Difference.
// Game state, input, HUD and overlays. The pictures themselves live in
// scenes.js; this file runs the hunt: marking, scoring, hints and time.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  roundedRect, circle, ellipse, thickLine, label, sansLabel, star, radialGlow,
} from './draw.js';
import {
  playFindSound, playMissSound, playHintSound, playTickSound,
  playSceneClearSound, playVictorySound, playClickSound, setMuted, isMuted,
} from './audio.js';

const STAGE_W = 1280;
const STAGE_H = 720;
const PANEL_Y = 116;
const LEFT_X = 20;
const RIGHT_X = 656;
const GAME_TITLE = 'Mirror Market';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: SCENES[0].seconds,
  paused: false,
  overlay: null, // 'pause' | 'clear' | 'victory' | 'timeout'
  hintIndex: -1,
  hintUntil: 0,
  markers: [], // {index, born} for the pop-in animation
  particles: [],
  missFlash: null, // {x, y, panel, born}
  shakeUntil: 0,
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
  sceneScores: [0, 0, 0],
  shotMode: false,
};

const buttons = [];

function currentScene() {
  return SCENES[state.sceneIndex];
}

function differencesLeft() {
  return currentScene().differences.length - state.found.size;
}

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.markers = [];
  state.particles = [];
  state.missFlash = null;
  state.hintIndex = -1;
  state.hintsLeft = 3;
  state.mistakes = 0;
  state.streak = 0;
  state.timeLeft = currentScene().seconds;
  state.paused = false;
  state.overlay = null;
  state.lastTickSecond = -1;
  if (!keepScore) {
    state.score = 0;
    state.sceneScores = [0, 0, 0];
  }
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function spawnParticles(panelX, x, y) {
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
      born: performance.now(), life: 650 + Math.random() * 350,
      color: ['#ffd75e', '#7dd6c9', '#ff9d76', '#fff3cf'][i % 4],
      r: 2 + Math.random() * 3,
    });
  }
}

function markAt(panel, x, y) {
  if (state.overlay || state.paused) return;
  const diffs = currentScene().differences;
  let hit = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const spots = [{ x: d.x, y: d.y }];
    if (d.altX !== undefined) spots.push({ x: d.altX, y: d.altY });
    for (const spot of spots) {
      const dist = Math.hypot(x - spot.x, y - spot.y);
      if (dist <= d.r && dist < bestDist) { hit = i; bestDist = dist; }
    }
  });
  const panelX = panel === 0 ? LEFT_X : RIGHT_X;
  if (hit >= 0) {
    state.found.add(hit);
    state.markers.push({ index: hit, born: performance.now() });
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25 + Math.round(state.timeLeft / 6);
    state.score += gained;
    state.sceneScores[state.sceneIndex] += gained;
    if (state.hintIndex === hit) state.hintIndex = -1;
    spawnParticles(LEFT_X, diffs[hit].x, diffs[hit].y);
    spawnParticles(RIGHT_X, diffs[hit].x, diffs[hit].y);
    playFindSound(state.streak);
    if (differencesLeft() === 0) finishScene();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missFlash = { x, y, panel, born: performance.now() };
    state.shakeUntil = performance.now() + 260;
    playMissSound();
  }
}

function finishScene() {
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  state.sceneScores[state.sceneIndex] += bonus;
  if (state.sceneIndex === SCENES.length - 1) {
    state.overlay = 'victory';
    playVictorySound();
  } else {
    state.overlay = 'clear';
    playSceneClearSound();
  }
}

function useHint() {
  if (state.overlay || state.paused || state.hintsLeft <= 0) return;
  const remaining = currentScene().differences
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!remaining.length) return;
  state.hintIndex = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  playHintSound();
}

function starsForScene() {
  let stars = 1;
  if (state.mistakes <= 4) stars += 1;
  if (state.mistakes <= 1 && state.timeLeft > currentScene().seconds * 0.25) stars += 1;
  return stars;
}

// ------------------------------------------------------------ drawing HUD

function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#241a33');
  g.addColorStop(0.6, '#33234a');
  g.addColorStop(1, '#1d1429');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // faint confetti dots so the frame feels like a fairground booth
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % STAGE_W;
    const y = (i * 97) % STAGE_H;
    circle(ctx, x, y, 2, 'rgba(255,220,160,0.10)');
  }
  void now;
}

function drawButton(id, x, y, w, h, text, options = {}) {
  const { fill = '#4a3566', textColor = '#fff3df', size = 17, disabled = false } = options;
  roundedRect(ctx, x, y, w, h, 10, disabled ? '#3a2c4e' : fill, 'rgba(255,220,160,0.55)', 2);
  sansLabel(ctx, text, x + w / 2, y + h / 2 + 1, size, disabled ? '#8d7fa8' : textColor);
  buttons.push({ id, x, y, w, h, disabled });
}

function drawTopBar() {
  const scene = currentScene();
  label(ctx, GAME_TITLE, 24, 34, 34, '#ffd98a', 'left', 800);
  sansLabel(ctx, 'SPOT THE DIFFERENCE', 26, 66, 15, '#cbb8e8', 'left', 700);
  sansLabel(ctx, scene.name, 26, 92, 16, '#fff3df', 'left', 600);

  // the big remaining counter, centre stage
  const left = differencesLeft();
  roundedRect(ctx, 492, 12, 296, 92, 16, '#171021', '#ffd75e', 3);
  sansLabel(ctx, `${left} difference${left === 1 ? '' : 's'} left`, 640, 44, 34, '#ffd75e', 'center', 800);
  sansLabel(ctx, `Found ${state.found.size} / ${scene.differences.length}`, 640, 78, 18, '#fff3df');
  scene.differences.forEach((d, i) => {
    const dx = 640 + (i - (scene.differences.length - 1) / 2) * 22;
    circle(ctx, dx, 96, 6, state.found.has(i) ? '#7dd6c9' : 'rgba(255,243,223,0.25)',
      'rgba(255,243,223,0.6)', 1.4);
    if (state.found.has(i)) sansLabel(ctx, '✓', dx, 97, 9, '#17352f');
  });

  // timer, score, streak, mistakes, hints on the right
  const urgent = state.timeLeft <= 30 && !state.overlay;
  roundedRect(ctx, 812, 12, 150, 44, 12, urgent ? '#5e1f24' : '#171021', urgent ? '#ff7a6b' : 'rgba(255,220,160,0.5)', 2.5);
  sansLabel(ctx, `⏱ ${formatTime(state.timeLeft)}`, 887, 35, 26, urgent ? '#ffb3a7' : '#fff3df', 'center', 800);
  sansLabel(ctx, `Score ${state.score}`, 1012, 35, 22, '#ffd98a', 'left', 800);
  sansLabel(ctx, `Streak ×${state.streak}`, 812, 76, 17, '#cbb8e8', 'left', 700);
  sansLabel(ctx, `Mistakes ${state.mistakes}  (−5s each)`, 812, 98, 15, '#cbb8e8', 'left', 600);
  sansLabel(ctx, `Hints ${'💡'.repeat(state.hintsLeft)}${'·'.repeat(3 - state.hintsLeft)}`, 1120, 76, 17, '#fff3df', 'left', 700);
}

function drawPanels(now) {
  const scene = currentScene();
  const shaking = now < state.shakeUntil;
  const shakeX = shaking ? Math.sin(now / 18) * 5 : 0;
  [[LEFT_X, false, 'ORIGINAL'], [RIGHT_X, true, 'THE TWIN']].forEach(([px, variant, tag]) => {
    ctx.save();
    ctx.translate(shakeX, 0);
    roundedRect(ctx, px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 14, '#171021', 'rgba(255,217,138,0.75)', 3);
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.clip();
    ctx.translate(px, PANEL_Y);
    scene.paint(ctx, variant);
    ctx.restore();
    ctx.save();
    ctx.translate(shakeX, 0);
    roundedRect(ctx, px + 12, PANEL_Y + 10, 118, 26, 13, 'rgba(23,16,33,0.82)');
    sansLabel(ctx, tag, px + 71, PANEL_Y + 24, 14, '#ffd98a', 'center', 800);
    ctx.restore();
  });
  drawMarkers(now, shakeX);
  drawHintRing(now, shakeX);
  drawMissFlash(now, shakeX);
  drawReticle(shakeX);
  drawParticles(now);
}

function drawMarkers(now, shakeX) {
  const diffs = currentScene().differences;
  for (const marker of state.markers) {
    const d = diffs[marker.index];
    const age = Math.min(1, (now - marker.born) / 320);
    const pop = 1 + Math.sin(age * Math.PI) * 0.35;
    const r = 30 * pop;
    for (const px of [LEFT_X, RIGHT_X]) {
      const cx = px + d.x + shakeX;
      const cy = PANEL_Y + d.y;
      radialGlow(ctx, cx, cy, r * 1.5, 'rgba(125,214,201,0.35)', 'rgba(125,214,201,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#2ee6c8';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      circle(ctx, cx + r * 0.72, cy - r * 0.72, 13, '#2ee6c8', '#ffffff', 2.5);
      sansLabel(ctx, '✓', cx + r * 0.72, cy - r * 0.71, 15, '#0d332c', 'center', 900);
    }
  }
}

function drawHintRing(now, shakeX) {
  if (state.hintIndex < 0 || now > state.hintUntil) return;
  const d = currentScene().differences[state.hintIndex];
  const pulse = 38 + Math.sin(now / 130) * 9;
  for (const px of [LEFT_X, RIGHT_X]) {
    ctx.beginPath();
    ctx.arc(px + d.x + shakeX, PANEL_Y + d.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,215,94,0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  sansLabel(ctx, 'HINT', LEFT_X + d.x + shakeX, PANEL_Y + d.y - pulse - 14, 15, '#ffd75e', 'center', 900);
}

function drawMissFlash(now, shakeX) {
  if (!state.missFlash) return;
  const age = now - state.missFlash.born;
  if (age > 650) { state.missFlash = null; return; }
  const px = state.missFlash.panel === 0 ? LEFT_X : RIGHT_X;
  const cx = px + state.missFlash.x + shakeX;
  const cy = PANEL_Y + state.missFlash.y;
  const alpha = 1 - age / 650;
  ctx.save();
  ctx.globalAlpha = alpha;
  thickLine(ctx, cx - 17, cy - 17, cx + 17, cy + 17, '#ff5a4e', 7);
  thickLine(ctx, cx + 17, cy - 17, cx - 17, cy + 17, '#ff5a4e', 7);
  sansLabel(ctx, '−5s', cx, cy - 36, 20, '#ffb3a7', 'center', 900);
  ctx.restore();
}

function drawReticle(shakeX) {
  if (!state.reticle.visible || state.overlay) return;
  const px = state.reticle.panel === 0 ? LEFT_X : RIGHT_X;
  const cx = px + state.reticle.x + shakeX;
  const cy = PANEL_Y + state.reticle.y;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd75e';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  thickLine(ctx, cx - 36, cy, cx - 14, cy, '#ffd75e', 3);
  thickLine(ctx, cx + 14, cy, cx + 36, cy, '#ffd75e', 3);
  thickLine(ctx, cx, cy - 36, cx, cy - 14, '#ffd75e', 3);
  thickLine(ctx, cx, cy + 14, cx, cy + 36, '#ffd75e', 3);
  circle(ctx, cx, cy, 3, '#ffd75e');
}

function drawParticles(now) {
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    const t = (now - p.born) / 1000;
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + 190 * t * t;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    circle(ctx, x, y, p.r, p.color);
    ctx.restore();
  }
}

function drawBottomBar() {
  const y = PANEL_Y + PANEL_H + 16;
  SCENES.forEach((scene, i) => {
    drawButton(`scene-${i}`, 20 + i * 196, y, 184, 40,
      `${i + 1} · ${scene.shortName}`,
      { fill: i === state.sceneIndex ? '#8a5a2b' : '#4a3566', size: 16 });
  });
  drawButton('hint', 624, y, 150, 40, `💡 Hint (H) · ${state.hintsLeft}`,
    { fill: '#6d5a1e', disabled: state.hintsLeft <= 0 });
  drawButton('pause', 788, y, 140, 40, state.paused ? '▶ Resume' : '⏸ Pause (P)');
  drawButton('restart', 942, y, 150, 40, '↻ Restart (R)');
  drawButton('mute', 1106, y, 154, 40, isMuted() ? '🔇 Sound off' : '🔊 Sound on');
  sansLabel(ctx,
    'Click either picture to mark a difference  ·  Arrows/WASD move the magnifier  ·  Space marks  ·  Q/E switch picture  ·  N next scene',
    640, y + 66, 16.5, '#cbb8e8');
}

function drawOverlayCard(title, lines, buttonText) {
  ctx.fillStyle = 'rgba(16,10,26,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  roundedRect(ctx, 390, 196, 500, 330, 22, '#2b1e42', '#ffd75e', 3.5);
  label(ctx, title, 640, 252, 40, '#ffd98a', 'center', 800);
  lines.forEach((line, i) => {
    sansLabel(ctx, line, 640, 308 + i * 36, 21, '#fff3df');
  });
  if (buttonText) {
    drawButton('overlay-main', 520, 442, 240, 54, buttonText,
      { fill: '#8a5a2b', size: 21 });
  }
}

function drawOverlay() {
  if (state.overlay === 'pause') {
    drawOverlayCard('Paused', [
      `${differencesLeft()} differences still hiding`,
      'Take a breath. The pictures are not going anywhere.',
    ], '▶  Keep hunting');
  } else if (state.overlay === 'clear') {
    const stars = starsForScene();
    drawOverlayCard('Scene complete!', [
      `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}   all ${currentScene().differences.length} differences found`,
      `Time left ${formatTime(state.timeLeft)} · Mistakes ${state.mistakes}`,
      `Score so far: ${state.score}`,
    ], `Next: ${SCENES[state.sceneIndex + 1].shortName} →`);
  } else if (state.overlay === 'victory') {
    drawOverlayCard('🏆 Mirror Master!', [
      'Every difference in all three scenes found.',
      `Final score: ${state.score} · Best streak ×${state.bestStreak}`,
      `Harbor ${state.sceneScores[0]} · Workshop ${state.sceneScores[1]} · Observatory ${state.sceneScores[2]}`,
    ], '↻  Play again');
  } else if (state.overlay === 'timeout') {
    drawOverlayCard('Time\u2019s up!', [
      `${differencesLeft()} differences stayed hidden this time.`,
      `Score so far: ${state.score}`,
    ], '↻  Try the scene again');
  }
}

function render(now) {
  buttons.length = 0;
  drawBackdrop(now);
  drawTopBar();
  drawPanels(now);
  drawBottomBar();
  if (state.overlay) drawOverlay();
}

// ------------------------------------------------------------ game loop

let lastFrame = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.paused && !state.overlay && !state.shotMode) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTickSound();
    }
    if (state.timeLeft <= 0 && differencesLeft() > 0) {
      state.overlay = 'timeout';
      playMissSound();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------ input

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function handleButton(id) {
  playClickSound();
  if (id.startsWith('scene-')) {
    startScene(Number(id.slice(6)));
  } else if (id === 'hint') {
    useHint();
  } else if (id === 'pause') {
    togglePause();
  } else if (id === 'restart') {
    startScene(state.sceneIndex);
  } else if (id === 'mute') {
    setMuted(!isMuted());
  } else if (id === 'overlay-main') {
    if (state.overlay === 'pause') togglePause();
    else if (state.overlay === 'clear') startScene(state.sceneIndex + 1);
    else if (state.overlay === 'victory') startScene(0, false);
    else if (state.overlay === 'timeout') startScene(state.sceneIndex);
  }
}

function togglePause() {
  if (state.overlay && state.overlay !== 'pause') return;
  state.paused = !state.paused;
  state.overlay = state.paused ? 'pause' : null;
}

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = stagePoint(event);
  for (const button of buttons) {
    if (!button.disabled && x >= button.x && x <= button.x + button.w
      && y >= button.y && y <= button.y + button.h) {
      handleButton(button.id);
      return;
    }
  }
  if (y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
    if (x >= LEFT_X && x <= LEFT_X + PANEL_W) markAt(0, x - LEFT_X, y - PANEL_Y);
    else if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) markAt(1, x - RIGHT_X, y - PANEL_Y);
  }
});

const heldKeys = new Set();

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  heldKeys.add(key);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  state.reticle.visible = true;
  const step = event.shiftKey ? 26 : 13;
  if (key === 'arrowleft' || key === 'a') state.reticle.x -= step;
  else if (key === 'arrowright' || key === 'd') state.reticle.x += step;
  else if (key === 'arrowup' || key === 'w') state.reticle.y -= step;
  else if (key === 'arrowdown' || key === 's') state.reticle.y += step;
  else if (key === ' ' || key === 'enter') {
    if (state.overlay) handleButton('overlay-main');
    else markAt(state.reticle.panel, state.reticle.x, state.reticle.y);
  } else if (key === 'q') state.reticle.panel = 0;
  else if (key === 'e') state.reticle.panel = 1;
  else if (key === 'tab') {
    event.preventDefault();
    state.reticle.panel = 1 - state.reticle.panel;
  } else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
  else if (key === 'r') startScene(state.sceneIndex);
  else if (key === 'm') setMuted(!isMuted());
  else if (key === 'n' && state.sceneIndex < SCENES.length - 1) startScene(state.sceneIndex + 1);
  else if (key >= '1' && key <= '3') startScene(Number(key) - 1);
  state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x));
  state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y));
});

window.addEventListener('keyup', (event) => heldKeys.delete(event.key.toLowerCase()));

// ------------------------------------------------------------ shot modes
// ?shot=1..4 poses a deterministic mid-hunt state for screenshots:
// markers placed, counter honest, timer frozen.

function applyShotMode(shot) {
  state.shotMode = true;
  const poses = {
    1: { scene: 0, found: [2, 6, 9], score: 1240, streak: 3, mistakes: 1, hints: 2, time: 132 },
    2: { scene: 1, found: [0, 2, 4, 6], score: 2680, streak: 4, mistakes: 2, hints: 2, time: 148 },
    3: { scene: 2, found: [1, 8], score: 3420, streak: 2, mistakes: 1, hints: 1, time: 176, hint: 4 },
    4: { scene: 1, found: [0, 1, 3, 4, 5, 7, 8, 9], score: 3960, streak: 6, mistakes: 1, hints: 3, time: 86 },
  };
  const pose = poses[shot] || poses[1];
  startScene(pose.scene, false);
  state.shotMode = true;
  state.score = pose.score;
  state.streak = pose.streak;
  state.bestStreak = pose.streak;
  state.mistakes = pose.mistakes;
  state.hintsLeft = pose.hints;
  state.timeLeft = pose.time;
  for (const index of pose.found) {
    state.found.add(index);
    state.markers.push({ index, born: performance.now() - 1000 });
  }
  if (pose.hint !== undefined) {
    state.hintIndex = pose.hint;
    state.hintUntil = performance.now() + 60000;
  }
}

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) applyShotMode(Number(shotParam));
else startScene(0, false);

// small handle for automated play-testing
window.mirrorMarket = { state, markAt, startScene, useHint, differencesLeft };

requestAnimationFrame(frame);
