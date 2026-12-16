// Space module "טלמטריה": a mission-control console. Data channels stream in; the player compares them
// with the flight plan and taps the change that the plan does not explain.
// Science basis: spacecraft send housekeeping data (temperature, voltage, pressure) that controllers
// compare with expected values; a deviation is a cue to investigate, not an answer (NASA, Basics of Space Flight ch. 11).
import { h, s, wait, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

const N = 120;
function series(kind) {
  let seed = kind === 'planned' ? 3 : 11;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - 0.5; };
  return Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    if (kind === 'planned') {
      const heat = t < 0.38 ? 0 : t < 0.48 ? (t - 0.38) / 0.1 : t < 0.6 ? 1 : t < 0.7 ? 1 - (t - 0.6) / 0.1 : 0;
      return 0.32 + heat * 0.38 + rnd() * 0.05;
    }
    const drop = t < 0.52 ? 0 : (t - 0.52) * 0.95;
    return 0.6 - drop + rnd() * 0.04;
  });
}
function band(kind) {
  return Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    if (kind === 'planned') {
      const heat = t < 0.38 ? 0 : t < 0.48 ? (t - 0.38) / 0.1 : t < 0.6 ? 1 : t < 0.7 ? 1 - (t - 0.6) / 0.1 : 0;
      const c = 0.32 + heat * 0.38; return [c - 0.08, c + 0.08];
    }
    return [0.52, 0.68];
  });
}

export function mount(el, cfg, api) {
  let phase = 'find', alive = true, shown = 0;
  const W = 1000, H = 170, PAD = 10;
  const X = i => PAD + (i / (N - 1)) * (W - 2 * PAD);
  const Y = v => H - PAD - v * (H - 2 * PAD);

  const planBtn = h('button', { type: 'button', class: 'plan-toggle', 'aria-pressed': 'false', onclick: () => {
    const on = planBtn.getAttribute('aria-pressed') !== 'true';
    planBtn.setAttribute('aria-pressed', String(on));
    root.classList.toggle('show-plan', on);
    api.play('tap');
  } }, h('span', { class: 'sw', 'aria-hidden': 'true' }), cfg.planToggle);

  const charts = cfg.channels.map(ch => {
    const data = series(ch.kind), b = band(ch.kind);
    const bandPath = 'M' + b.map((p, i) => `${X(i)},${Y(p[1])}`).join(' L') + ' L' + b.map((p, i) => `${X(N - 1 - i)},${Y(b[N - 1 - i][0])}`).join(' L') + 'Z';
    const line = s('polyline', { class: 'tl-line', fill: 'none', points: '' });
    const grid = s('g', { class: 'tl-grid' }, ...[0.25, 0.5, 0.75].map(v => s('line', { x1: PAD, x2: W - PAD, y1: Y(v), y2: Y(v) })));
    const plan = s('g', { class: 'tl-plan' }, s('path', { d: bandPath }),
      ch.planned ? s('text', { x: X(Math.round(N * 0.54)), y: Y(0.84), 'text-anchor': 'middle' }, ch.planned) : null);
    const hitMark = s('g', { class: 'tl-hits' });
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tl-svg', role: 'img', 'aria-label': ch.label }, grid, plan, line, hitMark);
    const value = h('span', { class: 'tl-value' }, '—');
    const box = h('button', { type: 'button', class: 'tl-chart', 'data-kind': ch.kind, 'aria-label': `גרף: ${ch.label}` },
      h('div', { class: 'tl-head' }, h('span', { class: 'tl-led', 'aria-hidden': 'true' }), h('strong', {}, ch.label), value), svg);
    box.addEventListener('click', ev => tap(ch, box, svg, hitMark, ev));
    return { ch, data, line, value, box };
  });

  const craft = h('div', { class: 'tl-orbit', 'aria-hidden': 'true' },
    h('div', { class: 'tl-earth' }), h('div', { class: 'tl-sat' }, icon('satellite')), h('div', { class: 'tl-beam' }));
  const after = h('div', { class: 'tl-after', hidden: true });
  const root = h('section', { class: 'telemetry' },
    h('div', { class: 'tl-top' }, craft, h('div', {}, h('h2', { class: 'step-title' }, cfg.title), h('p', { class: 'tl-intro' }, cfg.intro))),
    h('div', { class: 'tl-console' }, h('div', { class: 'tl-bar' }, h('span', { class: 'tl-live' }, 'LIVE'), h('span', {}, 'נתונים מהחללית'), planBtn), ...charts.map(c => c.box)),
    after);
  el.append(root);
  api.prompt(cfg.prompt);

  // stream the data in
  (async () => {
    const step = reducedMotion() ? N : 2;
    while (alive && shown < N) {
      shown = Math.min(N, shown + step);
      charts.forEach(c => {
        c.line.setAttribute('points', c.data.slice(0, shown).map((v, i) => `${X(i)},${Y(v)}`).join(' '));
        const v = c.data[shown - 1];
        c.value.textContent = c.ch.kind === 'planned' ? `${(12 + v * 20).toFixed(1)}${c.ch.unit}` : `${(80 + v * 40).toFixed(1)} ${c.ch.unit}`;
      });
      await wait(40);
    }
  })();

  function tap(ch, box, svg, hits, ev) {
    if (phase !== 'find') return;
    const r = svg.getBoundingClientRect();
    const fx = ev.clientX ? (ev.clientX - r.left) / r.width : 0.8; // keyboard: treat as the latest data
    const t = Math.max(0, Math.min(1, fx));
    if (t * N > shown + 4) { api.toast('info', 'הנתונים עוד לא הגיעו לכאן. חכו רגע.', 2000); return; }
    const mx = PAD + t * (W - 2 * PAD);
    hits.append(s('circle', { cx: mx, cy: H / 2, r: 16, class: 'tl-hit' }));
    if (ch.kind === 'planned' && t > 0.34 && t < 0.74) { api.toast('info', cfg.plannedMsg, 4800); return; }
    if (ch.kind === 'anomaly' && t > 0.56) { found(box); return; }
    api.toast('info', cfg.noneMsg, 2600);
  }

  async function found(box) {
    phase = 'done';
    box.classList.add('is-anomaly');
    root.classList.add('show-plan');
    planBtn.setAttribute('aria-pressed', 'true');
    api.toast('good', cfg.anomalyMsg, 4200);
    await wait(1200);
    after.hidden = false;
    after.append(h('div', { class: 'insight' }, icon('satellite'), h('div', {}, h('p', {}, cfg.after), h('small', { class: 'src' }, cfg.source))));
    api.prompt(cfg.after);
    api.ready();
  }

  return {
    hint(level) {
      if (level === 2) return { text: cfg.hints[1], el: charts[1].box };
      return { text: cfg.hints[0], el: planBtn };
    },
    destroy() { alive = false; }
  };
}
