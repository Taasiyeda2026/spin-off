// Stage 1 — "incoming transmission": the scene appears through a scan, the quote types in, one call to act.
import { h, wait } from '../engine/dom.js';

export function mount(el, cfg, api) {
  const img = h('img', { class: 'brief-img', src: api.asset(cfg.image), alt: '', width: 1280, height: 720, srcset: cfg.imageSmall ? `${api.asset(cfg.imageSmall)} 640w, ${api.asset(cfg.image)} 1280w` : null, sizes: '(max-width: 700px) 100vw, 900px' });
  const quote = h('p', { class: 'brief-quote' });
  const lines = cfg.lines.map(l => h('p', { class: 'brief-line' }, l));
  const mission = h('p', { class: 'brief-mission' }, cfg.mission);
  const go = h('button', { class: 'btn btn-primary btn-big brief-go', type: 'button', onclick: () => { api.play('tap'); api.done(); } }, cfg.cta);
  const card = h('div', { class: 'brief-card' },
    ...(cfg.hideFrom ? [] : [h('div', { class: 'brief-from' }, h('span', { class: 'rec', 'aria-hidden': 'true' }), cfg.from)]),
    ...(cfg.quoteOverlay ? [] : [quote]), ...lines, mission, go);
  const screen = h('div', { class: 'brief-screen' },
    img,
    h('div', { class: 'scanline', 'aria-hidden': 'true' }),
    h('div', { class: 'brief-grid', 'aria-hidden': 'true' }),
    ...(cfg.quoteOverlay ? [h('div', { class: 'brief-speech' },
      ...(cfg.quoteSpeaker ? [h('span', { class: 'brief-quote-speaker' }, cfg.quoteSpeaker)] : []),
      quote)] : []));
  el.append(h('section', { class: 'brief' }, screen, card));
  api.prompt(cfg.mission);

  let alive = true;
  (async () => {
    lines.forEach(l => l.classList.add('pending'));
    mission.classList.add('pending'); go.classList.add('pending');
    await wait(500);
    // type the quote
    const text = cfg.quote;
    for (let i = 1; i <= text.length && alive; i++) { quote.textContent = text.slice(0, i); await wait(32); }
    for (const l of lines) { if (!alive) return; await wait(380); l.classList.remove('pending'); }
    await wait(380); mission.classList.remove('pending');
    await wait(260); go.classList.remove('pending');
  })();

  return {
    hint: () => ({ text: 'לחצו על הכפתור כדי להתחיל.', el: go }),
    destroy() { alive = false; }
  };
}
