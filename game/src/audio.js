// Synthesized sound effects with WebAudio: no audio files, nothing loaded.

export class LakeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }

  tone(freq, dur, type = 'sine', gain = 0.18, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, gain = 0.12, filterFreq = 900, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  cast() { this.noise(0.35, 0.10, 1600); }
  plop() { this.tone(320, 0.18, 'sine', 0.22, 90); this.noise(0.12, 0.08, 700); }
  nibble() { this.tone(880, 0.07, 'triangle', 0.08); }
  bite() { this.tone(1175, 0.12, 'triangle', 0.20); this.tone(1568, 0.16, 'triangle', 0.18, null, 0.09); }
  hook() { this.noise(0.15, 0.14, 2200); this.tone(520, 0.14, 'triangle', 0.16, 780); }
  splash(big = false) { this.noise(big ? 0.5 : 0.25, big ? 0.20 : 0.11, 600); }
  snap() { this.tone(1400, 0.10, 'square', 0.10, 300); this.noise(0.1, 0.10, 3000); }
  reelClick() { this.noise(0.03, 0.045, 3200); }
  coin() { this.tone(988, 0.09, 'square', 0.07); this.tone(1319, 0.14, 'square', 0.07, null, 0.07); }
  caught(rarity = 1) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, null, i * 0.09));
    if (rarity >= 4) [1319, 1568].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, null, 0.38 + i * 0.1));
    this.splash(true);
  }
  dayEnd() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.14, null, i * 0.16)); }
  danger() { this.tone(196, 0.22, 'sawtooth', 0.14, 147); this.tone(196, 0.22, 'sawtooth', 0.14, 147, 0.26); }
  snip() { this.noise(0.06, 0.16, 4200); this.tone(1568, 0.09, 'square', 0.08, 880, 0.03); }
  chomp() { this.noise(0.09, 0.18, 1100); this.tone(240, 0.12, 'square', 0.12, 90); }
  gulp() { this.tone(420, 0.3, 'sine', 0.2, 70); this.splash(true); }
  boing() { this.tone(300, 0.18, 'triangle', 0.14, 720); }
  bubbles() { for (let i = 0; i < 5; i++) this.tone(500 + i * 160, 0.09, 'sine', 0.07, 900 + i * 160, i * 0.07); }
  grumble() { this.tone(110, 0.28, 'sawtooth', 0.10, 82); this.tone(98, 0.3, 'sawtooth', 0.10, 74, 0.2); }
  whoosh() { this.noise(0.16, 0.13, 2400); }
  punch() { this.noise(0.12, 0.22, 500); this.tone(160, 0.2, 'square', 0.16, 60); }
  chum() { this.noise(0.4, 0.10, 500); this.tone(240, 0.2, 'sine', 0.14, 70, 0.08); }
  alien() { [880, 1175, 880, 1568].forEach((f, i) => this.tone(f, 0.16, 'square', 0.07, null, i * 0.13)); }
  beam() { this.tone(300, 0.7, 'sine', 0.14, 2400); }
  mermaid() { [784, 988, 1175, 1568, 1175].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.10, null, i * 0.16)); }
  gift() { [1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.13, null, i * 0.1)); }
}
