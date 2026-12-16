// Try each decision and watch its consequence in the scene. Both must be tried before moving on.
import { h, svgFrom, pulse, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const tried = new Set();
  let busy = false;
  const scene = h('div', { class: 'trade-view' }, svgFrom(cfg.scene('trade')));
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  const btns = cfg.options.map(o => h('button', { type: 'button', class: 'btn trade-btn', 'data-id': o.id, onclick: () => run(o) }, o.label));
  el.append(h('section', { class: 'trade' }, h('h2', { class: 'step-title' }, cfg.title), scene, h('div', { class: 'row trade-row' }, ...btns), out));
  api.prompt(cfg.prompt);
  api.coach(btns[0], 'tap');

  async function run(o) {
    if (busy) return;
    busy = true;
    api.play('tap');
    scene.dataset.effect = '';
    await wait(60);
    scene.dataset.effect = o.effect;
    await wait(1700);
    tried.add(o.id);
    btns.find(b => b.dataset.id === o.id).classList.add('is-used');
    out.replaceChildren(h('p', { class: `trade-result r-${o.effect}` }, icon(o.effect === 'wilt' ? 'plant' : 'drop'), o.result));
    pulse(out, 'pop');
    api.play('oops');
    busy = false;
    if (tried.size === cfg.options.length) {
      await wait(900);
      out.append(h('div', { class: 'insight' }, icon('scale'), h('p', {}, cfg.conclusion)));
      api.prompt(cfg.conclusion);
      api.remember(cfg.rememberKey, true);
      if (cfg.discovery) api.discover(cfg.discovery);
      api.play('good');
      api.ready();
    }
  }

  return {
    hint: () => {
      const b = btns.find(x => !x.classList.contains('is-used'));
      return { text: 'נסו גם את האפשרות השנייה.', el: b };
    }
  };
}
