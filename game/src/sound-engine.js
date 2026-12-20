// SENJA RUNWAY AGUNG — suara prosedural WebAudio, tanpa file.
// Dengung mesin mengikuti throttle, radio beep, chime DECISION,
// peringatan stall dan bingo fuel. Semua dibuat dari osilator.

let audioCtx = null;
let engineOsc = null;
let engineGain = null;
let windGain = null;
let muted = false;

export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  startEngineLoop();
  return audioCtx;
}

export function setMuted(value) {
  muted = value;
  if (engineGain) engineGain.gain.value = muted ? 0 : 0.05;
  if (windGain) windGain.gain.value = muted ? 0 : 0.02;
  return muted;
}

export function isMuted() {
  return muted;
}

// Mesin baling: dua osilator detune + noise angin lewat filter.
function startEngineLoop() {
  engineOsc = audioCtx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 82;
  const engineOsc2 = audioCtx.createOscillator();
  engineOsc2.type = 'square';
  engineOsc2.frequency.value = 41;
  const lowpass = audioCtx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 420;
  engineGain = audioCtx.createGain();
  engineGain.gain.value = muted ? 0 : 0.05;
  engineOsc.connect(lowpass);
  engineOsc2.connect(lowpass);
  lowpass.connect(engineGain);
  engineGain.connect(audioCtx.destination);
  engineOsc.start();
  engineOsc2.start();

  const noiseBuffer = makeNoiseBuffer(audioCtx, 2);
  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const bandpass = audioCtx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 900;
  bandpass.Q.value = 0.6;
  windGain = audioCtx.createGain();
  windGain.gain.value = muted ? 0 : 0.02;
  noise.connect(bandpass);
  bandpass.connect(windGain);
  windGain.connect(audioCtx.destination);
  noise.start();
}

function makeNoiseBuffer(ctx, seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = last * 3.2;
  }
  return buffer;
}

// Nada mesin naik mengikuti throttle dan kecepatan.
export function updateEngineSound(flight) {
  if (!audioCtx || !engineOsc) return;
  const rpm = 58 + flight.throttle * 96 + flight.speedKt * 0.12;
  engineOsc.frequency.setTargetAtTime(rpm, audioCtx.currentTime, 0.08);
  if (windGain && !muted) {
    const wind = 0.008 + flight.speedKt / 220 * 0.05
      + flight.turbulence * 0.03;
    windGain.gain.setTargetAtTime(wind, audioCtx.currentTime, 0.15);
  }
}

function tone(freq, startOffset, duration, type, volume) {
  if (!audioCtx || muted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const start = audioCtx.currentTime + startOffset;
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume || 0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// Bunyi radio: klik squelch + dua nada pendek.
export function radioBeep() {
  tone(1240, 0, 0.09, 'square', 0.05);
  tone(880, 0.11, 0.12, 'square', 0.05);
}

// DECISION diambil: chime naik dua nada.
export function decisionChime() {
  tone(659, 0, 0.16, 'triangle', 0.14);
  tone(988, 0.13, 0.24, 'triangle', 0.14);
}

// Ring gate bersih: arpeggio tiga nada.
export function ringChime() {
  tone(784, 0, 0.14, 'triangle', 0.13);
  tone(1047, 0.1, 0.14, 'triangle', 0.13);
  tone(1319, 0.2, 0.26, 'triangle', 0.13);
}

// Peringatan stall: nada kasar berdenyut.
export function stallWarningTone() {
  tone(196, 0, 0.22, 'sawtooth', 0.1);
  tone(196, 0.28, 0.22, 'sawtooth', 0.1);
}

// Bingo fuel: dua nada rendah serius.
export function bingoTone() {
  tone(392, 0, 0.2, 'sine', 0.16);
  tone(311, 0.22, 0.34, 'sine', 0.16);
}

// Sentuhan landasan: gedebuk rendah sebanding kekerasan landing.
export function touchdownThud(landingFpm) {
  const hardness = Math.min(1, Math.abs(landingFpm) / 900);
  tone(72, 0, 0.3 + hardness * 0.25, 'sine', 0.1 + hardness * 0.22);
  tone(48, 0.04, 0.4, 'triangle', 0.08 + hardness * 0.15);
}

// Refit terpasang di garasi: bunyi kunci pas + klik.
export function refitClank() {
  tone(1560, 0, 0.07, 'square', 0.06);
  tone(2093, 0.08, 0.1, 'square', 0.05);
  tone(523, 0.16, 0.18, 'triangle', 0.1);
}

// Sortie selesai: fanfare kecil tiga nada.
export function sortieFanfare() {
  tone(523, 0, 0.18, 'triangle', 0.14);
  tone(659, 0.15, 0.18, 'triangle', 0.14);
  tone(784, 0.3, 0.34, 'triangle', 0.16);
}
