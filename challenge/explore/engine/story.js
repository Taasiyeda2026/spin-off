// The game screen: one card with all the words and buttons, beside a scene that fills the rest.
// Words come from content/<lang>/<id>.js, what the scene does from stories/<id>.js. Nothing is saved.
// A step's rows are cut into segments: the lines up to the next buttons. One segment is on the card at a time.
import { h, svgFrom, wait } from './dom.js';

const UI = {
  he: { back: 'חזרה לכתבה', next: 'ממשיכים', hint: 'רמז', replay: 'משחקים שוב', notQuite: 'לא בדיוק.', right: 'נכון', source: 'מקור', stages: ['המשימה', 'הניסוי', 'בחלל', 'הסיום'] },
  ar: { back: 'العودة إلى المقال', next: 'نتابع', hint: 'تلميح', replay: 'نلعب مرة أخرى', notQuite: 'ليس تمامًا.', right: 'صحيح', source: 'المصدر', stages: ['المهمة', 'التجربة', 'في الفضاء', 'النهاية'] }
};
const STEPS = ['opening', 'experiment1', 'experiment2', 'space', 'ending'];
const DOT = { opening: 0, experiment1: 1, experiment2: 1, space: 2, ending: 3 };

const line = d => svgFrom(`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`);
const ARROW = 'M5 12h14M13 6l6 6-6 6', BULB = 'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z';
const asset = name => new URL(`../assets/shared/game/${name}.webp`, import.meta.url).href;
const site = path => new URL(`../../../${path}`, import.meta.url).href;

/** Rows → [{ lines, choices }]; a last segment without buttons gets the fixed "continue". */
export function segments(rows, next) {
  const out = [];
  let lines = [];
  for (const row of rows) {
    if (row.choices) { out.push({ lines, choices: row.choices }); lines = []; }
    else lines.push(row.text);
  }
  if (lines.length) out.push({ lines, choices: [next], auto: true });
  return out;
}
/** `עומר: ״…״` → the speaker and the words. Only a quote after the colon counts as speech. */
export function speech(text) {
  const m = text.match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
  return m ? { who: m[1], text: m[2] } : { who: '', text };
}
const sentences = text => text.split(/(?<=[.!?؟]["״»]?)\s+/);

export function runStory(story, content, { root, lang, startAt = 0 }) {
  const t = UI[lang];
  const backHref = `${story.article}?lang=${lang}`;
  const hero = speech(content.scenes.opening[0].text).who;

  const dots = t.stages.map(() => h('span', { class: 'g-dot' }));
  const progress = h('div', { class: 'g-dots', role: 'img' }, dots);
  const hintBtn = h('button', { type: 'button', class: 'g-hint', onclick: showHint }, line(BULB), t.hint);
  const face = h('img', { class: 'g-face', alt: '' });
  const name = h('strong', { class: 'g-name' });
  const words = h('div', { class: 'g-words' });
  const buttons = h('div', { class: 'g-buttons' });
  const card = h('section', { class: 'g-card', 'aria-live': 'polite' }, h('div', { class: 'g-who' }, face, name), words, buttons);
  const view = h('div', { class: 'g-view' });
  root.className = 'g-app';
  root.replaceChildren(
    h('header', { class: 'g-bar' }, h('a', { class: 'g-back', href: backHref }, line(ARROW), t.back), progress, h('div', { class: 'g-bar-end' }, hintBtn)),
    h('main', { class: 'g-main' }, card, view));

  let step, segs, at, svg, uid = 0, busy = false, wrong = false;

  function open(i, focus = true) {
    step = STEPS[i];
    const dot = DOT[step];
    dots.forEach((d, k) => { d.className = `g-dot${k < dot ? ' is-done' : k === dot ? ' is-now' : ''}`; });
    progress.setAttribute('aria-label', `${t.stages[dot]} ${dot + 1}/${dots.length}`);
    hintBtn.hidden = step === 'opening' || step === 'ending';
    view.className = `g-view g-view-${step}`;
    face.src = asset(step === 'space' ? 'astronaut' : story.hero);
    face.classList.toggle('is-astronaut', step === 'space');
    name.textContent = step === 'space' ? '' : hero;
    segs = segments(content.scenes[step], t.next);
    at = 0; wrong = false; svg = null;
    if (step === 'opening') view.replaceChildren(h('img', { class: 'g-photo', src: site(story.image), alt: content.image }));
    else if (step === 'ending') return ending(focus);
    else {
      const cfg = story.steps[step];
      svg = svgFrom(cfg.scene(`g${++uid}`, content));
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');   // the picture fills the whole room
      if (!svg.getAttribute('aria-label')) { svg.removeAttribute('role'); svg.removeAttribute('aria-label'); svg.setAttribute('aria-hidden', 'true'); }
      view.replaceChildren(svg);
      cfg.update(svg, cfg.beats[0].state);
    }
    segment(focus);
  }

  // a segment that is too tall for the card is shown in two parts, by lines and then by sentences: never smaller, never scrolled
  function segment(focus) {
    const seg = segs[at];
    const lines = [...seg.lines];
    if (wrong && lines[0]) lines[0] = lines[0].replace(new RegExp(`^${t.right}[.,!،]?`), t.notQuite);
    page(lines, seg, focus);
  }
  function page(lines, seg, focus) {
    const src = step === 'space' && at === segs.length - 1 ? `${t.source}: ${story.steps.space.source}` : '';
    const last = () => draw(lines, seg.choices, src, i => choose(i));
    last();
    if (!tooTall()) return ready(focus);
    const units = lines.length > 1 ? lines : sentences(lines[0]);
    for (let n = units.length - 1; n > 0; n--) {
      draw(units.slice(0, n), [t.next], '', () => page(units.slice(n), seg, true));
      if (!tooTall()) return ready(focus);
    }
    last();
    ready(focus);
  }
  const tooTall = () => matchMedia('(min-width: 961px)').matches && card.scrollHeight > card.clientHeight + 1;
  function draw(lines, labels, src, go) {
    const [first, ...rest] = lines;
    const said = speech(first);
    if (said.who) name.textContent = said.who;
    words.replaceChildren(h('h1', {}, said.text), ...rest.map(x => h('p', {}, x)), src ? h('small', { class: 'g-source' }, src) : '');
    buttons.replaceChildren(...labels.map((label, i) => h('button', { type: 'button', class: `g-btn${labels.length > 1 ? ' is-choice' : ''}`, onclick: () => { if (!busy) go(i); } }, label)));
  }
  function ready(focus) { if (focus) buttons.querySelector('.g-btn')?.focus({ preventScroll: true }); }

  async function choose(i) {
    const cfg = story.steps[step];
    wrong = !!cfg?.wrong?.includes(`${at}:${i}`);
    if (at === segs.length - 1) return open(STEPS.indexOf(step) + 1);
    at += 1;
    const beat = cfg.beats[at];
    busy = true;
    buttons.classList.add('is-busy');
    for (const [state, ms] of beat.play || []) { cfg.update(svg, state); await wait(ms); }
    cfg.update(svg, beat.state);
    buttons.classList.remove('is-busy');
    busy = false;
    segment(true);
  }

  function ending(focus) {
    const [{ lines, choices }] = segs;
    const [head, ...rest] = lines;
    words.replaceChildren(h('h1', {}, head));
    view.replaceChildren(
      h('div', { class: 'g-tiles' }, rest.map(x => { const [q, ...a] = sentences(x); return h('p', {}, h('strong', {}, q), a.length ? ` ${a.join(' ')}` : ''); })),
      h('img', { class: 'g-astronaut', src: asset('astronaut'), alt: '' }));
    buttons.replaceChildren(h('a', { class: 'g-btn', href: backHref }, choices[0]), h('button', { type: 'button', class: 'g-btn is-choice', onclick: () => open(0) }, t.replay));
    ready(focus);
  }

  function showHint() {
    for (const b of buttons.children) { b.classList.remove('is-lit'); void b.offsetWidth; b.classList.add('is-lit'); }
  }

  open(Math.min(startAt, STEPS.length - 1), false);
}
