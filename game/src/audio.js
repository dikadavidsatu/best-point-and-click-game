// Tiny WebAudio synth for The Lantern Keeper's Last Night.
// No audio files: every sound is a few oscillators, so the game stays offline
// and the dossier stays small. Mute lives on the M key and the speaker button.

let context = null;
let muted = false;

function ensureContext() {
  if (context === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(frequency, startAt, length, type, gainValue) {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startAt);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + length + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(523, 0, 0.12, 'sine', 0.16);
  tone(784, 0.09, 0.18, 'sine', 0.16);
}

export function playTalk() {
  tone(392, 0, 0.1, 'triangle', 0.1);
  tone(330, 0.08, 0.12, 'triangle', 0.1);
}

export function playFail() {
  tone(196, 0, 0.18, 'sawtooth', 0.07);
  tone(155, 0.12, 0.22, 'sawtooth', 0.07);
}

export function playSuccess() {
  tone(523, 0, 0.16, 'sine', 0.18);
  tone(659, 0.12, 0.16, 'sine', 0.18);
  tone(784, 0.24, 0.3, 'sine', 0.2);
  tone(1047, 0.38, 0.5, 'sine', 0.16);
}

export function playStep() {
  tone(180, 0, 0.05, 'sine', 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
