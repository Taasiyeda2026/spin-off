// Stage 6: the challenge revealed. The problem in one plain sentence, answers to the article's own
// team questions (who, what is hard, what they need), the discoveries the player collected along the
// way (from memory only), then the open question "what else would you like to find out?".
// Nothing is saved or sent. Replay, back to the article, or other topics.
import { h, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const got = api.state.discoveries || [];
  const cards = got.map(d => h('li', { class: 'rep-card pending' }, h('span', { class: 'rep-ico' }, icon(d.icon)), h('p', {}, d.text)));
  const problem = h('div', { class: 'rep-problem pending' },
    h('small', {}, cfg.problemLabel),
    h('p', {}, cfg.problem),
    h('dl', { class: 'rep-qs' }, ...cfg.facts.map(f => h('div', { class: 'rep-q' }, h('dt', {}, icon(f.icon), f.label), h('dd', {}, f.text)))));
  const open = h('p', { class: 'rep-open pending' }, icon('question'), cfg.open);
  const actions = h('div', { class: 'rep-actions pending' },
    h('button', { type: 'button', class: 'btn btn-primary', onclick: () => api.restart() }, icon('replay'), cfg.replay),
    h('a', { class: 'btn', href: api.mission.article }, icon('article'), cfg.back),
    h('a', { class: 'btn', href: api.mission.domainHub }, icon('grid'), cfg.more));
  el.append(h('section', { class: 'report' },
    h('div', { class: 'rep-badge', 'aria-hidden': 'true' }, h('span', {}, icon('case'))),
    h('h2', { class: 'rep-title' }, cfg.title),
    problem,
    cards.length ? h('h3', { class: 'rep-sub' }, cfg.collected(cards.length)) : null,
    h('ol', { class: 'rep-grid' }, ...cards), open, actions));
  api.prompt(cfg.done);
  api.play('stage');

  let alive = true;
  (async () => {
    await wait(400); problem.classList.remove('pending');
    for (const c of cards) { await wait(240); if (!alive) return; c.classList.remove('pending'); }
    await wait(300); open.classList.remove('pending');
    await wait(200); actions.classList.remove('pending');
  })();
  return { hint: () => ({ text: cfg.hint }), destroy() { alive = false; } };
}
