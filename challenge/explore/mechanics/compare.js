// Compare two states of the same place (swipe), predict, then test dark areas with a touch probe. With cfg.judge,
// the child then compares again, only inside the outline of the real sign (.stain-line in the scene), and says
// what they see; the conclusion follows their own look, not an announcement.
// Generic: the mission supplies the scene builder, the two states and the probe targets.
import { h, svgFrom, relPoint, wait, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let phase = 'swipe', sawLow = false, sawHigh = false, prediction = null;
  const probed = new Set();

  // each state is a photo (image + optional small version) or a scene drawn by the mission's art module
  const picture = (st, uid) => st.image
    ? h('img', { src: api.asset(st.image), srcset: st.imageSmall ? `${api.asset(st.imageSmall)} 640w, ${api.asset(st.image)} 1280w` : null, sizes: '(max-width: 700px) 100vw, 900px', alt: st.alt || '', draggable: 'false', width: 1280, height: 720 })
    : svgFrom(cfg.scene(st.time, uid));
  const sceneA = h('div', { class: 'cmp-scene cmp-a' }, picture(cfg.a, 'cmpA'));
  const sceneB = h('div', { class: 'cmp-scene cmp-b' }, picture(cfg.b, 'cmpB'));
  const marks = h('div', { class: 'cmp-marks' });
  const handle = h('div', { class: 'cmp-handle', 'aria-hidden': 'true' }, h('span', {}, '⟷'));
  const tagA = h('span', { class: 'cmp-tag cmp-tag-a' }, icon('clock'), cfg.a.label);
  const tagB = h('span', { class: 'cmp-tag cmp-tag-b' }, icon('clock'), cfg.b.label);
  const view = h('div', { class: 'cmp-view' }, sceneA, sceneB, marks, handle, tagA, tagB);
  const range = h('input', { type: 'range', min: 0, max: 100, value: 50, dir: 'ltr', class: 'cmp-range', 'aria-label': 'מחוון השוואה בין התמונות' });
  const ask = h('div', { class: 'cmp-ask', hidden: true });
  const probeBar = h('div', { class: 'cmp-probebar', hidden: true }, h('span', { class: 'probe-chip' }, icon('hand'), cfg.probeLabel || 'בודק מגע'), h('span', { class: 'probe-count' }));
  el.append(h('section', { class: 'cmp' }, h('h2', { class: 'step-title' }, cfg.title), view, range, ask, probeBar));

  const set = v => {
    view.style.setProperty('--v', v + '%');
    if (v < 12) sawLow = true;
    if (v > 88) sawHigh = true;
    if (phase === 'swipe' && sawLow && sawHigh) toPredict();
    if (phase === 'measure' && sawLow && sawHigh) toJudge();
  };
  range.addEventListener('input', () => set(+range.value));
  // drag directly on the picture too
  let dragging = false;
  view.addEventListener('pointerdown', ev => { if (phase !== 'swipe' && phase !== 'measure') return; dragging = true; view.setPointerCapture(ev.pointerId); move(ev); });
  view.addEventListener('pointermove', ev => { if (dragging) move(ev); });
  view.addEventListener('pointerup', () => { dragging = false; });
  function move(ev) { const p = relPoint(ev, view); range.value = Math.round(p.x * 100); set(+range.value); }
  set(50);
  api.prompt(cfg.swipePrompt);
  api.coach(view, 'swipe');

  function toPredict() {
    phase = 'predict';
    ask.hidden = false;
    ask.replaceChildren(h('p', {}, cfg.predictQ), h('div', { class: 'row' }, ...cfg.predict.map((p, i) => h('button', { type: 'button', class: 'btn', onclick: () => predicted(i) }, p))));
    api.prompt(cfg.predictQ);
    api.resetHints();
    pulse(ask, 'pop');
  }

  async function predicted(i) {
    prediction = i;
    api.play('tap');
    ask.hidden = true;
    phase = 'probe';
    range.hidden = true;
    for (let v = +range.value; v <= 100; v += 4) { set(v); await wait(12); }
    set(100);
    view.classList.add('probing');
    probeBar.hidden = false;
    updateProbe();
    api.prompt(cfg.probePrompt);
    api.resetHints();
    api.coach(view, 'tap');
  }

  view.addEventListener('click', ev => {
    if (phase !== 'probe') return;
    const p = relPoint(ev, view);
    const dist = t => Math.hypot(t.x - p.x, (t.y - p.y) * 9 / 16);
    const tgt = cfg.targets.filter(t => dist(t) <= t.r).sort((a, b) => dist(a) - dist(b))[0];
    const dot = h('span', { class: 'probe-ping', style: { left: p.x * 100 + '%', top: p.y * 100 + '%' } });
    marks.append(dot); setTimeout(() => dot.remove(), 700);
    if (!tgt) { api.toast('info', 'כאן השביל בהיר ויבש. בדקו את האזורים הכהים.', 2400); return; }
    if (probed.has(tgt.id)) return;
    probed.add(tgt.id);
    const wet = tgt.kind === 'wet';
    marks.append(h('span', { class: `probe-mark ${wet ? 'is-wet' : 'is-dry'}`, style: { left: tgt.x * 100 + '%', top: tgt.y * 100 + '%' } }, icon(wet ? 'drop' : 'sun'), h('b', {}, tgt.label)));
    api.toast(wet ? 'good' : 'info', tgt.msg, 2600);
    api.play(wet ? 'water' : 'find');
    updateProbe();
    if (probed.size === cfg.targets.length) finish();
  });

  function updateProbe() { probeBar.querySelector('.probe-count').textContent = `נבדקו ${probed.size} מתוך ${cfg.targets.length}`; }

  async function finish() {
    view.classList.remove('probing');
    if (cfg.judge) return toMeasure();
    phase = 'reveal';
    await wait(900);
    view.classList.add('reveal');
    // sweep between the two photos so the eye sees the stain stay the same
    for (let k = 0; k < 2; k++) {
      for (let v = 100; v >= 0; v -= 5) { set(v); await wait(14); }
      for (let v = 0; v <= 100; v += 5) { set(v); await wait(14); }
    }
    reveal();
  }

  // compare again, only inside the outline of the real sign: the child looks, then says what they saw
  async function toMeasure() {
    phase = 'wait';
    await wait(900);
    view.querySelectorAll('.stain-line').forEach(e => { e.style.opacity = 1; });
    sawLow = sawHigh = false;
    range.hidden = false;
    phase = 'measure';
    api.prompt(cfg.measurePrompt);
    api.resetHints();
  }

  function toJudge() {
    phase = 'judge';
    ask.hidden = false;
    const btns = cfg.judge.options.map(o => h('button', { type: 'button', class: 'btn', onclick: e => {
      if (!o.ok) { e.currentTarget.disabled = true; api.toast('info', o.why, 3600); return; }
      reveal(o.why);
    } }, o.label));
    ask.replaceChildren(h('p', {}, cfg.judge.q), h('div', { class: 'row' }, ...btns));
    api.prompt(cfg.judge.q);
    api.resetHints();
    pulse(ask, 'pop');
  }

  function reveal(why) {
    view.classList.add('reveal');
    const extra = prediction === 0 ? (cfg.predictedYes ?? ' חשבתם שהכתם גדל? גם סהר חשב כך.') : '';
    ask.hidden = false;
    ask.className = 'cmp-ask insight';
    ask.replaceChildren(icon('search'), h('div', {}, why ? h('p', { class: 'pred-check' }, why) : null, h('p', {}, cfg.reveal + extra)));
    api.prompt(cfg.reveal);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.play('good');
    range.hidden = false;
    phase = 'free';
    api.ready();
  }

  return {
    hint(level) {
      if (phase === 'swipe') return { text: 'גררו את המחוון עד הסוף לשני הצדדים.', el: range };
      if (phase === 'predict') return { text: 'אין תשובה לא נכונה — בחרו מה נראה לכם.' };
      // hints: [probe think, probe action, measure think, measure action, judge think]
      if (phase === 'measure') return level === 2 ? { text: cfg.hints[3], el: range } : { text: cfg.hints[2] };
      if (phase === 'judge') return { text: cfg.hints[4] || cfg.hints[2] };
      const left = cfg.targets.find(t => !probed.has(t.id));
      if (!left) return null;
      if (level === 2) {
        // drawn here (no shared style for it): a bright ring around the area still to check
        const g = h('span', { class: 'spot-hint', style: { position: 'absolute', left: left.x * 100 + '%', top: left.y * 100 + '%', width: left.r * 200 + '%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', border: '4px dashed #ffd23f', boxShadow: '0 0 0 3px rgba(0,0,0,.45), 0 0 22px #ffd23f', pointerEvents: 'none' } });
        marks.append(g); setTimeout(() => g.remove(), 4000);
        return { text: cfg.hints[1], el: g };
      }
      return { text: cfg.hints[0] };
    }
  };
}
