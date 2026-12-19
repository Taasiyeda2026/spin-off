// "מבט מקרוב" (finding equipment, act 2). Seen from the door, four bags look the same: small details
// are lost. Tapping a bag brings the magnifier to it. Green things tempt (a key fob, a bottle), but the
// real mark is a ribbon that a coat hides. Only crouching, looking from another angle, shows its tip.
// A mark helps only when you can see it: up close, and sometimes from a different place.
// Found only once both views were seen on Ori's bag: standing (the coat hides) and crouching (the tails show).
// cfg.miss.coatLow: crouching at a coat with nothing under it; cfg.miss.lowFirst / prompt3: crouching at Ori's bag
// before seeing it standing; hints = { think, coat, look }.
import { h, svgFrom, wait, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let alive = true, done = false, crouch = false, at = null, seenStand = false, seenLow = false;
  const svg = svgFrom(cfg.scene('row', cfg.bags));
  const vb = svg.viewBox.baseVal;
  const hits = h('div', { class: 'row-hits' });
  const stage = h('div', { class: 'row-stage' }, svg, hits);
  const crouchBtn = h('button', { type: 'button', class: 'btn row-crouch', 'aria-pressed': 'false', onclick: () => toggleCrouch() }, icon('person'), h('span', {}, cfg.crouchLabel));
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  const row = h('div', { class: 'row' }, crouchBtn);
  el.append(h('section', { class: 'lens' }, h('h2', { class: 'step-title' }, cfg.title), stage, row, out));
  api.prompt(cfg.prompt);

  cfg.bags.forEach((b, i) => {
    const x = cfg.xs[i], w = cfg.bagW;
    const btn = h('button', { type: 'button', class: 'scene-hit', 'data-id': b.id, 'aria-label': `${cfg.bagLabel} ${i + 1}`,
      style: { left: `${(x - w / 2) / vb.width * 100}%`, top: `${(cfg.y - w * .62) / vb.height * 100}%`, width: `${w / vb.width * 100}%`, height: `${w * .64 / vb.height * 100}%` },
      onclick: () => look(b, i) });
    hits.append(btn);
  });
  api.coach(hits.children[0], 'tap');

  function moveLens(i) {
    const cx = cfg.xs[i], cy = cfg.y - cfg.bagW * .42, z = cfg.zoom;
    svg.querySelector('.lens-clip').setAttribute('cx', cx);
    svg.querySelector('.lens-clip').setAttribute('cy', cy);
    svg.querySelector('.near-zoom').setAttribute('transform', `translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`);
    svg.querySelector('.lens-ring').setAttribute('transform', `translate(${cx - 500} ${cy - 200})`);
    svg.querySelector('.near').setAttribute('opacity', '1');
    svg.querySelector('.lens-ring').setAttribute('opacity', '1');
    pulse(svg.querySelector('.lens-ring'), 'pop');
  }

  function look(b, i) {
    if (done) return;
    at = { b, i };
    api.play('tap');
    moveLens(i);
    hits.querySelectorAll('.scene-hit').forEach(x => x.classList.toggle('is-on', x.dataset.id === b.id));
    judge();
  }

  function toggleCrouch() {
    if (done) return;
    crouch = !crouch;
    crouchBtn.setAttribute('aria-pressed', String(crouch));
    crouchBtn.classList.toggle('is-on', crouch);
    stage.classList.toggle('is-crouch', crouch);
    crouchBtn.querySelector('span').textContent = crouch ? cfg.standLabel : cfg.crouchLabel;
    api.play('tap');
    if (at) judge();
  }

  async function judge() {
    const { b } = at, mine = b.id === cfg.target;
    if (mine && crouch) seenLow = true; else if (mine) seenStand = true;
    if (mine && seenStand && seenLow) return found();
    if (mine && crouch) { api.toast('hint', cfg.miss.lowFirst, 3600); api.prompt(cfg.miss.prompt3); return; }
    const msg = mine || (b.coat && !crouch) ? cfg.coatMsg : b.coat ? cfg.miss.coatLow : cfg.msgs[b.id] || cfg.plainMsg;
    api.toast(mine ? 'hint' : 'info', msg, 3200);
    if (b.coat && !crouch) api.prompt(cfg.prompt2);
  }

  async function found() {
    done = true;
    api.play('good');
    api.toast('good', cfg.foundMsg, 3400);
    stage.classList.add('is-found');
    await wait(1600);
    if (!alive) return;
    out.replaceChildren(h('div', { class: 'insight' }, icon('search'), h('p', {}, cfg.conclusion)));
    pulse(out, 'pop');
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.ready();
  }

  return {
    hint(level) {
      if (level === 1) return { text: cfg.hints.think };
      // the second hint names an action, never the bag: at a coat, look from below; elsewhere, look at the coats
      return at?.b.coat ? { text: cfg.hints.coat, el: crouchBtn } : { text: cfg.hints.look };
    },
    destroy() { alive = false; }
  };
}
