// הסבר אינטראקטיבי: תמונה אחת עם ארבעה סימנים, וכרטיס אחד לכל הטקסט. המסך עצמו (סרגל, כרטיס, כפתורים) הוא של המשחקים: shell.css.
// לא משחק: אין שלבים, אין ניקוד ואין רמז. התמונה, הסימנים והתקריבים ב־explainers/<id>.js; הטקסטים ב־explainers/<lang>/<id>.js.
import { h, svgFrom } from '../engine/dom.js';
import { ARROW, paragraphs, heading, line, spell } from '../engine/story.js';

const src = p => new URL(`../${p}`, import.meta.url).href;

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

/** cfg: the picture and its points; words: the approved texts, in the order of the points; ui: the fixed texts of the screen. */
export async function runExplainer(cfg, words, { root, lang, ui, id }) {
  // the marks and the card are measured, so the styles come first
  await new Promise(done => document.head.append(h('link', { rel: 'stylesheet', href: src('explainer/explainer.css?v=20270103'), onload: done, onerror: done })));
  const points = cfg.points.map((p, i) => ({ ...p, words: words.points[i] }));
  const seen = new Set();
  let at = null, tab = 0;

  const backHref = `${id}.html?lang=${lang}`;
  const count = h('span', { class: 'xp-count', role: 'status' });
  const area = h('div', { class: 'xp-area', hidden: true });
  const fxLayer = h('div', { class: 'xp-fx', 'aria-hidden': 'true' });
  const marks = points.map((p, i) => h('button', { type: 'button', class: `xp-mark xp-arrow-${p.arrow}`, 'data-k': p.id, onclick: () => pick(p) },
    h('span', { class: 'xp-mark-n', 'aria-hidden': 'true' }, String(i + 1)),
    p.icon === 'wind' ? h('span', { class: 'xp-mark-glyph', 'aria-hidden': 'true' },
      svgFrom('<svg viewBox="0 0 28 24" focusable="false" aria-hidden="true"><path class="xp-wind-line" d="M2 7h13c5 0 5-6 1-6M2 13h21m-5-4 5 4-5 4M2 19h12c4 0 4 5 0 5"/></svg>')) : null,
    h('span', {}, p.words.title)));
  const view = h('div', { class: 'g-view' }, h('img', { class: 'g-photo', src: src(cfg.image), alt: words.image }), fxLayer, area, marks);
  const text = h('div', { class: 'g-words' });
  const buttons = h('div', { class: 'g-buttons' });
  const card = h('section', { class: 'g-card', 'aria-live': 'polite' }, text, buttons);
  root.className = 'g-app xp-app';
  root.replaceChildren(
    h('header', { class: 'g-bar' }, h('a', { class: 'g-back', href: backHref }, line(ARROW), ui.back), count),
    h('main', { class: 'g-main' }, card, view));

  const title = x => h('h1', {}, ...spell(x));
  // a close-up; its description is the name of the tab, or of the mark
  const shot = ({ src: file, lens }, alt) => h('div', { class: `xp-shot${lens ? ' is-lens' : ''}` },
    h('img', { src: src(file), alt, style: lens && { objectPosition: lens.pos, transform: `scale(${lens.zoom})`, transformOrigin: lens.pos } }));

  function render() {
    marks.forEach((m, i) => { m.setAttribute('aria-pressed', points[i] === at); m.classList.toggle('is-seen', seen.has(points[i])); });
    count.replaceChildren(...spell(ui.found.replace('{n}', seen.size).replace('{total}', points.length)));
    area.hidden = !at;
    fxLayer.replaceChildren();
    if (!at) {
      if (seen.size < points.length) { text.replaceChildren(title(words.opening.title), ...paragraphs(words.opening.text)); buttons.replaceChildren(); return; }
      const { head, rest } = heading(words.ending.found);
      text.replaceChildren(title(head), ...paragraphs(rest), ...paragraphs(words.ending.question, 'xp-question'));
      buttons.replaceChildren(h('a', { class: 'g-btn', href: backHref }, ui.back));
      return;
    }
    const [x, y, w, d] = at.area, cur = at.tabs?.[tab], name = at.words.title;
    Object.assign(area.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${d}%` });
    // a point's own overlay (fxSvg, in a 0–100 box) or a shared one (fx), and pictures laid into the scene
    const own = cur?.fxSvg || at.fxSvg;
    fxLayer.innerHTML = own ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${own(lang)}</svg>` : FX_SVG[at.fx] || '';
    for (const l of at.layers || []) fxLayer.append(h('img', { class: 'xp-layer', src: src(l.src), alt: '', style: { left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%` } }));

    // two pictures without names of their own are before and after
    const labels = at.tabs?.map((_, i) => at.words.tabs ? at.words.tabs[i].label : [ui.before, ui.after][i]);
    const shots = cur ? [cur.shot].filter(Boolean) : at.shots;
    text.replaceChildren(...[
      title(name),
      labels && h('div', { class: 'xp-tabs', role: 'group', 'aria-label': name }, labels.map((label, i) => h('button', {
        type: 'button', class: 'xp-tab', 'aria-pressed': String(i === tab), onclick: () => { tab = i; render(); text.querySelectorAll('.xp-tab')[i].focus({ preventScroll: true }); }
      }, label))),
      shots.length && h('div', { class: 'xp-shots' }, shots.map(s => shot(s, labels ? labels[tab] : name))),
      ...(at.words.tabs ? paragraphs(at.words.tabs[tab].text) : []),
      ...(at.words.text ? paragraphs(at.words.text) : [])
    ].filter(Boolean));
    buttons.replaceChildren(h('button', { type: 'button', class: 'g-btn', onclick: whole }, ui.more));
  }
  function pick(p) {
    if (at !== p) tab = 0;
    at = p;
    seen.add(p);
    render();
  }
  /** Back to the whole picture: to the next mark, or, once all were opened, to the ending. */
  function whole() {
    at = null;
    render();
    (marks.find(m => !m.classList.contains('is-seen')) || buttons.querySelector('.g-btn')).focus({ preventScroll: true });
  }

  // the arrow keys move between the marks, like Tab
  view.addEventListener('keydown', e => {
    const i = marks.indexOf(document.activeElement), step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key];
    if (i < 0 || !step) return;
    e.preventDefault();
    marks[(i + step + marks.length) % marks.length].focus();
  });

  /** A mark stands in its place, moved only as far as its words need to stay inside the picture; its tail keeps pointing at the place. */
  function place() {
    marks.forEach((m, i) => {
      const x = points[i].at[0] / 100 * view.clientWidth, half = m.offsetWidth / 2 + 8;
      const left = Math.max(half, Math.min(view.clientWidth - half, x));
      m.style.left = `${left}px`;
      m.style.top = `${points[i].at[1]}%`;
      m.style.setProperty('--tail', `${x - left}px`);
    });
  }
  const sizes = new ResizeObserver(place);
  [view, ...marks].forEach(e => sizes.observe(e));
  render();
  place();
}
