// Flip cards along a timeline: each card is one morning (front: what we saw; back: what happened that night).
// Then the player looks for what was different on the odd morning, by touching it on that card.
// A spot-the-difference puzzle, not a quiz: every touch shows evidence across all the cards.
import { h, svgFrom, pulse, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const flipped = new Set();
  const found = new Set();
  let phase = 'flip';
  const keys = Object.keys(cfg.facts);
  const odd = cfg.days.find(d => d.id === cfg.odd);

  const mark = v => v === true ? h('span', { class: 'fv fv-yes' }, icon('check'), 'כן')
    : v === false ? h('span', { class: 'fv fv-no' }, icon('x'), 'לא')
      : h('span', { class: 'fv fv-unk' }, icon('question'), 'לא ידוע');

  const cards = cfg.days.map(d => {
    const rows = keys.map(k => h('button', { type: 'button', class: 'night-row', 'data-key': k, 'data-day': d.id, tabindex: -1, onclick: ev => { ev.stopPropagation(); pick(d, k); } },
      h('span', { class: 'nr-ico' }, icon(cfg.facts[k].icon)), h('span', { class: 'nr-label' }, cfg.facts[k].label), mark(d.facts[k])));
    const front = h('div', { class: 'mc-face mc-front' }, svgFrom(cfg.dayArt(d.wet, `m-${d.id}`)), h('span', { class: `mc-wet wet-${d.wet}` }, cfg.wetLabel[d.wet]), h('span', { class: 'mc-turn' }, icon('replay'), 'מה קרה בלילה?'));
    const back = h('div', { class: 'mc-face mc-back' }, h('small', {}, 'בלילה שלפני:'), ...rows);
    const inner = h('div', { class: 'mc-inner' }, front, back);
    const card = h('div', { class: 'mcard', 'data-day': d.id, role: 'button', tabindex: 0, 'aria-label': `בוקר ${d.label}: הפכו את הכרטיס` }, h('div', { class: 'mc-day' }, `בוקר ${d.label}`), inner);
    card.addEventListener('click', () => flip(d));
    card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); flip(d); } });
    d.card = card; d.rows = rows;
    return card;
  });
  const strip = h('div', { class: 'mstrip' }, ...cards);
  const out = h('div', { class: 'm-out', 'aria-live': 'polite' });
  el.append(h('section', { class: 'mornings' }, h('h2', { class: 'step-title' }, cfg.title), strip, out));
  api.prompt(cfg.prompt1);
  api.coach(cards[0], 'tap');

  async function flip(d) {
    if (flipped.has(d.id)) return;
    flipped.add(d.id);
    api.play('tap');
    d.card.classList.add('is-flipped');
    d.card.setAttribute('aria-label', `בוקר ${d.label}`);
    d.card.removeAttribute('role');
    d.card.tabIndex = -1;
    if (flipped.size === cfg.days.length) {
      await wait(900);
      phase = 'ask';
      cards.forEach(c => c.classList.add('is-asking'));
      odd.card.classList.add('is-odd');
      odd.rows.forEach(r => { r.tabIndex = 0; });
      api.prompt(cfg.prompt2);
      api.resetHints();
      out.replaceChildren(h('p', { class: 'm-ask' }, icon('search'), cfg.ask));
      pulse(out, 'pop');
    }
  }

  function lightRow(k) {
    cfg.days.forEach(d => { const r = d.rows.find(x => x.dataset.key === k); pulse(r, 'row-flash'); });
  }

  async function pick(d, k) {
    if (phase !== 'ask') { flip(d); return; }
    if (d.id !== cfg.odd) { api.toast('info', cfg.lookOdd, 2600); pulse(odd.card, 'glow-hint'); return; }
    const res = cfg.answers[k];
    lightRow(k);
    if (!res.found) { api.toast('oops', res.msg, 4600); return; }
    if (found.has(k)) return;
    found.add(k);
    cfg.days.forEach(x => x.rows.find(r => r.dataset.key === k).classList.add('is-suspect'));
    api.toast('good', res.msg, 5200);
    api.resetHints();
    if (found.size === Object.values(cfg.answers).filter(a => a.found).length) {
      phase = 'end';
      await wait(1400);
      out.replaceChildren(h('div', { class: 'insight' }, icon('search'), h('p', {}, cfg.conclusion)));
      api.prompt(cfg.conclusion);
      api.remember(cfg.rememberKey, true);
      if (cfg.discovery) api.discover(cfg.discovery);
      api.ready();
    } else {
      out.replaceChildren(h('p', { class: 'm-ask' }, icon('search'), cfg.oneMore));
    }
  }

  return {
    hint(level) {
      if (phase === 'flip') { const d = cfg.days.find(x => !flipped.has(x.id)); return { text: 'געו בכל כרטיס כדי להפוך אותו.', el: d?.card }; }
      if (phase === 'ask') {
        if (level === 2) { const k = Object.keys(cfg.answers).find(x => cfg.answers[x].found && !found.has(x)); return { text: cfg.hints[1], el: odd.rows.find(r => r.dataset.key === k) }; }
        return { text: cfg.hints[0], el: odd.card };
      }
      return null;
    }
  };
}
