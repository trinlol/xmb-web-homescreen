// ============================================================================
// Cross-Media Bar Web Audio Synthesizer (UI SFX, Startup Chime & Music + FFT)
// ============================================================================

export class XmbAudioEngine {
  constructor() {
    this.ctx = null;
    this.keyTonesEnabled = true;
    this.musicTimer = null;
    this.currentTrack = null;
    this.musicGain = null;
    this.analyser = null;
    this.freqData = null;
    this.musicVolume = 0.14;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setKeyTones(enabled) {
    this.keyTonesEnabled = enabled;
  }

  playNav() {
    if (!this.keyTonesEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1680, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.032);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.Q.setValueAtTime(2.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.042);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  playConfirm() {
    if (!this.keyTonesEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.035);
      gain.gain.setValueAtTime(0.001, now + idx * 0.035);
      gain.gain.linearRampToValueAtTime(0.085, now + idx * 0.035 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.035 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.18);
    });
  }

  playBack() {
    if (!this.keyTonesEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playOptions() {
    if (!this.keyTonesEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, now);
    osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.07);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playScreenshot() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.06);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playTrophy() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.07 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.45);
    });
  }

  playBootChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [110, 164.81, 220, 246.94, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * 0.992, now);
      osc.frequency.linearRampToValueAtTime(f, now + 0.85);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1650, now + 1.1);
      filter.frequency.exponentialRampToValueAtTime(600, now + 2.6);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.03, now + 0.75);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 2.8);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.9);
    });
  }

  playTone(freq, duration = 0.08, type = 'square', vol = 0.06, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playTrack(track) {
    this.stopMusic();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentTrack = track;
    this.musicGain = ctx.createGain();
    this.musicGain.gain.setValueAtTime(this.musicVolume, ctx.currentTime);

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.musicGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    let step = 0;
    const sequence = track.notes;
    const bassSeq = track.bass || sequence.map(n => n * 0.5);
    const intervalMs = track.tempoMs || 440;

    const triggerStep = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const freq = sequence[step % sequence.length];
      const bassFreq = bassSeq[Math.floor(step / 2) % bassSeq.length];
      step++;

      if (freq) {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = track.wave || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + (intervalMs / 1000) * 1.4);
        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + (intervalMs / 1000) * 1.45);
      }

      if (step % 2 === 1 && bassFreq) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bassFreq, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.24, now + 0.05);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + (intervalMs / 1000) * 2.1);
        bOsc.connect(bGain);
        bGain.connect(this.musicGain);
        bOsc.start(now);
        bOsc.stop(now + (intervalMs / 1000) * 2.2);
      }
    };

    triggerStep();
    this.musicTimer = window.setInterval(triggerStep, intervalMs);
  }

  getVisualizerData() {
    if (!this.analyser || !this.freqData || !this.currentTrack) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    return this.freqData;
  }

  getAudioEnergy() {
    const data = this.getVisualizerData();
    if (!data) return 0;
    let sum = 0;
    for (let i = 0; i < 16; i++) sum += data[i];
    return sum / (16 * 255);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain) {
      try { this.musicGain.disconnect(); } catch {}
      this.musicGain = null;
    }
    if (this.analyser) {
      try { this.analyser.disconnect(); } catch {}
      this.analyser = null;
    }
    this.currentTrack = null;
  }
}
