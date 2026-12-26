// המחשה אינטראקטיבית: תמונה גדולה אחת, נקודות גילוי אינטראקטיביות על התמונה, שכבות תגובה חזותית
// בסצנה, פעולות השוואה/תקריב קצרות בצד וכרטיס סיום בולט לשאלה הפתוחה.
// לא משחק חקר: אין שלבים, אין ניקוד, אין שאלון ואין יד מכוונת. רכיב משותף לכל ההמחשות.
import { h, svgFrom } from '../engine/dom.js';

const base = new URL('../', import.meta.url);
const BACK = () => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; return t.content.firstChild; };
const src = p => new URL(p, base).href;

const FX_SVG = {
  sun: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="xp-sun-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe07a" stop-opacity=".42"/><stop offset="58%" stop-color="#ffe07a" stop-opacity="0"/></linearGradient></defs>
    <rect x="0" y="0" width="60" height="100" fill="url(#xp-sun-g)"/>
    <g stroke="#ffe07a" stroke-width=".6" stroke-dasharray="3 3" opacity=".8">
      <line x1="12" y1="0" x2="26" y2="85"/><line x1="26" y1="0" x2="40" y2="88"/><line x1="40" y1="0" x2="54" y2="85"/>
    </g>
    <rect x="64" y="18" width="36" height="82" fill="#04152b" opacity=".28"/>
  </svg>`,
  wind: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#8ceeff" stroke-width=".85" stroke-linecap="round" opacity=".85">
      <path class="xp-flow" d="M6 34 Q24 29 44 34 T66 31"/>
      <path class="xp-flow" d="M4 46 Q26 41 48 46 T64 43"/>
      <path class="xp-flow" d="M8 58 Q28 53 46 58 T62 56"/>
    </g>
  </svg>`,
  water: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <g fill="#5be4ff" opacity=".85">
      <circle class="xp-drop" cx="22" cy="68" r="1.1"/><circle class="xp-drop" cx="35" cy="74" r="1.2"/>
      <circle class="xp-drop" cx="48" cy="66" r="1.1"/><circle class="xp-drop" cx="30" cy="82" r="1.0"/>
    </g>
  </svg>`,
  space: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect x="3" y="4" width="94" height="92" rx="2" fill="none" stroke="#4beeff" stroke-width=".55" stroke-dasharray="2.5 2"/>
    <g stroke="#4beeff" stroke-width=".35" opacity=".4">
      <line x1="33" y1="4" x2="33" y2="96"/><line x1="66" y1="4" x2="66" y2="96"/>
      <line x1="3" y1="35" x2="97" y2="35"/><line x1="3" y1="66" x2="97" y2="66"/>
    </g>
    <rect class="xp-scanline" x="3" y="4" width="94" height="4" fill="#4beeff" opacity=".24"/>
  </svg>`,
  time: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="xp-day-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffd36b" stop-opacity=".28"/><stop offset="100%" stop-color="#ffd36b" stop-opacity="0"/></linearGradient></defs>
    <rect x="0" y="0" width="44" height="100" fill="url(#xp-day-g)"/>
  </svg>`,
  remote: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#4beeff" stroke-width=".65" opacity=".9">
      <circle class="xp-ping" cx="88" cy="48" r="5"/>
      <circle class="xp-ping" cx="88" cy="48" r="10" opacity=".55"/>
      <path stroke-dasharray="2 2" d="M88 40 Q84 20 94 8"/>
    </g>
  </svg>`
};

export function runExplainer(cfg, { root }) {
  if (!document.querySelector('link[data-xp]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('explainer.css?v=20261226', import.meta.url).href, 'data-xp': '' }));
  root.classList.add('xp-app', `xp-${cfg.id}`);
  const seen = new Set();
  let at = null, swapView = 'before', tabIdx = 0;

  // Single back link in HUD (no duplicate "more topics" in HUD; end card provides full navigation)
  const back = h('a', { class: 'hud-btn hud-back', href: cfg.article }, BACK(), h('span', {}, cfg.back));
  const hud = h('header', { class: 'hud xp-hud' }, h('div', { class: 'hud-row' }, back,
    h('div', { class: 'hud-title' }, h('span', { class: 'hud-domain' }, cfg.domainName), h('strong', {}, 'המחשה אינטראקטיבית')),
    h('span', { class: 'xp-hud-spacer', 'aria-hidden': 'true' })));

  // Head: title, permanent instruction, and status counter
  const count = h('span', { class: 'xp-count', role: 'status' });
  const instr = h('p', { class: 'xp-instr', id: 'xp-instr' }, cfg.instruction);
  const head = h('div', { class: 'xp-head' }, h('div', {}, h('h1', { class: 'xp-title' }, cfg.title), instr), count);

  // Central large picture with highlighted area, visual FX layer, and interactive markers
  const area = h('div', { class: 'xp-area', hidden: true });
  const fxLayer = h('div', { class: 'xp-fx', 'aria-hidden': 'true' });
  const marks = cfg.points.map((p, i) => h('button', {
    type: 'button', class: `xp-mark xp-arrow-${p.arrow || 'down'}`, 'data-k': p.id, 'aria-pressed': 'false',
    style: { left: `${p.at[0]}%`, top: `${p.at[1]}%` }, onclick: () => pick(p.id)
  }, h('span', { class: 'xp-mark-n', 'aria-hidden': 'true' }, String(i + 1)),
  p.icon === 'wind' ? h('span', { class: 'xp-mark-glyph xp-mark-wind', 'aria-hidden': 'true' },
    svgFrom('<svg viewBox="0 0 28 24" focusable="false" aria-hidden="true"><path class="xp-wind-line" d="M2 7h13c5 0 5-6 1-6M2 13h21m-5-4 5 4-5 4M2 19h12c4 0 4 5 0 5"/></svg>')) : null,
  h('span', { class: 'xp-mark-label' }, p.label)));
  const figure = h('figure', { class: 'xp-figure' },
    h('img', { class: 'xp-img', src: src(cfg.image.src), alt: cfg.image.alt, width: 1600, height: 900 }),
    fxLayer, area, ...marks);

  // Side panel: compact progress strip (non-duplicate status dots) + active card + prominent end card
  const card = h('section', { class: 'xp-card', 'aria-live': 'polite' });
  const doneCard = h('section', { class: 'xp-done', hidden: true, 'aria-live': 'polite' },
    h('div', { class: 'xp-done-kicker' }, cfg.done),
    h('p', { class: 'xp-q' }, cfg.open),
    h('div', { class: 'xp-actions' },
      h('a', { class: 'btn btn-primary', href: cfg.article }, cfg.back),
      h('a', { class: 'btn', href: `${cfg.domainHub}?lang=he` }, cfg.more)));
  const side = h('aside', { class: 'xp-side' }, card, doneCard);
  const body = h('main', { class: 'xp-body' }, figure, side);
  root.replaceChildren(hud, head, body);

  function shotEl(s) {
    const imgStyle = s.lens ? { objectPosition: s.lens.pos || '50% 50%', transform: `scale(${s.lens.zoom || 1})`, transformOrigin: s.lens.origin || s.lens.pos || '50% 50%' } : null;
    return h('figure', { class: `xp-shot${s.lens ? ' is-lens' : ''}` },
      h('div', { class: 'xp-shot-frame' }, h('img', { src: src(s.src), alt: s.alt, style: imgStyle })),
      s.cap ? h('figcaption', {}, s.cap) : null);
  }
  function shots(list) {
    return h('div', { class: `xp-shots n${list.length}` }, list.map(shotEl));
  }
  function swapper(p) {
    const b = v => h('button', { type: 'button', class: 'xp-sw', 'data-v': v, 'aria-pressed': String(swapView === v), onclick: () => { swapView = v; render(); } }, p.swap[v].cap);
    return h('div', { class: 'xp-swap', role: 'group', 'aria-label': 'לפני ואחרי' }, b('before'), b('after'));
  }
  function tabber(p) {
    return h('div', { class: 'xp-tabs', role: 'group', 'aria-label': p.tabsLabel || 'השוואה' },
      p.tabs.map((t, i) => h('button', {
        type: 'button', class: 'xp-tab', 'data-i': String(i), 'aria-pressed': String(tabIdx === i),
        onclick: () => { tabIdx = i; render(); }
      }, t.label)));
  }

  function render() {
    const p = cfg.points.find(x => x.id === at);
    for (const el of marks) {
      el.setAttribute('aria-pressed', String(el.dataset.k === at));
      el.classList.toggle('is-seen', seen.has(el.dataset.k));
    }
    const all = seen.size === cfg.points.length;
    root.classList.toggle('is-all-found', all);
    count.textContent = all ? cfg.done : cfg.found(seen.size, cfg.points.length);
    count.classList.toggle('is-all', all);
    doneCard.hidden = !all;

    if (p) {
      area.hidden = false;
      Object.assign(area.style, { left: `${p.area[0]}%`, top: `${p.area[1]}%`, width: `${p.area[2]}%`, height: `${p.area[3]}%` });
      const curTab = p.tabs ? (p.tabs[tabIdx] || p.tabs[0]) : null;
      const activeFxSvg = curTab?.fxSvg ?? p.fxSvg;
      const activeFx = curTab?.fx ?? p.fx;
      figure.dataset.fx = activeFx || (activeFxSvg || p.layers ? 'custom' : '');
      // a point's own overlay (fxSvg, in a 0–100 box) or a shared one (fx), and pictures laid into the scene
      fxLayer.innerHTML = activeFxSvg ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${activeFxSvg}</svg>` : FX_SVG[activeFx] || '';
      for (const l of p.layers || []) fxLayer.append(h('img', { class: 'xp-layer', src: src(l.src), alt: '', style: { left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%` } }));

      const nodes = [h('h2', { class: 'xp-card-t' }, p.label)];
      if (p.swap) {
        nodes.push(swapper(p), shots([p.swap[swapView]]));
        nodes.push(h('p', { class: 'xp-text' }, p.text));
      } else if (p.tabs) {
        const cur = p.tabs[tabIdx] || p.tabs[0];
        nodes.push(tabber(p));
        if (cur.shot) nodes.push(shots([cur.shot]));
        if (cur.badge) nodes.push(h('div', { class: 'xp-metric' }, cur.badge));
        nodes.push(h('p', { class: 'xp-text' }, cur.text || p.text));
      } else {
        if (p.shots?.length) nodes.push(shots(p.shots));
        nodes.push(h('p', { class: 'xp-text' }, p.text));
      }
      card.replaceChildren(...nodes);
    } else {
      figure.dataset.fx = '';
      fxLayer.innerHTML = '';
      const dots = h('div', { class: 'xp-start-steps', 'aria-hidden': 'true' },
        cfg.points.map((pt, i) => h('div', { class: 'xp-start-step' },
          h('span', { class: 'xp-start-n' }, String(i + 1)),
          h('span', {}, pt.label))));
      card.replaceChildren(
        h('h2', { class: 'xp-card-t' }, 'מה מגלים בתמונה?'),
        h('p', { class: 'xp-start' }, cfg.start),
        dots);
    }
  }

  function pick(id) {
    if (at !== id) { swapView = 'before'; tabIdx = 0; }
    at = id;
    seen.add(id);
    render();
  }

  // Keyboard arrow navigation between markers on the image
  figure.addEventListener('keydown', e => {
    const idx = marks.indexOf(document.activeElement);
    if (idx < 0) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); marks[(idx + 1) % marks.length].focus(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); marks[(idx - 1 + marks.length) % marks.length].focus(); }
  });

  render();
}
