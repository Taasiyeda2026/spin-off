// The game screen: one card with all the words and buttons, beside a scene that fills the rest.
// Words come from content/<lang>/<id>.js and content/<lang>/ui.js, what the scene does from stories/<id>.js. Nothing is saved.
// A step's rows are cut into segments: the lines up to the next buttons. One segment is on the card at a time.
// The mode of the buttons (content): action and predict go on with any button; quiz waits for the correct one; pick follows the story.
// A beat (stories/<id>.js) is one segment: { state, play } and, when the segment is not simply "lines up to the next buttons",
//   rows    which rows of the scene it shows, by their place in the content file
//   stay    { button: state } a button of a pick that changes the scene and does not go on
//   repeat  [states] the same button is pressed once for each state before going on
//   tap     a press in the scene instead of a button: { at: { key: area }, show(done, key, walking) → state,
//           right: key (another key: wrongRetry) | order: [keys] (one after the other) | all: [keys] (any order),
//           rest(done) → the state a moment after the press,
//           say: { key: row } a line for each press, go: row of a button that confirms each press (then only the last line stays) }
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
/** The segments of one step: from the beats that name their rows, or cut at the buttons. */
export function segmentsOf(rows, beats, next) {
  if (!beats?.[0]?.rows) return segments(rows, next).map((seg, i) => ({ ...seg, beat: beats?.[i] }));
  return beats.map(beat => {
    const own = beat.rows.map(i => rows[i]), b = own.find(r => r.choices);
    return { lines: own.filter(r => r.text).map(r => r.text), choices: b ? b.choices : beat.tap ? [] : [next], mode: b?.mode || 'action', correct: b?.correct, beat };
  });
}
/** `עומר: ״…״` → the speaker and the words. Only a quote after the colon counts as speech. */
export function speech(text) {
  const m = text.match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
  return m ? { who: m[1], text: m[2] } : { who: '', text };
}
/** Temperatures and other numbers with a sign keep their order inside Arabic text: 28°C, never C°28. The words stay as they are. */
const spell = text => text.split(/(-?\d+(?:[.,:]\d+)*°C?)/).map((x, i) => i % 2 ? h('bdi', { dir: 'ltr' }, x) : x);
const sentences = text => text.split(/(?<=[.!?؟]["״»]?)\s+/);

export function runStory(story, content, { root, lang, ui: t, startAt = 0 }) {
  const backHref = `${story.article}?lang=${lang}`;
  const hero = speech(content.scenes.opening[0].text).who;

  const dots = [0, 1, 2, 3].map(() => h('span', { class: 'g-dot' }));
  const progress = h('div', { class: 'g-dots', role: 'img' }, dots);
  const hintBtn = h('button', { type: 'button', class: 'g-hint', onclick: showHint }, line(BULB), t.hint);
  const face = h('img', { alt: '' });
  const name = h('strong', { class: 'g-name' });
  const words = h('div', { class: 'g-words' });
  const buttons = h('div', { class: 'g-buttons' });
  const card = h('section', { class: 'g-card', 'aria-live': 'polite' }, h('div', { class: 'g-who' }, h('span', { class: 'g-face' }, face), name), words, buttons);
  const view = h('div', { class: 'g-view' });
  root.className = 'g-app';
  root.replaceChildren(
    h('header', { class: 'g-bar' }, h('a', { class: 'g-back', href: backHref }, line(ARROW), t.back), progress, h('div', { class: 'g-bar-end' }, hintBtn)),
    h('main', { class: 'g-main' }, card, view));

  let shown = [], step, segs, at, svg, uid = 0, busy = false, hits = [], wanted = () => [];
  new ResizeObserver(place).observe(view);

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
    segs = segmentsOf(content.scenes[step], story.steps[step]?.beats, t.next);
    at = 0; svg = null; hits = [];
    if (step === 'opening') view.replaceChildren(h('img', { class: 'g-photo', src: site(story.image), alt: content.image }));
    else if (step === 'ending') return ending(focus);
    else {
      const cfg = story.steps[step];
      svg = svgFrom(cfg.scene(`g${++uid}`, content));
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');   // the picture fills the whole room
      if (cfg.box) svg.setAttribute('viewBox', cfg.box);          // the part of the scene that has to stay in sight
      if (!svg.getAttribute('aria-label')) { svg.removeAttribute('role'); svg.removeAttribute('aria-label'); svg.setAttribute('aria-hidden', 'true'); }
      view.replaceChildren(svg);
      cfg.update(svg, stateOf(cfg.beats[0]));
    }
    segment(focus);
  }

  const stateOf = beat => beat.state || beat.tap.show([]);

  // a segment that is too tall for the card is shown in two parts, by lines and then by sentences: never smaller, never scrolled
  function segment(focus) {
    const seg = segs[at];
    page(seg.lines, seg, focus);
  }
  function page(lines, seg, focus) {
    const src = step === 'space' && at === segs.length - 1 ? `${t.source}: ${content.source}` : '';
    const tap = seg.beat?.tap;
    const last = () => { draw(lines, seg.choices, src, i => choose(i), seg.mode === 'quiz' || !!(tap?.right || tap?.order)); if (tap) arm(tap); };
    last();
    if (!lines.length || !tooTall()) return ready(focus);
    const units = lines.length > 1 ? lines : sentences(lines[0]);
    for (let n = units.length - 1; n > 0; n--) {
      view.querySelectorAll('.g-hit').forEach(b => b.remove()); hits = [];
      draw(units.slice(0, n), [t.next], '', () => page(units.slice(n), seg, true));
      if (!tooTall()) return ready(focus);
    }
    last();
    ready(focus);
  }
  const tooTall = () => matchMedia('(min-width: 961px)').matches && card.scrollHeight > card.clientHeight + 1;
  function draw(lines, labels, src, go, quiz = false) {
    if (!lines.length) lines = shown;   // buttons without a line of their own stay under the last question
    shown = lines;
    const [first, ...rest] = lines;
    const said = speech(first);
    if (said.who) name.textContent = said.who;
    words.replaceChildren(h('h1', {}, ...spell(said.text)), ...rest.map(x => h('p', {}, ...spell(x))), src ? h('small', { class: 'g-source' }, src) : '',
      quiz ? h('p', { class: 'g-retry' }) : '');   // its line is kept free from the start, so nothing moves
    buttons.replaceChildren(...labels.map((label, i) => h('button', { type: 'button', class: `g-btn${labels.length > 1 ? ' is-choice' : ''}`, onclick: () => { if (!busy) go(i); } }, label)));
  }
  function ready(focus) { if (focus) (hits.find(b => b.isConnected) || buttons.querySelector('.g-btn'))?.focus({ preventScroll: true }); }

  async function choose(i) {
    const cfg = story.steps[step], seg = segs[at];
    if (seg.mode === 'quiz' && i !== seg.correct) return retry(i, seg);
    if (seg.beat?.stay?.[i]) return cfg.update(svg, seg.beat.stay[i]);
    if (seg.beat?.repeat) {
      seg.n = (seg.n || 0) + 1;
      if (seg.n < seg.beat.repeat.length) return cfg.update(svg, seg.beat.repeat[seg.n - 1]);
    }
    advance();
  }
  async function advance() {
    if (at === segs.length - 1) return open(STEPS.indexOf(step) + 1);
    at += 1;
    view.querySelectorAll('.g-hit').forEach(b => b.remove()); hits = [];
    const { beat } = segs[at];
    await play(beat.play);
    story.steps[step].update(svg, stateOf(beat));
    segment(true);
  }
  async function play(list = []) {
    busy = true;
    root.classList.add('is-busy');
    for (const [state, ms] of list) { if (state) story.steps[step].update(svg, state); await wait(ms); }
    root.classList.remove('is-busy');
    busy = false;
  }

  // the places to press in the scene: real buttons over the picture, so they work with a mouse and with a keyboard
  function arm(tap) {
    const { update } = story.steps[step], keys = Object.keys(tap.at), need = tap.right ? [tap.right] : tap.order || tap.all;
    const done = [], said = [];
    let sel = null;
    wanted = () => tap.right ? need : tap.order ? [need[done.length]] : need.filter(k => !done.includes(k));
    const row = i => content.scenes[step][i];
    hits.forEach(b => b.remove());
    hits = keys.map(k => { const b = h('button', { type: 'button', class: 'g-hit', 'aria-label': content.names[k], onclick: () => { if (!busy) press(k, b); } }); b.key = k; b.area = tap.at[k]; return b; });
    view.append(...hits);
    place();
    const go = tap.go === undefined ? null : h('button', { type: 'button', class: 'g-btn', disabled: true, onclick: async () => {
      if (busy || !sel) return;
      const k = sel; sel = null;
      await play([[tap.show(done, k, true), 1500]]);
      update(svg, tap.show(done, k));
      finish(k, hits.find(b => b.key === k));
    } }, row(tap.go).choices[0]);
    if (go) buttons.replaceChildren(go);
    function press(k, b) {
      if (tap.right ? k !== tap.right : tap.order && k !== need[done.length]) { words.querySelector('.g-retry').textContent = t.wrongRetry; return; }
      if (go) { sel = k; for (const x of hits) x.classList.toggle('is-on', x === b); update(svg, tap.show(done, null, false, k)); go.disabled = false; go.focus({ preventScroll: true }); return; }
      finish(k, b);
    }
    async function finish(k, b) {
      done.push(k);
      if (!go) update(svg, tap.show(done, k));
      const retry = words.querySelector('.g-retry');
      if (retry) retry.textContent = '';
      if (tap.all || (tap.order && !need.slice(done.length).includes(k))) b.remove();
      if (tap.say?.[k] !== undefined) {
        const p = h('p', { class: 'g-said' }, ...spell(row(tap.say[k]).text));
        if (go) said.splice(0).forEach(x => x.remove());   // of a chosen thing only its own result is on the card
        said.push(p); (retry || { before: x => words.append(x) }).before(p);
      }
      if (tap.rest) { await play([[null, 900]]); update(svg, tap.rest(done)); }
      const end = done.length === need.length;
      if (go) go.disabled = true;
      if (end && tap.say) buttons.replaceChildren(h('button', { type: 'button', class: 'g-btn', onclick: () => { if (!busy) advance(); } }, t.next));
      while (tooTall() && said.length > 1) said.shift().remove();   // the newest lines stay
      if (!end) return hits.find(x => x.isConnected)?.focus({ preventScroll: true });
      hits.forEach(x => x.remove());
      if (tap.say) return ready(true);
      if (!tap.right) await play([[null, 1000]]);   // time to see the last change
      advance();
    }
  }
  /** Scene units → the place on the screen, never smaller than 44px and never outside the picture. */
  function place() {
    if (!svg || !hits.length) return;
    const m = svg.getScreenCTM(), r = view.getBoundingClientRect();
    for (const b of hits) {
      const [x, y, w, d] = b.area;
      const x0 = Math.max(6, x * m.a + m.e - r.left), y0 = Math.max(6, y * m.d + m.f - r.top);
      const x1 = Math.min(r.width - 6, (x + w) * m.a + m.e - r.left), y1 = Math.min(r.height - 6, (y + d) * m.d + m.f - r.top);
      Object.assign(b.style, { left: `${x0}px`, top: `${y0}px`, width: `${Math.max(48, x1 - x0)}px`, height: `${Math.max(48, y1 - y0)}px` });
    }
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
    const go = buttons.querySelector('.g-btn');
    if (hits.some(b => b.isConnected) && (!go || go.disabled)) return light(hits.filter(b => wanted().includes(b.key)));
    const seg = segs[at], quiz = seg.mode === 'quiz' && buttons.children.length === seg.choices.length;
    light(quiz ? [buttons.children[seg.correct]] : [...buttons.children]);
  }
  function light(list) {
    for (const b of list) { b.classList.remove('is-lit'); void b.offsetWidth; b.classList.add('is-lit'); }
  }

  open(Math.min(startAt, STEPS.length - 1), false);
}
