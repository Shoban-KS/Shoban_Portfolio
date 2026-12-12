/* Synthesised sound effects (Web Audio). No audio files needed. */
let ctx, master, noiseBuf, rainNode, humNode, amb = null, ambTimer = null, wantAmb = null;
let muted = false;
try { muted = localStorage.getItem('ho_muted') === '1'; } catch (e) {}

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (wantAmb) ambience(wantAmb);
}
const ok = () => ctx && !muted;

function tone(f, dur, type = 'sine', vol = 0.1, to = null, delay = 0) {
  if (!ok()) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, filter, f1, f2, vol, delay = 0, loop = false) {
  if (!ok()) return null;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = loop; fl.type = filter; fl.frequency.setValueAtTime(f1, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.3, dur / 3));
  if (!loop) g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t); if (!loop) s.stop(t + dur + 0.1);
  return { s, g };
}

const SCENES = {
  street: { chord: [55, 82.4, 130.8], pad: 0.05 },
  metro: { chord: [65.4, 98, 164.8], pad: 0.045, air: 1, ev: 'drip' },
  data: { chord: [73.4, 110, 146.8], pad: 0.03, fan: 1, ev: 'beep' },
  hospital: { chord: [58.3, 87.3, 138.6], pad: 0.04, air: 1, ev: 'monitor' },
  command: { chord: [61.7, 92.5, 146.8], pad: 0.035, fan: 1, ev: 'beep' },
  hall: { chord: [49, 73.4, 123.5], pad: 0.05, air: 1, ev: 'drip' },
  core: { chord: [43.7, 65.4, 98], pad: 0.05, fan: 1, ev: 'beep' }
};
function ambience(name) {
  if (!ctx) { wantAmb = name; return; }
  wantAmb = name; if (amb && amb.name === name) return;
  clearInterval(ambTimer);
  if (amb) { const old = amb; old.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); setTimeout(old.stop, 3000); amb = null; }
  const sc = SCENES[name]; if (!sc) return;
  const g = ctx.createGain(); g.gain.value = 0; g.connect(master); g.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
  const nodes = [];
  sc.chord.forEach((f, i) => {
    const o = ctx.createOscillator(), lf = ctx.createOscillator(), lg = ctx.createGain(), og = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f; lf.frequency.value = 0.05 + i * 0.03; lg.gain.value = sc.pad * 0.5; og.gain.value = sc.pad * 0.5;
    lf.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(g); o.start(); lf.start(); nodes.push(o, lf);
  });
  if (sc.fan || sc.air) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), ng = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = sc.fan ? 'lowpass' : 'bandpass'; fl.frequency.value = sc.fan ? 700 : 300; ng.gain.value = sc.fan ? 0.07 : 0.03;
    s.connect(fl); fl.connect(ng); ng.connect(g); s.start(); nodes.push(s);
  }
  amb = { name, g, stop: () => nodes.forEach((n) => { try { n.stop(); } catch (e) {} }) };
  if (sc.ev) ambTimer = setInterval(() => {
    if (sc.ev !== 'monitor' && Math.random() < 0.55) return;
    if (sc.ev === 'drip') { const f = 1000 + Math.random() * 900; tone(f, 0.25, 'sine', 0.045, f * 0.5); tone(f, 0.25, 'sine', 0.018, f * 0.5, 0.2); }
    else if (sc.ev === 'monitor') tone(880, 0.08, 'sine', 0.022);
    else { tone(2400, 0.05, 'square', 0.012); tone(1800, 0.05, 'square', 0.01, null, 0.12); }
  }, 1600);
}

export const sfx = {
  init, ambience,
  click() { tone(900, 0.06, 'square', 0.05, 500); tone(1400, 0.04, 'sine', 0.04); },
  hover() { tone(1900, 0.03, 'sine', 0.025); },
  deny() { tone(220, 0.14, 'square', 0.06, 150); tone(160, 0.16, 'square', 0.06, 110, 0.1); },
  thunder() { const w = 0.25 + Math.random() * 0.9; noise(3, 'lowpass', 500, 60, 0.5, w); noise(0.4, 'lowpass', 1800, 200, 0.25, w); },
  whoosh() { noise(2.6, 'bandpass', 250, 2200, 0.25); noise(2.6, 'bandpass', 2200, 250, 0.12, 1.3); },
  holo() { [660, 880, 1320].forEach((f, i) => tone(f, 0.18, 'sine', 0.06, f * 1.5, i * 0.09)); },
  mapOpen() { tone(523, 0.5, 'triangle', 0.07); tone(784, 0.7, 'triangle', 0.06, null, 0.12); },
  gem() { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.7, 'triangle', 0.07, null, i * 0.09)); },
  success() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, null, i * 0.12)); },
  fail() { tone(300, 0.4, 'sawtooth', 0.06, 120); },
  power() { tone(80, 1.2, 'sawtooth', 0.08, 900); tone(160, 1.2, 'sine', 0.06, 1400); },
  rain(on) {
    if (on && !rainNode) rainNode = noise(1, 'highpass', 1500, null, 0.05, 0, true);
    if (!on && rainNode) { rainNode.s.stop(); rainNode = null; }
  },
  hum(on) {
    if (!ok()) return;
    if (on && !humNode) {
      const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = 130; l.frequency.value = 5; lg.gain.value = 6; fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.value = 0.018;
      l.connect(lg); lg.connect(o.frequency); o.connect(fl); fl.connect(g); g.connect(master); o.start(); l.start(); humNode = { o, l };
    }
    if (!on && humNode) { humNode.o.stop(); humNode.l.stop(); humNode = null; }
  },
  toggleMute() {
    muted = !muted; try { localStorage.setItem('ho_muted', muted ? '1' : '0'); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 0.8; return muted;
  },
  get muted() { return muted; }
};

/* global UI sounds for every button */
document.addEventListener('click', (e) => { init(); if (e.target.closest('button')) sfx.click(); }, true);
document.addEventListener('mouseover', (e) => {
  const b = e.target.closest('button:not(:disabled)');
  if (b && !b.contains(e.relatedTarget)) sfx.hover();
});
