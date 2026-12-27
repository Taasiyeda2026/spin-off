// The game screen: one card with all the words and buttons, beside a scene that fills the rest.
// Words come from content/<lang>/<id>.js and content/<lang>/ui.js, what the scene does from stories/<id>.js. Nothing is saved.
// A step's rows are cut into segments: the lines up to the next buttons. One segment is on the card at a time.
// The mode of the buttons (content): action and predict go on with any button; quiz waits for the correct one; pick follows the story.
// A beat (stories/<id>.js) is one segment: { state, play } and, when the segment is not simply "lines up to the next buttons",
//   rows    which rows of the scene it shows, by their place in the content file; [row, from, to] = only some of its sentences
//   cut     where a long segment goes on in another screen: line, or [line, sentence]. The same place in both languages, so
//           both have the same number of screens. "What did we find out?" always starts a screen of its own.
//   state   null = the scene stays as the last press left it
//   stay    { button: state } a button of a pick that changes the scene and does not go on
//   repeat  [states] the same button is pressed once for each state before going on
//   each    several buttons to try, in any order: { need: how many (default: all), show(done, i) → state,
//           play(done, i) → short steps before it, say(i, n) → the line of button i, pressed n-th }
//   play    [[state, ms]] the scene moves before the segment comes; a function of u (0 → 1) instead of a state moves it all along
//   quiet   the last words stay during the play, without their buttons
//   build   the buttons are parts of one message, on and off: { max: words that fit, need: the parts it must have, long: row
//           that takes the place of the question while it is too long, show(parts, ok) → state }; goes on once it is good
//   pair    { rows: [row, row], names: labels of the rows (or each row has its own label), show(on) → state } one button from
//           each row; the right pair is the correct button of each, any other pair: wrongRetry. When more than one pair is good:
//           judge(on) → 'ok' goes on, 'bad' shows the row `bad`, '' says nothing and stays; hint: a good pair, for the hint
//   press   { button: state } what the scene shows at once when that button is pressed, also when the answer is wrong
//   time    { from, to, value, show(u) → state } a range on the card, to move the time of the scene by hand
//   drag    { show(x) → state } a line to drag over the scene; x in scene units
//   tap     a press in the scene instead of a button: { at: { key: area }, show(done, key, walking) → state,
//           right: key (another key: wrongRetry) | order: [keys] (one after the other) | all: [keys] (any order),
//           names: row whose choices name the places, play(done, key) → short steps before the state,
//           rest(done) → the state a moment after the press,
//           say: { key: row } a line for each press, go: row of a button that confirms each press (then only the last line stays) }
import { h, svgFrom, wait } from './dom.js';

const STEPS = ['opening', 'experiment1', 'experiment2', 'space', 'ending'];
const DOT = { opening: 0, experiment1: 1, experiment2: 1, space: 2, ending: 3 };

export const line = d => svgFrom(`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`);
export const ARROW = 'M5 12h14M13 6l6 6-6 6';
const BULB = 'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z';
const asset = name => { const [g, n] = name.includes('/') ? name.split('/') : ['shared', name]; return new URL(`../assets/${g}/game/${n}.webp`, import.meta.url).href; };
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
    const b = beat.rows.map(i => rows[i]).find(r => r?.choices);
    return { lines: beat.rows.filter(i => Array.isArray(i) || rows[i].text).map(i => piece(rows, i)), choices: beat.pair ? beat.pair.rows.flatMap(i => rows[i].choices) : b ? b.choices : beat.tap ? [] : [next], mode: b?.mode || 'action', correct: b?.correct, beat };
  });
}
/** `עומר: ״…״` → the speaker and the words. Only a quote after the colon counts as speech. */
export function speech(text) {
  const m = text.match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
  return m ? { who: m[1], text: m[2] } : { who: '', text };
}
/** A number with its degree sign is an island of its own direction: 28°C, never C°28. A hyphen before it belongs to the
 *  word (ל-12°), so it stays outside and never reads as a minus. The words stay as they are. */
export const spell = text => text.split(/(\d+(?:[.,:]\d+)*(?:°C?|%)?)/).map((x, i) => i % 2 ? h('bdi', { dir: 'ltr' }, x) : x);
/** The sentences of a line; what is said inside quotation marks stays in one piece. */
export function sentences(text) {
  const out = [];
  let open = false;
  for (const x of text.split(/(?<=[.!?؟]["״»]?)\s+/)) {
    if (open) out[out.length - 1] += ` ${x}`; else out.push(x);
    if (/(^|[\s:])[״«]/.test(x)) open = true;
    if (/[״»](?=[\s.,!?؟]|$)/.test(x)) open = false;
  }
  return out;
}
/** A row's text, or some of its sentences: [row, from, to]. */
export const piece = (rows, ref) => Array.isArray(ref) ? sentences(rows[ref[0]].text).slice(ref[1], ref[2]).join(' ') : rows[ref].text;
/** "What did we find out?": always the bold line alone, on a screen that starts with it. */
export const FOUND = /^(מה גילינו\?|ماذا اكتشفنا؟)$/;
/** One segment → its screens, each a list of lines. */
export function pagesOf({ lines, beat }) {
  const out = [[]], cut = (beat?.cut || []).map(String);
  lines.forEach((text, i) => {
    const units = sentences(text);
    let from = 0;
    if (out.at(-1).length && (cut.includes(`${i}`) || FOUND.test(units[0]))) out.push([]);
    units.forEach((_, j) => { if (j && cut.includes(`${i},${j}`)) { out.at(-1).push(units.slice(from, j).join(' ')); out.push([]); from = j; } });
    out.at(-1).push(units.slice(from).join(' '));
  });
  return out;
}
/** The bold line of a screen: one sentence, or two short ones. The rest is regular text. */
export function heading(text) {
  const units = sentences(text), f = units.findIndex(x => FOUND.test(x));
  const n = f >= 0 ? f + 1 : units.length > 1 && (units[0] + units[1]).length <= 44 ? 2 : 1;
  return { before: f > 0 ? units.slice(0, f).join(' ') : '', head: units.slice(Math.max(0, f), n).join(' '), rest: units.slice(n).join(' ') };
}

/** What the player is asked: a question, an instruction or the mission. It stands out from what is only told. */
const ASK = /[?؟]["״»]?$|^(המשימה שלכם|مهمتكم)|^(עכשיו |الآن )?(לחצו|געו|בחרו|חפשו|גררו|הזיזו|נסו|צלמו|מקמו|קדמו|זכרו|הדליקו|פתחו|שלחו|עלו|השוו|اضغطوا|اختاروا|حرّكوا|حاولوا|المسوا|افتحوا|شغّلوا|التقطوا|جرّبوا|اسحبوا|قارنوا|ضعوا|اصعدوا|أرسلوا|تذكروا|ابحثوا)(?=[\s:.!,]|$)/;
/** Every sentence starts on a line of its own. */
export const paragraphs = (text, cls) => sentences(text).map(x => h('p', { class: [cls, ASK.test(x) ? 'g-ask' : ''].filter(Boolean).join(' ') || null }, ...spell(x)));
/** The same inside one block: a heading, or the result of one press. */
export const rowsOf = text => sentences(text).flatMap((x, i) => [i ? ' ' : '', h('span', { class: 'g-line' }, ...spell(x))]);

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  let shown = [], step, segs, at, svg, uid = 0, busy = false, hits = [], range = null, wanted = () => [];
  new ResizeObserver(place).observe(view);

  function open(i, focus = true) {
    step = STEPS[i];
    const dot = DOT[step];
    dots.forEach((d, k) => { d.className = `g-dot${k < dot ? ' is-done' : k === dot ? ' is-now' : ''}`; });
    progress.setAttribute('aria-label', `${dot + 1}/${dots.length}`);
    hintBtn.hidden = step === 'opening' || step === 'ending';
    view.className = `g-view g-view-${step}`;
    root.classList.toggle('is-ending', step === 'ending');
    face.src = asset(step === 'space' ? 'astronaut' : story.hero);
    face.classList.toggle('is-astronaut', step === 'space');
    face.style.cssText = step === 'space' ? '' : story.face || '';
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
      if (cfg.live) alive(cfg.live, svg);
      const [{ play: first }] = cfg.beats;
      cfg.update(svg, first ? first[0][0] : stateOf(cfg.beats[0]));
      segment(focus);
      if (first) play(first).then(() => cfg.update(svg, stateOf(cfg.beats[0])));
      return;
    }
    segment(focus);
  }

  const stateOf = beat => beat.state !== undefined ? beat.state : beat.build ? beat.build.show([]) : (beat.tap || beat.each).show([]);

  // a segment is shown in the screens the story cuts it into. On a window smaller than the ones the cuts were made for, a
  // screen that is too tall is cut again, by lines and then by sentences: never smaller, never scrolled
  function segment(focus) {
    const seg = segs[at], pages = pagesOf(seg);
    const turn = (n, f) => n === pages.length - 1 ? page(pages[n], seg, f) : pageOnly(pages[n], () => turn(n + 1, true), f);
    turn(0, focus);
  }
  /** A screen of text alone, with the fixed "continue". */
  function pageOnly(lines, go, focus) {
    const left = fit(lines, part => draw(part, [t.next], '', go));
    if (left) draw(left[0], [t.next], '', () => pageOnly(left[1], go, true));
    ready(focus);
  }
  function page(lines, seg, focus) {
    const src = step === 'space' && at === segs.length - 1;
    const { tap, drag, time } = seg.beat || {};
    const last = part => { draw(part, seg.choices, src, choose, seg.mode === 'quiz' || !!(tap?.right || tap?.order || seg.beat?.pair?.judge)); if (tap) arm(tap); if (drag) slide(drag); if (time) clock(time); if (seg.beat?.build) build(seg); if (seg.beat?.pair) pair(seg); };
    const left = fit(lines, last);
    if (left) { clear(); draw(left[0], [t.next], '', () => page(left[1], seg, true)); }
    ready(focus);
  }
  /** Draws the lines; if they do not fit → [the part that does, the rest]. */
  function fit(lines, show) {
    show(lines);
    if (!lines.length || !tooTall()) return null;
    const units = lines.length > 1 ? lines : sentences(lines[0]);
    for (let n = units.length - 1; n > 0; n--) {
      draw(units.slice(0, n), [t.next], '', () => {});
      if (!tooTall()) return [units.slice(0, n), units.slice(n)];
    }
    show(lines);
    return null;
  }
  const tooTall = () => matchMedia('(min-width: 961px)').matches && card.scrollHeight > card.clientHeight + 1;
  const clear = () => { view.querySelectorAll('.g-hit, .g-range').forEach(b => b.remove()); hits = []; range = null; };
  function draw(lines, labels, src, go, quiz = false) {
    if (!lines.length) lines = shown;   // buttons without a line of their own stay under the last question
    shown = lines;
    say(lines, src, quiz);
    buttons.classList.remove('is-build');
    buttons.classList.toggle('is-grid', labels.length === 4 && labels.every(x => x.length < 16));   // four short answers: two by two
    buttons.replaceChildren(...labels.map((label, i) => h('button', { type: 'button', class: `g-btn${labels.length > 1 ? ' is-choice' : ''}`, onclick: () => { if (!busy) go(i); } }, h('span', {}, ...spell(label)))));
  }
  function say(lines, src, quiz) {
    const [first, ...more] = lines;
    const said = speech(first), { before, head, rest } = heading(said.text);
    if (said.who) name.textContent = said.who;
    const h1 = h('h1', {}, ...rowsOf(head));
    words.replaceChildren(before ? h('p', { class: 'g-before' }, ...rowsOf(before)) : '', h1, ...[rest, ...more].filter(Boolean).flatMap(x => paragraphs(x)),
      src ? h('small', { class: 'g-source' }, `${t.source}: `, story.source ? h('a', { href: story.source, target: '_blank', rel: 'noopener' }, ...spell(content.source)) : h('span', {}, ...spell(content.source))) : '',
      quiz ? h('p', { class: 'g-retry' }) : '');   // its line is kept free from the start, so nothing moves
    if (h1.offsetHeight > 4.5 * parseFloat(getComputedStyle(h1).lineHeight)) h1.className = 'is-text';   // a long sentence is not a headline
  }
  function ready(focus) { if (focus) (hits.find(b => b.isConnected) || buttons.querySelector('.g-btn'))?.focus({ preventScroll: true }); }

  async function choose(i) {
    const cfg = story.steps[step], seg = segs[at];
    if (seg.beat?.build) return part(i, seg);
    if (seg.beat?.pair) return note(i, seg);
    if (seg.beat?.press?.[i]) cfg.update(svg, seg.beat.press[i]);
    if (seg.mode === 'quiz' && i !== seg.correct) return retry(i, seg);
    if (seg.beat?.each) return tryOne(i, seg);
    if (seg.beat?.stay?.[i]) return cfg.update(svg, seg.beat.stay[i]);
    if (seg.beat?.repeat) {
      seg.n = (seg.n || 0) + 1;
      if (seg.n < seg.beat.repeat.length) return cfg.update(svg, seg.beat.repeat[seg.n - 1]);
    }
    advance();
  }
  // a message made of parts: each button adds its words or takes them back
  const press = (b, on) => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); };
  function build(seg) {
    seg.on = [];
    seg.asks = shown;
    buttons.classList.add('is-build');
    for (const b of buttons.children) press(b, false);
  }
  const tooLong = seg => seg.on.flatMap(i => seg.choices[i].trim().split(/\s+/)).length > seg.beat.build.max;   // the words of the language on the screen
  function part(i, seg) {
    const { need, long, show } = seg.beat.build, was = tooLong(seg);
    seg.on = seg.on.includes(i) ? seg.on.filter(x => x !== i) : [...seg.on, i];
    press(buttons.children[i], seg.on.includes(i));
    const over = tooLong(seg), ok = !over && need.every(x => seg.on.includes(x));
    story.steps[step].update(svg, show(seg.on.map(x => seg.choices[x]), ok));
    if (over !== was) say(over ? [content.scenes[step][long].text] : seg.asks, false, false);
    if (ok) advance();
  }
  // one button from each of two rows
  const pairButtons = () => [...buttons.querySelectorAll('.g-btn')];
  function pair(seg) {
    const { rows, names, judge } = seg.beat.pair, all = pairButtons(), name = n => content.scenes[step][rows[n]].label || content.labels[names[n]];
    seg.on = rows.map(() => null);
    all.forEach(b => press(b, false));
    buttons.classList.remove('is-grid');
    if (judge) words.querySelector('.g-retry').classList.add('is-two');
    buttons.replaceChildren(...rows.map((r, n) => h('div', { class: `g-pair${content.scenes[step][r].label ? ' is-wide' : ''}`, role: 'group', 'aria-label': name(n) }, h('span', { 'aria-hidden': 'true' }, name(n)), ...all.splice(0, content.scenes[step][r].choices.length))));
  }
  function note(i, seg) {
    const { rows, show, judge, bad } = seg.beat.pair, sizes = rows.map(r => content.scenes[step][r].choices.length);
    const n = i < sizes[0] ? 0 : 1, first = n ? sizes[0] : 0, all = pairButtons();
    seg.on[n] = i - first;
    for (let k = 0; k < sizes[n]; k++) press(all[first + k], k === seg.on[n]);
    story.steps[step].update(svg, show(seg.on));
    const full = !seg.on.includes(null), said = full && judge ? judge(seg.on) : '';
    const ok = judge ? said === 'ok' : full && rows.every((r, k) => content.scenes[step][r].correct === seg.on[k]);
    words.querySelector('.g-retry').textContent = judge ? (said === 'bad' ? content.scenes[step][bad].text : '') : full && !ok ? t.wrongRetry : '';
    if (ok) advance();
  }
  const next = go => h('button', { type: 'button', class: 'g-btn', onclick: () => { if (!busy) go(); } }, t.next);
  // several buttons to try: each one shows what happens in the scene, and its own line if it has one
  async function tryOne(i, seg) {
    const { need = seg.choices.length, show, say, play: steps } = seg.beat.each, btn = buttons.children[i];
    const done = seg.done = [...(seg.done || []), i];
    btn.disabled = true;
    btn.classList.add('is-tried');
    if (steps) await play(steps(done, i));
    story.steps[step].update(svg, show(done, i));
    const ref = say?.(i, done.length), end = done.length === need;
    if (ref !== undefined) words.append(h('p', { class: 'g-said' }, ...rowsOf(piece(content.scenes[step], ref))));
    if (!end) return buttons.querySelector('.g-btn:not(:disabled)').focus({ preventScroll: true });
    if (ref !== undefined) { buttons.replaceChildren(next(advance)); return ready(true); }
    await play([[null, 1200]]);   // time to see the last change
    advance();
  }
  async function advance() {
    if (at === segs.length - 1) return open(STEPS.indexOf(step) + 1);
    at += 1;
    clear();
    const { beat } = segs[at], state = stateOf(beat);
    if (beat.quiet) { buttons.replaceChildren(); hintBtn.disabled = true; }
    await play(beat.play);
    hintBtn.disabled = false;
    if (state) story.steps[step].update(svg, state);
    segment(true);
  }
  async function play(list = []) {
    busy = true;
    root.classList.add('is-busy');
    for (const [state, ms] of list) {
      const { update } = story.steps[step];
      if (typeof state === 'function') { await along(ms, u => update(svg, state(u))); continue; }
      if (state) update(svg, state);
      await wait(ms);
    }
    root.classList.remove('is-busy');
    busy = false;
  }

  /** Calls f with 0 → 1 over ms; without motion only the end is shown. */
  const along = (ms, f) => new Promise(done => {
    if (still()) { f(1); return done(); }
    const from = performance.now(), go = now => { const u = Math.min(1, Math.max(0, (now - from) / ms)); f(u); if (u < 1) requestAnimationFrame(go); else done(); };
    go(from);
  });
  /** A scene that moves all the time, until it is left. Without motion: one still moment that shows the same differences. */
  function alive(draw, own) {
    draw(own, 1.3);
    if (still()) return;
    let last = 0;
    const go = now => { if (own !== svg) return; if (now - last > 30) { last = now; draw(own, now / 1000); } requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }

  // the places to press in the scene: real buttons over the picture, so they work with a mouse and with a keyboard
  function arm(tap) {
    const { update } = story.steps[step], keys = Object.keys(tap.at), need = tap.right ? [tap.right] : tap.order || tap.all;
    const done = [], said = [];
    let sel = null;
    wanted = () => tap.right ? need : tap.order ? [need[done.length]] : need.filter(k => !done.includes(k));
    const row = i => content.scenes[step][i];
    hits.forEach(b => b.remove());
    hits = keys.map(k => { const b = h('button', { type: 'button', class: 'g-hit', 'aria-label': tap.names === undefined ? content.names[k] : row(tap.names).choices[keys.indexOf(k)], onclick: () => { if (!busy) press(k, b); } }); b.key = k; b.area = tap.at[k]; return b; });
    view.append(...hits);
    place();
    const go = tap.go === undefined ? null : h('button', { type: 'button', class: 'g-btn', disabled: true, onclick: async () => {
      if (busy || !sel) return;
      const k = sel; sel = null;
      await play([tap.run ? [u => tap.show(done, k, u), tap.run] : [tap.show(done, k, true), 1500]]);
      update(svg, tap.show(done, k));
      finish(k, hits.find(b => b.key === k));
    } }, row(tap.go).choices[0]);
    if (go) buttons.replaceChildren(go);
    function press(k, b) {
      if (tap.right ? k !== tap.right : tap.order && k !== need[done.length]) { words.querySelector('.g-retry').textContent = t.wrongRetry; return; }
      if (go) { sel = k; drop(); for (const x of hits) x.classList.toggle('is-on', x === b); update(svg, tap.show(done, null, false, k)); go.disabled = false; go.focus({ preventScroll: true }); return; }
      finish(k, b);
    }
    const drop = () => said.splice(0).forEach(x => x.remove());   // of a chosen thing only its own result is on the card
    async function finish(k, b) {
      done.push(k);
      if (tap.play) await play(tap.play(done, k));
      if (!go) update(svg, tap.show(done, k));
      const retry = words.querySelector('.g-retry');
      if (retry) retry.textContent = '';
      if (tap.all || (tap.order && !need.slice(done.length).includes(k))) b.remove();
      if (tap.say?.[k] !== undefined) {
        const p = h('p', { class: 'g-said' }, ...rowsOf(piece(content.scenes[step], tap.say[k])));
        if (go) drop();
        said.push(p); (retry || { before: x => words.append(x) }).before(p);
      }
      if (tap.rest) { await play([[null, 900]]); update(svg, tap.rest(done)); }
      const end = done.length === need.length;
      if (go) go.disabled = true;
      if (end && tap.say) buttons.replaceChildren(next(advance));
      while (tooTall() && said.length > 1) said.shift().remove();   // the newest lines stay
      if (!end) return hits.find(x => x.isConnected)?.focus({ preventScroll: true });
      hits.forEach(x => x.remove());
      if (tap.say) return ready(true);
      if (!tap.right) await play([[null, 1000]]);   // time to see the last change
      advance();
    }
  }
  function clock({ from, to, value, show }) {
    const input = h('input', { type: 'range', min: 0, max: 100, value, 'aria-label': content.names.time });
    const tell = () => { const u = input.value / 100; story.steps[step].update(svg, show(u)); input.setAttribute('aria-valuetext', svg.querySelector('.clock-t').textContent); };
    input.addEventListener('input', tell);
    words.append(h('div', { class: 'g-time', dir: 'ltr' }, h('span', {}, from), input, h('span', {}, to)));
    tell();
  }
  // a line to drag from side to side: a real range input over the scene, so the arrow keys move it too
  function slide(drag) {
    range?.remove();
    range = h('input', { type: 'range', class: 'g-range', min: 0, max: 100, value: 50, dir: 'ltr', 'aria-label': content.names.line });
    range.move = () => {
      const m = svg.getScreenCTM(), r = view.getBoundingClientRect();
      story.steps[step].update(svg, drag.show((28 + range.value / 100 * (r.width - 56) + r.left - m.e) / m.a));
    };
    range.addEventListener('input', () => { range.moved = true; range.move(); });
    view.append(range);
    range.move();
  }
  /** Scene units → the place on the screen, never smaller than 44px and never outside the picture. */
  function place() {
    if (!svg) return;
    range?.move();
    if (!hits.length) return;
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
    words.replaceChildren(h('h1', {}, ...rowsOf(head)));
    // the picture the game began with, the two who played it, and what they found out
    view.replaceChildren(
      h('img', { class: 'g-photo', src: site(story.image), alt: '' }),
      h('div', { class: 'g-confetti', 'aria-hidden': 'true' }, Array.from({ length: 44 }, (_, i) => h('i', { style: { left: `${(i * 37 + 11) % 100}%`, animationDelay: `${(i * 53) % 900}ms`, animationDuration: `${2200 + (i * 71) % 1300}ms`, background: ['#4FE0C0', '#FFC45C', '#FF6FA5', '#7CCBFF', '#FFFBF2'][i % 5] } }))),
      h('img', { class: 'g-player', src: asset(story.hero), alt: '' }),
      h('div', { class: 'g-tiles' }, rest.map(x => { const [q, ...a] = sentences(x); return h('p', {}, h('strong', {}, ...spell(q)), ...(a.length ? [' ', ...rowsOf(a.join(' '))] : [])); })),
      h('img', { class: 'g-astronaut', src: asset('astronaut'), alt: '' }));
    buttons.replaceChildren(h('a', { class: 'g-btn', href: backHref }, choices[0]), h('button', { type: 'button', class: 'g-btn is-choice', onclick: () => open(0) }, t.replay));
    ready(focus);
  }

  function showHint() {
    const go = buttons.querySelector('.g-btn');
    if (hits.some(b => b.isConnected) && (!go || go.disabled)) return light(hits.filter(b => wanted().includes(b.key)));
    if (range && !range.moved) return light([range]);
    const seg = segs[at];
    if (seg.beat?.build && buttons.classList.contains('is-build')) {   // what is missing, or else what is too much
      const { need } = seg.beat.build, miss = need.filter(i => !seg.on.includes(i));
      return light((miss.length ? miss : seg.on.filter(i => !need.includes(i))).map(i => buttons.children[i]));
    }
    if (seg.beat?.pair && buttons.querySelector('.g-pair')) return light(seg.beat.pair.rows.map((r, n) => buttons.children[n].querySelectorAll('.g-btn')[seg.beat.pair.hint?.[n] ?? content.scenes[step][r].correct]));
    const quiz = seg.mode === 'quiz' && buttons.children.length === seg.choices.length;
    light(quiz ? [buttons.children[seg.correct]] : [...buttons.children].filter(b => !b.disabled));
  }
  function light(list) {
    for (const b of list) { b.classList.remove('is-lit'); void b.offsetWidth; b.classList.add('is-lit'); }
  }

  open(Math.min(startAt, STEPS.length - 1), false);
}
