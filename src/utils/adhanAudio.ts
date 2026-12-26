import { ADHAN_VOICES } from '../data/cities';
import type { AdhanVoiceId } from '../types';

const DB_NAME = 'adhan_clock_audio_db';
const STORE_NAME = 'custom_audio';
const AUDIO_KEY = 'user_adhan_file';

function openAudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveCustomAudioFile(file: File): Promise<void> {
  const db = await openAudioDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, AUDIO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadCustomAudioFile(): Promise<Blob | null> {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(AUDIO_KEY);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearCustomAudioFile(): Promise<void> {
  try {
    const db = await openAudioDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(AUDIO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export interface PlayAdhanResult {
  mode: 'audio' | 'chime';
  fallbackUsed: boolean;
}

class AdhanAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private audioCtx: AudioContext | null = null;
  private chimeTimers: number[] = [];
  private isPlaying = false;
  private onEndedCallback: (() => void) | null = null;

  private clearChimeTimers() {
    this.chimeTimers.forEach((id) => window.clearTimeout(id));
    this.chimeTimers = [];
  }

  public setVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
  }

  public stop() {
    this.isPlaying = false;
    this.clearChimeTimers();

    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
        this.audioEl.src = '';
      } catch {
        // ignore
      }
      this.audioEl = null;
    }

    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }

    if (this.audioCtx) {
      try {
        void this.audioCtx.close();
      } catch {
        // ignore
      }
      this.audioCtx = null;
    }

    this.onEndedCallback = null;
  }

  public async play(
    voiceId: AdhanVoiceId,
    volume: number,
    onEnded?: () => void
  ): Promise<PlayAdhanResult> {
    this.stop();
    this.isPlaying = true;
    this.onEndedCallback = onEnded ?? null;

    if (voiceId === 'chime') {
      this.playSereneChime(volume);
      return { mode: 'chime', fallbackUsed: false };
    }

    let sourceUrl: string | undefined;

    if (voiceId === 'custom') {
      const blob = await loadCustomAudioFile();
      if (blob) {
        this.customObjectUrl = URL.createObjectURL(blob);
        sourceUrl = this.customObjectUrl;
      } else {
        this.playSereneChime(volume);
        return { mode: 'chime', fallbackUsed: true };
      }
    } else {
      const voice = ADHAN_VOICES.find((v) => v.id === voiceId);
      sourceUrl = voice?.url;
    }

    if (!sourceUrl) {
      this.playSereneChime(volume);
      return { mode: 'chime', fallbackUsed: true };
    }

    try {
      const audio = new Audio();
      audio.src = sourceUrl;
      audio.preload = 'auto';
      audio.volume = Math.max(0, Math.min(1, volume));
      this.audioEl = audio;

      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const timeout = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            reject(new Error('Audio timeout'));
          }
        }, 6000);

        audio.onended = () => {
          const cb = this.onEndedCallback;
          this.stop();
          cb?.();
        };

        audio.onerror = () => {
          if (!settled) {
            settled = true;
            window.clearTimeout(timeout);
            reject(new Error('Audio error'));
          }
        };

        audio
          .play()
          .then(() => {
            if (!settled) {
              settled = true;
              window.clearTimeout(timeout);
              resolve();
            }
          })
          .catch((err) => {
            if (!settled) {
              settled = true;
              window.clearTimeout(timeout);
              reject(err);
            }
          });
      });

      return { mode: 'audio', fallbackUsed: false };
    } catch {
      // Graceful offline/CORS fallback so user always hears a serene call-to-prayer chime
      if (!this.isPlaying) {
        return { mode: 'chime', fallbackUsed: true };
      }
      if (this.audioEl) {
        try {
          this.audioEl.pause();
          this.audioEl.src = '';
        } catch {
          // ignore
        }
        this.audioEl = null;
      }
      this.playSereneChime(volume);
      return { mode: 'chime', fallbackUsed: true };
    }
  }

  private playSereneChime(volume: number) {
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      this.audioCtx = ctx;

      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      // Gentle Hijaz maqam-inspired meditative chord sequence
      const sequence: { freq: number; delay: number; dur: number }[] = [
        { freq: 293.66, delay: 0, dur: 2.2 },     // D4
        { freq: 311.13, delay: 1.5, dur: 2.2 },   // Eb4
        { freq: 369.99, delay: 3.0, dur: 2.6 },   // F#4
        { freq: 392.0, delay: 4.9, dur: 3.0 },    // G4
        { freq: 369.99, delay: 7.4, dur: 2.2 },   // F#4
        { freq: 293.66, delay: 9.2, dur: 3.8 },   // D4
        // Repeat softly once
        { freq: 440.0, delay: 13.0, dur: 2.6 },   // A4
        { freq: 392.0, delay: 15.0, dur: 2.4 },   // G4
        { freq: 369.99, delay: 16.9, dur: 2.6 },  // F#4
        { freq: 293.66, delay: 19.0, dur: 4.5 },  // D4
      ];

      const peakGain = Math.max(0.05, Math.min(0.42, volume * 0.35));

      sequence.forEach(({ freq, delay, dur }) => {
        const timer = window.setTimeout(() => {
          if (!this.isPlaying || !this.audioCtx) return;
          const now = ctx.currentTime;

          // Fundamental warm tone
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(freq, now);

          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(freq * 2, now);

          const osc2Gain = ctx.createGain();
          osc2Gain.gain.setValueAtTime(0.08, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1200, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(peakGain * 0.45, now + dur * 0.45);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          osc1.connect(filter);
          osc2.connect(osc2Gain);
          osc2Gain.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + dur + 0.1);
          osc2.stop(now + dur + 0.1);
        }, delay * 1000);

        this.chimeTimers.push(timer);
      });

      const endTimer = window.setTimeout(() => {
        const cb = this.onEndedCallback;
        this.stop();
        cb?.();
      }, 24000);
      this.chimeTimers.push(endTimer);
    } catch {
      const cb = this.onEndedCallback;
      this.stop();
      cb?.();
    }
  }
}

export const adhanAudio = new AdhanAudioController();
