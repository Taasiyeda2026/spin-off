// Space module "שדר מהחלל": the high point of every mission. The shell is shared; the console is not.
// 1. An incoming transmission opens onto a space station in orbit (cfg.scene).
// 2. A console that is different in every space (cfg.console.kind): the player finds, by doing,
//    the same difficulty they met on Earth, now in space.
// 3. A true story, with its source.
// 4. A bridge: the player matches each thing from the story on Earth to its twin in space, among decoys.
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
    h('div', { class: 'tx-bar' }, h('span', { class: 'tx-live' }, cfg.console.liveTag || 'שדר'), h('span', {}, cfg.console.title)), screen);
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

  // The bridge is a real match: the child picks something from the Earth story, then finds its twin among
  // the space items, which include at least one that does not fit (cfg.decoys). A wrong match says why.
  let picked = null;
  function bridge() {
    phase = 'bridge';
    const gd = cfg.pairs.map(p => h('button', { type: 'button', class: 'tw tw-garden', 'data-id': p.id, 'aria-pressed': 'false', onclick: () => pick(p) }, icon(p.earthIcon), h('span', {}, p.earth)));
    const items = cfg.pairs.map(p => ({ id: p.id, text: p.space, icon: p.spaceIcon })).concat((cfg.decoys || []).map((d, i) => ({ id: `x${i}`, text: d.space, icon: d.spaceIcon || 'satellite', why: d.why })));
    // a fixed shuffle (not random): the twins do not stand opposite their pairs
    const order = items.map((x, i) => [((i * 7 + 3) % (items.length + 1)), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const sp = order.map(x => h('button', { type: 'button', class: 'tw tw-space', 'data-id': x.id, onclick: e => match(x, e.currentTarget) }, icon(x.icon), h('span', {}, x.text)));
    const board = h('div', { class: 'bridge' },
      h('div', { class: 'br-col' }, h('div', { class: 'br-head' }, icon(cfg.earthHeadIcon || 'person'), cfg.earthHead), ...gd),
      h('div', { class: 'br-mid', 'aria-hidden': 'true' }, h('span', {})),
      h('div', { class: 'br-col' }, h('div', { class: 'br-head' }, icon('satellite'), cfg.spaceHead), ...sp));
    after.append(h('div', { class: 'br-wrap' }, h('p', { class: 'br-q' }, cfg.bridgeQ), board));
    api.prompt(cfg.promptBridge || 'בחרו דבר מכדור הארץ, ומצאו את התאום שלו בחלל.');
    api.resetHints();
    board.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  function pick(p) {
    if (linked.has(p.id)) return;
    picked = p;
    api.play('tap');
    el.querySelectorAll('.tw-garden').forEach(b => { const on = b.dataset.id === p.id; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-picked', on); });
    api.prompt(`${p.earth}: מה התאום שלו בחלל?`);
  }

  async function match(x, b) {
    if (b.classList.contains('is-linked')) return;
    if (!picked) { api.toast('info', 'קודם בחרו דבר מהצד של כדור הארץ.'); return; }
    if (x.id !== picked.id) {
      api.toast('oops', x.why || `לא בדיוק. מה הבעיה של "${picked.earth}"? חפשו בחלל דבר עם אותה בעיה.`);
      pulse(b, 'shake');
      return;
    }
    const p = picked, gd = el.querySelector(`.tw-garden[data-id="${p.id}"]`);
    picked = null;
    linked.add(p.id);
    api.play('find');
    gd.classList.remove('is-picked'); gd.classList.add('is-linked'); gd.disabled = true;
    gd.append(h('span', { class: 'beam', 'aria-hidden': 'true' }));
    b.classList.add('is-linked'); b.disabled = true;
    await wait(400);
    b.append(h('em', {}, p.why));
    api.toast('good', p.why);
    if (linked.size === cfg.pairs.length) {
      el.querySelectorAll('.tw-space:not(.is-linked)').forEach(x => { x.disabled = true; x.classList.add('is-out'); });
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
      // the first hint in a console is a question to look and think (cfg.console.think), the second says what to do
      if (phase === 'console' && con) return level === 1 && cfg.console.think ? { text: cfg.console.think } : con.hint(level);
      if (phase === 'bridge') {
        const p = picked || cfg.pairs.find(x => !linked.has(x.id));
        if (!p) return { text: 'כל הזוגות מחוברים.' };
        if (level === 1) return { text: `מה הבעיה של "${p.earth}"? איזה דבר בחלל מתמודד עם אותה בעיה?` };
        return { text: picked ? 'התאום מודגש עכשיו.' : `בחרו קודם "${p.earth}".`, el: picked ? el.querySelector(`.tw-space[data-id="${p.id}"]`) : el.querySelector(`.tw-garden[data-id="${p.id}"]`) };
      }
      return { text: 'צפו בשדר. עוד רגע ממשיכים.' };
    },
    destroy() { alive = false; con?.destroy?.(); }
  };
}
