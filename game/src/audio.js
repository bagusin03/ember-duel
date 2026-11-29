// Ember Duel — audio.js
// One job: tiny synthesized sound effects with the Web Audio API.
// No audio files are shipped; every sound is an oscillator burst made
// at run time. Silent until the first user gesture (browser rule).

export class SFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  noise(dur, vol, lowpass) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
  }
  jab() { this.noise(0.07, 0.25, 1800); this.tone(180, 0.06, 'square', 0.12, 90); }
  heavy() { this.noise(0.14, 0.4, 900); this.tone(120, 0.14, 'square', 0.2, 55); }
  block() { this.tone(620, 0.08, 'triangle', 0.2, 420); }
  special() { this.tone(300, 0.25, 'sawtooth', 0.14, 900); }
  jump() { this.tone(240, 0.1, 'sine', 0.1, 420); }
  ko() { this.noise(0.5, 0.5, 500); this.tone(90, 0.5, 'sawtooth', 0.25, 35); }
  round() { this.tone(520, 0.12, 'triangle', 0.2); setTimeout(() => this.tone(780, 0.2, 'triangle', 0.2), 130); }
}
