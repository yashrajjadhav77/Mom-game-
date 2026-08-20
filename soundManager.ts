// ---------------------------------------------------------------------------
// Lightweight synthesized sound effects via Web Audio API. This avoids
// bundling binary audio assets for a first version — swap in real files
// later by replacing the bodies of these functions if you want.
// ---------------------------------------------------------------------------

type SfxName =
  | 'messageSent'
  | 'messageReceived'
  | 'warning'
  | 'heartLost'
  | 'levelComplete'
  | 'gameOver';

let audioCtx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  return audioCtx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

function tone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.15
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playSfx(name: SfxName): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const now = ctx.currentTime;

  switch (name) {
    case 'messageSent':
      tone(ctx, 620, now, 0.08, 'sine', 0.08);
      break;
    case 'messageReceived':
      tone(ctx, 480, now, 0.09, 'sine', 0.09);
      tone(ctx, 640, now + 0.06, 0.09, 'sine', 0.07);
      break;
    case 'warning':
      tone(ctx, 300, now, 0.15, 'sawtooth', 0.08);
      tone(ctx, 300, now + 0.18, 0.15, 'sawtooth', 0.08);
      break;
    case 'heartLost':
      tone(ctx, 400, now, 0.12, 'square', 0.09);
      tone(ctx, 220, now + 0.1, 0.25, 'square', 0.1);
      break;
    case 'levelComplete':
      tone(ctx, 523, now, 0.12, 'sine', 0.1);
      tone(ctx, 659, now + 0.12, 0.12, 'sine', 0.1);
      tone(ctx, 784, now + 0.24, 0.22, 'sine', 0.12);
      break;
    case 'gameOver':
      tone(ctx, 330, now, 0.2, 'sawtooth', 0.09);
      tone(ctx, 220, now + 0.18, 0.2, 'sawtooth', 0.09);
      tone(ctx, 150, now + 0.36, 0.4, 'sawtooth', 0.1);
      break;
  }
}
