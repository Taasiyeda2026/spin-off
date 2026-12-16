// Space module "שדר מהחלל": the high point of every mission. The shell is shared; the console is not.
// 1. An incoming transmission opens onto a space station in orbit (cfg.scene).
// 2. A console that is different in every space (cfg.console.kind): the player finds, by doing,
//    the same difficulty they met on Earth, now in space.
// 3. A true story, with its source.
// 4. A bridge: the player connects each thing from the story on Earth to its twin in space.
// No solution or product is suggested: the moment ends with an open question.
import { h, svgFrom, wait, pulse, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import * as gauges from './consoles/gauges.js';
import * as cargo from './consoles/cargo.js';
import * as orbit from './consoles/orbit.js';
import * as sim from './consoles/sim.js';

const CONSOLES = { gauges, cargo, orbit, sim };

export function mount(el, cfg, api) {
  let phase = 'incoming', alive = true, con = null;
  const linked = new Set();

  const station = h('div', { class: 'tx-station' }, svgFrom(cfg.scene('tx')));
  const caption = h('div', { class: 'tx-caption' }, h('p', {}, cfg.story));
  const incoming = h('div', { class: 'tx-incoming', 'aria-hidden': 'true' }, h('div', { class: 'tx-noise' }), h('div', { class: 'tx-sig' }, icon('satellite'), h('strong', {}, cfg.incoming), h('span', { class: 'tx-count' }, '3')));
  const view = h('div', { class: 'tx-view' }, station, caption, incoming);
  const screen = h('div', { class: 'tx-screen' });
  const consoleEl = h('div', { class: `tx-console tx-${cfg.console.kind} ${cfg.console.play ? `tx-${cfg.console.play}` : ''}`, hidden: true },
    h('div', { class: 'tx-bar' }, h('span', { class: 'tx-live' }, 'LIVE'), h('span', {}, cfg.console.title)), screen);
  const after = h('div', { class: 'tx-after', hidden: true });
  el.append(h('section', { class: 'tx' }, h('h2', { class: 'step-title' }, cfg.title), view, consoleEl, after));
  api.prompt(cfg.promptIncoming);

  (async () => {
    api.play('stage');
    for (const n of ['3', '2', '1']) { incoming.querySelector('.tx-count').textContent = n; await wait(520); if (!alive) return; }
    incoming.classList.add('off');
    view.classList.add('on');
    api.play('find');
    await wait(1900);
    if (!alive) return;
    phase = 'console';
    consoleEl.hidden = false;
    pulse(consoleEl, 'pop');
    con = CONSOLES[cfg.console.kind].mount(screen, cfg.console, api, onFound);
    consoleEl.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  })();

  async function onFound() {
    phase = 'story';
    (cfg.foundClasses || []).forEach(c => station.classList.add(c));
    await wait(1600);
    if (!alive) return;
    if (cfg.where) { caption.replaceChildren(h('p', {}, cfg.where)); pulse(caption, 'pop'); }
    await wait(cfg.where ? 2400 : 400);
    if (!alive) return;
    after.hidden = false;
    after.append(h('div', { class: 'tx-true' }, h('span', { class: 'tx-badge' }, icon('satellite'), cfg.trueTag), h('p', {}, cfg.trueStory), h('small', { class: 'src' }, cfg.source)));
    pulse(after, 'pop');
    api.prompt(cfg.trueStory);
    await wait(reducedMotion() ? 100 : 2200);
    if (!alive) return;
    bridge();
  }

  function bridge() {
    phase = 'bridge';
    const twins = cfg.pairs.map(p => {
      const sp = h('div', { class: 'tw tw-space', 'data-id': p.id }, icon(p.spaceIcon), h('span', {}, p.space));
      const gd = h('button', { type: 'button', class: 'tw tw-garden', 'data-id': p.id, onclick: () => link(p, gd, sp) }, icon(p.earthIcon), h('span', {}, p.earth));
      return { p, gd, sp };
    });
    const board = h('div', { class: 'bridge' },
      h('div', { class: 'br-col' }, h('div', { class: 'br-head' }, icon(cfg.earthHeadIcon || 'person'), cfg.earthHead), ...twins.map(x => x.gd)),
      h('div', { class: 'br-mid', 'aria-hidden': 'true' }, h('span', {})),
      h('div', { class: 'br-col' }, h('div', { class: 'br-head' }, icon('satellite'), cfg.spaceHead), ...twins.map(x => x.sp)));
    after.append(h('div', { class: 'br-wrap' }, h('p', { class: 'br-q' }, cfg.bridgeQ), board));
    api.prompt(cfg.promptBridge);
    api.resetHints();
    api.coach(twins[0].gd, 'tap');
    board.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  async function link(p, gd, sp) {
    if (linked.has(p.id)) return;
    linked.add(p.id);
    api.play('find');
    gd.classList.add('is-linked'); gd.disabled = true;
    gd.append(h('span', { class: 'beam', 'aria-hidden': 'true' }));
    await wait(500);
    sp.classList.add('is-linked');
    sp.append(h('em', {}, p.why));
    api.toast('good', p.why, 2600);
    if (linked.size === cfg.pairs.length) {
      await wait(1400);
      if (!alive) return;
      after.append(h('div', { class: 'tx-spark' }, h('span', { class: 'spark-ico' }, icon('spark')), h('div', {}, h('strong', {}, cfg.sparkTitle), h('p', {}, cfg.spark))));
      api.prompt(cfg.spark);
      api.remember(cfg.rememberKey, true);
      if (cfg.discovery) api.discover(cfg.discovery);
      api.ready();
    }
  }

  return {
    hint(level) {
      if (phase === 'console' && con) return con.hint(level);
      if (phase === 'bridge') return { text: 'געו בכל דבר מהצד של כדור הארץ, ותראו את התאום שלו בחלל.', el: el.querySelector('.tw-garden:not(.is-linked)') };
      return { text: 'צפו בשדר. עוד רגע ממשיכים.' };
    },
    destroy() { alive = false; con?.destroy?.(); }
  };
}
