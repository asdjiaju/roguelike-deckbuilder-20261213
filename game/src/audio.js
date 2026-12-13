// Lanternfall audio: all sound is synthesized with WebAudio — card whooshes,
// hits, chimes and a quiet harbour drone. No audio files, works offline.

let ctx = null;
let muted = false;
let droneNodes = null;

export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  if (droneNodes) droneNodes.gain.gain.value = muted ? 0 : 0.035;
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, { vol = 0.14, freq = 900, delay = 0 } = {}) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'card': noise(0.16, { freq: 1600, vol: 0.1 }); break;
    case 'swing': noise(0.2, { freq: 700, vol: 0.16 }); tone(220, 0.14, { type: 'triangle', slide: -120, vol: 0.08 }); break;
    case 'hit': tone(130, 0.18, { type: 'triangle', slide: -70, vol: 0.24 }); noise(0.12, { freq: 420, vol: 0.18 }); break;
    case 'hurt': tone(180, 0.24, { type: 'sawtooth', slide: -90, vol: 0.13 }); noise(0.16, { freq: 500, vol: 0.14 }); break;
    case 'block': tone(640, 0.12, { type: 'square', vol: 0.06 }); tone(920, 0.16, { type: 'sine', vol: 0.1, delay: 0.03 }); break;
    case 'power': tone(392, 0.3, { vol: 0.13 }); tone(587, 0.36, { vol: 0.13, delay: 0.09 }); tone(784, 0.44, { vol: 0.12, delay: 0.18 }); break;
    case 'heal': tone(523, 0.3, { vol: 0.11 }); tone(659, 0.36, { vol: 0.11, delay: 0.1 }); break;
    case 'coin': tone(988, 0.1, { type: 'square', vol: 0.05 }); tone(1319, 0.18, { type: 'square', vol: 0.05, delay: 0.07 }); break;
    case 'shuffle': noise(0.24, { freq: 1200, vol: 0.08 }); break;
    case 'bell': tone(196, 1.1, { vol: 0.2 }); tone(294, 0.9, { vol: 0.1 }); tone(98, 1.3, { vol: 0.16 }); break;
    case 'death': tone(320, 0.5, { type: 'triangle', slide: -220, vol: 0.18 }); noise(0.4, { freq: 300, vol: 0.12 }); break;
    case 'victory': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { vol: 0.14, delay: i * 0.14 })); break;
    case 'click': tone(760, 0.06, { type: 'triangle', vol: 0.07 }); break;
    case 'error': tone(160, 0.16, { type: 'square', vol: 0.07 }); break;
  }
}

// A slow two-oscillator harbour drone under everything, started on first input.
export function startDrone() {
  const ac = ensureCtx();
  if (!ac || droneNodes) return;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const oscA = ac.createOscillator(); oscA.type = 'sine'; oscA.frequency.value = 98;
  const oscB = ac.createOscillator(); oscB.type = 'sine'; oscB.frequency.value = 147.5;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.014;
  lfo.connect(lfoGain).connect(gain.gain);
  oscA.connect(gain); oscB.connect(gain); gain.connect(ac.destination);
  oscA.start(); oscB.start(); lfo.start();
  droneNodes = { gain };
}
