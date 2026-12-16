// Immediate feedback: a spoken-for-screen-readers toast and soft synthesized tones.
// Nothing is stored; the sound preference lives only in memory for this visit.
import { h, pulse, keepClear } from './dom.js';

let audio = null;
let soundOn = true;

export function setSound(on) { soundOn = on; }
export function isSoundOn() { return soundOn; }

function ctx() {
  if (!audio) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { audio = new C(); } catch { return null; }
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  return audio;
}

function tone(freq, start, dur, type = 'sine', vol = 0.06) {
  const a = ctx();
  if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

const SOUNDS = {
  find: () => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.08, 0.18, 'triangle'); },
  good: () => { tone(523, 0, 0.12, 'triangle'); tone(784, 0.1, 0.22, 'triangle'); },
  oops: () => { tone(220, 0, 0.18, 'sine', 0.05); tone(196, 0.12, 0.2, 'sine', 0.04); },
  tap: () => tone(880, 0, 0.05, 'sine', 0.025),
  stage: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.05)); },
  water: () => { tone(500, 0, 0.08, 'sine', 0.03); tone(380, 0.07, 0.12, 'sine', 0.03); }
};

export function play(name) {
  if (!soundOn) return;
  try { SOUNDS[name]?.(); } catch { /* audio unavailable */ }
}

/** Mount the toast region once per app. */
export function createToaster(root) {
  const region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
  root.append(region);
  let timer = 0, release = () => {};
  const hide = () => { release(); region.replaceChildren(); };
  const toast = function (kind, text, ms = 3600) {
    clearTimeout(timer); release();
    region.replaceChildren(h('div', { class: `toast toast-${kind}` }, h('span', { class: 'toast-dot', 'aria-hidden': 'true' }), text));
    pulse(region.firstChild, 'toast-in');
    release = keepClear(region, () => region.firstChild);
    timer = setTimeout(hide, ms);
    if (kind === 'good') play('good');
    else if (kind === 'oops') play('oops');
  };
  toast.clear = () => { clearTimeout(timer); hide(); };
  return toast;
}

export function shake(el) { pulse(el, 'shake'); }
