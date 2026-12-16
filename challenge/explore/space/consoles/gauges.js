// Space console "מחוגים": mission control sees only dials. One of them slides down and does not come back.
// The player watches and touches the dial that behaves strangely (the leak in the station's air).
import { h, s, pulse, reducedMotion } from '../../engine/dom.js';
import { icon } from '../../engine/icons.js';

export function mount(host, cfg, api, found) {
  let alive = true, done = false, t0 = performance.now();
  const ang = f => (-120 + f * 240) * Math.PI / 180;
  const arc = (f0, f1, r) => { const a0 = ang(f0), a1 = ang(f1); return `M${(Math.sin(a0) * r).toFixed(2)} ${(-Math.cos(a0) * r).toFixed(2)} A ${r} ${r} 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${(Math.sin(a1) * r).toFixed(2)} ${(-Math.cos(a1) * r).toFixed(2)}`; };
  const gauges = cfg.gauges.map(g => {
    const needle = s('g', { class: 'g-needle' }, s('path', { d: 'M-3 4 L0 -46 L3 4Z' }), s('circle', { r: 6 }));
    const svg = s('svg', { viewBox: '-70 -64 140 84', class: 'g-svg', 'aria-hidden': 'true' },
      s('path', { d: arc(0, 1, 56), class: 'g-track' }), s('path', { d: arc(g.band[0], g.band[1], 50), class: 'g-band' }),
      ...Array.from({ length: 11 }, (_, i) => { const a = ang(i / 10); return s('line', { x1: Math.sin(a) * 47, y1: -Math.cos(a) * 47, x2: Math.sin(a) * (i % 5 ? 52 : 56), y2: -Math.cos(a) * (i % 5 ? 52 : 56), class: 'g-tick' }); }),
      needle);
    const read = h('span', { class: 'g-read' }, '—');
    const b = h('button', { type: 'button', class: 'gauge', 'data-id': g.id, 'aria-label': `מחוג: ${g.label}` },
      h('span', { class: 'g-led', 'aria-hidden': 'true' }), svg, h('span', { class: 'g-label' }, icon(g.icon), g.label), read);
    b.addEventListener('click', () => tap(g, b));
    return { g, b, needle, read, v: g.start };
  });
  host.append(h('div', { class: 'gauges' }, ...gauges.map(x => x.b)));
  api.prompt(cfg.prompt);
  api.coach(gauges[0].b, 'tap');
  requestAnimationFrame(tick);

  function tick(now) {
    if (!alive) return;
    const k = (now - t0) / 1000;
    gauges.forEach((x, i) => {
      const wob = reducedMotion() ? 0 : Math.sin(k * (1.7 + i * .6) + i) * 0.035 + Math.sin(k * 4.3 + i * 2) * 0.012;
      if (x.g.drift && !done) x.v = Math.max(x.g.floor, x.g.start - k * x.g.drift);
      const v = x.v + wob;
      x.needle.setAttribute('transform', `rotate(${(-120 + v * 240).toFixed(2)})`);
      x.read.textContent = x.g.fmt.replace('#', (x.g.min + v * (x.g.max - x.g.min)).toFixed(x.g.dec ?? 0));
      x.b.classList.toggle('is-low', !!x.g.drift && x.v < x.g.band[0]);
    });
    requestAnimationFrame(tick);
  }

  function tap(g, b) {
    if (done) return;
    const x = gauges.find(q => q.g === g);
    if (!g.drift) { api.toast('info', cfg.normalMsg, 2800); pulse(b, 'nudge'); return; }
    if (x.v > g.band[0] + 0.02) { api.toast('info', cfg.earlyMsg, 2800); return; }
    done = true;
    b.classList.add('is-anomaly');
    api.toast('good', cfg.foundMsg, 3600);
    found();
  }

  return {
    hint: level => level === 2 ? { text: cfg.hints[1], el: gauges.find(x => x.g.drift).b } : { text: cfg.hints[0] },
    destroy() { alive = false; }
  };
}
