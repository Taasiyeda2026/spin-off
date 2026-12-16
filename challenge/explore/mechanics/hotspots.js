// Stage 2 — scan a picture for clues. The clue spots are invisible: the player looks, taps, and discovers.
// Tapping anywhere sends a scanner ping; a ping near a clue reveals it and files a card in the clue tray.
import { h, relPoint, pulse } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const found = new Set();
  const all = [...cfg.spots, ...(cfg.bonus || [])];
  const ratio = cfg.w / cfg.h;
  let misses = 0;

  const img = h('img', { src: api.asset(cfg.image), alt: '', width: cfg.w, height: cfg.h, draggable: 'false', srcset: cfg.imageSmall ? `${api.asset(cfg.imageSmall)} 640w, ${api.asset(cfg.image)} 1280w` : null, sizes: '(max-width: 700px) 100vw, 900px' });
  const layer = h('div', { class: 'spot-layer' });
  const pane = h('div', { class: 'scan-pane', style: { aspectRatio: `${cfg.w} / ${cfg.h}` } }, img, layer, h('div', { class: 'scan-sweep', 'aria-hidden': 'true' }));
  const counter = h('div', { class: 'clue-count', 'aria-live': 'polite' });
  const tray = h('ol', { class: 'clue-tray' });
  const traySlots = cfg.spots.map(() => h('li', { class: 'clue-slot' }, h('span', { class: 'slot-q', 'aria-hidden': 'true' }, '?')));
  tray.append(...traySlots);
  el.append(h('section', { class: 'hot' }, h('div', { class: 'hot-view' }, pane), h('aside', { class: 'hot-side' }, counter, tray)));

  // keyboard / screen reader access: each spot is a real (transparent) button
  for (const sp of all) {
    const b = h('button', {
      type: 'button', class: 'spot-btn', 'aria-label': 'בדיקת אזור בתמונה',
      style: { left: `${sp.x * 100}%`, top: `${sp.y * 100}%`, width: `${sp.r * 200}%`, height: `${sp.r * 200 * ratio}%` },
      onclick: ev => { ev.stopPropagation(); ping(sp.x, sp.y); }
    });
    sp.btn = b;
    layer.append(b);
  }

  pane.addEventListener('click', ev => {
    if (ev.target.closest('.spot-btn')) return;
    const p = relPoint(ev, pane);
    ping(p.x, p.y);
  });

  function ping(x, y) {
    const ring = h('span', { class: 'ping', style: { left: `${x * 100}%`, top: `${y * 100}%` } });
    layer.append(ring);
    setTimeout(() => ring.remove(), 900);
    const hit = all.find(sp => !found.has(sp.id) && Math.hypot(sp.x - x, (sp.y - y) / ratio) <= sp.r);
    if (!hit) {
      const again = all.find(sp => found.has(sp.id) && Math.hypot(sp.x - x, (sp.y - y) / ratio) <= sp.r);
      if (again) { pulse(again.marker, 'pop'); return; }
      misses += 1;
      api.play('tap');
      if (misses % 4 === 0) api.toast('info', cfg.missText, 2200);
      return;
    }
    reveal(hit);
  }

  function reveal(sp) {
    found.add(sp.id);
    misses = 0;
    api.play('find');
    sp.btn.setAttribute('aria-label', sp.title);
    sp.btn.disabled = true;
    const marker = h('span', { class: `spot-mark ${sp.bonus ? '' : ''}`, style: { left: `${sp.x * 100}%`, top: `${sp.y * 100}%` } }, icon(sp.icon));
    sp.marker = marker;
    layer.append(marker);
    const bonus = cfg.bonus?.includes(sp);
    const card = h('div', { class: `clue-card ${bonus ? 'is-bonus' : ''}` }, h('span', { class: 'clue-ico' }, icon(sp.icon)), h('div', {}, h('strong', {}, sp.title), h('p', {}, sp.text)));
    // the card flies from the spot into the tray
    const slot = bonus ? h('li', { class: 'clue-slot is-bonus' }) : traySlots[[...found].filter(id => cfg.spots.some(s => s.id === id)).length - 1];
    if (bonus) tray.append(slot);
    slot.replaceChildren(card);
    slot.classList.add('is-filled');
    const from = marker.getBoundingClientRect(), to = slot.getBoundingClientRect();
    if (to.width && card.animate) {
      card.animate([
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(.3)`, opacity: 0.2 },
        { transform: 'translate(0,0) scale(1)', opacity: 1 }
      ], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    api.toast('good', `${sp.title} — ${sp.text}`, 3800);
    api.resetHints();
    updateCount();
  }

  function core() { return cfg.spots.filter(s => found.has(s.id)).length; }
  function updateCount() {
    const n = core();
    counter.replaceChildren(icon('search'), h('span', {}, `רמזים: ${api.t.found(n, cfg.required)}`));
    if (n >= cfg.required) { api.prompt(cfg.done); api.ready(); }
  }

  api.prompt(cfg.prompt);
  api.coach(pane, 'tap');
  updateCount();

  return {
    hint(level) {
      const next = cfg.spots.find(s => !found.has(s.id));
      if (!next) return { text: 'מצאתם את כל הרמזים. אפשר להמשיך.' };
      if (level === 2) {
        const glow = h('span', { class: 'spot-hint', style: { left: `${next.x * 100}%`, top: `${next.y * 100}%` } });
        layer.append(glow);
        setTimeout(() => glow.remove(), 4000);
        return { text: cfg.hints[1], el: glow };
      }
      return { text: cfg.hints[0] };
    }
  };
}
