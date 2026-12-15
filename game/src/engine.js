// Pure game rules for Double Take: guessing, scoring, hints, timer, stars.
// No DOM, no canvas — tests/verify-levels.mjs imports this in Node and plays
// every level to completion to prove each difference is findable exactly once.

export const SCORE = {
  find: 100,
  comboStep: 25,      // extra per consecutive find without a miss
  wrong: -25,
  wrongSeconds: 3,    // a wrong click also costs time
  hint: -50,
  secondBonus: 5,     // per second left when the level is cleared
};

export class Round {
  constructor(level) {
    this.level = level;
    this.found = new Set();
    this.timeLeft = level.time;
    this.hintsLeft = level.hints;
    this.score = 0;
    this.combo = 0;
    this.misses = 0;
    this.hintsUsed = 0;
    this.state = 'playing'; // playing | won | lost
    this.hintId = null;
    this.hintUntil = 0;
  }

  get total() { return this.level.diffs.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.found.size; }

  // A guess in panel coordinates (either picture). Returns a result object:
  // {kind:'found', diff, points} | {kind:'already', diff} | {kind:'wrong'} | {kind:'over'}
  guess(x, y) {
    if (this.state !== 'playing') return { kind: 'over' };
    let nearest = null;
    let nearestDist = Infinity;
    for (const diff of this.level.diffs) {
      const d = Math.hypot(x - diff.x, y - diff.y);
      if (d < nearestDist) { nearestDist = d; nearest = diff; }
    }
    if (nearest && nearestDist <= nearest.r) {
      if (this.found.has(nearest.id)) return { kind: 'already', diff: nearest };
      this.found.add(nearest.id);
      const points = SCORE.find + this.combo * SCORE.comboStep;
      this.combo += 1;
      this.score += points;
      if (this.hintId === nearest.id) this.hintId = null;
      if (this.remaining === 0) {
        this.state = 'won';
        this.score += Math.ceil(this.timeLeft) * SCORE.secondBonus;
      }
      return { kind: 'found', diff: nearest, points };
    }
    this.combo = 0;
    this.misses += 1;
    this.score = Math.max(0, this.score + SCORE.wrong);
    this.timeLeft = Math.max(0, this.timeLeft - SCORE.wrongSeconds);
    if (this.timeLeft <= 0) this.state = 'lost';
    return { kind: 'wrong' };
  }

  // Reveal a pulsing ring around one unfound difference for a few seconds.
  useHint(nowMs) {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return null;
    const open = this.level.diffs.filter((d) => !this.found.has(d.id));
    if (!open.length) return null;
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.combo = 0;
    this.score = Math.max(0, this.score + SCORE.hint);
    this.hintId = open[0].id;
    this.hintUntil = nowMs + 3200;
    return open[0];
  }

  tick(dtSeconds) {
    if (this.state !== 'playing') return this.state;
    this.timeLeft = Math.max(0, this.timeLeft - dtSeconds);
    if (this.timeLeft <= 0) this.state = 'lost';
    return this.state;
  }

  // 3 stars: clean and quick. 2: cleared with room. 1: cleared at all.
  stars() {
    if (this.state !== 'won') return 0;
    if (this.misses === 0 && this.hintsUsed === 0 && this.timeLeft >= this.level.time * 0.3) return 3;
    if (this.misses <= 3 && this.timeLeft >= this.level.time * 0.12) return 2;
    return 1;
  }
}

export class Campaign {
  constructor(levels) {
    this.levels = levels;
    this.unlocked = 1;
    this.best = levels.map(() => ({ score: 0, stars: 0 }));
  }

  get totalScore() { return this.best.reduce((sum, b) => sum + b.score, 0); }
  get totalStars() { return this.best.reduce((sum, b) => sum + b.stars, 0); }

  recordWin(index, round) {
    const stars = round.stars();
    if (round.score > this.best[index].score) this.best[index].score = round.score;
    if (stars > this.best[index].stars) this.best[index].stars = stars;
    this.unlocked = Math.min(this.levels.length, Math.max(this.unlocked, index + 2));
    return stars;
  }

  save() {
    try {
      localStorage.setItem('double-take-progress', JSON.stringify({ unlocked: this.unlocked, best: this.best }));
    } catch { /* private mode: progress simply does not persist */ }
  }

  load() {
    try {
      const raw = localStorage.getItem('double-take-progress');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Number.isInteger(data.unlocked)) this.unlocked = Math.min(this.levels.length, Math.max(1, data.unlocked));
      if (Array.isArray(data.best)) {
        data.best.forEach((b, i) => {
          if (this.best[i] && b) this.best[i] = { score: b.score | 0, stars: b.stars | 0 };
        });
      }
    } catch { /* corrupted save: start fresh */ }
  }
}
