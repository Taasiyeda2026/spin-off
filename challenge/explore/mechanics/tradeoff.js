// "מה חשוב?": the character's need, felt through a choice. Each option plays its consequence in the
// mission's own scene (cfg.scene, with CSS keyed on data-effect). Both options are tried, and both results
// stay side by side, so the child can compare them. Then the child decides what the character really needs
// (cfg.need): one answer fits both results, the others miss something, and each says why.
//   need = { q, options: [{ label, ok?, why }] }   (without need, the conclusion follows the two results)
import { h, svgFrom, pulse, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import { askPredict, verdict } from '../engine/predict.js';

export function mount(el, cfg, api) {
  const tried = new Set();
  let busy = false, asked = false, guess = null;
  const art = svgFrom(cfg.scene('trade'));
  const scene = h('div', { class: `trade-view ${cfg.sceneClass || ''}` }, art);
  cfg.update?.(art, '');
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  const results = h('div', { class: 'trade-results' });
  out.append(results);
  const btns = cfg.options.map(o => h('button', { type: 'button', class: 'btn trade-btn', 'data-id': o.id, onclick: () => run(o) }, o.label));
  const row = h('div', { class: 'row trade-row' }, ...btns);
  el.append(h('section', { class: 'trade' }, h('h2', { class: 'step-title' }, cfg.title), scene, row, out));

  if (cfg.predict) {
    row.inert = true; row.classList.add('is-gated');
    guess = askPredict(out, cfg.predict, api, () => { row.inert = false; row.classList.remove('is-gated'); api.prompt(cfg.prompt); api.coach(btns[0], 'tap'); });
    out.prepend(guess.el);
  } else {
    api.prompt(cfg.prompt);
    api.coach(btns[0], 'tap');
  }

  async function run(o) {
    if (busy || asked) return;
    busy = true;
    api.play('tap');
    scene.dataset.effect = '';
    await wait(60);
    scene.dataset.effect = o.effect;
    cfg.update?.(art, o.effect);
    await wait(1700);
    tried.add(o.id);
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === o.id)));
    btns.find(b => b.dataset.id === o.id).classList.add('is-used');
    // each option keeps its own result card: the two stay side by side
    let card = results.querySelector(`[data-id="${o.id}"]`);
    const next = h('p', { class: `trade-result r-${o.effect}`, 'data-id': o.id }, icon(o.icon || 'question'), h('span', {}, h('b', {}, o.label + ': '), o.result));
    if (card) card.replaceWith(next); else results.append(next);
    pulse(next, 'pop');
    api.play('oops');
    busy = false;
    if (tried.size === cfg.options.length && !asked) {
      await wait(900);
      if (cfg.need) ask(); else conclude();
    } else if (tried.size < cfg.options.length) {
      api.prompt(cfg.promptOther || 'עכשיו נסו את האפשרות השנייה, והשוו.');
    }
  }

  function ask() {
    asked = true;
    btns.forEach(b => { b.disabled = true; });
    const opts = cfg.need.options.map((o, i) => h('button', { type: 'button', class: 'btn need-opt', 'data-i': i, onclick: e => choose(o, e.currentTarget) }, o.label));
    const box = h('div', { class: 'need', role: 'group', 'aria-label': cfg.need.q }, h('p', { class: 'need-q' }, icon('scale'), h('span', {}, cfg.need.q)), h('div', { class: 'need-opts' }, ...opts));
    out.append(box);
    pulse(box, 'pop');
    api.prompt(cfg.need.q);
    if (!matchMedia('(min-width: 961px)').matches) box.scrollIntoView?.({ block: 'nearest' });
  }

  function choose(o, b) {
    if (b.disabled) return;
    if (!o.ok) {
      b.disabled = true; b.classList.add('is-miss');
      api.toast('oops', o.why);
      return;
    }
    out.querySelectorAll('.need-opt').forEach(x => { x.disabled = true; });
    b.classList.add('is-ok');
    conclude(o.why);
  }

  function conclude(why) {
    asked = true;
    const check = guess ? verdict(cfg.predict, guess.chosen()) : '';
    out.append(h('div', { class: 'insight' }, icon('scale'), h('div', {}, check ? h('p', { class: 'pred-check' }, check) : null, why ? h('p', { class: 'need-why' }, why) : null, h('p', {}, cfg.conclusion))));
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.play('good');
    api.ready();
  }

  return {
    hint: level => {
      if (guess && !guess.chosen()) return { text: 'אין תשובה לא נכונה. בחרו מה שנראה לכם, ובדקו.' };
      if (asked && cfg.need) return level === 1 ? { text: cfg.need.think || 'הסתכלו על שתי התוצאות. מה חסר בשתיהן?' } : { text: cfg.need.hint || 'בחרו את מה שעוזר בשני המקרים.' };
      const left = btns.find(x => !x.classList.contains('is-used'));
      return level === 1 ? { text: cfg.think || 'מה עלול להשתבש בכל אחת מהאפשרויות?' } : { text: 'נסו גם את האפשרות השנייה.', el: left };
    }
  };
}
