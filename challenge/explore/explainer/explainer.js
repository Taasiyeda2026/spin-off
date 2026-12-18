// המחשה אינטראקטיבית: תמונה גדולה אחת, כמה נקודות גילוי עם חץ, הסבר קצר ליד התמונה ושאלה פתוחה בסוף.
// לא משחק חקר: אין שלבים, אין ניקוד, אין שאלון ואין יד מכוונת. רכיב משותף לכל ההמחשות (ההגדרות ב־explainers/<lang>/).
//
// config: { id, domainName, title, instruction, article, domainHub,
//   image: { src, alt },                      התמונה המרכזית (16:9)
//   points: [{ id, label, at:[x,y], arrow,    מיקום הסימון באחוזים, וכיוון החץ אל האזור: 'up'|'down'|'left'|'right'
//              area:[x,y,w,h],                האזור שמודגש בתמונה, באחוזים
//              text,                          הסבר קצר
//              shots: [{ src, alt, cap }],    תקריב אחד או שניים, זה לצד זה
//              swap: { before, after } }],    אופציונלי: מתג לפני/אחרי שמחליף את התקריב
//   open, openHint, done, found: n => '', back, more, start }
// Image paths are relative to challenge/explore/ (like the briefing images).
import { h } from '../engine/dom.js';

const base = new URL('../', import.meta.url);
const BACK = () => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; return t.content.firstChild; };
const src = p => new URL(p, base).href;

export function runExplainer(cfg, { root }) {
  if (!document.querySelector('link[data-xp]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('explainer.css?v=20261218', import.meta.url).href, 'data-xp': '' }));
  root.classList.add('xp-app', `xp-${cfg.id}`);
  const seen = new Set();
  let at = null, swapView = 'before';

  const back = h('a', { class: 'hud-btn hud-back', href: cfg.article }, BACK(), h('span', {}, cfg.back));
  const hud = h('header', { class: 'hud xp-hud' }, h('div', { class: 'hud-row' }, back,
    h('div', { class: 'hud-title' }, h('span', { class: 'hud-domain' }, cfg.domainName), h('strong', {}, 'המחשה אינטראקטיבית')),
    h('a', { class: 'hud-btn xp-more', href: `${cfg.domainHub}?lang=he` }, h('span', {}, cfg.more))));

  // the head: title and instruction; once every point is found, the open question and the way back take their place
  const count = h('span', { class: 'xp-count', role: 'status' });
  const instr = h('p', { class: 'xp-instr', id: 'xp-instr' }, cfg.instruction);
  const actions = h('div', { class: 'xp-actions', hidden: true },
    h('a', { class: 'btn btn-primary', href: cfg.article }, cfg.back),
    h('a', { class: 'btn', href: `${cfg.domainHub}?lang=he` }, cfg.more));
  const head = h('div', { class: 'xp-head' }, h('div', {}, h('h1', { class: 'xp-title' }, cfg.title), instr), count, actions);

  // the big picture, with its markers and the highlighted area
  const area = h('div', { class: 'xp-area', hidden: true });
  const marks = cfg.points.map((p, i) => h('button', {
    type: 'button', class: `xp-mark xp-arrow-${p.arrow || 'down'}`, 'data-k': p.id, 'aria-pressed': 'false',
    style: { left: `${p.at[0]}%`, top: `${p.at[1]}%` }, onclick: () => pick(p.id)
  }, h('span', { class: 'xp-mark-n', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'xp-mark-label' }, p.label)));
  const figure = h('figure', { class: 'xp-figure' }, h('img', { class: 'xp-img', src: src(cfg.image.src), alt: cfg.image.alt, width: 1600, height: 900 }), area, ...marks);

  // the side: the list of points, then the explanation of the one picked
  const list = h('div', { class: 'xp-list', role: 'group', 'aria-label': 'נקודות גילוי' }, cfg.points.map((p, i) =>
    h('button', { type: 'button', class: 'xp-pt', 'data-k': p.id, 'aria-pressed': 'false', onclick: () => pick(p.id) },
      h('span', { class: 'xp-pt-n', 'aria-hidden': 'true' }, String(i + 1)), h('span', {}, p.label))));
  const card = h('section', { class: 'xp-card', 'aria-live': 'polite' }, h('p', { class: 'xp-start' }, cfg.start));
  const side = h('aside', { class: 'xp-side' }, list, card);
  const body = h('main', { class: 'xp-body' }, figure, side);
  root.replaceChildren(hud, head, body);

  function shots(p) {
    const ss = p.swap ? [p.swap[swapView]] : (p.shots || []);
    return h('div', { class: `xp-shots n${ss.length}` }, ss.map(s => h('figure', { class: 'xp-shot' },
      h('img', { src: src(s.src), alt: s.alt }), s.cap ? h('figcaption', {}, s.cap) : null)));
  }
  function swapper(p) {
    const b = v => h('button', { type: 'button', class: 'xp-sw', 'data-v': v, 'aria-pressed': String(swapView === v), onclick: () => { swapView = v; render(); } }, p.swap[v].cap);
    return h('div', { class: 'xp-swap', role: 'group', 'aria-label': 'לפני ואחרי' }, b('before'), b('after'));
  }
  function render() {
    const p = cfg.points.find(x => x.id === at);
    for (const el of [...marks, ...list.children]) {
      el.setAttribute('aria-pressed', String(el.dataset.k === at));
      el.classList.toggle('is-seen', seen.has(el.dataset.k));
    }
    const all = seen.size === cfg.points.length;
    count.textContent = all ? cfg.done : cfg.found(seen.size, cfg.points.length);
    count.classList.toggle('is-all', all);
    actions.hidden = !all;
    if (all) instr.replaceChildren(h('span', { class: 'xp-q' }, cfg.open));
    if (p) {
      area.hidden = false;
      Object.assign(area.style, { left: `${p.area[0]}%`, top: `${p.area[1]}%`, width: `${p.area[2]}%`, height: `${p.area[3]}%` });
    }
    card.replaceChildren(...(p ? [
      h('h2', { class: 'xp-card-t' }, p.label),
      p.swap ? swapper(p) : null,
      p.swap || p.shots ? shots(p) : null,
      h('p', { class: 'xp-text' }, p.text)
    ] : [h('p', { class: 'xp-start' }, cfg.start)]).filter(Boolean));
  }
  function pick(id) {
    if (at !== id) swapView = 'before';
    at = id; seen.add(id); render();
  }
  render();
}
