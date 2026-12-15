// Tiny WebAudio synth: every sound is an oscillator, no audio files, no network.
// Sounds: find (bright two-note chime), wrong (low buzz), hint (soft ping),
// tick (last-seconds clock), win (little arpeggio), lose (falling notes), click.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, { at = 0, dur = 0.16, type = 'sine', gain = 0.16, slide = 0 } = {}) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, { dur: 0.06, type: 'triangle', gain: 0.08 }); }
  find(combo = 0) {
    const base = 740 + Math.min(combo, 6) * 60;
    this.tone(base, { dur: 0.14, type: 'triangle', gain: 0.18 });
    this.tone(base * 1.5, { at: 0.09, dur: 0.22, type: 'triangle', gain: 0.16 });
    this.tone(base * 2, { at: 0.18, dur: 0.18, type: 'sine', gain: 0.07 });
  }
  wrong() { this.tone(150, { dur: 0.22, type: 'sawtooth', gain: 0.07, slide: -60 }); }
  hint() { this.tone(1180, { dur: 0.3, type: 'sine', gain: 0.1 }); this.tone(1560, { at: 0.12, dur: 0.3, gain: 0.06 }); }
  tick() { this.tone(980, { dur: 0.05, type: 'square', gain: 0.035 }); }
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, { at: i * 0.13, dur: 0.34, type: 'triangle', gain: 0.16 })); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, { at: i * 0.2, dur: 0.36, type: 'triangle', gain: 0.14 })); }
}
