// Sort cards into bins (tap card → tap bin, or drag). Every placement explains itself; no score.
import { h, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import { pickDrop } from '../engine/pickdrop.js';

export function mount(el, cfg, api) {
  let placed = 0;
  const items = cfg.items.map((it, i) => {
    const b = h('button', { type: 'button', class: 'sort-card', 'data-i': i }, it.text);
    it.el = b;
    return b;
  });
  const bins = cfg.bins.map(b => h('div', { class: 'bin', 'data-bin': b.id, role: 'button', tabindex: 0, 'aria-label': `הנחה ב״${b.label}״` },
    h('div', { class: 'bin-head' }, icon(b.id === 'seen' ? 'search' : 'question'), h('strong', {}, b.label), h('span', {}, b.sub)),
    h('ul', { class: 'bin-list' })));
  bins.forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
  const pile = h('div', { class: 'pile' }, ...items);
  el.append(h('section', { class: 'sorter' }, h('h2', { class: 'step-title' }, cfg.title), pile, h('div', { class: 'bins' }, ...bins)));
  api.prompt(cfg.prompt);

  const pd = pickDrop({
    items, targets: bins,
    onDrop(card, bin) {
      const it = cfg.items[+card.dataset.i];
      if (it.bin !== bin.dataset.bin) {
        pulse(card, 'shake');
        api.toast('oops', `לא בדיוק. ${it.why}`, 3800);
        return;
      }
      card.disabled = true;
      card.classList.add('is-placed');
      bin.querySelector('.bin-list').append(h('li', { class: 'placed' }, icon('check'), h('div', {}, h('b', {}, it.text), h('small', {}, it.why))));
      card.remove();
      api.toast('good', it.why, 2600);
      pulse(bin, 'pop');
      api.resetHints();
      placed += 1;
      if (placed === cfg.items.length) { pile.remove(); api.prompt(cfg.done); api.ready(); }
    }
  });

  return {
    hint(level) {
      const it = cfg.items.find(x => !x.el.disabled);
      if (!it) return null;
      return level === 2 ? { text: cfg.hints[1], el: it.el } : { text: cfg.hints[0] };
    },
    destroy() { pd.destroy(); }
  };
}
