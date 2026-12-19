// "מה באמת שונה?" (a drink on a hike, act 2). Two bottles walk the same trail for an hour and end up
// different. But three things differ between them at once: where they were carried, their colour and
// how much water was left. The player changes bottle A, one thing at a time, until only one difference
// is left, and walks again. A fair comparison shows what one condition does. Every condition is tested
// once (cfg.factors), then a small table compares them; an optional guess (cfg.predict) comes first.
import { h, svgFrom, wait, pulse, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import { askPredict, verdict } from '../engine/predict.js';

export function mount(el, cfg, api) {
  let phase = 'first', alive = true, busy = false, done = false, guess = null;
  const tested = new Map();
  const desktop = () => matchMedia('(min-width: 961px)').matches;
  const A = { ...cfg.start.a }, B = { ...cfg.start.b };
  const trail = svgFrom(cfg.trail('trail'));
  const diffEl = h('p', { class: 'ft-diff', id: 'ft-diff', role: 'status' });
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
  const walk = h('button', { type: 'button', class: 'btn btn-primary ft-walk', 'aria-describedby': 'ft-diff', onclick: () => run() }, icon('arrow'), cfg.walkLabel);
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  el.append(h('section', { class: 'fairtest' }, h('h2', { class: 'step-title' }, cfg.title),
    h('div', { class: 'ft-trail' }, trail), h('div', { class: 'ft-cards' }, cA.el, cB.el), diffEl, h('div', { class: 'row' }, walk), out));
  if (cfg.predict) {
    walk.disabled = true;
    guess = askPredict(out, cfg.predict, api, () => { walk.disabled = false; api.prompt(cfg.prompt1); api.coach(walk, 'tap'); });
  } else {
    api.prompt(cfg.prompt1);
    api.coach(walk, 'tap');
  }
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
    // An invalid attempt still explains why the test cannot start; it never runs the model.
    if (desktop()) walk.dataset.notReady = String(phase === 'fair' && n !== 1);
  }
  function setChipsEnabled(on) { cA.chips.forEach(x => { x.c.disabled = !on; }); }
  function show(c, t) {
    const pct = Math.max(0, Math.min(1, (t - 10) / 25));
    c.therm.style.setProperty('--h', `${(pct * 100).toFixed(0)}%`);
    c.therm.classList.toggle('warm', t >= 24);
    c.read.textContent = `${Number.isInteger(t) ? t : t.toFixed(1)}°`;
  }
  function flip(f) {
    if (busy || phase === 'first' || done) return;
    const i = f.values.findIndex(v => v.id === A[f.id]);
    A[f.id] = f.values[(i + 1) % f.values.length].id;
    api.play('tap');
    show(cA, cfg.t0); show(cB, cfg.t0);
    paintAll();
    if (desktop()) {
      const d = diffs();
      api.prompt(d.length === 1
        ? (tested.has(d[0].id) ? (cfg.promptUntested || cfg.prompt2) : (cfg.promptReady || cfg.prompt1))
        : cfg.prompt2);
    }
  }

  async function run() {
    if (busy || done) return;
    const d = diffs();
    if (phase !== 'first' && d.length !== 1) { api.toast('info', d.length ? cfg.tooMany(d.length) : cfg.none, 3200); pulse(diffEl, 'nudge'); return; }
    busy = true;
    walk.disabled = true;
    if (desktop()) setChipsEnabled(false);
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
      paintAll();
      api.toast('info', cfg.firstMsg, 3600);
      api.prompt(cfg.prompt2);
      setChipsEnabled(true);
      walk.querySelector('svg')?.replaceWith(icon('replay'));
      api.coach(cA.chips[0].c, 'tap');
      return;
    }
    const f = d[0];
    tested.set(f.id, ta - tb);
    api.toast('good', cfg.results[f.id], 4200);
    const left = cfg.factors.filter(x => !tested.has(x.id));
    if (left.length) { setChipsEnabled(true); api.prompt(cfg.promptMore(left.map(x => x.label))); return; }
    if (done) return;
    done = true;
    if (desktop()) { setChipsEnabled(false); walk.disabled = true; }
    // every condition was tested fairly: a small table, biggest difference first
    const rows = cfg.factors.map(x => [x, tested.get(x.id)]).sort((a, b) => b[1] - a[1])
      .map(([x, dt]) => h('p', { class: 'ft-row' }, icon(x.icon), h('b', {}, `${x.label}: `), `עוד ${Number.isInteger(dt) ? dt : dt.toFixed(1)}°`));
    const check = guess ? verdict(cfg.predict, guess.chosen()) : '';
    out.replaceChildren(...(guess ? [guess.el] : []), h('div', { class: 'insight' }, icon('scale'),
      h('div', {}, h('p', {}, cfg.tableTitle), ...rows, check ? h('p', { class: 'pred-check' }, check) : null, h('p', {}, cfg.conclusion))));
    pulse(out, 'pop');
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.ready();
  }

  return {
    // cfg.hints: [action, think] for each moment; the first hint asks, the second shows what to do
    hint(level) {
      if (guess && !guess.chosen()) return { text: cfg.predict.hint || 'אין תשובה לא נכונה. בחרו מה שנראה לכם, ובדקו.' };
      const d = diffs();
      const [text, think, el] = phase === 'first' ? [...cfg.hints[0], walk]
        : d.length !== 1 ? [...cfg.hints[1], d.length ? cA.chips.find(x => A[x.f.id] !== B[x.f.id]).c : cA.chips[0].c]
          : tested.has(d[0].id) && !done ? [...cfg.hints[3], null] : [...cfg.hints[2], walk];
      return level === 1 && think ? { text: think } : { text, el: level === 2 ? el : null };
    },
    destroy() { alive = false; }
  };
}
