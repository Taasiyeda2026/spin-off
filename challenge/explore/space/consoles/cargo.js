// Space console "מחסן מרחף" (finding equipment). A camera inside a station module: walls of white
// cloth bags, all alike. 1) Any bag the player taps: "they all look the same". 2) The ground team's
// record says where the bag should be; that zone lights up, and its place is empty. 3) Something is
// floating across the module: the bag moved. The player catches it.
import { h, svgFrom, wait, pulse } from '../../engine/dom.js';

export function mount(host, cfg, api, found) {
  let phase = 'any', alive = true;
  const svg = svgFrom(cfg.scene('cargo', cfg.empty));
  const vb = svg.viewBox.baseVal;
  const hits = h('div', { class: 'cargo-hits' });
  const floatBtn = h('button', { type: 'button', class: 'scene-hit cargo-float', 'aria-label': cfg.floatLabel, hidden: true, onclick: () => catchIt() });
  host.append(h('div', { class: 'cargo-stage' }, svg, hits, floatBtn));
  api.prompt(cfg.prompt);

  let k = 0;
  for (const [r, y] of cfg.rows.entries()) for (const [c, x] of cfg.cols.entries()) {
    const key = String(k++);
    const btn = h('button', { type: 'button', class: 'scene-hit', 'data-k': key, 'aria-label': `${cfg.bagLabel} ${r + 1}, ${c + 1}`,
      style: { left: `${(x - cfg.w / 2) / vb.width * 100}%`, top: `${(y - cfg.h / 2) / vb.height * 100}%`, width: `${cfg.w / vb.width * 100}%`, height: `${cfg.h / vb.height * 100}%` },
      onclick: () => tap(key, btn) });
    hits.append(btn);
  }
  api.coach(hits.children[0], 'tap');
  const [fx, fy] = cfg.floatAt;
  Object.assign(floatBtn.style, { left: `${(fx - cfg.w * .7) / vb.width * 100}%`, top: `${(fy - cfg.h * .7) / vb.height * 100}%`, width: `${cfg.w * 1.4 / vb.width * 100}%`, height: `${cfg.h * 1.4 / vb.height * 100}%` });

  async function tap(key, btn) {
    if (phase === 'any') {
      phase = 'wait';   // not a mistake: every bag looks the same, which is the point
      pulse(btn, 'nudge');
      api.toast('info', cfg.sameMsg, 2800);
      await wait(1500);
      if (!alive) return;
      svg.querySelector('.zone').setAttribute('opacity', '1');
      svg.classList.add('zoned');
      api.play('find');
      api.toast('info', cfg.recordMsg, 3400);
      api.prompt(cfg.prompt2);
      phase = 'zone';
      return;
    }
    if (phase !== 'zone') return;
    if (!cfg.zone.includes(key)) { api.toast('info', cfg.outMsg, 2600); return; }
    if (key !== cfg.empty) { api.toast('info', cfg.notHereMsg, 2600); pulse(btn, 'nudge'); return; }
    phase = 'drift';
    api.play('oops');
    api.toast('hint', cfg.emptyMsg, 3200);
    svg.querySelector('.ctb-empty')?.classList.add('flash');
    await wait(1400);
    if (!alive) return;
    svg.classList.add('drifting');
    svg.querySelector('.float').setAttribute('opacity', '1');
    await wait(2600);
    if (!alive) return;
    floatBtn.hidden = false;
    api.prompt(cfg.prompt3);
    api.coach(floatBtn, 'tap');
  }

  function catchIt() {
    if (phase !== 'drift') return;
    phase = 'done';
    svg.classList.add('caught');
    floatBtn.disabled = true;
    api.play('good');
    api.toast('good', cfg.foundMsg, 3400);
    found();
  }

  return {
    hint(level) {
      if (phase === 'zone') return { text: cfg.hints[1], el: level === 2 ? hits.querySelector(`[data-k="${cfg.empty}"]`) : null };
      if (phase === 'drift') return { text: cfg.hints[2], el: floatBtn };
      return { text: cfg.hints[0] };
    },
    destroy() { alive = false; }
  };
}
