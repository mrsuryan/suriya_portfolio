/* ─────────────────────────────────────────────────────────────────
   Zero-Dependency Web Audio Ambience & Footstep Synthesizer
   OFF by default — plays soft wood-floor step ticks synchronized with
   human walking bob only after the visitor clicks the Sound toggle.
───────────────────────────────────────────────────────────────── */

class WalkthroughAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.breezeGain = null;
  }

  toggle(nextState) {
    this.enabled = nextState;
    if (this.enabled) {
      this._ensureContext();
      if (this.ctx?.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this._startBreeze();
    } else {
      this._setBreeze(0);
    }
  }

  _ensureContext() {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
  }

  _startBreeze() {
    if (!this.ctx || this.breezeGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 280;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
    this.breezeGain = gain;
  }

  _setBreeze(volume) {
    if (!this.ctx || !this.breezeGain) return;
    this.breezeGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.25);
  }

  updateAmbience(progress) {
    if (!this.enabled) return;
    // Soft balcony breeze grows gently outdoors (Exterior & Balcony)
    const exterior = Math.max(0, 1 - progress / 0.16) * 0.05;
    const balcony = Math.max(0, (progress - 0.86) / 0.14) * 0.085;
    this._setBreeze(Math.max(exterior, balcony));
  }

  playStep(surface = "wood") {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";

    const baseFreq = surface === "stone" ? 115 : surface === "terrazzo" ? 132 : 96;
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 14, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  dispose() {
    this._setBreeze(0);
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.breezeGain = null;
    }
  }
}

export const walkthroughAudio = new WalkthroughAudio();
