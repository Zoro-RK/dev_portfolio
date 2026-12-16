// Procedural MOIDEV Sanctuary & Engineering Soundscape (Web Audio API)
// Combines a warm breathing Hirajoshi pad, stereo koto plucks, shakuhachi-inspired
// wind swells, and a subtle rhythmic pulse. Lazily initializes on explicit user click.

const HIRAJOSHI_NOTES_HZ = [
  293.66, // 0: D4
  311.13, // 1: Eb4
  392.0,  // 2: G4
  440.0,  // 3: A4
  466.16, // 4: Bb4
  587.33, // 5: D5
  622.25, // 6: Eb5
  783.99, // 7: G5
  880.0,  // 8: A5
];

// 24-step evolving phrase with rests (-1) for breathing room
const MELODY_PHRASE = [
  0, 2, 3, -1, 5, 4, 2, 3,
  7, 5, -1, 3, 1, 0, 2, -1,
  3, 5, 8, 7, 5, -1, 4, 3,
];

const PAD_CHORDS_HZ: number[][] = [
  [73.42, 110.0, 220.0, 293.66], // D2 - A2 - A3 - D4
  [73.42, 110.0, 233.08, 311.13], // D2 - A2 - Bb3 - Eb4
  [98.0, 146.83, 220.0, 392.0], // G2 - D3 - A3 - G4
];

export class SanctuaryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private noteTimerId: number | null = null;
  private stepIndex = 0;
  private chordIndex = 0;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public async start(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.setupGraph(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.28, now + 0.9);
      }

      if (this.padGain) {
        this.padGain.gain.cancelScheduledValues(now);
        this.padGain.gain.setValueAtTime(Math.max(0.0001, this.padGain.gain.value), now);
        this.padGain.gain.linearRampToValueAtTime(0.11, now + 1.4);
      }

      this.playing = true;
      this.scheduleNextStep();
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public stop(): void {
    this.playing = false;
    if (this.noteTimerId !== null) {
      window.clearTimeout(this.noteTimerId);
      this.noteTimerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public dispose(): void {
    this.stop();
    try {
      for (const osc of this.padOscs) {
        osc.stop();
      }
      this.lfoOsc?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors on already-closed contexts
    }
    this.ctx = null;
    this.masterGain = null;
    this.filterNode = null;
    this.padGain = null;
    this.padOscs = [];
    this.lfoOsc = null;
  }

  private setupGraph(ctx: AudioContext): void {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.65;

    // Stereo ping-pong ambient delay for spaciousness
    const delayLeft = ctx.createDelay(1.5);
    delayLeft.delayTime.value = 0.38;
    const delayRight = ctx.createDelay(1.5);
    delayRight.delayTime.value = 0.57;

    const feedbackL = ctx.createGain();
    feedbackL.gain.value = 0.32;
    const feedbackR = ctx.createGain();
    feedbackR.gain.value = 0.28;

    const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panL) panL.pan.value = -0.55;
    if (panR) panR.pan.value = 0.55;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.34;

    filter.connect(masterGain);
    filter.connect(delayLeft);
    delayLeft.connect(feedbackL);
    feedbackL.connect(delayRight);
    delayRight.connect(feedbackR);
    feedbackR.connect(delayLeft);

    if (panL && panR) {
      delayLeft.connect(panL);
      panL.connect(wetGain);
      delayRight.connect(panR);
      panR.connect(wetGain);
    } else {
      delayLeft.connect(wetGain);
      delayRight.connect(wetGain);
    }

    wetGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    // Warm breathing pad voices
    const padGain = ctx.createGain();
    padGain.gain.value = 0.0001;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 620;
    padFilter.Q.value = 0.9;

    // Slow LFO modulating pad filter cutoff for organic motion
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    const initialChord = PAD_CHORDS_HZ[0];
    const padOscs: OscillatorNode[] = initialChord.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = idx % 2 === 0 ? -4 : 4;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 0 ? 0.45 : idx === 1 ? 0.3 : 0.14;

      osc.connect(voiceGain);
      voiceGain.connect(padFilter);
      osc.start();
      return osc;
    });

    padFilter.connect(padGain);
    padGain.connect(filter);

    this.masterGain = masterGain;
    this.filterNode = filter;
    this.padGain = padGain;
    this.padOscs = padOscs;
    this.lfoOsc = lfo;
  }

  private transitionPadChord(): void {
    if (!this.ctx || this.padOscs.length === 0) return;
    this.chordIndex = (this.chordIndex + 1) % PAD_CHORDS_HZ.length;
    const nextChord = PAD_CHORDS_HZ[this.chordIndex];
    const now = this.ctx.currentTime;

    this.padOscs.forEach((osc, idx) => {
      const targetFreq = nextChord[idx];
      if (targetFreq) {
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setValueAtTime(osc.frequency.value, now);
        osc.frequency.linearRampToValueAtTime(targetFreq, now + 2.4);
      }
    });
  }

  private playKotoPluck(freqHz: number, accent = 1.0, pan = 0): void {
    if (!this.ctx || !this.filterNode || !this.playing) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freqHz * 2, now);
    overtoneGain.gain.setValueAtTime(0.2 * accent, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24 * accent, now + 0.018);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);

    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, now);
      noteGain.connect(panner);
      panner.connect(this.filterNode);
    } else {
      noteGain.connect(this.filterNode);
    }

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.9);
    overtone.stop(now + 2.9);
  }

  private playWindSwell(freqHz: number): void {
    if (!this.ctx || !this.filterNode || !this.playing) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz * 0.992, now);
    osc.frequency.linearRampToValueAtTime(freqHz, now + 0.6);

    const swellGain = this.ctx.createGain();
    swellGain.gain.setValueAtTime(0.0001, now);
    swellGain.gain.linearRampToValueAtTime(0.075, now + 0.9);
    swellGain.gain.exponentialRampToValueAtTime(0.0005, now + 3.4);

    osc.connect(swellGain);
    swellGain.connect(this.filterNode);

    osc.start(now);
    osc.stop(now + 3.5);
  }

  private playSoftWoodPulse(): void {
    if (!this.ctx || !this.filterNode || !this.playing) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);

    const pulseGain = this.ctx.createGain();
    pulseGain.gain.setValueAtTime(0.0001, now);
    pulseGain.gain.linearRampToValueAtTime(0.05, now + 0.006);
    pulseGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);

    osc.connect(pulseGain);
    pulseGain.connect(this.filterNode);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  private scheduleNextStep(): void {
    if (!this.playing) return;

    const step = this.stepIndex % MELODY_PHRASE.length;
    const noteIdx = MELODY_PHRASE[step];

    if (step === 0 && this.stepIndex > 0) {
      this.transitionPadChord();
    }

    if (step % 4 === 0) {
      this.playSoftWoodPulse();
    }

    if (noteIdx >= 0) {
      const freq = HIRAJOSHI_NOTES_HZ[noteIdx] ?? HIRAJOSHI_NOTES_HZ[0];
      const pan = (step % 2 === 0 ? -0.25 : 0.25);
      const accent = step % 4 === 0 ? 1.05 : 0.82;
      this.playKotoPluck(freq, accent, pan);

      // Subtle fifth harmony on phrase peaks
      if (step === 4 || step === 18) {
        const harmony = HIRAJOSHI_NOTES_HZ[Math.max(0, noteIdx - 2)] ?? freq * 0.667;
        this.playKotoPluck(harmony, 0.55, -pan);
      }
    }

    // Gentle wind-flute swell every 8 steps
    if (step % 8 === 0) {
      const swellFreq = HIRAJOSHI_NOTES_HZ[step === 0 ? 3 : 5];
      this.playWindSwell(swellFreq);
    }

    this.stepIndex += 1;
    const intervalMs = this.stepIndex % 4 === 0 ? 1150 : 780;
    this.noteTimerId = window.setTimeout(() => {
      this.scheduleNextStep();
    }, intervalMs);
  }
}
