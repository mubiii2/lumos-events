// Mobile-Optimized Luxury Ambient Music Engine for Lumos Events
// Uses latencyHint: 'playback', lightweight dual-delay lush ambience (no heavy FFT ConvolverNode),
// high-pass speaker protection (no phone speaker thuds), and smooth click-free envelopes.

type MusicListener = (state: { playing: boolean; mutedByUser: boolean }) => void;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Warm, airy C-Major / F-Lydian chord progression voiced in phone-friendly mid-register
// (Lowest note is C3 = 130 Hz — warm and rich with zero sub-bass speaker thuds)
const CHORD_PROGRESSION: {
  pad: number[];
  piano: number[];
  shimmer: number[];
}[] = [
  // Fmaj9
  { pad: [53, 60, 64], piano: [57, 60, 64, 67], shimmer: [72, 76, 79, 81] },
  // G6(add9)
  { pad: [55, 62, 64], piano: [59, 62, 64, 69], shimmer: [74, 76, 79, 83] },
  // Em7
  { pad: [52, 59, 62], piano: [55, 59, 62, 67], shimmer: [71, 74, 76, 79] },
  // Am9
  { pad: [57, 60, 64], piano: [57, 60, 64, 71], shimmer: [72, 76, 79, 81] },
  // Dm9
  { pad: [50, 57, 60], piano: [53, 57, 60, 64], shimmer: [69, 72, 76, 81] },
  // G13sus4
  { pad: [55, 60, 62], piano: [57, 60, 62, 67], shimmer: [72, 74, 76, 79] },
  // Cmaj9
  { pad: [48, 55, 59], piano: [55, 59, 62, 64], shimmer: [72, 74, 76, 79] },
  // Cmaj7/E
  { pad: [52, 55, 59], piano: [55, 59, 62, 67], shimmer: [71, 74, 76, 84] },
];

const CHORD_DURATION_SEC = 6.2;

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private spaceSend: GainNode | null = null;

  private playing = false;
  private mutedByUser = false;
  private hiddenPaused = false;
  private targetVolume = 0.24;

  private chordIndex = 0;
  private chordTimer: number | null = null;
  private shimmerTimer: number | null = null;
  private listeners = new Set<MusicListener>();

  private notify() {
    const snapshot = { playing: this.playing, mutedByUser: this.mutedByUser };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public subscribe(fn: MusicListener): () => void {
    this.listeners.add(fn);
    fn({ playing: this.playing, mutedByUser: this.mutedByUser });
    return () => {
      this.listeners.delete(fn);
    };
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public isMutedByUser(): boolean {
    return this.mutedByUser;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      // 'playback' requests a larger audio buffer on mobile iOS/Android so WebGL 3D never causes audio stutters
      let ctx: AudioContext;
      try {
        ctx = new AudioCtx({ latencyHint: 'playback' });
      } catch {
        ctx = new AudioCtx();
      }

      const now = ctx.currentTime;

      // Speaker-safe high-pass filter (removes sub-bass rumble/thuds on phone speakers)
      const highPass = ctx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.frequency.setValueAtTime(140, now);
      highPass.Q.setValueAtTime(0.7, now);

      // Silky warm low-pass filter (keeps tones smooth and gentle, never harsh)
      const lowPass = ctx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.setValueAtTime(2800, now);
      lowPass.Q.setValueAtTime(0.5, now);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);

      const dryBus = ctx.createGain();
      dryBus.gain.setValueAtTime(0.8, now);

      // Lightweight dual cross-feedback delay ambience (1% CPU of ConvolverNode — zero mobile stuttering!)
      const spaceSend = ctx.createGain();
      spaceSend.gain.setValueAtTime(0.42, now);

      const delayA = ctx.createDelay(1.0);
      delayA.delayTime.setValueAtTime(0.37, now);

      const delayB = ctx.createDelay(1.0);
      delayB.delayTime.setValueAtTime(0.53, now);

      const fbA = ctx.createGain();
      fbA.gain.setValueAtTime(0.36, now);

      const fbB = ctx.createGain();
      fbB.gain.setValueAtTime(0.34, now);

      const dampFilter = ctx.createBiquadFilter();
      dampFilter.type = 'lowpass';
      dampFilter.frequency.setValueAtTime(1750, now);

      const spaceReturn = ctx.createGain();
      spaceReturn.gain.setValueAtTime(0.55, now);

      // Cross-feedback network: send -> delayA -> damp -> delayB -> fb -> delayA
      spaceSend.connect(delayA);
      spaceSend.connect(delayB);

      delayA.connect(dampFilter);
      delayB.connect(dampFilter);

      dampFilter.connect(spaceReturn);
      dampFilter.connect(fbA);
      dampFilter.connect(fbB);

      fbA.connect(delayB);
      fbB.connect(delayA);

      // Master signal path
      dryBus.connect(highPass);
      spaceReturn.connect(highPass);
      highPass.connect(lowPass);
      lowPass.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.spaceSend = spaceSend;
    }
    return this.ctx;
  }

  /** Soft warm pad voice — pure sine wave with ultra-smooth click-free envelope */
  private triggerPadVoice(freq: number, startTime: number, duration: number, peak: number) {
    if (!this.ctx || !this.dryBus || !this.spaceSend) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const env = ctx.createGain();
    // Click-free start at 0, gentle 1.8s swell, smooth fade out back to 0 before stop
    env.gain.setValueAtTime(0, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 1.8);
    env.gain.setValueAtTime(peak * 0.88, startTime + duration - 1.8);
    env.gain.linearRampToValueAtTime(0, startTime + duration + 0.6);

    osc.connect(env);
    env.connect(this.dryBus);
    env.connect(this.spaceSend);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.75);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  /** Warm felt Rhodes / electric piano note with soft harmonic bloom */
  private triggerFeltPianoNote(freq: number, startTime: number, peak = 0.068) {
    if (!this.ctx || !this.dryBus || !this.spaceSend) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, startTime);
    // 45ms soft felt hammer attack (never clicks or thuds!)
    env.gain.linearRampToValueAtTime(peak, startTime + 0.045);
    env.gain.setTargetAtTime(0.0001, startTime + 0.08, 1.15);
    env.gain.setTargetAtTime(0, startTime + 3.6, 0.15);

    osc.connect(env);
    env.connect(this.dryBus);
    env.connect(this.spaceSend);

    osc.start(startTime);
    osc.stop(startTime + 4.55);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  /** Delicate high-register Lumos harp / celesta sparkle */
  private triggerShimmerNote(freq: number, startTime: number) {
    if (!this.ctx || !this.dryBus || !this.spaceSend) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const peak = 0.026 + Math.random() * 0.012;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.06);
    env.gain.setTargetAtTime(0.0001, startTime + 0.1, 0.72);
    env.gain.setTargetAtTime(0, startTime + 2.2, 0.12);

    osc.connect(env);
    env.connect(this.dryBus);
    env.connect(this.spaceSend);

    osc.start(startTime);
    osc.stop(startTime + 2.95);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  private scheduleNextChord = () => {
    if (!this.playing || !this.ctx) return;
    // Schedule 120ms ahead so mobile JS event-loop jitter never causes late/clipped note starts
    const now = this.ctx.currentTime + 0.12;
    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];

    // 1. Warm velvet pad (3 clean voices)
    chord.pad.forEach((midi, idx) => {
      this.triggerPadVoice(midiToFreq(midi), now + idx * 0.06, CHORD_DURATION_SEC, 0.055);
    });

    // 2. Gently rolled felt piano chord (4 voices)
    chord.piano.forEach((midi, idx) => {
      const strum = 0.08 + idx * 0.085;
      const peak = 0.06 + (idx === chord.piano.length - 1 ? 0.012 : 0);
      this.triggerFeltPianoNote(midiToFreq(midi), now + strum, peak);
    });

    // 3. Soft mid-bar melodic echo note
    const echoMidi = chord.piano[1 + (this.chordIndex % 2)];
    this.triggerFeltPianoNote(midiToFreq(echoMidi), now + CHORD_DURATION_SEC * 0.5, 0.042);

    this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    this.chordTimer = window.setTimeout(this.scheduleNextChord, CHORD_DURATION_SEC * 1000);
  };

  private scheduleNextShimmer = () => {
    if (!this.playing || !this.ctx) return;
    const chord =
      CHORD_PROGRESSION[
        (this.chordIndex - 1 + CHORD_PROGRESSION.length) % CHORD_PROGRESSION.length
      ];
    const pool = chord.shimmer;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const now = this.ctx.currentTime + 0.12;

    this.triggerShimmerNote(midiToFreq(pick), now);

    // Occasional gentle 2-note harp grace figure
    if (Math.random() < 0.35) {
      const second = pool[(pool.indexOf(pick) + 1) % pool.length];
      this.triggerShimmerNote(midiToFreq(second), now + 0.45);
    }

    const nextDelayMs = 1900 + Math.random() * 1900;
    this.shimmerTimer = window.setTimeout(this.scheduleNextShimmer, nextDelayMs);
  };

  private clearTimers() {
    if (this.chordTimer !== null) {
      window.clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.shimmerTimer !== null) {
      window.clearTimeout(this.shimmerTimer);
      this.shimmerTimer = null;
    }
  }

  public async start(explicitUserAction = false): Promise<boolean> {
    if (explicitUserAction) {
      this.mutedByUser = false;
    }
    if (this.mutedByUser && !explicitUserAction) {
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      return false;
    }

    if (ctx.state !== 'running') {
      return false;
    }

    if (this.playing) return true;
    this.playing = true;
    this.hiddenPaused = false;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.targetVolume, now + 1.8);

    this.scheduleNextChord();
    this.shimmerTimer = window.setTimeout(this.scheduleNextShimmer, 1500);

    this.notify();
    return true;
  }

  public stop(byUser = true) {
    if (byUser) {
      this.mutedByUser = true;
    }
    if (!this.playing) {
      this.notify();
      return;
    }
    this.playing = false;
    this.clearTimers();

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.55);

      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.playing && ctxRef.state === 'running') {
          ctxRef.suspend().catch(() => {});
        }
      }, 650);
    }

    this.notify();
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.stop(true);
      return false;
    } else {
      return this.start(true);
    }
  }

  public handleVisibilityChange(hidden: boolean) {
    if (hidden && this.playing) {
      this.hiddenPaused = true;
      this.stop(false);
    } else if (!hidden && this.hiddenPaused && !this.mutedByUser) {
      this.hiddenPaused = false;
      this.start(false);
    }
  }
}

export const ambientMusic = new AmbientMusicEngine();
