// "מרגישים או מודדים?" (a drink on a hike, act 1). The player touches both bottles: one feels warm,
// one cool. Then Adam's hand rests on the sunny rock, and the same bottles both feel cool. The bottles
// did not change, the hand did. A thermometer shows the same difference all along.
import { h, svgFrom, wait, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  let phase = 'feel1', alive = true, hot = false;
  const felt = new Set();
  const svg = svgFrom(cfg.scene('rest'));
  const vb = svg.viewBox.baseVal;
  const hits = h('div', { class: 'rest-hits' });
  const measure = h('button', { type: 'button', class: 'btn btn-primary rest-measure', hidden: true, onclick: () => doMeasure() }, icon('thermo'), cfg.measureLabel);
  const out = h('div', { class: 'trade-out', 'aria-live': 'polite' });
  el.append(h('section', { class: 'touch' }, h('h2', { class: 'step-title' }, cfg.title), h('div', { class: 'rest-stage' }, svg, hits), h('div', { class: 'row' }, measure), out));
  api.prompt(cfg.prompt1);

  const mk = (key, [x, y, w, hh], label) => {
    const b = h('button', { type: 'button', class: 'scene-hit', 'data-k': key, 'aria-label': label,
      style: { left: `${x / vb.width * 100}%`, top: `${y / vb.height * 100}%`, width: `${w / vb.width * 100}%`, height: `${hh / vb.height * 100}%` },
      onclick: () => tap(key, b) });
    hits.append(b);
    return b;
  };
  const bA = mk('a', cfg.areas.a, cfg.labels.a), bB = mk('b', cfg.areas.b, cfg.labels.b);
  const bRock = mk('rock', cfg.areas.rock, cfg.labels.rock);
  bRock.hidden = true;
  api.coach(bA, 'tap');

  function feel(key, word, kind) {
    const bub = svg.querySelector(`.bubble-${key}`);
    bub.querySelector('text').textContent = word;
    bub.setAttribute('class', `bubble bubble-${key} on ${kind}`);
    svg.querySelector(`.feel-${key}`).setAttribute('class', `feel feel-${key} on ${kind}`);
    pulse(bub, 'pop');
  }

  async function tap(key, btn) {
    if (phase === 'feel1' && key !== 'rock') {
      felt.add(key);
      api.play('tap');
      feel(key, cfg.feel1[key].word, cfg.feel1[key].kind);
      api.toast('info', cfg.feel1[key].msg, 2400);
      if (felt.size === 2) {
        phase = 'wait';
        await wait(1800);
        if (!alive) return;
        phase = 'rock';
        if (matchMedia('(min-width: 961px)').matches) { bA.disabled = true; bB.disabled = true; }
        bRock.hidden = false;
        svg.classList.add('show-rock');
        api.prompt(cfg.prompt2);
        api.coach(bRock, 'tap');
      }
      return;
    }
    if (phase === 'rock' && key === 'rock') {
      phase = 'feel2';
      hot = true;
      felt.clear();
      svg.classList.add('hand-hot');
      if (matchMedia('(min-width: 961px)').matches) { bRock.hidden = true; bA.disabled = false; bB.disabled = false; }
      api.play('find');
      api.toast('info', cfg.handMsg, 2600);
      ['a', 'b'].forEach(k => { svg.querySelector(`.bubble-${k}`).setAttribute('class', `bubble bubble-${k}`); svg.querySelector(`.feel-${k}`).setAttribute('class', `feel feel-${k}`); });
      api.prompt(cfg.prompt3);
      api.coach(bA, 'tap');
      return;
    }
    if (phase === 'feel2' && key !== 'rock') {
      // one touch is enough: the hot hand feels both bottles as cool, the touched one first
      api.play('oops');
      const other = key === 'a' ? 'b' : 'a';
      feel(key, cfg.feel2[key].word, cfg.feel2[key].kind);
      phase = 'wait';
      await wait(500);
      if (!alive) return;
      feel(other, cfg.feel2[other].word, cfg.feel2[other].kind);
      api.toast('hint', cfg.surprise, 3600);
      await wait(1600);
      if (!alive) return;
      phase = 'measure';
      if (matchMedia('(min-width: 961px)').matches) { bA.disabled = true; bB.disabled = true; }
      measure.hidden = false;
      api.prompt(cfg.prompt4);
      api.coach(measure, 'tap');
    }
  }

  async function doMeasure() {
    if (phase !== 'measure') return;
    phase = 'done';
    measure.disabled = true;
    api.play('stage');
    svg.classList.add('measured');
    if (matchMedia('(min-width: 961px)').matches) {
      svg.classList.remove('show-rock', 'hand-hot');
      bA.disabled = true; bB.disabled = true;
    }
    for (const k of ['a', 'b']) {
      const t = cfg.temps[k];
      const fill = svg.querySelector(`.therm-${k} .th-fill`);
      const top = 196 - (t - 10) / 25 * 180;
      fill.setAttribute('y', top.toFixed(0)); fill.setAttribute('height', (196 - top).toFixed(0));
      svg.querySelector(`.therm-${k} .th-text`).textContent = `${t}°`;
    }
    await wait(1700);
    if (!alive) return;
    out.replaceChildren(h('div', { class: 'insight' }, icon('thermo'), h('p', {}, cfg.conclusion)));
    pulse(out, 'pop');
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    if (cfg.discovery) api.discover(cfg.discovery);
    api.ready();
  }

  return {
    // the first hint asks a question (cfg.think), the second says what to do and lights the target
    hint(level) {
      const i = phase === 'rock' ? 1 : phase === 'measure' ? 2 : 0;
      if (level === 1 && cfg.think?.[i]) return { text: cfg.think[i] };
      const el = i === 1 ? bRock : i === 2 ? measure : felt.has('a') ? bB : bA;
      return { text: cfg.hints[i], el: level === 2 ? el : null };
    },
    destroy() { alive = false; }
  };
}
