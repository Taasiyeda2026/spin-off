// "הציוד זז" (finding equipment, act 1). The player sees where the bag was put, then watches practice
// go by: more children arrive, bags are moved to make room, coats are thrown on top. At the drink
// break they try to find the bag. Whatever they tap, the replay shows where it went: memory of the
// place is not enough when someone else moves things. Then the coach tells where bags were moved
// (cfg.coachMsg): information about the new place narrows the search to one row.
//   hints = { look: [think, action], find: [think, action] }
import { h, svgFrom, wait, pulse, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let phase = 'look', alive = true;
  const svg = svgFrom(cfg.scene('hall', cfg.bags));
  const view = h('div', { class: 'hall-view' }, svg);
  const clock = h('div', { class: 'lapse-clock', 'aria-hidden': 'true' }, icon('clock'), h('span', {}, cfg.timeFrom));
  const hits = h('div', { class: 'hall-hits' });
  const stage = h('div', { class: 'hall-stage' }, view, clock, hits);
  const go = h('button', { type: 'button', class: 'btn btn-primary hall-go', onclick: () => lapse() }, icon('clock'), cfg.startLabel);
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  el.append(h('section', { class: 'shuffle' }, h('h2', { class: 'step-title' }, cfg.title), stage, h('div', { class: 'row' }, go), out));
  api.prompt(cfg.prompt1);
  api.coach(go, 'tap');
  const g = id => svg.querySelector(`.bag-g[data-id="${id}"]`);

  async function lapse() {
    if (phase !== 'look') return;
    phase = 'lapse';
    go.hidden = true;
    api.play('tap');
    api.prompt(cfg.promptLapse);
    svg.querySelector('.ori-tag').classList.add('off');
    svg.classList.add('lapse');
    clock.classList.add('on');
    const minutes = cfg.timeline.length;
    for (const [i, beat] of cfg.timeline.entries()) {
      await wait(reducedMotion() ? 60 : 700);
      if (!alive) return;
      clock.querySelector('span').textContent = beat.time;
      for (const m of beat.moves || []) { const b = g(m.id); b.classList.remove('is-off'); b.style.transform = cfg.place(m.to); }
      for (const c of beat.coats || []) g(c).classList.add('has-coat');
      if ((beat.moves || []).length) api.play('tap');
      if (i === minutes - 1) clock.classList.add('done');
    }
    await wait(1300);
    if (!alive) return;
    svg.classList.remove('lapse');
    phase = 'find';
    api.play('stage');
    api.toast('info', cfg.breakMsg, 2600);
    api.prompt(cfg.prompt2);
    api.resetHints?.();   // the hints of the search are new: the ones spent before practice do not count
    // one tap target per bag on the hall (in-scene targets, positioned over the art)
    const vb = svg.viewBox.baseVal;
    for (const b of svg.querySelectorAll('.bag-g:not(.is-off)')) {
      const slot = cfg.finalSlot[b.dataset.id];
      if (!slot) continue;
      const [x, y] = cfg.slots[slot];
      const w = cfg.bagW;
      const btn = h('button', { type: 'button', class: 'scene-hit', 'data-id': b.dataset.id, 'aria-label': cfg.bagLabel(slot),
        style: { left: `${(x - w / 2) / vb.width * 100}%`, top: `${(y - w * .55) / vb.height * 100}%`, width: `${w / vb.width * 100}%`, height: `${w * .58 / vb.height * 100}%` },
        onclick: () => pick(b.dataset.id, btn) });
      hits.append(btn);
    }
    api.coach(hits.firstElementChild, 'tap');
  }

  async function pick(id, btn) {
    if (phase !== 'find') return;
    phase = 'reveal';
    api.play(id === cfg.target ? 'good' : 'oops');
    pulse(btn, 'nudge');
    const msg = id === cfg.target ? cfg.gotIt : id === cfg.remembered ? cfg.surprise : cfg.wrong;
    api.toast(id === cfg.target ? 'good' : 'info', msg, 3200);
    hits.querySelectorAll('.scene-hit').forEach(b => { b.disabled = true; });
    await wait(1800);
    if (!alive) return;
    // replay: the ghost of where it was, a trail to where it went, and the bag glows
    svg.querySelector('.ghost').setAttribute('opacity', '1');
    const trail = svg.querySelector('.trail');
    trail.setAttribute('d', cfg.trail);
    trail.setAttribute('opacity', '1');
    g(cfg.target).classList.add('is-hero');
    api.play('find');
    out.replaceChildren(h('p', { class: 'trade-result' }, icon('arrow'), cfg.replay));
    pulse(out, 'pop');
    await wait(2600);
    if (!alive) return;
    // Ori did not see the replay: what he can know comes from someone who did
    const said = h('p', { class: 'trade-result' }, icon('person'), cfg.coachMsg);
    out.append(said);
    pulse(said, 'pop');
    svg.querySelector('.row2-hl').setAttribute('opacity', '1');
    svg.classList.add('narrow');
    await wait(2000);
    if (!alive) return;
    out.append(h('div', { class: 'insight' }, icon('search'), h('p', {}, cfg.conclusion)));
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.ready();
  }

  return {
    hint(level) {
      if (phase === 'look') return level === 1 ? { text: cfg.hints.look[0] } : { text: cfg.hints.look[1], el: go };
      if (phase === 'find') return level === 1 ? { text: cfg.hints.find[0] } : { text: cfg.hints.find[1], el: hits.querySelector(`[data-id="${cfg.remembered}"]`) };
      return { text: 'צפו במה שקרה לתיק.' };
    },
    destroy() { alive = false; }
  };
}
