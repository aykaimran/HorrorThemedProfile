/*
  Ambient sound, generated live with the Web Audio API (no audio files):
  a low detuned drone, a draught of filtered noise, and the odd floorboard creak.
  It only ever starts after the visitor turns sound on.
*/

let ctx = null;
let master = null;
let creakTimer = null;
const nodes = [];

function noiseBuffer(seconds = 2) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    // brown noise: deep and soft
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.5;
  }
  return buf;
}

function creak() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(1);
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 18;
  band.frequency.setValueAtTime(380 + Math.random() * 300, now);
  band.frequency.exponentialRampToValueAtTime(140 + Math.random() * 80, now + 0.9);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.5, now + 0.15);
  g.gain.exponentialRampToValueAtTime(0.001, now + 1);
  src.connect(band).connect(g).connect(master);
  src.start(now);
  src.stop(now + 1.05);
  creakTimer = setTimeout(creak, 9000 + Math.random() * 14000);
}

export function startAmbience() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
  master.connect(ctx.destination);

  // Drone
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 220;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.09;
  low.connect(droneGain).connect(master);
  [55, 55.6, 82.4].forEach((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? 'sine' : 'sawtooth';
    o.frequency.value = f;
    o.connect(low);
    o.start();
    nodes.push(o);
  });
  // slow tremble on the filter
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 90;
  lfo.connect(lfoGain).connect(low.frequency);
  lfo.start();
  nodes.push(lfo);

  // Draught
  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer(4);
  wind.loop = true;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 400;
  windFilter.Q.value = 0.6;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.12;
  wind.connect(windFilter).connect(windGain).connect(master);
  wind.start();
  nodes.push(wind);

  creakTimer = setTimeout(creak, 4000);
}

export function stopAmbience() {
  if (!ctx) return;
  clearTimeout(creakTimer);
  const c = ctx;
  master.gain.linearRampToValueAtTime(0, c.currentTime + 0.6);
  setTimeout(() => {
    nodes.forEach((n) => n.stop?.());
    nodes.length = 0;
    c.close();
  }, 700);
  ctx = null;
}

/* A short, quiet tick for menu hovers (only when sound is on) */
export function tick() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(660, now);
  o.frequency.exponentialRampToValueAtTime(330, now + 0.08);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.12, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  o.connect(g).connect(master);
  o.start(now);
  o.stop(now + 0.12);
}

/* A low thud when the doll is poked */
export function thud() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(120, now);
  o.frequency.exponentialRampToValueAtTime(35, now + 0.5);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.7, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  o.connect(g).connect(master);
  o.start(now);
  o.stop(now + 0.65);
}
