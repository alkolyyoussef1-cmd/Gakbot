let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setMuted(next: boolean): void {
  muted = next;
}

export function isMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClickSound(): void {
  playTone(540, 0.06, 'triangle', 0.06);
}

export function playSpinStartSound(): void {
  playTone(320, 0.09, 'triangle', 0.07, 0);
  playTone(440, 0.09, 'triangle', 0.06, 0.05);
  playTone(580, 0.12, 'sine', 0.05, 0.1);
}

export function playReelStopSound(colIndex: number): void {
  playTone(180 + colIndex * 28, 0.08, 'square', 0.035);
}

export function playWinSound(big: boolean): void {
  if (big) {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, 0.24, 'triangle', 0.09, i * 0.065));
  } else {
    playTone(587.33, 0.14, 'triangle', 0.07, 0);
    playTone(783.99, 0.18, 'triangle', 0.07, 0.07);
    playTone(987.77, 0.22, 'sine', 0.06, 0.14);
  }
}

export function playBonusSound(): void {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  notes.forEach((n, i) => playTone(n, 0.2, 'sine', 0.08, i * 0.08));
}
