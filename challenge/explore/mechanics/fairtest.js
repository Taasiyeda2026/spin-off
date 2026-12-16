// "מה באמת שונה?" (a drink on a hike, act 2). Two bottles walk the same trail for an hour and end up
// different. But three things differ between them at once: where they were carried, their colour and
// how much water was left. The player changes bottle A, one thing at a time, until only one difference
// is left, and walks again. A fair comparison shows what one condition does.
import { h, svgFrom, wait, pulse, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let phase = 'first', alive = true, busy = false, fair = 0;
  const A = { ...cfg.start.a }, B = { ...cfg.start.b };
  const trail = svgFrom(cfg.trail('trail'));
  const diffEl = h('p', { class: 'ft-diff' });
  const card = (key, st, editable) => {
    const pic = h('div', { class: 'ft-pic' });
    const therm = h('div', { class: 'ft-therm', 'aria-hidden': 'true' }, h('span', { class: 'ft-fill' }));
    const read = h('strong', { class: 'ft-read' }, `${cfg.t0}°`);
    const chips = cfg.factors.map(f => {
      const val = () => f.values.find(v => v.id === st[f.id]);
      const c = editable
        ? h('button', { type: 'button', class: 'ft-chip', 'data-f': f.id, onclick: () => flip(f) })
        : h('span', { class: 'ft-chip', 'data-f': f.id });
      const paint = () => { c.replaceChildren(icon(f.icon), h('small', {}, f.label), h('b', {}, val().label)); c.classList.toggle('is-diff', A[f.id] !== B[f.id]); if (editable) c.setAttribute('aria-label', `${f.label}: ${val().label}. לשנות`); };
      paint();
      return { f, c, paint };
    });
    const el2 = h('div', { class: `ft-card ft-${key}` }, h('div', { class: 'ft-head' }, h('span', {}, cfg.names[key])), h('div', { class: 'ft-body' }, pic, h('div', { class: 'ft-meter' }, therm, read)), h('div', { class: 'ft-chips' }, ...chips.map(x => x.c)));
    return { el: el2, pic, therm, read, chips, st };
  };
  const cA = card('a', A, true), cB = card('b', B, false);
  const walk = h('button', { type: 'button', class: 'btn btn-primary ft-walk', onclick: () => run() }, icon('arrow'), cfg.walkLabel);
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  el.append(h('section', { class: 'fairtest' }, h('h2', { class: 'step-title' }, cfg.title),
    h('div', { class: 'ft-trail' }, trail), h('div', { class: 'ft-cards' }, cA.el, cB.el), diffEl, h('div', { class: 'row' }, walk), out));
  api.prompt(cfg.prompt1);
  api.coach(walk, 'tap');
  paintAll();
  setChipsEnabled(false);

  function diffs() { return cfg.factors.filter(f => A[f.id] !== B[f.id]); }
  function temp(st) { return cfg.model(st); }
  function paintAll() {
    for (const c of [cA, cB]) {
      c.chips.forEach(x => x.paint());
      c.pic.replaceChildren(svgFrom(cfg.mini(`ft-${c === cA ? 'a' : 'b'}`, c.st.color, c.st.water === 'half' ? .5 : .95)));
    }
    const n = diffs().length;
    diffEl.textContent = cfg.diffText(n);
    diffEl.classList.toggle('is-one', n === 1);
  }
  function setChipsEnabled(on) { cA.chips.forEach(x => { x.c.disabled = !on; }); }
  function show(c, t) {
    const pct = Math.max(0, Math.min(1, (t - 10) / 25));
    c.therm.style.setProperty('--h', `${(pct * 100).toFixed(0)}%`);
    c.therm.classList.toggle('warm', t >= 24);
    c.read.textContent = `${Number.isInteger(t) ? t : t.toFixed(1)}°`;
  }
  function flip(f) {
    if (busy || phase === 'first') return;
    const i = f.values.findIndex(v => v.id === A[f.id]);
    A[f.id] = f.values[(i + 1) % f.values.length].id;
    api.play('tap');
    show(cA, cfg.t0); show(cB, cfg.t0);
    paintAll();
  }

  async function run() {
    if (busy) return;
    const d = diffs();
    if (phase !== 'first' && d.length !== 1) { api.toast('info', d.length ? cfg.tooMany(d.length) : cfg.none, 3200); pulse(diffEl, 'nudge'); return; }
    busy = true;
    walk.disabled = true;
    api.play('stage');
    show(cA, cfg.t0); show(cB, cfg.t0);
    trail.classList.remove('walking'); void trail.getBoundingClientRect(); trail.classList.add('walking');
    await wait(reducedMotion() ? 60 : 2600);
    if (!alive) return;
    const ta = Math.round(temp(A) * 2) / 2, tb = Math.round(temp(B) * 2) / 2;
    show(cA, ta); show(cB, tb);
    api.play('find');
    await wait(1300);
    if (!alive) return;
    busy = false;
    walk.disabled = false;
    if (phase === 'first') {
      phase = 'fair';
      api.toast('info', cfg.firstMsg, 3600);
      api.prompt(cfg.prompt2);
      setChipsEnabled(true);
      walk.querySelector('svg')?.replaceWith(icon('replay'));
      api.coach(cA.chips[0].c, 'tap');
      return;
    }
    fair++;
    const f = d[0];
    api.toast('good', cfg.results[f.id], 4200);
    if (fair === 1) {
      out.replaceChildren(h('div', { class: 'insight' }, icon('scale'), h('p', {}, cfg.conclusion)));
      pulse(out, 'pop');
      api.prompt(cfg.conclusion);
      api.remember(cfg.rememberKey, true);
      if (cfg.discovery) api.discover(cfg.discovery);
      api.ready();
    }
  }

  return {
    hint(level) {
      if (phase === 'first') return { text: cfg.hints[0], el: walk };
      const d = diffs();
      if (d.length > 1) return { text: cfg.hints[1], el: level === 2 ? cA.chips.find(x => A[x.f.id] !== B[x.f.id]).c : null };
      return { text: cfg.hints[2], el: walk };
    },
    destroy() { alive = false; }
  };
}
