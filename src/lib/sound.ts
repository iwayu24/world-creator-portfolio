"use client";

type BgmMode = "village" | "battle" | null;

class ChiptuneSynth {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private bgmMode: BgmMode = null;
  private bgmTimer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) {
      this.stopBgm();
    } else if (this.bgmMode) {
      const mode = this.bgmMode;
      this.bgmMode = null;
      this.startBgm(mode);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    volume = 0.06,
    delay = 0,
    slideToFreq?: number
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, slideToFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCursor() {
    this.playTone(740, 0.055, "square", 0.045);
  }

  playConfirm() {
    this.playTone(587.33, 0.06, "square", 0.055, 0);
    this.playTone(880, 0.11, "square", 0.055, 0.06);
  }

  playCancel() {
    this.playTone(440, 0.07, "triangle", 0.06, 0);
    this.playTone(311, 0.1, "triangle", 0.05, 0.06);
  }

  playHit() {
    this.playTone(190, 0.09, "sawtooth", 0.07, 0, 75);
  }

  playCrit() {
    this.playTone(520, 0.07, "square", 0.07, 0);
    this.playTone(784, 0.08, "square", 0.07, 0.06);
    this.playTone(1046.5, 0.16, "square", 0.07, 0.12);
  }

  playHeal() {
    this.playTone(523.25, 0.08, "triangle", 0.065, 0);
    this.playTone(659.25, 0.08, "triangle", 0.065, 0.07);
    this.playTone(783.99, 0.16, "triangle", 0.065, 0.14);
  }

  playShutter() {
    this.playTone(1100, 0.04, "square", 0.05, 0, 400);
    this.playTone(1450, 0.05, "triangle", 0.045, 0.05, 700);
  }

  playChest() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) =>
      this.playTone(n, 0.11, "square", 0.055, idx * 0.08)
    );
  }

  playLevelUp() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) =>
      this.playTone(n, idx === notes.length - 1 ? 0.28 : 0.1, "square", 0.06, idx * 0.09)
    );
  }

  startBgm(mode: Exclude<BgmMode, null>) {
    this.bgmMode = mode;
    if (!this.enabled || typeof window === "undefined") return;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.step = 0;

    const villageMelody = [
      392.0, 493.88, 587.33, 493.88,
      523.25, 659.25, 587.33, 493.88,
      440.0, 523.25, 493.88, 392.0,
      329.63, 392.0, 440.0, 392.0,
    ];
    const battleMelody = [
      329.63, 329.63, 392.0, 440.0,
      493.88, 440.0, 392.0, 329.63,
      293.66, 329.63, 392.0, 523.25,
      493.88, 440.0, 392.0, 329.63,
    ];

    const intervalMs = mode === "battle" ? 210 : 320;
    const notes = mode === "battle" ? battleMelody : villageMelody;

    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const freq = notes[this.step % notes.length];
      this.playTone(
        freq,
        mode === "battle" ? 0.14 : 0.22,
        mode === "battle" ? "square" : "triangle",
        0.025
      );
      if (this.step % 2 === 0) {
        this.playTone(freq * 0.5, 0.2, "triangle", 0.02);
      }
      this.step += 1;
    }, intervalMs);
  }

  stopBgm() {
    if (typeof window !== "undefined" && this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new ChiptuneSynth();
