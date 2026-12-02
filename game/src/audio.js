// Sprout & Season — every sound is synthesised with WebAudio: short blips for
// planting, watering and harvesting, a little jingle at the end of a day, and a
// soft two-oscillator pad that hums under the garden. No audio files, no network.

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.padNodes = null;
    this.muted = false;
  }

  /** Create the context on the first user gesture (browsers require one). */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
    } catch {
      return false;
    }
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startPad();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  /** A single short tone that slides from `from` to `to` over `seconds`. */
  tone(from, to, seconds, type = 'sine', volume = 0.25, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  /** A soft burst of filtered noise: the watering can's sprinkle. */
  sprinkle() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * 0.35);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  plant() {
    this.tone(320, 180, 0.14, 'triangle', 0.3);
    this.tone(520, 340, 0.12, 'sine', 0.18, 0.05);
  }

  water() {
    this.sprinkle();
    this.tone(660, 880, 0.18, 'sine', 0.12, 0.08);
  }

  harvest() {
    this.tone(523, 523, 0.1, 'triangle', 0.25);
    this.tone(659, 659, 0.1, 'triangle', 0.25, 0.09);
    this.tone(784, 784, 0.16, 'triangle', 0.25, 0.18);
  }

  coin() {
    this.tone(988, 1319, 0.12, 'sine', 0.2);
  }

  dayEnd() {
    const notes = [392, 494, 587, 784];
    notes.forEach((n, i) => this.tone(n, n, 0.22, 'triangle', 0.2, i * 0.12));
  }

  seasonChange() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, n, 0.3, 'sine', 0.18, i * 0.14));
  }

  click() {
    this.tone(700, 500, 0.06, 'square', 0.08);
  }

  /** The garden's hum: two slow detuned sines and a gentle low pulse. */
  startPad() {
    if (!this.ctx || this.padNodes) return;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.05;
    gain.connect(this.master);
    const oscA = this.ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 220;
    const oscB = this.ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 277.18;
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    oscA.connect(gain);
    oscB.connect(gain);
    oscA.start();
    oscB.start();
    lfo.start();
    this.padNodes = { oscA, oscB, lfo, gain };
  }
}
