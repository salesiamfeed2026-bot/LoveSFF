/**
 * Delicate Web Audio API music-box chimes (no external audio files needed).
 */

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) sharedCtx = new AudioCtx();
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration = 0.6,
  gainPeak = 0.08,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSealOpenChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  // Sweet sparkling ascending arpeggio
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    playNote(ctx, f, i * 0.09, 0.75, 0.075),
  );
}

export function playUnlockChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) =>
    playNote(ctx, f, i * 0.075, 0.85, 0.07),
  );
}

export function playCordPullChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  [659.25, 830.61, 987.77, 1318.5].forEach((f, i) =>
    playNote(ctx, f, i * 0.08, 0.8, 0.075),
  );
}

export function playHeartPopChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playNote(ctx, 783.99, 0, 0.25, 0.055);
  playNote(ctx, 1046.5, 0.055, 0.35, 0.055);
}

export function playErrorBoop(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playNote(ctx, 293.66, 0, 0.18, 0.05);
  playNote(ctx, 246.94, 0.1, 0.22, 0.05);
}
