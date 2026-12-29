import { BgmTrackId } from '../types/lovesff';

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let loopTimer: number | null = null;
let stepIdx = 0;
let activeTrack: BgmTrackId = 'musicbox';
let isPlaying = false;

function ensureContext(): AudioContext | null {
  try {
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function playSoftTone(
  context: AudioContext,
  dest: AudioNode,
  freq: number,
  duration: number,
  peak: number,
  type: OscillatorType = 'sine',
  delay = 0,
) {
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.045);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// Notes in Hz
const N: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
};

interface MelodyPattern {
  stepMs: number;
  chords: string[][];
  melody: (string | null)[];
  type: OscillatorType;
}

const PATTERNS: Record<Exclude<BgmTrackId, 'off'>, MelodyPattern> = {
  // Sweet delicate romantic music box (Fmaj7 -> Dm7 -> Bbmaj7 -> C)
  musicbox: {
    stepMs: 560,
    type: 'sine',
    chords: [
      ['F3', 'A3', 'C4', 'E4'],
      ['D3', 'F3', 'A3', 'C4'],
      ['Bb3', 'D4', 'F4', 'A4'],
      ['C3', 'G3', 'Bb3', 'E4'],
    ],
    melody: [
      'A5', null, 'F5', 'G5', 'A5', 'C6', 'A5', null,
      'F5', null, 'D5', 'E5', 'F5', 'A5', 'G5', null,
      'F5', null, 'D5', 'F5', 'G5', 'A5', 'F5', null,
      'E5', null, 'G5', 'F5', 'E5', 'D5', 'C5', null,
    ],
  },
  // Warm gentle evening piano (C -> G/B -> Am -> F)
  piano: {
    stepMs: 680,
    type: 'triangle',
    chords: [
      ['C3', 'G3', 'C4', 'E4'],
      ['B3', 'D4', 'G4'],
      ['A3', 'E4', 'A4', 'C5'],
      ['F3', 'C4', 'F4', 'A4'],
    ],
    melody: [
      'E5', 'D5', 'C5', null, 'E5', 'G5', 'F5', 'E5',
      'D5', null, 'B4', 'C5', 'D5', 'G5', 'E5', null,
      'C5', 'D5', 'E5', null, 'A5', 'G5', 'F5', 'E5',
      'D5', 'C5', 'F5', 'E5', 'D5', null, 'C5', null,
    ],
  },
  // Dreamy starry lullaby pad
  dreamy: {
    stepMs: 760,
    type: 'sine',
    chords: [
      ['Eb4', 'G4', 'Bb4'],
      ['C4', 'Eb4', 'G4', 'Bb4'],
      ['Ab4', 'C5', 'Eb5'],
      ['Bb3', 'F4', 'Bb4'],
    ],
    melody: [
      'Bb5', null, 'G5', null, 'Eb5', 'F5', 'G5', null,
      'G5', null, 'Eb5', null, 'C5', 'D5', 'Eb5', null,
      'Ab5', null, 'G5', null, 'F5', 'Eb5', 'C5', null,
      'D5', null, 'F5', 'G5', 'F5', null, 'Eb5', null,
    ],
  },
};

function scheduleTick() {
  if (!isPlaying || activeTrack === 'off') return;
  const context = ctx;
  const gain = masterGain;
  if (!context || !gain) return;

  const pat = PATTERNS[activeTrack];
  const noteName = pat.melody[stepIdx % pat.melody.length];

  // Play warm sustained chord every 8 steps
  if (stepIdx % 8 === 0) {
    const chordIdx = Math.floor(stepIdx / 8) % pat.chords.length;
    const chord = pat.chords[chordIdx];
    chord.forEach((cn, i) => {
      const f = N[cn];
      if (f) {
        playSoftTone(
          context,
          gain,
          f,
          (pat.stepMs * 8) / 1000,
          activeTrack === 'dreamy' ? 0.055 : 0.045,
          activeTrack === 'piano' ? 'triangle' : 'sine',
          i * 0.09,
        );
      }
    });
  }

  // Play delicate upper melody note
  if (noteName && N[noteName]) {
    const f = N[noteName];
    playSoftTone(
      context,
      gain,
      f,
      activeTrack === 'musicbox' ? 1.35 : 1.15,
      activeTrack === 'musicbox' ? 0.11 : 0.085,
      pat.type,
      0,
    );
    // Tiny sparkling overtone on musicbox
    if (activeTrack === 'musicbox') {
      playSoftTone(context, gain, f * 2, 0.55, 0.022, 'sine', 0.01);
    }
  }

  stepIdx += 1;
}

export function startBackgroundMusic(track: BgmTrackId): void {
  activeTrack = track;
  if (track === 'off') {
    stopBackgroundMusic();
    return;
  }
  const context = ensureContext();
  if (!context || !masterGain) return;

  const now = context.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(0.45, now, 0.45);

  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }

  isPlaying = true;
  scheduleTick();
  loopTimer = window.setInterval(scheduleTick, PATTERNS[track].stepMs);
}

export function stopBackgroundMusic(): void {
  isPlaying = false;
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  if (ctx && masterGain) {
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
  }
}

export function setBgmTrack(track: BgmTrackId, shouldPlay: boolean): void {
  const changed = activeTrack !== track;
  activeTrack = track;
  if (!shouldPlay || track === 'off') {
    stopBackgroundMusic();
    return;
  }
  if (changed || !isPlaying) {
    stepIdx = 0;
    startBackgroundMusic(track);
  }
}
