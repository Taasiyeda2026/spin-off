// The game screen: one card with all the words and buttons, beside a scene that fills the rest.
// Words come from content/<lang>/<id>.js and content/<lang>/ui.js, what the scene does from stories/<id>.js. Nothing is saved.
// A step's rows are cut into segments: the lines up to the next buttons. One segment is on the card at a time.
// The mode of the buttons (content): action and predict go on with any button; quiz waits for the correct one.
import { h, svgFrom, wait } from './dom.js';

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
    if (row.choices) { out.push({ lines, choices: row.choices, mode: row.mode, correct: row.correct }); lines = []; }
    else lines.push(row.text);
  }
  if (lines.length) out.push({ lines, choices: [next], mode: 'action' });
  return out;
}
/** `עומר: ״…״` → the speaker and the words. Only a quote after the colon counts as speech. */
export function speech(text) {
  const m = text.match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
  return m ? { who: m[1], text: m[2] } : { who: '', text };
}
const sentences = text => text.split(/(?<=[.!?؟]["״»]?)\s+/);

export function runStory(story, content, { root, lang, ui: t, startAt = 0 }) {
  const backHref = `${story.article}?lang=${lang}`;
  const hero = speech(content.scenes.opening[0].text).who;

  const dots = [0, 1, 2, 3].map(() => h('span', { class: 'g-dot' }));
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

  let step, segs, at, svg, uid = 0, busy = false;

  function open(i, focus = true) {
    step = STEPS[i];
    const dot = DOT[step];
    dots.forEach((d, k) => { d.className = `g-dot${k < dot ? ' is-done' : k === dot ? ' is-now' : ''}`; });
    progress.setAttribute('aria-label', `${dot + 1}/${dots.length}`);
    hintBtn.hidden = step === 'opening' || step === 'ending';
    view.className = `g-view g-view-${step}`;
    face.src = asset(step === 'space' ? 'astronaut' : story.hero);
    face.classList.toggle('is-astronaut', step === 'space');
    name.textContent = step === 'space' ? '' : hero;
    segs = segments(content.scenes[step], t.next);
    at = 0; svg = null;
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
    page(seg.lines, seg, focus);
  }
  function page(lines, seg, focus) {
    const src = step === 'space' && at === segs.length - 1 ? `${t.source}: ${story.steps.space.source}` : '';
    const last = () => draw(lines, seg.choices, src, i => choose(i), seg.mode === 'quiz');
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
  function draw(lines, labels, src, go, quiz = false) {
    const [first, ...rest] = lines;
    const said = speech(first);
    if (said.who) name.textContent = said.who;
    words.replaceChildren(h('h1', {}, said.text), ...rest.map(x => h('p', {}, x)), src ? h('small', { class: 'g-source' }, src) : '',
      quiz ? h('p', { class: 'g-retry' }) : '');   // its line is kept free from the start, so nothing moves
    buttons.replaceChildren(...labels.map((label, i) => h('button', { type: 'button', class: `g-btn${labels.length > 1 ? ' is-choice' : ''}`, onclick: () => { if (!busy) go(i); } }, label)));
  }
  function ready(focus) { if (focus) buttons.querySelector('.g-btn')?.focus({ preventScroll: true }); }

  async function choose(i) {
    const cfg = story.steps[step];
    const seg = segs[at];
    if (seg.mode === 'quiz' && i !== seg.correct) return retry(i, seg);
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

  // a wrong answer in a quiz: say so, close that button and keep the question; the last one left is marked
  function retry(i, seg) {
    const all = [...buttons.children];
    all[i].disabled = true;
    words.querySelector('.g-retry').textContent = t.wrongRetry;
    const left = all.filter(b => !b.disabled);
    if (left.length === 1) all[seg.correct].classList.add('is-answer');
    left[0].focus({ preventScroll: true });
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
    const seg = segs[at], quiz = seg.mode === 'quiz' && buttons.children.length === seg.choices.length;
    for (const b of quiz ? [buttons.children[seg.correct]] : buttons.children) { b.classList.remove('is-lit'); void b.offsetWidth; b.classList.add('is-lit'); }
  }

  open(Math.min(startAt, STEPS.length - 1), false);
}
