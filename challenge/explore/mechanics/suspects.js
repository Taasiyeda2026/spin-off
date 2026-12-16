// Evidence board: open each day's log, then test one suspect at a time against all days.
// The player judges each suspect (fits all days / doesn't / not enough information) and gets
// feedback that points at the days that decide it.
import { h, svgFrom, pulse, wait } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const opened = new Set();
  const judged = new Map();
  let phase = 'open', active = null;
  const factKeys = Object.keys(cfg.facts);

  const mark = v => v === true ? h('span', { class: 'f f-yes' }, icon('check'), h('i', {}, 'כן'))
    : v === false ? h('span', { class: 'f f-no' }, icon('x'), h('i', {}, 'לא'))
      : h('span', { class: 'f f-unk' }, icon('question'), h('i', {}, 'לא ידוע'));

  const cols = cfg.days.map(d => {
    const cover = h('button', { type: 'button', class: 'log-cover', onclick: () => open(d) }, icon('article'), h('span', {}, 'פתחו יומן'));
    const facts = factKeys.map(k => h('div', { class: 'cell', 'data-key': k }, mark(d.facts[k])));
    const col = h('div', { class: 'day', 'data-day': d.id },
      h('div', { class: 'day-head' }, h('strong', {}, `בוקר ${d.label}`), svgFrom(cfgDay(d.wet)), h('span', { class: `wet wet-${d.wet}` }, cfg.wetLabel[d.wet])),
      h('div', { class: 'day-facts' }, ...facts, cover));
    d.col = col; d.cover = cover;
    return col;
  });
  function cfgDay(w) { return cfg.dayArt(w); }

  const rowLabels = h('div', { class: 'row-labels' }, h('div', { class: 'rl-head' }, 'השביל'), ...factKeys.map(k => h('div', { class: 'rl', 'data-key': k }, icon(k === 'rain' ? 'cloud' : k === 'wash' ? 'bucket' : 'pipe'), h('span', {}, cfg.facts[k]))));
  const board = h('div', { class: 'board' }, rowLabels, ...cols);
  const chips = h('div', { class: 'suspect-row', hidden: true }, ...cfg.suspects.map(su => {
    const b = h('button', { type: 'button', class: 'suspect', 'data-id': su.id, onclick: () => choose(su) }, icon(su.icon), h('span', {}, su.label), h('em', { class: 'stamp' }));
    su.btn = b;
    return b;
  }));
  const verdictBox = h('div', { class: 'verdicts', hidden: true });
  el.append(h('section', { class: 'suspects' }, h('h2', { class: 'step-title' }, cfg.title), h('div', { class: 'board-wrap' }, board), chips, verdictBox));
  api.prompt(cfg.prompt1);

  async function open(d) {
    if (opened.has(d.id)) return;
    opened.add(d.id);
    api.play('tap');
    d.col.classList.add('is-open');
    d.cover.remove();
    if (opened.size === cfg.days.length) {
      await wait(700);
      phase = 'judge';
      chips.hidden = false;
      pulse(chips, 'pop');
      api.prompt(cfg.prompt2);
      api.resetHints();
    }
  }

  function choose(su) {
    if (phase !== 'judge' || judged.has(su.id)) return;
    active = su;
    api.play('tap');
    chips.querySelectorAll('.suspect').forEach(b => b.classList.toggle('is-active', b === su.btn));
    board.dataset.focus = su.key;
    verdictBox.hidden = false;
    verdictBox.replaceChildren(
      h('p', { class: 'v-q' }, icon(su.icon), `${su.label}: מה מראים ארבעת הבקרים?`),
      h('div', { class: 'v-row' }, ...cfg.verdicts.map(v => h('button', { type: 'button', class: 'btn v-btn', onclick: () => judge(su, v.id) }, v.label))));
    pulse(verdictBox, 'pop');
  }

  function judge(su, v) {
    if (v !== su.verdict) {
      api.toast('oops', su.bad, 4200);
      su.focus.forEach(id => pulse(cfg.days.find(d => d.id === id).col, 'glow-hint'));
      return;
    }
    judged.set(su.id, v);
    su.btn.classList.add('is-judged', `v-${v}`);
    su.btn.classList.remove('is-active');
    su.btn.querySelector('.stamp').textContent = cfg.verdicts.find(x => x.id === v).label;
    api.toast('good', su.ok, 5200);
    verdictBox.hidden = true;
    delete board.dataset.focus;
    active = null;
    api.resetHints();
    if (judged.size === cfg.suspects.length) finish();
  }

  function finish() {
    phase = 'end';
    el.querySelector('.suspects').append(h('div', { class: 'insight' }, icon('search'), h('p', {}, cfg.conclusion)));
    api.prompt(cfg.conclusion);
    api.remember(cfg.rememberKey, true);
    api.ready();
  }

  return {
    hint(level) {
      if (phase === 'open') {
        const d = cfg.days.find(x => !opened.has(x.id));
        return { text: 'לחצו ״פתחו יומן״ בכל אחד מארבעת הבקרים.', el: d?.cover };
      }
      if (!active) {
        const su = cfg.suspects.find(x => !judged.has(x.id));
        return { text: 'בחרו חשוד אחד מהשורה.', el: su?.btn };
      }
      if (level === 2) return { text: cfg.hints[1], el: rowLabels.querySelector(`[data-key="${active.key}"]`) };
      return { text: cfg.hints[0] };
    }
  };
}
