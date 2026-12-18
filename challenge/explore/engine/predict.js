// "מה לדעתכם יקרה?": a quick guess before an experiment. Not a test: every guess is welcome, nothing is scored
// and nothing is saved. The guess is shown again next to the result, so the child compares the two.
//   predict = { q, options: [{ v, label, ok? }], match?, miss? }
//   ok marks the guess that the experiment will bear out (several may be true, or none: then no verdict line).
import { h, pulse } from './dom.js';
import { icon } from './icons.js';

export const PREDICT = {
  title: 'מה לדעתכם יקרה?',
  yours: 'הניחוש שלכם:',
  match: 'הניחוש שלכם התאים למה שקרה.',
  miss: 'קרה משהו אחר ממה שניחשתם. בשביל זה בודקים!'
};

/** Draw the question in box; calls onPick(option) once. Returns { el, pick, chosen() }. */
export function askPredict(box, p, api, onPick) {
  let chosen = null;
  const opts = p.options.map(o => h('button', { type: 'button', class: 'btn sim-opt predict-opt', 'data-c': 'predict', 'data-v': o.v, 'aria-pressed': 'false', onclick: () => pick(o) }, o.label));
  const el = h('div', { class: 'predict', role: 'group', 'aria-label': PREDICT.title },
    h('p', { class: 'predict-q' }, icon('question'), h('span', {}, p.q)), h('div', { class: 'predict-opts' }, ...opts));
  box.append(el);
  pulse(el, 'pop');
  api.prompt(p.q);
  function pick(o) {
    if (chosen) return;
    chosen = o;
    api.play('tap');
    el.replaceChildren(h('p', { class: 'predict-chip' }, icon('question'), h('small', {}, PREDICT.yours), h('b', {}, o.label)));
    el.classList.add('is-chosen');
    onPick(o);
  }
  return { el, chosen: () => chosen };
}

/** The line shown with the result: how the guess compares with what happened. */
export function verdict(p, chosen) {
  if (!chosen || !p.options.some(o => o.ok)) return '';
  return chosen.ok ? (p.match || PREDICT.match) : (p.miss || PREDICT.miss);
}
