import type { AmbientSoundId } from '../types';

/**
 * Procedural Web Audio API soundscape generator.
 * Synthesizes lush, warm, seamless ambient audio for rain, crackling fire,
 * gentle winter snow wind, rolling ocean waves, and serene night crickets —
 * with zero external audio dependencies, instant switching, and smooth ducking
 * whenever the Adhan begins.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentSound: AmbientSoundId = 'none';
  private baseVolume = 0.55;
  private isMuted = false;
  private isDucked = false;
  private cleanupFns: Array<() => void> = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay gate — will resume on next user gesture
      });
    }
    return this.ctx;
  }

  private getTargetGain(): number {
    if (this.isMuted || this.currentSound === 'none') return 0.0001;
    const duckFactor = this.isDucked ? 0.14 : 1;
    return Math.max(0.0001, Math.min(1, this.baseVolume * duckFactor));
  }

  private applyGain(rampSeconds = 0.28) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.getTargetGain();
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, Math.max(0.04, rampSeconds / 3));
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    type: 'white' | 'pink' | 'brown',
    seconds = 4
  ): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.4;
      }
    }

    return buffer;
  }

  private clearActiveNodes() {
    this.cleanupFns.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    this.cleanupFns = [];
  }

  private buildRain(ctx: AudioContext, dest: AudioNode) {
    // 1. Steady soft rain bed (pink noise shaped with gentle warm lowpass + high shelf)
    const rainBuf = this.createNoiseBuffer(ctx, 'pink', 5);
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, ctx.currentTime);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(280, ctx.currentTime);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.62, ctx.currentTime);

    rainSrc.connect(hp);
    hp.connect(lp);
    lp.connect(bedGain);
    bedGain.connect(dest);
    rainSrc.start();

    // 2. Deeper roof/window drizzle layer
    const deepBuf = this.createNoiseBuffer(ctx, 'brown', 4);
    const deepSrc = ctx.createBufferSource();
    deepSrc.buffer = deepBuf;
    deepSrc.loop = true;

    const deepLp = ctx.createBiquadFilter();
    deepLp.type = 'lowpass';
    deepLp.frequency.setValueAtTime(520, ctx.currentTime);

    const deepGain = ctx.createGain();
    deepGain.gain.setValueAtTime(0.28, ctx.currentTime);

    deepSrc.connect(deepLp);
    deepLp.connect(deepGain);
    deepGain.connect(dest);
    deepSrc.start();

    // 3. Soft shimmering high droplet mist modulated subtly by slow LFO
    const shimmerSrc = ctx.createBufferSource();
    shimmerSrc.buffer = this.createNoiseBuffer(ctx, 'white', 3);
    shimmerSrc.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4800, ctx.currentTime);
    bp.Q.setValueAtTime(0.65, ctx.currentTime);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.055, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
    lfoGain.gain.setValueAtTime(0.02, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(shimmerGain.gain);
    lfo.start();

    shimmerSrc.connect(bp);
    bp.connect(shimmerGain);
    shimmerGain.connect(dest);
    shimmerSrc.start();

    this.cleanupFns.push(() => {
      rainSrc.stop();
      deepSrc.stop();
      shimmerSrc.stop();
      lfo.stop();
      rainSrc.disconnect();
      deepSrc.disconnect();
      shimmerSrc.disconnect();
      lfo.disconnect();
      bedGain.disconnect();
      deepGain.disconnect();
      shimmerGain.disconnect();
    });
  }

  private buildFire(ctx: AudioContext, dest: AudioNode) {
    // 1. Deep cozy roaring hearth bed (brown noise with slow gentle breathing modulation)
    const bedSrc = ctx.createBufferSource();
    bedSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
    bedSrc.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, ctx.currentTime);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.85, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.28, ctx.currentTime);
    lfoGain.gain.setValueAtTime(0.18, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(bedGain.gain);
    lfo.start();

    bedSrc.connect(lp);
    lp.connect(bedGain);
    bedGain.connect(dest);
    bedSrc.start();

    // 2. Soft mid flame flutter
    const flutterSrc = ctx.createBufferSource();
    flutterSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 4);
    flutterSrc.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(580, ctx.currentTime);
    bp.Q.setValueAtTime(1.1, ctx.currentTime);

    const flutterGain = ctx.createGain();
    flutterGain.gain.setValueAtTime(0.2, ctx.currentTime);

    flutterSrc.connect(bp);
    bp.connect(flutterGain);
    flutterGain.connect(dest);
    flutterSrc.start();

    // 3. Organic crackling wood snaps, pops, and micro ember sizzles
    const crackleBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.095), ctx.sampleRate);
    const cd = crackleBuffer.getChannelData(0);
    for (let i = 0; i < cd.length; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.0055));
      cd[i] = (Math.random() * 2 - 1) * env;
    }

    // Subtle soft continuous ember sizzle layer
    const sizzleSrc = ctx.createBufferSource();
    sizzleSrc.buffer = this.createNoiseBuffer(ctx, 'white', 3);
    sizzleSrc.loop = true;

    const sizzleHp = ctx.createBiquadFilter();
    sizzleHp.type = 'highpass';
    sizzleHp.frequency.setValueAtTime(3200, ctx.currentTime);

    const sizzleGain = ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.018, ctx.currentTime);

    sizzleSrc.connect(sizzleHp);
    sizzleHp.connect(sizzleGain);
    sizzleGain.connect(dest);
    sizzleSrc.start();

    let alive = true;
    let timerId = 0;

    const schedulePop = () => {
      if (!alive || !this.ctx || this.ctx.state === 'closed') return;
      const now = ctx.currentTime;
      const roll = Math.random();
      const popCount = roll > 0.78 ? 3 : roll > 0.48 ? 2 : 1;

      for (let k = 0; k < popCount; k++) {
        const src = ctx.createBufferSource();
        src.buffer = crackleBuffer;

        const isDeepSnap = Math.random() > 0.7;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(
          isDeepSnap ? 680 + Math.random() * 650 : 1900 + Math.random() * 3400,
          now
        );
        filter.Q.setValueAtTime(isDeepSnap ? 1.0 : 1.8 + Math.random() * 2.8, now);

        const g = ctx.createGain();
        const peak = isDeepSnap ? 0.22 + Math.random() * 0.28 : 0.08 + Math.random() * 0.22;
        const offset = k * (0.025 + Math.random() * 0.065);
        g.gain.setValueAtTime(peak, now + offset);

        src.connect(filter);
        filter.connect(g);
        g.connect(dest);
        src.start(now + offset);
      }

      const nextDelay = 65 + Math.random() * 420;
      timerId = window.setTimeout(schedulePop, nextDelay);
    };

    timerId = window.setTimeout(schedulePop, 120);

    this.cleanupFns.push(() => {
      alive = false;
      window.clearTimeout(timerId);
      bedSrc.stop();
      flutterSrc.stop();
      sizzleSrc.stop();
      lfo.stop();
      bedSrc.disconnect();
      flutterSrc.disconnect();
      sizzleSrc.disconnect();
      lfo.disconnect();
      bedGain.disconnect();
      flutterGain.disconnect();
      sizzleGain.disconnect();
    });
  }

  private buildSnow(ctx: AudioContext, dest: AudioNode) {
    // Hushed soft winter breeze sweeping calmly across snow
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
    windSrc.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, ctx.currentTime);
    bp.Q.setValueAtTime(2.6, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.36, ctx.currentTime);

    // Slow sweeping breeze filter frequency
    const freqLfo = ctx.createOscillator();
    const freqLfoGain = ctx.createGain();
    freqLfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    freqLfoGain.gain.setValueAtTime(175, ctx.currentTime);
    freqLfo.connect(freqLfoGain);
    freqLfoGain.connect(bp.frequency);
    freqLfo.start();

    // Gentle volume swell
    const ampLfo = ctx.createOscillator();
    const ampLfoGain = ctx.createGain();
    ampLfo.frequency.setValueAtTime(0.06, ctx.currentTime);
    ampLfoGain.gain.setValueAtTime(0.14, ctx.currentTime);
    ampLfo.connect(ampLfoGain);
    ampLfoGain.connect(windGain.gain);
    ampLfo.start();

    windSrc.connect(bp);
    bp.connect(windGain);
    windGain.connect(dest);
    windSrc.start();

    // Faint icy crystalline air hiss
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.createNoiseBuffer(ctx, 'white', 4);
    airSrc.loop = true;

    const airHp = ctx.createBiquadFilter();
    airHp.type = 'highpass';
    airHp.frequency.setValueAtTime(5400, ctx.currentTime);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.015, ctx.currentTime);

    airSrc.connect(airHp);
    airHp.connect(airGain);
    airGain.connect(dest);
    airSrc.start();

    this.cleanupFns.push(() => {
      windSrc.stop();
      airSrc.stop();
      freqLfo.stop();
      ampLfo.stop();
      windSrc.disconnect();
      airSrc.disconnect();
      freqLfo.disconnect();
      ampLfo.disconnect();
      windGain.disconnect();
      airGain.disconnect();
    });
  }

  private buildOcean(ctx: AudioContext, dest: AudioNode) {
    // Rolling ocean surf with rhythmic slow swells
    const surfSrc = ctx.createBufferSource();
    surfSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 6);
    surfSrc.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, ctx.currentTime);

    const surfGain = ctx.createGain();
    surfGain.gain.setValueAtTime(0.55, ctx.currentTime);

    const foamSrc = ctx.createBufferSource();
    foamSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
    foamSrc.loop = true;

    const foamLp = ctx.createBiquadFilter();
    foamLp.type = 'lowpass';
    foamLp.frequency.setValueAtTime(1600, ctx.currentTime);

    const foamGain = ctx.createGain();
    foamGain.gain.setValueAtTime(0.18, ctx.currentTime);

    // Subtle high wet-sand receding foam wash (delayed phase relative to wave crest)
    const washSrc = ctx.createBufferSource();
    washSrc.buffer = this.createNoiseBuffer(ctx, 'white', 4);
    washSrc.loop = true;

    const washBp = ctx.createBiquadFilter();
    washBp.type = 'bandpass';
    washBp.frequency.setValueAtTime(2400, ctx.currentTime);
    washBp.Q.setValueAtTime(0.55, ctx.currentTime);

    const washGain = ctx.createGain();
    washGain.gain.setValueAtTime(0.032, ctx.currentTime);

    // Slow rhythmic wave cadence (~9s per wave)
    const waveLfo = ctx.createOscillator();
    waveLfo.type = 'sine';
    waveLfo.frequency.setValueAtTime(0.11, ctx.currentTime);

    const surfMod = ctx.createGain();
    surfMod.gain.setValueAtTime(0.36, ctx.currentTime);
    const foamMod = ctx.createGain();
    foamMod.gain.setValueAtTime(0.16, ctx.currentTime);
    const washMod = ctx.createGain();
    washMod.gain.setValueAtTime(0.03, ctx.currentTime);
    const filterMod = ctx.createGain();
    filterMod.gain.setValueAtTime(310, ctx.currentTime);

    waveLfo.connect(surfMod);
    surfMod.connect(surfGain.gain);
    waveLfo.connect(foamMod);
    foamMod.connect(foamGain.gain);
    waveLfo.connect(washMod);
    washMod.connect(washGain.gain);
    waveLfo.connect(filterMod);
    filterMod.connect(lp.frequency);
    waveLfo.start();

    surfSrc.connect(lp);
    lp.connect(surfGain);
    surfGain.connect(dest);
    surfSrc.start();

    foamSrc.connect(foamLp);
    foamLp.connect(foamGain);
    foamGain.connect(dest);
    foamSrc.start();

    washSrc.connect(washBp);
    washBp.connect(washGain);
    washGain.connect(dest);
    washSrc.start();

    this.cleanupFns.push(() => {
      surfSrc.stop();
      foamSrc.stop();
      washSrc.stop();
      waveLfo.stop();
      surfSrc.disconnect();
      foamSrc.disconnect();
      washSrc.disconnect();
      waveLfo.disconnect();
      surfGain.disconnect();
      foamGain.disconnect();
      washGain.disconnect();
    });
  }

  private buildNight(ctx: AudioContext, dest: AudioNode) {
    // Soft night breeze + calm distant harmonic cricket pulses
    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
    breezeSrc.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, ctx.currentTime);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.16, ctx.currentTime);

    breezeSrc.connect(lp);
    lp.connect(breezeGain);
    breezeGain.connect(dest);
    breezeSrc.start();

    // Soft distant harmonic chirp texture
    let alive = true;
    let timerId = 0;

    const playChirp = () => {
      if (!alive || !this.ctx || this.ctx.state === 'closed') return;
      const now = ctx.currentTime;
      const baseFreq = 3700 + Math.random() * 500;
      const pulses = 2 + Math.floor(Math.random() * 2);

      for (let i = 0; i < pulses; i++) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, now + i * 0.065);

        g.gain.setValueAtTime(0.0001, now + i * 0.065);
        g.gain.exponentialRampToValueAtTime(0.018, now + i * 0.065 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.052);

        osc.connect(g);
        g.connect(dest);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.06);
      }

      timerId = window.setTimeout(playChirp, 1400 + Math.random() * 2200);
    };

    timerId = window.setTimeout(playChirp, 300);

    this.cleanupFns.push(() => {
      alive = false;
      window.clearTimeout(timerId);
      breezeSrc.stop();
      breezeSrc.disconnect();
      breezeGain.disconnect();
    });
  }

  public start(soundId: AmbientSoundId, volume: number, muted: boolean) {
    this.baseVolume = volume;
    this.isMuted = muted;

    if (soundId === 'none') {
      this.currentSound = 'none';
      this.clearActiveNodes();
      this.applyGain(0.2);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.currentSound === soundId && this.cleanupFns.length > 0) {
      this.applyGain(0.25);
      return;
    }

    this.clearActiveNodes();
    this.currentSound = soundId;

    switch (soundId) {
      case 'rain':
        this.buildRain(ctx, this.masterGain);
        break;
      case 'fire':
        this.buildFire(ctx, this.masterGain);
        break;
      case 'snow':
        this.buildSnow(ctx, this.masterGain);
        break;
      case 'ocean':
        this.buildOcean(ctx, this.masterGain);
        break;
      case 'night':
        this.buildNight(ctx, this.masterGain);
        break;
      default:
        break;
    }

    this.applyGain(0.5);
  }

  public setVolume(volume: number) {
    this.baseVolume = volume;
    this.applyGain(0.12);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.applyGain(0.18);
  }

  public setDucked(ducked: boolean) {
    this.isDucked = ducked;
    this.applyGain(0.45);
  }

  public resumeIfNeeded() {
    if (this.ctx && this.ctx.state === 'suspended' && this.currentSound !== 'none') {
      void this.ctx.resume().catch(() => {
        // ignore
      });
    }
  }

  public stop() {
    this.currentSound = 'none';
    this.clearActiveNodes();
    this.applyGain(0.2);
  }
}

export const ambientAudio = new AmbientAudioEngine();
