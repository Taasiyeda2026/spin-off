// "sim": a small scene engine for game acts and space consoles. Each mission describes its own
// experiment as data plus one rule function; the engine draws, listens and gives feedback.
//   scene(uid)        trusted SVG markup from the mission's art module (drawn once)
//   update(svg, s)    moves, shows or colours parts of the scene for state s (CSS transitions animate)
//   init              the starting state, plain data (cloned on every move)
//   hits              in-scene tap targets [{k, area:[x,y,w,h] in viewBox units | s=>area, label, show:s=>bool}]
//   controls          buttons, segmented choices or sliders under the scene [{c, type, label, icon, ...}]
//   readout(s)        live readings under the scene: [{icon, label, value, tone}] (aria-live)
//   act(s, a)         the rule: a = {k} for a tap in the scene, {c, v} for a control. It may change s and
//                     returns {toast:[kind,text,ms], prompt, coach:'k:id'|'c:id', play, after:[ms, action], done}
//   hint(s)           → [action, 'k:id'|'c:id'|null, think?]: the first hint asks a question that makes the child
//                     think (think); the second gives the action and lights the control
//   predict           optional guess before the act starts (engine/predict.js); the guess returns with the result
//   modelTag          the corner tag that says the scene is an illustration ('המחשה' by default; false hides it)
//   say               every text the rule shows (kept in the config, so the reading budget sees it)
//   demo              the shortest full play, for the automated tests (tests/explore.browser.js)
// Every target is a real button or input: tap, click, keyboard and screen readers all work. No drag.
import { h, svgFrom, wait, pulse, clamp } from '../engine/dom.js';
import { icon } from '../engine/icons.js';
import { askPredict, verdict } from '../engine/predict.js';

let uidN = 0;
const clone = o => JSON.parse(JSON.stringify(o));

export function runSim(host, cfg, api, finish) {
  let st = clone(cfg.init || {}), alive = true, lockedUntil = 0, finished = false;
  const timers = new Set();
  const uid = `sim${++uidN}`;
  const svg = svgFrom(cfg.scene(uid));
  const vb = svg.viewBox.baseVal;
  const hitsEl = h('div', { class: 'sim-hits' });
  const view = h('div', { class: `sim-view ${cfg.viewClass || ''}` }, svg, hitsEl,
    cfg.modelTag === false ? null : h('span', { class: 'sim-model', 'aria-hidden': 'true' }, cfg.modelTag || 'המחשה'));
  if (vb.width && vb.height) view.style.setProperty('--console-ar', String(vb.width / vb.height));
  const read = h('div', { class: 'sim-read', 'aria-live': 'polite' });
  const ctrlEl = h('div', { class: 'sim-ctrls' });
  host.append(view, read, ctrlEl);

  // in-scene targets
  const hits = (cfg.hits || []).map(x => {
    const b = h('button', { type: 'button', class: `scene-hit sim-hit ${x.cls || ''}`, 'data-k': x.k, 'aria-label': x.label, onclick: () => dispatch({ k: x.k }) });
    hitsEl.append(b);
    return { x, b };
  });
  const place = (b, [x, y, w, hh]) => Object.assign(b.style, { left: `${x / vb.width * 100}%`, top: `${y / vb.height * 100}%`, width: `${w / vb.width * 100}%`, height: `${hh / vb.height * 100}%` });

  // controls
  const ctrls = (cfg.controls || []).map(c => {
    let el, set = () => {};
    if (c.type === 'slider') {
      const out = h('output', { class: 'sim-val' });
      const input = h('input', { type: 'range', class: 'sim-range', 'data-c': c.c, min: c.min, max: c.max, step: c.step || 1, value: st[c.c] ?? c.min, 'aria-label': c.label });
      let raf = 0;
      input.addEventListener('input', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => dispatch({ c: c.c, v: +input.value }, true)); });
      const stepBy = d => { const v = clamp(+input.value + d * (c.step || 1), +c.min, +c.max); input.value = v; dispatch({ c: c.c, v }); };
      const less = h('button', { type: 'button', class: 'sim-step', 'aria-label': c.lessLabel || 'פחות', onclick: () => stepBy(-(c.jump || 1)) }, '−');
      const more = h('button', { type: 'button', class: 'sim-step', 'aria-label': c.moreLabel || 'יותר', onclick: () => stepBy(c.jump || 1) }, '+');
      el = h('div', { class: 'sim-slider', 'data-c': c.c },
        h('span', { class: 'sim-slabel' }, c.icon ? icon(c.icon) : null, c.label), h('div', { class: 'sim-srow' }, more, input, less), out);
      set = () => { input.value = st[c.c]; out.textContent = c.text ? c.text(st[c.c], st) : String(st[c.c]); input.setAttribute('aria-valuetext', out.textContent); };
    } else if (c.type === 'seg') {
      const opts = c.options.map(o => h('button', { type: 'button', class: 'sim-opt', 'data-c': c.c, 'data-v': o.v, 'aria-pressed': 'false', onclick: () => dispatch({ c: c.c, v: o.v }) }, o.icon ? icon(o.icon) : null, o.label));
      el = h('div', { class: 'sim-seg', role: 'group', 'aria-label': c.label }, c.showLabel === false ? null : h('span', { class: 'sim-slabel' }, c.icon ? icon(c.icon) : null, c.label), h('div', { class: 'sim-opts' }, ...opts));
      set = () => opts.forEach(b => b.setAttribute('aria-pressed', String(String(st[c.c]) === b.dataset.v)));
    } else {
      el = h('button', { type: 'button', class: `btn ${c.primary ? 'btn-primary' : ''} sim-btn`, 'data-c': c.c, onclick: () => dispatch({ c: c.c }) }, c.icon ? icon(c.icon) : null, h('span', {}, c.label));
      set = () => { if (c.text) el.querySelector('span').textContent = c.text(st); };
    }
    ctrlEl.append(el);
    return { c, el, set };
  });

  function target(ref) {
    if (!ref) return null;
    const [kind, id] = ref.split(':');
    if (kind === 'k') return hits.find(x => x.x.k === id)?.b || null;
    const c = ctrls.find(x => x.c.c === id);
    if (!c) return null;
    if (c.c.type === 'slider') return c.el.querySelector('input');
    if (c.c.type === 'seg') return c.el.querySelector('.sim-opt[aria-pressed=false]') || c.el;
    return c.el;
  }

  function render() {
    cfg.update?.(svg, st);
    for (const { x, b } of hits) {
      const on = x.show ? !!x.show(st) : true;
      b.hidden = !on;
      if (on && typeof x.area === 'function') place(b, x.area(st)); else if (on && !b.style.left) place(b, x.area);
      if (x.pressed) b.setAttribute('aria-pressed', String(!!x.pressed(st)));
      if (x.labelOf) b.setAttribute('aria-label', x.labelOf(st));
    }
    for (const c of ctrls) {
      c.el.hidden = c.c.show ? !c.c.show(st) : false;
      const off = c.c.off ? !!c.c.off(st) : false;
      c.el.querySelectorAll('button, input').forEach(e => { e.disabled = off; });
      c.set();
    }
    const r = cfg.readout ? cfg.readout(st) : null;
    if (r) read.replaceChildren(...[].concat(r).filter(Boolean).map(x => typeof x === 'string' ? h('p', {}, x)
      : h('span', { class: `sim-chip ${x.tone || ''}` }, x.icon ? icon(x.icon) : null, x.label ? h('small', {}, x.label) : null, h('b', {}, x.value))));
    read.hidden = !r || ![].concat(r).filter(Boolean).length;
  }

  function later(ms, a) {
    const id = setTimeout(() => { timers.delete(id); delete view.dataset.busy; if (alive) dispatch(a, false, true); }, ms);
    timers.add(id);
  }

  function dispatch(a, quiet, auto) {
    if (!alive || finished) return;
    if (!auto && performance.now() < lockedUntil) return;
    const next = clone(st);
    const r = cfg.act(next, a, cfg.say || {}) || {};
    st = next;
    render();
    if (!quiet && !r.silent) api.play(r.play || 'tap');
    else if (r.play) api.play(r.play);
    if (r.toast) { const [kind, text, ms] = typeof r.toast === 'string' ? ['info', r.toast] : r.toast; api.toast(kind, text, ms || 2800); }
    if (r.prompt) api.prompt(r.prompt);
    if (r.pulse) pulse(svg.querySelector(r.pulse), 'pop');
    if (r.coach) api.coach(target(r.coach), 'tap');
    if (r.after) {
      const [ms, b] = r.after;
      if (r.lock) { lockedUntil = performance.now() + ms; view.dataset.busy = '1'; }
      later(ms, b);
    } else if (auto) delete view.dataset.busy;
    if (r.done) { finished = true; if (matchMedia('(min-width: 961px)').matches) hits.forEach(({ b }) => { b.disabled = true; }); ctrlEl.querySelectorAll('button, input').forEach(e => { e.disabled = true; }); finish(st); }
  }

  render();
  if (!cfg.predict) {
    if (cfg.prompt) api.prompt(cfg.prompt);
    if (cfg.coach) api.coach(target(cfg.coach), 'tap');
  }
  if (cfg.start) later(cfg.start[0], cfg.start[1]);

  return {
    hint(level) {
      const [text, ref, think] = cfg.hint ? cfg.hint(st) || [] : [];
      if (level === 1 && think) return { text: think };
      return { text: text || cfg.hints?.[0] || '', el: level === 2 ? target(ref) : null };
    },
    /** before a guess: the scene is visible, but nothing can be pressed yet */
    gate(on) { view.inert = on; ctrlEl.inert = on; view.classList.toggle('is-gated', on); ctrlEl.classList.toggle('is-gated', on); },
    start() { if (cfg.prompt) api.prompt(cfg.prompt); if (cfg.coach) api.coach(target(cfg.coach), 'tap'); },
    destroy() { alive = false; timers.forEach(clearTimeout); }
  };
}

export function mount(el, cfg, api) {
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  const body = h('div', { class: 'sim' });
  el.append(h('section', { class: `sim-act sim-${cfg.play}` }, h('h2', { class: 'step-title' }, cfg.title), body, out));
  let alive = true, guess = null;
  const sim = runSim(body, cfg, api, async () => {
    await wait(cfg.concludeAfter ?? 1200);
    if (!alive) return;
    const check = guess ? verdict(cfg.predict, guess.chosen()) : '';
    out.replaceChildren(...(guess ? [guess.el] : []), h('div', { class: 'insight' }, icon(cfg.discovery?.icon || 'spark'),
      h('div', {}, check ? h('p', { class: 'pred-check' }, check) : null, h('p', {}, cfg.conclusion))));
    pulse(out, 'pop');
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.play('good');
    api.ready();
    if (!matchMedia('(min-width: 961px)').matches) out.scrollIntoView?.({ block: 'nearest' });
  });
  // a guess first: the act opens once the child has chosen
  if (cfg.predict) {
    sim.gate(true);
    guess = askPredict(out, cfg.predict, api, () => { sim.gate(false); sim.start(); });
  }
  return {
    hint: l => guess && !guess.chosen() ? { text: cfg.predict.hint || 'אין תשובה לא נכונה. בחרו מה שנראה לכם, ובדקו.' } : sim.hint(l),
    destroy() { alive = false; sim.destroy(); }
  };
}
