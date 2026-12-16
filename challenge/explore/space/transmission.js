// Space module "שדר מהחלל": the high point of the mission.
// 1. An incoming transmission opens onto a space station in orbit.
// 2. Mission control sees only dials. The player watches them and touches the one that keeps changing.
// 3. A true story: a slow pressure drop on the station, and a leak that was very hard to locate.
// 4. A bridge back to the garden: the player connects each garden thing to its twin in space.
// No solution or product is suggested: the moment ends with an open "what if".
import { h, s, svgFrom, wait, pulse, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let phase = 'incoming', alive = true, t0 = 0, found = false;
  const linked = new Set();

  // ---------- 1. transmission ----------
  const station = h('div', { class: 'tx-station' }, svgFrom(cfg.scene('tx')));
  const caption = h('div', { class: 'tx-caption' }, h('p', {}, cfg.story));
  const incoming = h('div', { class: 'tx-incoming', 'aria-hidden': 'true' }, h('div', { class: 'tx-noise' }), h('div', { class: 'tx-sig' }, icon('satellite'), h('strong', {}, cfg.incoming), h('span', { class: 'tx-count' }, '3')));
  const view = h('div', { class: 'tx-view' }, station, caption, incoming);

  // ---------- 2. console ----------
  const gauges = cfg.gauges.map(g => {
    const needle = s('g', { class: 'g-needle' }, s('path', { d: 'M-3 4 L0 -46 L3 4Z' }), s('circle', { r: 6 }));
    const band = arc(g.band[0], g.band[1], 50);
    const svg = s('svg', { viewBox: '-70 -64 140 84', class: 'g-svg', 'aria-hidden': 'true' },
      s('path', { d: arc(0, 1, 56), class: 'g-track' }),
      s('path', { d: band, class: 'g-band' }),
      ...Array.from({ length: 11 }, (_, i) => { const a = ang(i / 10); return s('line', { x1: Math.sin(a) * 47, y1: -Math.cos(a) * 47, x2: Math.sin(a) * (i % 5 ? 52 : 56), y2: -Math.cos(a) * (i % 5 ? 52 : 56), class: 'g-tick' }); }),
      needle);
    const read = h('span', { class: 'g-read' }, '—');
    const b = h('button', { type: 'button', class: 'gauge', 'data-id': g.id, 'aria-label': `מחוג: ${g.label}` },
      h('span', { class: 'g-led', 'aria-hidden': 'true' }), svg, h('span', { class: 'g-label' }, icon(g.icon), g.label), read);
    b.addEventListener('click', () => tap(g, b));
    return { g, b, needle, read, v: g.start };
  });
  const consoleEl = h('div', { class: 'tx-console', hidden: true },
    h('div', { class: 'tx-bar' }, h('span', { class: 'tx-live' }, 'LIVE'), h('span', {}, cfg.consoleTitle)),
    h('div', { class: 'gauges' }, ...gauges.map(x => x.b)));

  // ---------- 3/4. story + bridge ----------
  const after = h('div', { class: 'tx-after', hidden: true });
  el.append(h('section', { class: 'tx' }, h('h2', { class: 'step-title' }, cfg.title), view, consoleEl, after));
  api.prompt(cfg.promptIncoming);

  function ang(f) { return (-120 + f * 240) * Math.PI / 180; }
  function arc(f0, f1, r) {
    const a0 = ang(f0), a1 = ang(f1);
    return `M${(Math.sin(a0) * r).toFixed(2)} ${(-Math.cos(a0) * r).toFixed(2)} A ${r} ${r} 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${(Math.sin(a1) * r).toFixed(2)} ${(-Math.cos(a1) * r).toFixed(2)}`;
  }

  (async () => {
    api.play('stage');
    for (const n of ['3', '2', '1']) { incoming.querySelector('.tx-count').textContent = n; await wait(520); if (!alive) return; }
    incoming.classList.add('off');
    view.classList.add('on');
    api.play('find');
    await wait(1900);
    if (!alive) return;
    phase = 'find';
    consoleEl.hidden = false;
    pulse(consoleEl, 'pop');
    api.prompt(cfg.promptFind);
    api.coach(gauges[0].b, 'tap');
    t0 = performance.now();
    requestAnimationFrame(tick);
  })();

  // needles: small wobble around a steady value; the anomaly slides down and does not come back
  function tick(now) {
    if (!alive) return;
    const k = (now - t0) / 1000;
    gauges.forEach((x, i) => {
      const wob = reducedMotion() ? 0 : Math.sin(k * (1.7 + i * .6) + i) * 0.035 + Math.sin(k * 4.3 + i * 2) * 0.012;
      if (x.g.drift && !found) x.v = Math.max(x.g.floor, x.g.start - k * x.g.drift);
      const v = x.v + wob;
      x.needle.setAttribute('transform', `rotate(${(-120 + v * 240).toFixed(2)})`);
      x.read.textContent = x.g.fmt.replace('#', (x.g.min + v * (x.g.max - x.g.min)).toFixed(x.g.dec ?? 0));
      x.b.classList.toggle('is-low', !!x.g.drift && x.v < x.g.band[0]);
    });
    requestAnimationFrame(tick);
  }

  async function tap(g, b) {
    if (phase !== 'find') return;
    const x = gauges.find(q => q.g === g);
    if (!g.drift) { api.toast('info', cfg.normalMsg, 2800); pulse(b, 'nudge'); return; }
    if (x.v > g.band[0] + 0.02) { api.toast('info', cfg.earlyMsg, 2800); return; }
    found = true;
    phase = 'story';
    b.classList.add('is-anomaly');
    api.toast('good', cfg.foundMsg, 3600);
    station.classList.add('alarm');
    await wait(1600);
    if (!alive) return;
    caption.replaceChildren(h('p', {}, cfg.where));
    station.classList.add('show-q');
    await wait(2600);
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
      const gd = h('button', { type: 'button', class: 'tw tw-garden', 'data-id': p.id, onclick: () => link(p, gd, sp) }, icon(p.gardenIcon), h('span', {}, p.garden));
      return { p, gd, sp };
    });
    const board = h('div', { class: 'bridge' },
      h('div', { class: 'br-col' }, h('div', { class: 'br-head' }, icon('plant'), cfg.gardenHead), ...twins.map(x => x.gd)),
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
    const beam = h('span', { class: 'beam', 'aria-hidden': 'true' });
    gd.append(beam);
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
      if (phase === 'find') return level === 2 ? { text: cfg.hints[1], el: gauges.find(x => x.g.drift).b } : { text: cfg.hints[0] };
      if (phase === 'bridge') { const b = el.querySelector('.tw-garden:not(.is-linked)'); return { text: 'געו בכל דבר מהגינה ותראו את התאום שלו בחלל.', el: b }; }
      return { text: 'צפו בשדר — עוד רגע ממשיכים.' };
    },
    destroy() { alive = false; }
  };
}
