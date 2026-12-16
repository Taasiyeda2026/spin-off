// Connect pairs across two worlds (tap left → tap right, or drag). Each pair explains its link.
import { h, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import { pickDrop } from '../engine/pickdrop.js';

const HUES = ['#4beeff', '#ffd36b', '#9b8cff'];

export function mount(el, cfg, api) {
  let made = 0;
  const left = cfg.left.map(it => h('button', { type: 'button', class: 'm-card m-left', 'data-id': it.id }, h('span', { class: 'm-ico' }, icon('plant')), it.text));
  const right = cfg.right.map(it => h('div', { class: 'm-card m-right', 'data-id': it.id, role: 'button', tabindex: 0 }, h('span', { class: 'm-ico' }, icon('satellite')), it.text));
  right.forEach(r => r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); } }));
  const why = h('ul', { class: 'm-why' });
  el.append(h('section', { class: 'matcher' }, h('h2', { class: 'step-title' }, cfg.title),
    h('div', { class: 'm-cols' },
      h('div', { class: 'm-col' }, h('div', { class: 'm-col-head' }, 'בגינה'), ...left),
      h('div', { class: 'm-col' }, h('div', { class: 'm-col-head' }, 'בחללית'), ...right)), why));
  api.prompt(cfg.prompt);

  const pd = pickDrop({
    items: left, targets: right,
    onDrop(a, b) {
      if (b.classList.contains('is-paired')) return;
      if (a.dataset.id !== b.dataset.id) { pulse(b, 'shake'); api.toast('oops', cfg.bad, 2600); return; }
      const hue = HUES[made % HUES.length];
      [a, b].forEach(x => { x.classList.add('is-paired'); x.style.setProperty('--pair', hue); });
      a.disabled = true;
      why.append(h('li', { style: { '--pair': hue } }, icon('check'), cfg.why[a.dataset.id]));
      api.toast('good', cfg.why[a.dataset.id], 3200);
      api.resetHints();
      made += 1;
      if (made === left.length) {
        el.querySelector('.matcher').append(h('div', { class: 'insight' }, icon('satellite'), h('p', {}, cfg.done)));
        api.prompt(cfg.done);
        api.remember(cfg.rememberKey, true);
        api.ready();
      }
    }
  });

  return {
    hint(level) {
      const a = left.find(x => !x.disabled);
      if (!a) return null;
      const b = right.find(x => x.dataset.id === a.dataset.id);
      return level === 2 ? { text: 'זה הזוג של הכרטיס המסומן.', el: b } : { text: 'שאלו: מה התפקיד של כל אחד — סימן, תוכנית או מי שמחליט?', el: a };
    },
    destroy() { pd.destroy(); }
  };
}
