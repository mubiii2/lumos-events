// Procedural Luxury Ambient Music Engine for Lumos Events
// Zero external audio files — 100% Web Audio API with custom stereo hall reverb,
// warm velvet pad, soft felt Rhodes chords, and delicate Lumos celesta shimmer.

type MusicListener = (state: { playing: boolean; mutedByUser: boolean }) => void;

// MIDI note number to frequency (Hz)
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Timeless, warm, peaceful luxury chord progression (C Major / F Lydian)
// Each chord has: bass (MIDI), pad/Rhodes voices (MIDI), and consonant shimmer notes (MIDI)
const CHORD_PROGRESSION: {
  bass: number;
  voices: number[];
  shimmer: number[];
}[] = [
  // Fmaj9
  { bass: 41, voices: [53, 57, 60, 64, 67], shimmer: [72, 76, 79, 81, 84] },
  // G6(add9)
  { bass: 43, voices: [55, 59, 62, 64, 69], shimmer: [74, 76, 79, 81, 83] },
  // Em7
  { bass: 40, voices: [52, 55, 59, 62, 67], shimmer: [71, 74, 76, 79, 83] },
  // Am9
  { bass: 45, voices: [52, 57, 60, 64, 71], shimmer: [72, 76, 79, 81, 84] },
  // Dm9
  { bass: 38, voices: [50, 57, 60, 64, 65], shimmer: [69, 72, 76, 77, 81] },
  // G13sus4
  { bass: 43, voices: [53, 57, 60, 62, 67], shimmer: [72, 74, 76, 79, 81] },
  // Cmaj9
  { bass: 36, voices: [48, 55, 59, 62, 64], shimmer: [72, 74, 76, 79, 83] },
  // Cmaj7/E (gentle lift back to Fmaj9)
  { bass: 40, voices: [52, 55, 59, 62, 67], shimmer: [71, 74, 76, 79, 84] },
];

const CHORD_DURATION_SEC = 6.4;

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;

  private playing = false;
  private mutedByUser = false;
  private hiddenPaused = false;
  private targetVolume = 0.28;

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

  /** Creates a lush, warm stereo hall impulse response for the ConvolverNode */
  private createWarmReverbIR(ctx: AudioContext, durationSec = 3.4, decay = 2.6): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      // Simple 1-pole lowpass state to keep reverb silky and warm (no harsh hiss)
      let lp1 = 0;
      let lp2 = 0;
      const alpha = 0.16;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soft pre-delay fade-in over first 25ms, then smooth exponential tail
        const fadeIn = Math.min(1, i / (sampleRate * 0.025));
        const env = fadeIn * Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        lp1 = lp1 + alpha * (white - lp1);
        lp2 = lp2 + alpha * (lp1 - lp2);
        data[i] = lp2 * env * 1.4;
      }
    }
    return buffer;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();

      // Master chain: dry/wet -> warm lowpass -> soft compressor -> masterGain -> destination
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, ctx.currentTime);
      compressor.knee.setValueAtTime(24, ctx.currentTime);
      compressor.ratio.setValueAtTime(3, ctx.currentTime);
      compressor.attack.setValueAtTime(0.03, ctx.currentTime);
      compressor.release.setValueAtTime(0.25, ctx.currentTime);

      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.setValueAtTime(3200, ctx.currentTime);
      warmFilter.Q.setValueAtTime(0.5, ctx.currentTime);

      const dryBus = ctx.createGain();
      dryBus.gain.setValueAtTime(0.7, ctx.currentTime);

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createWarmReverbIR(ctx, 3.4, 2.7);

      const reverbBus = ctx.createGain();
      reverbBus.gain.setValueAtTime(0.52, ctx.currentTime);

      dryBus.connect(warmFilter);
      reverbBus.connect(convolver);
      convolver.connect(warmFilter);

      warmFilter.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.reverbBus = reverbBus;
    }
    return this.ctx;
  }

  /** Plays a soft warm velvet pad note (sine + gently detuned triangle) */
  private triggerPadVoice(freq: number, startTime: number, duration: number, gainPeak: number, pan = 0) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const ctx = this.ctx;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.0022, startTime); // subtle +3.8 cent warmth

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, startTime);
    filter.frequency.linearRampToValueAtTime(1050, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(580, startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + 1.9);
    env.gain.setValueAtTime(gainPeak * 0.9, startTime + duration - 2.2);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 1.2);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.24, startTime);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, startTime);
      env.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.reverbBus);
    } else {
      env.connect(this.dryBus);
      env.connect(this.reverbBus);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 1.4);
    osc2.stop(startTime + duration + 1.4);
  }

  /** Plays a soft felt Rhodes / electric piano note with subtle harmonic bloom */
  private triggerFeltPianoNote(freq: number, startTime: number, velocity = 0.085, pan = 0) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const ctx = this.ctx;

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, startTime);

    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, startTime);

    const fundEnv = ctx.createGain();
    fundEnv.gain.setValueAtTime(0.0001, startTime);
    fundEnv.gain.linearRampToValueAtTime(velocity, startTime + 0.035);
    fundEnv.gain.exponentialRampToValueAtTime(velocity * 0.35, startTime + 1.4);
    fundEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 4.8);

    const harmEnv = ctx.createGain();
    harmEnv.gain.setValueAtTime(0.0001, startTime);
    harmEnv.gain.linearRampToValueAtTime(velocity * 0.16, startTime + 0.02);
    harmEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.9);

    fund.connect(fundEnv);
    harm.connect(harmEnv);

    const out = ctx.createGain();
    fundEnv.connect(out);
    harmEnv.connect(out);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, startTime);
      out.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.reverbBus);
    } else {
      out.connect(this.dryBus);
      out.connect(this.reverbBus);
    }

    fund.start(startTime);
    harm.start(startTime);
    fund.stop(startTime + 5.0);
    harm.stop(startTime + 1.1);
  }

  /** Delicate high-register Lumos harp / celesta sparkle */
  private triggerShimmerNote(freq: number, startTime: number) {
    if (!this.ctx || !this.reverbBus || !this.dryBus) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const env = ctx.createGain();
    const vel = 0.022 + Math.random() * 0.016;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vel, startTime + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.8);

    osc.connect(env);

    const panVal = (Math.random() - 0.5) * 0.75;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(panVal, startTime);
      env.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.reverbBus);
    } else {
      env.connect(this.dryBus);
      env.connect(this.reverbBus);
    }

    osc.start(startTime);
    osc.stop(startTime + 3.0);
  }

  private scheduleNextChord = () => {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime + 0.06;
    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];

    // 1. Warm sub-bass cushion
    this.triggerPadVoice(midiToFreq(chord.bass), now, CHORD_DURATION_SEC, 0.11, 0);

    // 2. Velvet pad voices (spread softly in stereo)
    chord.voices.slice(0, 4).forEach((midi, idx) => {
      const pan = -0.35 + (idx / 3) * 0.7;
      this.triggerPadVoice(midiToFreq(midi), now + idx * 0.08, CHORD_DURATION_SEC, 0.045, pan);
    });

    // 3. Soft rolled felt-piano chord
    chord.voices.forEach((midi, idx) => {
      const strum = 0.05 + idx * 0.065 + Math.random() * 0.02;
      const pan = -0.25 + (idx / Math.max(1, chord.voices.length - 1)) * 0.5;
      const vel = 0.062 + (idx === chord.voices.length - 1 ? 0.015 : 0) + Math.random() * 0.012;
      this.triggerFeltPianoNote(midiToFreq(midi), now + strum, vel, pan);
    });

    // Optional gentle mid-chord piano echo note for organic flow
    const echoMidi = chord.voices[2 + (this.chordIndex % 2)];
    this.triggerFeltPianoNote(midiToFreq(echoMidi), now + CHORD_DURATION_SEC * 0.52, 0.045, 0.18);

    this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    this.chordTimer = window.setTimeout(this.scheduleNextChord, CHORD_DURATION_SEC * 1000);
  };

  private scheduleNextShimmer = () => {
    if (!this.playing || !this.ctx) return;
    const chord = CHORD_PROGRESSION[(this.chordIndex - 1 + CHORD_PROGRESSION.length) % CHORD_PROGRESSION.length];
    const pool = chord.shimmer;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.triggerShimmerNote(midiToFreq(pick), this.ctx.currentTime + 0.05);

    // Occasional graceful two-note harp grace figure
    if (Math.random() < 0.35) {
      const second = pool[(pool.indexOf(pick) + 1) % pool.length];
      this.triggerShimmerNote(midiToFreq(second), this.ctx.currentTime + 0.42);
    }

    const nextDelayMs = 1700 + Math.random() * 1900;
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

    // Gentle silky 2.0s fade-in
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.targetVolume, now + 2.0);

    this.scheduleNextChord();
    this.shimmerTimer = window.setTimeout(this.scheduleNextShimmer, 1400);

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
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.65);

      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.playing && ctxRef.state === 'running') {
          ctxRef.suspend().catch(() => {});
        }
      }, 750);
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

  /** Pause gently when browser tab is hidden; resume when visible */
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
