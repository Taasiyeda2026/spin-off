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

/** From this width up, feedback lives in the task bar's slot (tablet and desktop). */
export const SLOT_MQ = '(min-width: 700px)';

/** How long feedback stays, for grade 4-5 readers. Nothing waits for these timers: the child can act at once.
 *  - a short confirmation ('info'): at least 3s; a positive answer ('good'): at least 5s; a wrong answer ('oops'): 8s;
 *    each also gets enough time to read its text (READ_MS per character after a pause of READ_PAUSE).
 *  - an explanation (an 'info' of EXPLAIN_CHARS characters or more, or a mission's own 'hint' message): stays until the
 *    child's next action.
 *  - a hint from the hint button: stays until the child closes it or acts in the step (it is then out of date).
 *  - a discovery that has no place in its step: stays until the child closes it.
 *  A timed message that arrives while one of these is held shows for its time; then the held one comes back. */
export const SHOW_MS = { info: 3000, good: 5000, oops: 8000 };
export const READ_MS = 70, READ_PAUSE = 1200, EXPLAIN_CHARS = 40;
export function showFor(kind, text, ms = 0) {
  if (kind === 'oops') return Math.max(SHOW_MS.oops, ms);
  return Math.max(SHOW_MS[kind] || SHOW_MS.info, ms, READ_PAUSE + READ_MS * String(text).length);
}
export function holdMode(kind, text) {
  if (kind === 'hint') return 'act';
  if (kind === 'info' && String(text).length >= EXPLAIN_CHARS) return 'act';
  return '';
}

/** Mount the toast region once per app. On tablet and desktop the toasts live in a fixed slot of the task bar,
 *  so they never cover the game; on a small screen they float where they cover no control.
 *  toast(kind, text, ms, { hold }): hold is '' (timed), 'act' (until the next action) or 'close' (until closed). */
export function createToaster(root, slot = null, { closeLabel = 'סגירה' } = {}) {
  const region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
  const inSlot = () => slot && matchMedia(SLOT_MQ).matches;
  (inSlot() ? slot : root).append(region);
  let timer = 0, release = () => {}, timed = null;
  const held = [];   // { el, mode, seen, leave }
  const render = () => {
    release(); release = () => {};
    const item = timed || held[held.length - 1] || null;
    const home = inSlot() ? slot : root;
    if (region.parentNode !== home) { home.append(region); region.className = 'toast-region'; region.style.cssText = ''; }
    if (!item) { region.replaceChildren(); slot?.classList.remove('has-toast'); return; }
    if (region.firstChild !== item.el) { region.replaceChildren(item.el); pulse(item.el, 'toast-in'); }
    item.seen = true;
    if (home === slot) slot.classList.add('has-toast');
    else release = keepClear(region, () => region.firstChild);
  };
  const drop = (item, how) => {
    const i = held.indexOf(item);
    if (i < 0) return;
    held.splice(i, 1);
    item.leave?.(how);
    if (!timed) render();
  };
  const card = (kind, text, closable, onClose) => h('div', { class: `toast toast-${kind}` },
    h('span', { class: 'toast-dot', 'aria-hidden': 'true' }), h('span', { class: 'toast-text' }, text),
    closable ? h('button', { type: 'button', class: 'toast-x', 'aria-label': closeLabel, onclick: onClose }, '×') : null);
  const toast = function (kind, text, ms = 0, { hold = holdMode(kind, text) } = {}) {
    clearTimeout(timer); timed = null;
    // a new explanation or hint replaces the one of the same kind; a discovery stays under it
    for (const it of held.filter(x => x.mode === hold && !x.disc)) held.splice(held.indexOf(it), 1);
    if (hold) {
      const item = { mode: hold, at: Date.now() };
      item.el = card(kind, text, true, () => drop(item, 'closed'));
      held.push(item);
    } else {
      timed = { el: card(kind, text, false) };
      timer = setTimeout(() => { timed = null; render(); }, showFor(kind, text, ms));
    }
    render();
    if (kind === 'good') play('good');
    else if (kind === 'oops') play('oops');
  };
  /** Keep an element (a discovery card) in the feedback place until the child closes it; leave(how) runs when it goes. */
  toast.hold = (el, leave) => {
    const item = { el, mode: 'close', disc: true, leave };
    el.querySelector('.disc-ok')?.addEventListener('click', () => drop(item, 'closed'));
    held.push(item);
    if (!timed) render();
  };
  // an explanation stays until the child's next action (a tap or a key anywhere outside the feedback itself)
  const onAct = e => {
    if (region.contains(e.target)) return;
    // every explanation or hint given before this action is out of date now, also one that waited under a timed
    // message and was never shown (it must not come back later); one that this very action produced stays
    const now = Date.now();
    const inStage = !!e.target.closest?.('.stage') && !!e.target.closest?.('button, input, [role=button]');
    held.filter(x => now - (x.at || 0) >= 400 && (x.mode === 'act' || (x.mode === 'stage' && inStage))).forEach(x => drop(x, 'acted'));
  };
  // on click, not on pointerdown: the press has already found its target, so the task bar may change height safely
  root.addEventListener('click', onAct, true);
  root.addEventListener('keydown', onAct, true);
  /** Clear everything (a new step): held discoveries are filed, not lost. */
  toast.clear = () => {
    clearTimeout(timer); timed = null;
    const all = held.splice(0);
    all.forEach(x => x.leave?.('cleared'));
    render();
  };
  return toast;
}

export function shake(el) { pulse(el, 'shake'); }
