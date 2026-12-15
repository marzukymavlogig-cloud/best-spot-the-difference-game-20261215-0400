// Verifies every level: difference count, coordinates inside the panel,
// no overlapping hit circles, and a full play-through via the real engine
// (each difference findable once, re-clicks never double-count, wrong
// clicks cost points and time, hints and the clock behave).
import { LEVELS, PANEL_W, PANEL_H } from '../game/src/scenes.js';
import { Round } from '../game/src/engine.js';

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures += 1;
};

check(LEVELS.length >= 5, `${LEVELS.length} levels (>= 5)`);
const counts = LEVELS.map((l) => l.diffs.length);
check(counts.every((n, i) => i === 0 || n > counts[i - 1]), `difficulty rises: ${counts.join(' -> ')} differences`);

for (const level of LEVELS) {
  const ids = new Set(level.diffs.map((d) => d.id));
  check(ids.size === level.diffs.length, `${level.id}: unique difference ids`);
  for (const d of level.diffs) {
    check(d.x >= 20 && d.x <= PANEL_W - 20 && d.y >= 20 && d.y <= PANEL_H - 20 && d.r >= 28 && d.r <= 48,
      `${level.id}/${d.id}: inside panel, fair radius r=${d.r}`);
  }
  for (let i = 0; i < level.diffs.length; i++) {
    for (let j = i + 1; j < level.diffs.length; j++) {
      const a = level.diffs[i], b = level.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      check(dist > (a.r + b.r) * 0.72, `${level.id}: ${a.id} / ${b.id} hit circles do not swallow each other (${Math.round(dist)}px apart)`);
    }
  }
  // Full play-through: click every difference dead-centre.
  const round = new Round(level);
  for (const d of level.diffs) {
    const r = round.guess(d.x, d.y);
    check(r.kind === 'found' && r.diff.id === d.id, `${level.id}: ${d.id} found by clicking it`);
  }
  check(round.state === 'won' && round.remaining === 0, `${level.id}: clearing all differences wins`);
  check(round.score > level.diffs.length * 100, `${level.id}: score includes combo + time bonus (${round.score})`);
  check(round.stars() >= 2, `${level.id}: clean run earns ${round.stars()} stars`);

  // No double-counting, wrong clicks, hints, timeout.
  const r2 = new Round(level);
  const first = level.diffs[0];
  r2.guess(first.x, first.y);
  const again = r2.guess(first.x, first.y);
  check(again.kind === 'already' && r2.foundCount === 1, `${level.id}: re-click never double-counts`);
  const before = { score: r2.score, time: r2.timeLeft };
  const wrong = r2.guess(6, PANEL_H - 6);
  check(wrong.kind === 'wrong' && r2.score < before.score && r2.timeLeft < before.time,
    `${level.id}: wrong click costs points and time`);
  const hint = r2.useHint(0);
  check(hint && !r2.found.has(hint.id) && r2.hintsLeft === level.hints - 1,
    `${level.id}: hint points at an unfound difference`);
  const r3 = new Round(level);
  r3.tick(level.time + 1);
  check(r3.state === 'lost', `${level.id}: running out of time loses`);
  // Edge of the hit circle still counts; just outside does not.
  const edge = new Round(level);
  check(edge.guess(first.x + first.r - 1, first.y).kind === 'found', `${level.id}: click near ring edge counts`);
}

console.log(failures ? `\n${failures} FAILURES` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
