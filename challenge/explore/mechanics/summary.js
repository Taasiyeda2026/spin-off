// Stage 6 — the challenge revealed: a visual mission report built from what was discovered.
// Nothing is saved or sent. Replay, back to the article, or other topics.
import { h, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const cards = cfg.cards.map(c => h('li', { class: 'rep-card pending' }, h('span', { class: 'rep-ico' }, icon(c.icon)), h('div', {}, h('small', {}, c.label), h('p', {}, c.text))));
  const open = h('p', { class: 'rep-open pending' }, icon('question'), cfg.open);
  const actions = h('div', { class: 'rep-actions pending' },
    h('button', { type: 'button', class: 'btn btn-primary', onclick: () => api.restart() }, icon('replay'), cfg.replay),
    h('a', { class: 'btn', href: api.mission.article }, icon('article'), cfg.back),
    h('a', { class: 'btn', href: api.mission.domainHub }, icon('grid'), cfg.more));
  el.append(h('section', { class: 'report' },
    h('div', { class: 'rep-badge', 'aria-hidden': 'true' }, h('span', {}, icon('check'))),
    h('h2', { class: 'rep-title' }, cfg.title), h('p', { class: 'rep-lead' }, cfg.lead),
    h('ol', { class: 'rep-grid' }, ...cards), open, actions));
  api.prompt(cfg.done || cfg.lead);
  api.play('stage');

  let alive = true;
  (async () => {
    for (const c of cards) { await wait(260); if (!alive) return; c.classList.remove('pending'); }
    await wait(300); open.classList.remove('pending');
    await wait(200); actions.classList.remove('pending');
  })();
  return { hint: () => ({ text: 'אפשר לשחק שוב, לחזור לכתבה או לבחור נושא אחר.' }), destroy() { alive = false; } };
}
