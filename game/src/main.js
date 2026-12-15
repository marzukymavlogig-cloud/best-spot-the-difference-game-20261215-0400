// Double Take — a spot-the-difference dossier. Two hand-painted (in code)
// twin pictures, a counter of what remains, a ticking clock, three hints,
// and six scenes of rising difficulty. Mouse or keyboard, fully offline.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { drawScene } from './paint.js';
import { Round, Campaign } from './engine.js';
import { SoundBank } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 112;
const PANEL_X = [28, W - 28 - PANEL_W];
const INK = '#17233b';
const CREAM = '#f7ecd7';
const PAPER = '#fdf6e3';
const CORAL = '#e4572e';
const TEAL = '#1d7874';
const GOLD = '#f2b134';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundBank();
const campaign = new Campaign(LEVELS);
campaign.load();

let view = { scale: 1, ox: 0, oy: 0 };
let screen = 'menu';           // menu | playing | paused | won | lost
let levelIndex = 0;
let round = null;
let message = '';
let messageUntil = 0;
let crosshair = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
let mouse = { x: -99, y: -99 };
let buttons = [];
let particles = [];
let wrongMarks = [];
let shakeUntil = 0;
let lastTickSecond = -1;
let freezeClock = false;
let nowMs = 0;

// Pre-render each twin picture once; the frame loop just blits them.
const sceneCache = new Map();
function sceneImage(levelId, side) {
  const key = `${levelId}:${side}`;
  if (!sceneCache.has(key)) {
    const off = document.createElement('canvas');
    off.width = PANEL_W * 2;
    off.height = PANEL_H * 2;
    const c = off.getContext('2d');
    c.scale(2, 2);
    drawScene(c, levelId, side);
    sceneCache.set(key, off);
  }
  return sceneCache.get(key);
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function say(text) {
  message = text;
  messageUntil = nowMs + 3600;
  statusEl.textContent = text;
}

function startLevel(index) {
  levelIndex = index;
  round = new Round(LEVELS[index]);
  screen = 'playing';
  particles = [];
  wrongMarks = [];
  crosshair = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  lastTickSecond = -1;
  say(`${LEVELS[index].title}: find ${round.total} differences. Click either picture.`);
}

function burst(panelX, x, y, colour) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 60 + Math.random() * 130;
    particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      born: nowMs, life: 620 + Math.random() * 300, colour,
    });
  }
}

function guessAt(x, y) {
  if (screen !== 'playing' || !round) return;
  const result = round.guess(x, y);
  if (result.kind === 'found') {
    sound.find(round.combo - 1);
    burst(PANEL_X[0], result.diff.x, result.diff.y, CORAL);
    burst(PANEL_X[1], result.diff.x, result.diff.y, GOLD);
    say(`Found it — ${result.diff.label}. +${result.points} · ${round.remaining} to go.`);
    if (round.state === 'won') finishWin();
  } else if (result.kind === 'already') {
    say('Already ringed — that one is counted.');
  } else if (result.kind === 'wrong') {
    sound.wrong();
    shakeUntil = nowMs + 260;
    wrongMarks.push({ x, y, born: nowMs });
    say(`Not a difference. −25 points, −3 seconds. ${round.remaining} still hiding.`);
    if (round.state === 'lost') finishLose();
  }
}

function useHint() {
  if (screen !== 'playing' || !round) return;
  const diff = round.useHint(nowMs);
  if (diff) {
    sound.hint();
    say(`Hint: watch the pulsing ring. ${round.hintsLeft} hint${round.hintsLeft === 1 ? '' : 's'} left.`);
  } else {
    say('No hints left — trust your eyes.');
  }
}

function finishWin() {
  const stars = campaign.recordWin(levelIndex, round);
  campaign.save();
  screen = 'won';
  sound.win();
  say(`Case closed with ${stars} star${stars === 1 ? '' : 's'}.`);
}

function finishLose() {
  screen = 'lost';
  sound.lose();
  say(`Time up — ${round.remaining} difference${round.remaining === 1 ? '' : 's'} stayed hidden.`);
}

// ------------------------------------------------------------------ drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, { font = '600 16px system-ui, sans-serif', colour = INK, align = 'left' } = {}) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d2c4a');
  g.addColorStop(1, '#131e33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(247,236,215,0.05)';
  for (let x = 18; x < W; x += 36) {
    for (let y = 18; y < H; y += 36) {
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function button(id, x, y, w, h, label, { fill = PAPER, colour = INK, font = '700 15px system-ui, sans-serif' } = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  rr(x, y, w, h, 10);
  ctx.fillStyle = hover ? GOLD : fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,35,59,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, { font, colour, align: 'center' });
  buttons.push({ id, x, y, w, h });
}
function chip(x, y, w, label, value, colour = PAPER) {
  rr(x, y, w, 44, 10);
  ctx.fillStyle = 'rgba(253,246,227,0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(247,236,215,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(label, x + 14, y + 23, { font: '700 11px system-ui, sans-serif', colour: 'rgba(247,236,215,0.65)' });
  text(value, x + w - 14, y + 23, { font: '800 19px system-ui, sans-serif', colour, align: 'right' });
}
function starShape(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(23,35,59,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawPanels() {
  const level = LEVELS[levelIndex];
  const shake = nowMs < shakeUntil ? Math.sin(nowMs / 18) * 4 : 0;
  for (let side = 0; side < 2; side++) {
    const x = PANEL_X[side] + shake;
    // paper frame + drop shadow
    rr(x - 7, PANEL_Y - 7 + 6, PANEL_W + 14, PANEL_H + 14, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();
    rr(x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 14);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.save();
    rr(x, PANEL_Y, PANEL_W, PANEL_H, 8);
    ctx.clip();
    ctx.drawImage(sceneImage(level.id, side), x, PANEL_Y, PANEL_W, PANEL_H);
    ctx.restore();
    text(side === 0 ? 'ORIGINAL' : 'THE TWIN', x + 12, PANEL_Y + PANEL_H - 16,
      { font: '800 11px system-ui, sans-serif', colour: 'rgba(23,35,59,0.55)' });
  }
  // centre medallion: how many remain — the counter the whole game turns on
  const cx = W / 2;
  const cy = PANEL_Y + 196;
  ctx.beginPath(); ctx.arc(cx, cy + 5, 47, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 47, 0, Math.PI * 2);
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = CORAL; ctx.lineWidth = 4; ctx.stroke();
  text(String(round.remaining), cx, cy - 10, { font: '800 44px Georgia, serif', colour: CORAL, align: 'center' });
  text(round.remaining === 1 ? 'LEFT' : 'TO FIND', cx, cy + 24,
    { font: '800 11px system-ui, sans-serif', colour: INK, align: 'center' });
  // progress pips under the medallion
  const pipGap = Math.min(26, 196 / Math.max(1, level.diffs.length - 1));
  const pipY = cy + 72;
  level.diffs.forEach((diff, i) => {
    const y = pipY + i * pipGap;
    ctx.beginPath(); ctx.arc(cx, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = round.found.has(diff.id) ? TEAL : 'rgba(247,236,215,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,236,215,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (round.found.has(diff.id)) {
      ctx.beginPath();
      ctx.moveTo(cx - 4, y); ctx.lineTo(cx - 1, y + 3.4); ctx.lineTo(cx + 4.4, y - 3.6);
      ctx.strokeStyle = PAPER; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
    }
  });
  drawMarkers(shake);
}

function ringAt(px, x, y, r, colour, width, dashed = false) {
  ctx.beginPath();
  ctx.arc(px + x, PANEL_Y + y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dashed ? [9, 7] : []);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMarkers(shake) {
  const level = LEVELS[levelIndex];
  for (const diff of level.diffs) {
    const found = round.found.has(diff.id);
    const revealed = screen === 'lost' && !found;
    if (!found && !revealed) continue;
    for (let side = 0; side < 2; side++) {
      const px = PANEL_X[side] + shake;
      ringAt(px, diff.x, diff.y, diff.r - 3, PAPER, 7);
      ringAt(px, diff.x, diff.y, diff.r - 3, found ? CORAL : '#8b5fd6', 3.6);
      const bx = px + diff.x + (diff.r - 3) * 0.72;
      const by = PANEL_Y + diff.y - (diff.r - 3) * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fillStyle = found ? TEAL : '#8b5fd6'; ctx.fill();
      ctx.strokeStyle = PAPER; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath();
      if (found) {
        ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.4, by + 3.8); ctx.lineTo(bx + 5.4, by - 4);
      } else {
        ctx.moveTo(bx - 4, by - 4); ctx.lineTo(bx + 4, by + 4);
        ctx.moveTo(bx + 4, by - 4); ctx.lineTo(bx - 4, by + 4);
      }
      ctx.strokeStyle = PAPER; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  // hint ring pulses on both twins
  if (round.hintId && nowMs < round.hintUntil && screen === 'playing') {
    const diff = level.diffs.find((d) => d.id === round.hintId);
    if (diff) {
      const pulse = diff.r + 8 + Math.sin(nowMs / 160) * 6;
      for (let side = 0; side < 2; side++) {
        ringAt(PANEL_X[side] + shake, diff.x, diff.y, pulse, GOLD, 4, true);
      }
    }
  }
  // wrong-click crosses fade out
  wrongMarks = wrongMarks.filter((m) => nowMs - m.born < 650);
  for (const m of wrongMarks) {
    const a = 1 - (nowMs - m.born) / 650;
    for (let side = 0; side < 2; side++) {
      const px = PANEL_X[side] + shake + m.x;
      const py = PANEL_Y + m.y;
      ctx.beginPath();
      ctx.moveTo(px - 13, py - 13); ctx.lineTo(px + 13, py + 13);
      ctx.moveTo(px + 13, py - 13); ctx.lineTo(px - 13, py + 13);
      ctx.strokeStyle = `rgba(199,62,84,${a})`;
      ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  // keyboard crosshair, mirrored on both pictures
  if (crosshair.visible && screen === 'playing') {
    for (let side = 0; side < 2; side++) {
      const px = PANEL_X[side] + shake + crosshair.x;
      const py = PANEL_Y + crosshair.y;
      ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.stroke();
      [[0, -30, 0, -14], [0, 14, 0, 30], [-30, 0, -14, 0], [14, 0, 30, 0]].forEach(([a, b, cc, d]) => {
        ctx.beginPath(); ctx.moveTo(px + a, py + b); ctx.lineTo(px + cc, py + d);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
      });
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = CORAL; ctx.fill();
    }
  }
  // particles
  particles = particles.filter((p) => nowMs - p.born < p.life);
  for (const p of particles) {
    const t = (nowMs - p.born) / 1000;
    const a = 1 - (nowMs - p.born) / p.life;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 130 * t * t, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = a;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawHud() {
  const level = LEVELS[levelIndex];
  text('DOUBLE TAKE', 28, 30, { font: '800 15px system-ui, sans-serif', colour: GOLD });
  text(`CASE ${levelIndex + 1} OF ${LEVELS.length}`, 28, 54,
    { font: '700 11px system-ui, sans-serif', colour: 'rgba(247,236,215,0.6)' });
  text(level.title, W / 2, 34, { font: '700 30px Georgia, serif', colour: CREAM, align: 'center' });
  text(`${round.foundCount} of ${round.total} found · ${round.remaining} remain`, W / 2, 66,
    { font: '700 15px system-ui, sans-serif', colour: GOLD, align: 'center' });
  const secs = Math.ceil(round.timeLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  chip(1016, 18, 110, 'TIME', clock, secs <= 15 && screen === 'playing' ? '#ff8a7a' : PAPER);
  chip(1140, 18, 112, 'SCORE', String(round.score));
  // timer bar
  const frac = Math.max(0, round.timeLeft / level.time);
  rr(28, 88, W - 56, 9, 5);
  ctx.fillStyle = 'rgba(247,236,215,0.16)'; ctx.fill();
  if (frac > 0) {
    rr(28, 88, (W - 56) * frac, 9, 5);
    ctx.fillStyle = secs <= 15 ? '#e4572e' : TEAL;
    ctx.fill();
  }
  // footer: message + controls
  const msg = nowMs < messageUntil ? message : level.subtitle;
  text(msg, W / 2, 640, { font: '600 17px Georgia, serif', colour: CREAM, align: 'center' });
  button('hint', 28, 664, 168, 40, `Hint · ${round.hintsLeft} left (H)`);
  button('pause', 210, 664, 128, 40, screen === 'paused' ? 'Resume (P)' : 'Pause (P)');
  button('restart', 352, 664, 140, 40, 'Restart (R)');
  button('menu', 506, 664, 128, 40, 'Cases (Esc)');
  text('Click either picture · Arrows + Enter',
    1116, 684, { font: '600 13.5px system-ui, sans-serif', colour: 'rgba(247,236,215,0.62)', align: 'right' });
  button('sound', 1132, 664, 120, 40, sound.muted ? 'Sound off' : 'Sound on');
}

function drawMenu() {
  text('DOUBLE TAKE', W / 2, 74, { font: '800 58px Georgia, serif', colour: CREAM, align: 'center' });
  text('Spot the difference · six twin pictures, one sharp eye', W / 2, 118,
    { font: '600 18px Georgia, serif', colour: GOLD, align: 'center' });
  text(`Total score ${campaign.totalScore} · ${campaign.totalStars} of ${LEVELS.length * 3} stars`,
    W / 2, 150, { font: '700 14px system-ui, sans-serif', colour: 'rgba(247,236,215,0.75)', align: 'center' });
  LEVELS.forEach((level, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 88 + col * 384, y = 182 + row * 238, w = 352, h = 216;
    const locked = i >= campaign.unlocked;
    const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y + 6, w, h, 14); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    rr(x, y, w, h, 14); ctx.fillStyle = PAPER; ctx.fill();
    if (hover && !locked) { ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.save();
    rr(x + 10, y + 10, w - 20, 128, 9); ctx.clip();
    ctx.drawImage(sceneImage(level.id, 0), 0, 150, PANEL_W * 2, 432, x + 10, y + 10, w - 20, 128);
    if (locked) { ctx.fillStyle = 'rgba(23,35,59,0.62)'; ctx.fillRect(x + 10, y + 10, w - 20, 128); }
    ctx.restore();
    if (locked) text('LOCKED', x + w / 2, y + 74, { font: '800 20px system-ui, sans-serif', colour: CREAM, align: 'center' });
    text(`${i + 1}. ${level.title}`, x + 16, y + 160, { font: '700 19px Georgia, serif', colour: INK });
    text(`${level.diffs.length} differences · ${level.time}s · ${level.subtitle}`,
      x + 16, y + 186, { font: '600 13px system-ui, sans-serif', colour: 'rgba(23,35,59,0.66)' });
    for (let s = 0; s < 3; s++) {
      starShape(x + w - 76 + s * 26, y + 160, 10, s < campaign.best[i].stars ? GOLD : 'rgba(23,35,59,0.16)');
    }
    if (!locked) buttons.push({ id: `level:${i}`, x, y, w, h });
  });
  text('Click a case, or press 1–6. Wrong clicks cost 25 points and 3 seconds; hints cost 50.',
    W / 2, 688, { font: '600 14.5px system-ui, sans-serif', colour: 'rgba(247,236,215,0.72)', align: 'center' });
}

function overlayCard(title, lines) {
  ctx.fillStyle = 'rgba(13,20,36,0.72)';
  ctx.fillRect(0, 0, W, H);
  const w = 560, h = 380, x = (W - w) / 2, y = (H - h) / 2;
  rr(x, y + 8, w, h, 20); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
  rr(x, y, w, h, 20); ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = CORAL; ctx.lineWidth = 4; ctx.stroke();
  text(title, W / 2, y + 62, { font: '800 40px Georgia, serif', colour: INK, align: 'center' });
  lines.forEach((line, i) => {
    text(line, W / 2, y + 118 + i * 30,
      { font: '600 17px system-ui, sans-serif', colour: 'rgba(23,35,59,0.8)', align: 'center' });
  });
  return { x, y, w, h };
}

function drawOverlay() {
  const level = LEVELS[levelIndex];
  if (screen === 'paused') {
    const { y } = overlayCard('Paused', [
      `${level.title} — ${round.foundCount} of ${round.total} found`,
      `${round.remaining} still hiding · ${Math.ceil(round.timeLeft)} seconds on the clock`,
    ]);
    button('resume', W / 2 - 220, y + 252, 200, 48, 'Resume (P)', { fill: TEAL, colour: PAPER });
    button('menu', W / 2 + 20, y + 252, 200, 48, 'Cases (Esc)');
  } else if (screen === 'won') {
    const stars = round.stars();
    const last = levelIndex === LEVELS.length - 1;
    const { y } = overlayCard(last ? 'Every case closed!' : 'Case closed!', [
      `${level.title}: all ${round.total} differences found`,
      `Score ${round.score} · ${Math.ceil(round.timeLeft)}s to spare · ${round.misses} wrong click${round.misses === 1 ? '' : 's'}`,
      last ? `Campaign total ${campaign.totalScore} · ${campaign.totalStars} stars` : 'The next case is unlocked.',
    ]);
    for (let s = 0; s < 3; s++) {
      starShape(W / 2 - 52 + s * 52, y + 226, 22, s < stars ? GOLD : 'rgba(23,35,59,0.16)');
    }
    if (!last) button('next', W / 2 - 238, y + 282, 152, 48, 'Next case →', { fill: CORAL, colour: PAPER });
    button('restart', W / 2 - 76, y + 282, 152, 48, 'Replay (R)');
    button('menu', W / 2 + 86, y + 282, 152, 48, 'Cases (Esc)');
  } else if (screen === 'lost') {
    const { y } = overlayCard('Time up', [
      `${level.title}: ${round.foundCount} of ${round.total} found`,
      `${round.remaining} stayed hidden — ringed in purple behind this card`,
      `Score ${round.score}. The twins keep their secrets… this time.`,
    ]);
    button('restart', W / 2 - 220, y + 252, 200, 48, 'Try again (R)', { fill: CORAL, colour: PAPER });
    button('menu', W / 2 + 20, y + 252, 200, 48, 'Cases (Esc)');
  }
}

function draw() {
  buttons = [];
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  backdrop();
  if (screen === 'menu') {
    drawMenu();
  } else {
    drawPanels();
    drawHud();
    if (screen !== 'playing') drawOverlay();
  }
}

// -------------------------------------------------------------------- input
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function panelPoint(p) {
  for (let side = 0; side < 2; side++) {
    const x = p.x - PANEL_X[side];
    const y = p.y - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { x, y, side };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toLogical(event);
  const hit = panelPoint(mouse);
  if (hit && screen === 'playing') {
    crosshair.x = hit.x;
    crosshair.y = hit.y;
    crosshair.visible = true;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  sound.ensure();
  mouse = toLogical(event);
  const btn = buttons.find((b) => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  if (btn) { activate(btn.id); return; }
  const hit = panelPoint(mouse);
  if (hit) {
    crosshair.x = hit.x;
    crosshair.y = hit.y;
    crosshair.visible = true;
    guessAt(hit.x, hit.y);
  }
});

function activate(id) {
  sound.click();
  if (id.startsWith('level:')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'pause' || id === 'resume') togglePause();
  else if (id === 'restart') startLevel(levelIndex);
  else if (id === 'next') startLevel(Math.min(LEVELS.length - 1, levelIndex + 1));
  else if (id === 'menu') { screen = 'menu'; say('Pick a case.'); }
  else if (id === 'sound') { sound.toggleMute(); say(sound.muted ? 'Sound off.' : 'Sound on.'); }
}

function togglePause() {
  if (screen === 'playing') { screen = 'paused'; say('Paused.'); }
  else if (screen === 'paused') { screen = 'playing'; say('Back to the hunt.'); }
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  sound.ensure();
  if (screen === 'menu') {
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length && n <= campaign.unlocked) startLevel(n - 1);
    return;
  }
  if (key === 'escape') { screen = 'menu'; return; }
  if (key === 'm') { sound.toggleMute(); return; }
  if (key === 'r') { startLevel(levelIndex); return; }
  if (key === 'p') { togglePause(); return; }
  if (screen === 'won' && (key === 'enter' || key === ' ')) {
    if (levelIndex < LEVELS.length - 1) startLevel(levelIndex + 1);
    return;
  }
  if (screen !== 'playing') return;
  if (key === 'h') { useHint(); return; }
  const step = event.shiftKey ? 42 : 14;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    crosshair.x = Math.min(PANEL_W, Math.max(0, crosshair.x + moves[key][0]));
    crosshair.y = Math.min(PANEL_H, Math.max(0, crosshair.y + moves[key][1]));
    crosshair.visible = true;
  } else if (key === 'enter' || key === ' ') {
    crosshair.visible = true;
    guessAt(crosshair.x, crosshair.y);
  }
});

// --------------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(t) {
  nowMs = t;
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (screen === 'playing' && round && !freezeClock) {
    round.tick(dt);
    const secs = Math.ceil(round.timeLeft);
    if (secs <= 10 && secs !== lastTickSecond && round.state === 'playing') {
      lastTickSecond = secs;
      sound.tick();
    }
    if (round.state === 'lost') finishLose();
  }
  draw();
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=cover|menu|harbor|complete): real game states,
// posed deterministically so the dossier shows found markers, several still
// unfound, and the remaining counter — exactly what a player would see.
function pose(shot) {
  freezeClock = true;
  if (shot === 'menu') {
    campaign.unlocked = 6;
    campaign.best = [
      { score: 940, stars: 3 }, { score: 1010, stars: 3 }, { score: 1120, stars: 2 },
      { score: 1180, stars: 2 }, { score: 0, stars: 0 }, { score: 0, stars: 0 },
    ];
    screen = 'menu';
  } else if (shot === 'harbor') {
    startLevel(1);
    ['sail-colour', 'lighthouse-stripe'].forEach((id) => round.found.add(id));
    round.score = 225;
    round.timeLeft = 82;
    crosshair = { x: 346, y: 230, visible: true };
    say('Found it — A lighthouse stripe changed colour. +125 · 4 to go.');
    messageUntil = Infinity;
  } else if (shot === 'complete') {
    startLevel(3);
    LEVELS[3].diffs.forEach((d) => round.found.add(d.id));
    round.timeLeft = 41;
    round.score = 800 + 41 * 5;
    round.state = 'won';
    campaign.recordWin(3, round);
    screen = 'won';
  } else {
    // cover: the lantern market mid-hunt, three ringed, four still hiding
    startLevel(2);
    ['moon-phase', 'lantern-colour', 'fruit-pile'].forEach((id) => round.found.add(id));
    round.score = 375;
    round.timeLeft = 74;
    round.hintsLeft = 2;
    round.hintId = 'awning-stripe';
    round.hintUntil = Infinity;
    crosshair = { x: 462, y: 240, visible: true };
    say('Found it — The fruit pile changed fruit. +125 · 4 to go.');
    messageUntil = Infinity;
  }
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) pose(params.get('shot'));
else if (params.has('level')) startLevel(Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level')) - 1)));
requestAnimationFrame(frame);
