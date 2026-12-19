// Mission runner: six stages, each made of steps; every step is one mechanic.
// State lives only in this object, in memory. Restart replaces it; leaving the page drops it.
import { h, wait, pulse, keepClear } from './dom.js';
import { STRINGS } from './strings.js';
import { createToaster, SLOT_MQ, play, setSound, isSoundOn } from './feedback.js';
import { MECHANICS } from './registry.js';
import { icon as iconFrom } from './icons.js';

const ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor"/><path class="wave" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const icon = name => { const t = document.createElement('template'); t.innerHTML = ICON[name]; return t.content.firstChild; };

export function runMission(mission, { root, lang, startAt = 0 }) {
  const t = STRINGS[lang] || STRINGS.he;
  const stageNames = mission.stageNames || t.stages;
  // Missions brought to the reference standard opt into the master game's 75% scene / 25% rail layout.
  root.classList.toggle('ref-layout', mission.layout === 'ref');
  const desktop = () => matchMedia('(min-width: 961px)').matches;
  let state, current = null, hintLevel = 0, busy = false, curHost = null, curStep = null, coached = false;

  // ---------- frame ----------
  const backLink = h('a', { class: 'hud-btn hud-back', href: mission.article, 'aria-label': t.backToArticle }, icon('back'), h('span', {}, t.backToArticle));
  const dots = stageNames.map((name, i) => h('li', { class: 'dot', 'data-i': i }, h('span', { class: 'dot-n' }, i + 1), h('span', { class: 'dot-label' }, name)));
  const progress = h('ol', { class: 'hud-progress', 'aria-label': t.progress }, dots);
  const hintBtn = h('button', { class: 'hud-btn hud-hint', type: 'button', 'aria-label': t.hint, onclick: () => giveHint() }, icon('hint'), h('span', {}, t.hint), h('span', { class: 'hint-pips', 'aria-hidden': 'true' }, h('i'), h('i')));
  const soundBtn = h('button', { class: 'hud-btn hud-icon', type: 'button', 'aria-pressed': 'true', 'aria-label': t.soundOn, onclick: () => {
    setSound(!isSoundOn());
    soundBtn.setAttribute('aria-pressed', String(isSoundOn()));
    soundBtn.setAttribute('aria-label', isSoundOn() ? t.soundOn : t.soundOff);
    soundBtn.classList.toggle('is-off', !isSoundOn());
  } }, icon('sound'));
  const restartBtn = h('button', { class: 'hud-btn hud-icon', type: 'button', 'aria-label': t.restart, title: t.restart, onclick: () => askRestart() }, icon('restart'));
  const caseCount = h('span', { class: 'case-n' }, '0');
  const caseBtn = h('div', { class: 'hud-case', role: 'status', 'aria-label': t.caseFile }, iconFrom('case'), caseCount);
  const title = h('div', { class: 'hud-title' }, h('span', { class: 'hud-domain' }, mission.domainName), h('strong', {}, mission.title));
  const hud = h('header', { class: 'hud' }, h('div', { class: 'hud-row' }, backLink, title, h('div', { class: 'hud-tools' }, caseBtn, hintBtn, soundBtn, restartBtn)), progress);

  const promptText = h('p', { class: 'prompt-text', id: 'prompt-text' });
  const promptStage = h('span', { class: 'prompt-stage' });
  const goalText = h('p', { class: 'prompt-goal', hidden: true });
  // feedback slot: toasts and discoveries appear here, in the task bar, never over the game (desktop)
  const fbSlot = h('div', { class: 'fb-slot' });
  const prompt = h('div', { class: 'prompt', 'aria-live': 'polite' }, promptStage, h('div', { class: 'prompt-body' }, promptText, goalText), fbSlot);
  const stageEl = h('main', { class: 'stage', id: 'stage', 'aria-describedby': 'prompt-text' });
  const nextBtn = h('button', { class: 'next-btn', type: 'button', hidden: true, onclick: () => advance() }, h('span', {}, t.next), icon('back'));
  const dock = h('div', { class: 'dock' }, nextBtn);
  const warp = h('div', { class: 'warp', 'aria-hidden': 'true' }, h('div', { class: 'warp-card' }, h('span', { class: 'warp-n' }), h('strong', { class: 'warp-name' })));
  const dialog = h('div', { class: 'dialog-back', hidden: true },
    h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-t' },
      h('p', { id: 'dlg-t' }, t.restartAsk),
      h('div', { class: 'dialog-row' },
        h('button', { type: 'button', class: 'btn btn-primary', onclick: () => { closeDialog(); restart(); } }, t.yes),
        h('button', { type: 'button', class: 'btn', onclick: () => closeDialog() }, t.no))));
  root.replaceChildren(hud, prompt, stageEl, dock, warp, dialog);
  const toast = createToaster(root, fbSlot, { closeLabel: t.close });

  // Keep responsive scenes within the actual remaining viewport; no scroll lock.
  // --bars: the sticky header and task bar; --stage-room: the height left for the scene below them,
  // above the dock that holds the next button.
  // On a desktop the room is measured, not assumed: the screen height less the header, the task bar, the step title
  // and the dock that is always kept for the next button, so the button is never pushed off the screen.
  function fitViewport() {
    const desk = matchMedia('(min-width: 961px)').matches;
    const bars = matchMedia(SLOT_MQ).matches ? hud.offsetHeight + prompt.offsetHeight + 10 : hud.offsetHeight;
    root.style.setProperty('--hud-h', hud.offsetHeight + 'px');
    root.style.setProperty('--bars', bars + 'px');
    if (desk) {
      const title = stageEl.querySelector('.step-title');
      const titleH = title ? title.offsetHeight + 8 : 0;
      const top = stageEl.offsetTop;
      root.style.setProperty('--stage-room', Math.max(0, window.innerHeight - top - titleH - dock.offsetHeight - 8) + 'px');
    }
    else {
      const top = stageEl.getBoundingClientRect().top + window.scrollY;
      const reserve = nextBtn.hidden ? 12 : 86;
      root.style.setProperty('--stage-room', Math.max(160, window.innerHeight - top - reserve) + 'px');
    }
  }
  const layoutObserver = new ResizeObserver(fitViewport);
  layoutObserver.observe(hud);
  layoutObserver.observe(prompt);
  layoutObserver.observe(dock);
  window.addEventListener('resize', fitViewport, { passive: true });
  fitViewport();


  // ---------- flow ----------
  const steps = [];
  mission.stages.forEach((st, si) => st.steps.forEach((step, k) => steps.push({ ...step, stage: si, first: k === 0 })));

  function restart() {
    coached = false;
    state = { index: -1, found: {}, done: new Set(), discoveries: [] };
    caseCount.textContent = '0';
    // a link to one stage (#id/3, used by the focused tests of wrong tries) opens there once; a restart starts over
    const at = startAt > 0 ? steps.findIndex(x => x.stage === startAt) : -1;
    startAt = 0;
    if (at > 0) { state.index = at - 1; for (let si = 0; si < steps[at].stage; si++) state.done.add(si); }
    advance(true);
  }

  async function advance(initial) {
    if (busy) return;
    busy = true;
    nextBtn.hidden = true;
    const prev = steps[state.index];
    if (prev) state.done.add(prev.stage);
    current?.destroy?.();
    current = null;
    state.index += 1;
    const step = steps[state.index];
    if (!step) { busy = false; return; }
    if (step.first && !initial) await stageWarp(step.stage);
    else if (step.first && initial) stageWarpQuick(step.stage);
    mount(step);
    busy = false;
  }

  function stageWarpQuick(si) { markProgress(si); }
  async function stageWarp(si) {
    markProgress(si);
    warp.querySelector('.warp-n').textContent = t.stageOf(si + 1, stageNames.length);
    warp.querySelector('.warp-name').textContent = stageNames[si];
    warp.classList.add('on');
    play('stage');
    await wait(1150);
    warp.classList.remove('on');
  }

  function markProgress(si) {
    dots.forEach((d, i) => {
      d.classList.toggle('is-done', i < si);
      d.classList.toggle('is-now', i === si);
      if (i === si) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    promptStage.textContent = stageNames[si];
  }

  function mount(step) {
    hintLevel = 0;
    renderPips();
    pending.splice(0).forEach(f => f(false));   // discoveries still on screen are filed
    toast.clear();
    stageEl.replaceChildren();
    stageEl.className = `stage stage-${step.mechanic}`;
    const host = h('div', { class: 'step enter' });
    curHost = host; curStep = step;
    stageEl.append(host);
    stageEl.scrollTop = 0;
    window.scrollTo({ top: 0 });
    let firstPrompt = true;
    const mech = MECHANICS[step.mechanic];
    const api = {
      lang, t, mission, state,
      // the task bar gives the instruction; when a step's conclusion is already on screen, it is not repeated there
      prompt: text => {
        const shown = [...stageEl.querySelectorAll('.insight')].some(n => n.textContent.trim().includes(String(text).trim()));
        const instruction = shown ? t.readConclusion : text;
        const changed = firstPrompt || promptText.textContent !== instruction;
        promptText.textContent = instruction;
        if (desktop()) {
          if (changed) pulse(prompt, 'task-attention');
        } else pulse(prompt, 'prompt-in');
        firstPrompt = false;
        fitViewport();
      },
      toast, play,
      ready: label => {
        nextBtn.querySelector('span').textContent = label || t.next; nextBtn.hidden = false; pulse(nextBtn, 'pop');
        // the conclusion is not left under the next button (a phone scrolls it into view above the button)
        const last = [...stageEl.querySelectorAll('.insight, .disc-inline')].pop();   // a discovery under it too
        if (last && !desktop()) requestAnimationFrame(() => last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
      },
      unready: () => { nextBtn.hidden = true; },
      done: () => advance(),
      resetHints: () => { hintLevel = 0; renderPips(); },
      highlight: el => { if (el) { if (!desktop()) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); pulse(el, 'glow-hint'); } },
      remember: (k, v) => { state.found[k] = v; },
      restart: () => restart(),
      asset: p => new URL(`../${p}`, import.meta.url).href,
      coach: (el, kind = 'tap') => coach(host, el, kind),
      discover: d => discover(d)
    };
    const goal = step.config?.goal;
    goalText.hidden = !goal;
    goalText.replaceChildren(...(goal ? [h('b', {}, t.why), ' ', goal] : []));
    current = mech.mount(host, step.config || {}, api);
    // the scene column follows the scene's own proportions, so it fills the room without stretching
    const art = host.querySelector(':is(.cmp-view, .soil-view, .hall-stage, .row-stage, .rest-stage, .trade-view, .sim-view) svg[viewBox]');
    const vb = art?.viewBox?.baseVal;
    if (vb?.width && vb.height) stageEl.style.setProperty('--ar', (vb.width / vb.height).toFixed(3)); else stageEl.style.removeProperty('--ar');
    fitViewport();
  }

  // a ghost hand shows the gesture once; it disappears at the first touch
  // the hand shows only the very first action of the mission (and the briefing's start button): after that,
  // the child finds the next control by reading, which is part of the inquiry
  function coach(host, el, kind) {
    if (!el || desktop()) return;
    if (curStep?.stage > 0) { if (coached) return; coached = true; }
    const hand = h('span', { class: `coach coach-${kind}`, 'aria-hidden': 'true' }, h('span', { class: 'coach-ring' }), iconFrom('hand'));
    el.classList.add('has-coach');
    el.append(hand);
    // on a small screen the toast may cover a low control: bring it to the middle
    const r = el.getBoundingClientRect();
    const safeBottom = innerHeight - (matchMedia('(max-width: 640px)').matches ? 170 : nextBtn.hidden ? 12 : 86);
    if (r.bottom > safeBottom || r.top < hud.getBoundingClientRect().bottom) {
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'center', behavior: quiet ? 'auto' : 'smooth' });
    }
    const off = () => { hand.remove(); el.classList.remove('has-coach'); host.removeEventListener('pointerdown', off, true); host.removeEventListener('keydown', off, true); };
    host.addEventListener('pointerdown', off, true);
    host.addEventListener('keydown', off, true);
  }

  // a discovery appears in the step itself, under the result and the conclusion it comes from, so it covers
  // nothing and cannot be missed; "הבנתי" files it in the investigation file (so does the next button)
  function discover(d) {
    if (state.discoveries.some(x => x.id === d.id)) return;
    state.discoveries.push(d);
    let filed = false;
    const file = animate => {
      if (filed) return; filed = true;
      if (!animate || !card.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) { card.remove(); caseCount.textContent = String(state.discoveries.length); pulse(caseBtn, 'pop'); return; }
      const r = card.getBoundingClientRect();
      card.inert = true;   // on its way to the file: nothing to press
      card.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;transform:none`;
      root.append(card);
      fly(card);
    };
    const card = h('div', { class: 'discovery disc-inline' },
      h('span', { class: 'disc-ico' }, iconFrom(d.icon)), h('div', {}, h('small', {}, t.newDiscovery), h('strong', {}, d.text)),
      h('button', { type: 'button', class: 'disc-ok', onclick: () => file(true) }, t.gotIt));
    play('find');
    const box = curHost?.querySelector('.tx-after:not([hidden]), .trade-out') || null;
    if (box) {
      box.append(card);
      pending.push(file);
      if (!desktop()) requestAnimationFrame(() => card.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
    } else {
      card.classList.remove('disc-inline');
      toast.hold(card, how => file(how !== 'cleared'));
    }
  }
  const pending = [];
  function fly(card, after) {
    card.classList.add('flying');
    const to = caseBtn.getBoundingClientRect(), from = card.getBoundingClientRect();
    const anim = card.animate?.([{ transform: 'none', opacity: 1 }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top - from.top}px) scale(.12)`, opacity: .2 }], { duration: 700, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' });
    const done = () => { card.remove(); caseCount.textContent = String(state.discoveries.length); pulse(caseBtn, 'pop'); after?.(); };
    if (anim) anim.onfinish = done; else done();
  }

  function renderPips() {
    hintBtn.querySelectorAll('.hint-pips i').forEach((p, i) => p.classList.toggle('used', i < hintLevel));
  }
  function giveHint() {
    if (!current?.hint) return;
    if (hintLevel >= 2) { toast('info', t.noMoreHints); return; }
    hintLevel += 1;
    renderPips();
    const hnt = current.hint(hintLevel);
    if (!hnt) return;
    toast('hint', hnt.text, 0, { hold: 'stage' });
    if (hintLevel === 2) api0().highlight(hnt.el);
  }
  const api0 = () => ({ highlight: el => { if (el) { if (!desktop()) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); pulse(el, 'glow-hint'); } } });

  let lastFocus = null;
  function askRestart() { lastFocus = document.activeElement; dialog.hidden = false; dialog.querySelector('.btn-primary').focus(); }
  function closeDialog() { dialog.hidden = true; lastFocus?.focus?.(); }
  dialog.addEventListener('keydown', e => { if (e.key === 'Escape') closeDialog(); });

  restart();
}

