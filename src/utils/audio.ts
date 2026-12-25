class CelebrationAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    delay = 0,
    volume = 0.08,
    type: OscillatorType = 'triangle'
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private createNoiseBuffer(durationSec: number): AudioBuffer | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playClick(): void {
    this.playTone(580, 0.055, 0, 0.045, 'sine');
  }

  public playTick(intensity = 1): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = 920 + Math.random() * 140;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

    const peak = Math.min(0.068, 0.038 * intensity);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playBlowOut(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const buffer = this.createNoiseBuffer(0.28);
    if (!ctx || !buffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.24);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.28);
  }

  public playApplause(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const buffer = this.createNoiseBuffer(0.09);
    if (!buffer) return;

    // Gentle layered hand-clap bursts resembling warm birthday applause
    const claps = 22;
    for (let i = 0; i < claps; i++) {
      const delay = i * 0.052 + Math.random() * 0.035;
      const now = ctx.currentTime + delay;

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + Math.random() * 900, now);
      filter.Q.setValueAtTime(1.5, now);

      const gain = ctx.createGain();
      const fadeEnvelope = i < 4 ? (i + 1) / 4 : i > claps - 6 ? (claps - i) / 6 : 1;
      const peak = (0.042 + Math.random() * 0.025) * fadeEnvelope;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      src.start(now);
      src.stop(now + 0.08);
    }
  }

  public playHeartbeat(): void {
    if (this.muted) return;
    // Soft realistic "lub-dub" low thump for suspenseful final roll
    this.playTone(68, 0.14, 0, 0.095, 'sine');
    this.playTone(58, 0.16, 0.17, 0.072, 'sine');
  }

  public playWheelEnterChime(): void {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.42, i * 0.075, 0.065, 'triangle');
    });
  }

  public playEnvelopeOpen(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.36, i * 0.065, 0.06, 'sine');
    });
  }

  public playBirthdayPhrase(): void {
    const notes: Array<[number, number, number]> = [
      [349.23, 0.22, 0.0],
      [349.23, 0.18, 0.24],
      [392.0, 0.36, 0.44],
      [349.23, 0.36, 0.84],
      [466.16, 0.36, 1.24],
      [440.0, 0.65, 1.64],
    ];
    notes.forEach(([freq, dur, delay]) => {
      this.playTone(freq, dur, delay, 0.075, 'triangle');
      this.playTone(freq * 2, dur * 0.7, delay, 0.018, 'sine');
    });
  }

  public playCashWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.38, i * 0.085, 0.085, 'triangle');
    });
    this.playTone(1318.5, 0.5, 0.34, 0.04, 'sine');
    this.playApplause();
  }

  public playTryAgain(): void {
    const notes: Array<[number, number, number]> = [
      [392.0, 0.18, 0.0],
      [369.99, 0.18, 0.2],
      [349.23, 0.22, 0.4],
      [329.63, 0.45, 0.62],
    ];
    notes.forEach(([freq, dur, delay]) => {
      this.playTone(freq, dur, delay, 0.07, 'sine');
    });
  }

  public playGrandWin(): void {
    const arp = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    arp.forEach((freq, i) => {
      this.playTone(freq, 0.45, i * 0.095, 0.08, 'triangle');
    });
    [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
      this.playTone(freq, 1.35, 0.68, 0.055, 'sine');
    });
    this.playApplause();
  }
}

export const audioEngine = new CelebrationAudio();
