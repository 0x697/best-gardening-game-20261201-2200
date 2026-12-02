// audio.js — every sound is synthesised with WebAudio: no audio files, no network.
let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

/** A short sine blip that slides from one frequency to another. */
export function blip(freqA, freqB, duration, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqA, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), ac.currentTime + duration);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

/** Filtered noise burst — the sound of water falling on soil. */
export function waterNoise(duration = 0.35) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.18, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { blip(320, 520, 0.12, 'triangle'); },
  water() { waterNoise(0.3); },
  harvest() { blip(523, 523, 0.09, 'sine'); setTimeout(() => blip(659, 659, 0.09, 'sine'), 90); setTimeout(() => blip(784, 784, 0.16, 'sine'), 180); },
  coin() { blip(880, 1320, 0.1, 'square', 0.06); setTimeout(() => blip(1320, 1760, 0.12, 'square', 0.05), 80); },
  error() { blip(180, 110, 0.18, 'sawtooth', 0.07); },
  contract() { blip(392, 392, 0.1, 'sine'); setTimeout(() => blip(523, 523, 0.1, 'sine'), 100); setTimeout(() => blip(659, 784, 0.2, 'sine'), 200); },
  pest() { blip(700, 240, 0.16, 'sawtooth', 0.06); },
  newDay() { blip(262, 392, 0.25, 'triangle', 0.1); },
  hybrid() { blip(440, 880, 0.3, 'sine', 0.1); setTimeout(() => blip(660, 990, 0.3, 'sine', 0.08), 120); },
};
