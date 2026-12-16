// Move items to targets by tap-then-tap, by drag (mouse or touch), or by keyboard (Enter/Space).
// Drag is never required: every drop can be done with two taps.
import { pulse } from './dom.js';

export function pickDrop({ items, targets, onDrop, onPick }) {
  let picked = null;
  let drag = null;

  const select = item => {
    if (picked === item) { clear(); return; }
    clear();
    picked = item;
    item.classList.add('is-picked');
    item.setAttribute('aria-pressed', 'true');
    targets.forEach(t => t.classList.add('is-ready'));
    onPick?.(item);
  };
  const clear = () => {
    picked?.classList.remove('is-picked');
    picked?.setAttribute('aria-pressed', 'false');
    picked = null;
    targets.forEach(t => t.classList.remove('is-ready', 'is-over'));
  };
  const drop = target => {
    if (!picked) { pulse(target, 'nudge'); return; }
    const item = picked;
    clear();
    onDrop(item, target);
  };

  for (const item of items) {
    item.setAttribute('aria-pressed', 'false');
    item.addEventListener('click', () => { if (!item.disabled) select(item); });
    item.addEventListener('pointerdown', ev => {
      if (item.disabled || ev.button > 0) return;
      drag = { item, x: ev.clientX, y: ev.clientY, moved: false, ghost: null, id: ev.pointerId };
    });
  }
  for (const t of targets) t.addEventListener('click', () => drop(t));

  const move = ev => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 10) return;
    if (!drag.moved) {
      drag.moved = true;
      select(drag.item);
      const r = drag.item.getBoundingClientRect();
      drag.ghost = drag.item.cloneNode(true);
      drag.ghost.classList.add('drag-ghost');
      Object.assign(drag.ghost.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' });
      drag.ox = ev.clientX - r.left; drag.oy = ev.clientY - r.top;
      document.body.append(drag.ghost);
    }
    ev.preventDefault();
    drag.ghost.style.left = ev.clientX - drag.ox + 'px';
    drag.ghost.style.top = ev.clientY - drag.oy + 'px';
    const over = hit(ev);
    targets.forEach(t => t.classList.toggle('is-over', t === over));
  };
  const hit = ev => {
    drag.ghost.style.display = 'none';
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    drag.ghost.style.display = '';
    return targets.find(t => t.contains(el)) || null;
  };
  const up = ev => {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.moved) return; // a plain tap: the click handler selects
    const over = (() => { d.ghost.style.display = 'none'; const el = document.elementFromPoint(ev.clientX, ev.clientY); return targets.find(t => t.contains(el)); })();
    d.ghost.remove();
    // swallow the click that follows a drag
    d.item.addEventListener('click', e => e.stopImmediatePropagation(), { capture: true, once: true });
    if (over) drop(over); else clear();
  };
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  return {
    clear,
    destroy() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      drag?.ghost?.remove();
    }
  };
}
