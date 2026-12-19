// Space console "יום ולילה במסלול" (a drink on a hike). The station circles Earth. 1) In sunlight the
// player measures both sides of one box: one side is burning hot, the other freezing, at the same
// moment. 2) They move on along the orbit into Earth's shadow, and everything turns freezing.
// Same journey, different conditions on each side and at each moment, like the two bottles.
import { h, svgFrom, wait, pulse } from '../../engine/dom.js';
import { icon } from '../../engine/icons.js';

export function mount(host, cfg, api, found) {
  let phase = 'faces', alive = true, stop = 0;
  const measured = new Set();
  const svg = svgFrom(cfg.scene('orbit'));
  const st = svg.querySelector('.orb-st');
  const face = (key) => {
    const bar = h('span', { class: 'of-bar', 'aria-hidden': 'true' }, h('i'));
    const read = h('b', { class: 'of-read' }, '?');
    const b = h('button', { type: 'button', class: `of-face of-${key}`, 'data-k': key, onclick: () => measure(key) }, h('span', { class: 'of-name' }, icon(key === 'sun' ? 'sun' : 'thermo'), cfg.faces[key]), bar, read);
    return { b, bar, read };
  };
  const F = { sun: face('sun'), shade: face('shade') };
  const advance = h('button', { type: 'button', class: 'btn btn-primary of-go', hidden: true, onclick: () => go() }, icon('replay'), cfg.goLabel);
  const where = h('p', { class: 'of-where' }, cfg.stops[0].label);
  host.append(h('div', { class: 'orbit-wrap' },
    h('div', { class: 'orbit-map' }, svg),
    h('div', { class: 'orbit-box' }, h('div', { class: 'of-title' }, cfg.boxTitle), where, h('div', { class: 'of-faces' }, F.sun.b, F.shade.b), advance)));
  place(0);
  api.prompt(cfg.prompt);
  api.coach(F.sun.b, 'tap');

  function place(i) {
    const a = cfg.stops[i].angle * Math.PI / 180;
    const x = cfg.cx + Math.cos(a) * cfg.rx, y = cfg.cy + Math.sin(a) * cfg.ry;
    st.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    st.classList.toggle('in-shadow', cfg.stops[i].dark);
    where.textContent = cfg.stops[i].label;
    if (phase !== 'faces') for (const k of ['sun', 'shade']) show(k, cfg.stops[i][k]);
    else for (const k of measured) show(k, cfg.stops[i][k]);
  }
  function show(k, v) {
    const f = F[k];
    f.bar.style.setProperty('--v', `${Math.round(v.level * 100)}%`);
    f.b.classList.toggle('is-hot', v.level > .6);
    f.b.classList.toggle('is-cold', v.level < .4);
    f.read.textContent = v.text;
    pulse(f.read, 'pop');
  }

  async function measure(k) {
    if (phase !== 'faces' || measured.has(k)) return;
    measured.add(k);
    api.play(k === 'sun' ? 'find' : 'tap');
    show(k, cfg.stops[stop][k]);
    api.toast('info', cfg.faceMsg[k], 2600);
    if (measured.size === 2) {
      phase = 'wait';
      await wait(1400);
      if (!alive) return;
      api.toast('hint', cfg.sameTimeMsg, 3400);
      phase = 'orbit';
      advance.hidden = false;
      api.prompt(cfg.prompt2);
      api.coach(advance, 'tap');
    }
  }

  async function go() {
    if (phase !== 'orbit') return;
    stop = (stop + 1) % cfg.stops.length;
    api.play('tap');
    place(stop);
    if (cfg.stops[stop].dark) {
      phase = 'done';
      advance.disabled = true; advance.hidden = true;   // the orbit is over: nothing more to press
      svg.classList.add('night');
      await wait(900);
      if (!alive) return;
      api.play('good');
      api.toast('good', cfg.foundMsg, 3800);
      found();
    }
  }

  return {
    hint(level) {
      if (phase === 'faces') return { text: cfg.hints[0], el: level === 2 ? (measured.has('sun') ? F.shade.b : F.sun.b) : null };
      if (phase === 'orbit') return { text: cfg.hints[1], el: advance };
      return { text: cfg.hints[0] };
    },
    destroy() { alive = false; }
  };
}
