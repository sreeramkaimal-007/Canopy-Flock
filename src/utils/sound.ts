class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect() {
    this.playTone(520, 0.09, 'triangle', 0.11, 0, 680);
  }

  public playDeselect() {
    this.playTone(460, 0.07, 'triangle', 0.08, 0, 360);
  }

  public playMove(count = 1) {
    this.playTone(440, 0.11, 'sine', 0.1, 0, 580);
    if (count > 1) {
      this.playTone(554.37, 0.1, 'sine', 0.08, 0.05, 690);
    }
  }

  public playInvalid() {
    this.playTone(210, 0.12, 'triangle', 0.09, 0, 160);
  }

  public playUndo() {
    this.playTone(420, 0.09, 'sine', 0.09, 0, 320);
  }

  public playAddBranch() {
    this.playTone(392, 0.12, 'triangle', 0.1, 0);
    this.playTone(523.25, 0.16, 'triangle', 0.11, 0.07);
  }

  public playFlockClear() {
    // Cheerful ascending bird song arpeggio
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.16, 'sine', 0.11, idx * 0.065, n * 1.06);
    });
  }

  public playVictory() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.35, 'triangle', 0.11, idx * 0.09);
    });
    this.playTone(1318.5, 0.55, 'sine', 0.12, 0.4);
  }
}

export const soundEngine = new SoundEngine();
