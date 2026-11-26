const MUTE_KEY = 'duaxe.muted';

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12);

/** Everything is synthesised with WebAudio, so there are no files to load. */
export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private musicTimer = 0;
  private musicStep = 0;
  muted: boolean;

  constructor() {
    let m = false;
    try {
      m = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      /* default: sound on */
    }
    this.muted = m;
  }

  /** Must run inside a click or tap: browsers only allow audio after one. */
  unlock(): void {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      this.master.connect(this.ctx.destination);
      this.startEngine();
    }
    void this.ctx.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      /* not remembered */
    }
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(muted ? 0 : 0.6, this.ctx.currentTime, 0.05);
  }

  /** Engine pitch follows speed; 0 is idle. */
  engine(speed: number): void {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    const t = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(40 + speed * 3.2, t, 0.12);
    this.engineGain.gain.setTargetAtTime(speed > 0 ? 0.05 : 0.015, t, 0.2);
  }

  correct(): void {
    [72, 76, 79, 84].forEach((n, i) => this.tone(NOTE(n), i * 0.07, 0.16, 'square', 0.12));
  }

  wrong(): void {
    this.tone(NOTE(50), 0, 0.22, 'sawtooth', 0.16, NOTE(43));
    this.tone(NOTE(45), 0.2, 0.32, 'sawtooth', 0.14, NOTE(38));
  }

  won(): void {
    this.stopMusic();
    [72, 76, 79, 76, 79, 84].forEach((n, i) => this.tone(NOTE(n), i * 0.13, i === 5 ? 0.6 : 0.14, 'square', 0.12));
  }

  lost(): void {
    this.stopMusic();
    [67, 63, 60, 55].forEach((n, i) => this.tone(NOTE(n), i * 0.22, 0.28, 'triangle', 0.18));
  }

  /** A soft looping bass line while racing. */
  startMusic(): void {
    if (!this.ctx) return;
    this.stopMusic();
    const bass = [48, 48, 55, 48, 53, 53, 55, 50];
    const beat = 0.24;
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      const n = bass[this.musicStep % bass.length];
      this.tone(NOTE(n), 0, beat * 0.9, 'triangle', 0.07);
      if (this.musicStep % 2 === 0) this.tone(NOTE(n + 24), 0, 0.05, 'square', 0.02);
      this.musicStep++;
    }, beat * 1000);
  }

  stopMusic(): void {
    window.clearInterval(this.musicTimer);
  }

  private startEngine(): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 50;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.015;
    osc.connect(filter).connect(gain).connect(this.master!);
    osc.start();
    this.engineOsc = osc;
    this.engineGain = gain;
  }

  private tone(freq: number, delay: number, dur: number, type: OscillatorType, vol: number, endFreq?: number): void {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }
}
