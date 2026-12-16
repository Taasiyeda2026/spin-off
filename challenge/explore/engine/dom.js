// Small DOM helpers shared by the engine and every mechanic. No dependencies.
const SVG_NS = 'http://www.w3.org/2000/svg';

/** h('div', {class:'x', onclick:fn}, child, 'text') — builds an element; text is never parsed as HTML. */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  setAttrs(el, attrs);
  append(el, children);
  return el;
}

/** s('circle', {...}) — the same for SVG elements. */
export function s(tag, attrs, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  setAttrs(el, attrs);
  append(el, children);
  return el;
}

function setAttrs(el, attrs) {
  if (!attrs) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === undefined || c === null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Parse a trusted SVG markup string that ships with the code (art modules), never user data. */
export function svgFrom(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export const wait = ms => new Promise(r => setTimeout(r, reducedMotion() ? Math.min(ms, 60) : ms));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Point of a pointer event in the coordinate space of an element, as fractions 0..1. */
export function relPoint(ev, el) {
  const r = el.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height };
}

/** Restart a CSS animation class on an element. */
export function pulse(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// Feedback must never hide a control the child needs next. keepClear() moves a fixed element
// (a toast or a discovery card) between a few spots and keeps the one that covers no control;
// it checks again while the element is on screen, since the page scrolls and controls appear.
const CONTROLS = 'button, a[href], input, select, textarea, [role=button], .scene-hit';
export function coveredArea(box, skip) {
  let area = 0;
  for (const c of document.querySelectorAll(CONTROLS)) {
    if (c.disabled || skip.contains(c) || c.closest('[hidden], [inert]')) continue;
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
    const w = Math.min(box.right, r.right) - Math.max(box.left, r.left), hh = Math.min(box.bottom, r.bottom) - Math.max(box.top, r.top);
    if (w > 0 && hh > 0) area += w * hh;
  }
  return area;
}
export function keepClear(host, box = () => host) {
  const spot = s => {
    host.style.top = s.top != null ? `${s.top}px` : s.bottom != null ? 'auto' : '';
    host.style.bottom = s.bottom != null ? `${s.bottom}px` : s.top != null ? 'auto' : '';
    host.classList.toggle('placed', s.top != null || s.bottom != null);
  };
  const place = () => {
    const b = box();
    if (!b || !host.isConnected) return;
    const hud = document.querySelector('.hud')?.getBoundingClientRect().bottom || 0;
    const dock = document.querySelector('.dock .next-btn:not([hidden])')?.getBoundingClientRect();
    const hgt = b.getBoundingClientRect().height;
    const spots = [{}, { top: hud + 8 }, { top: Math.max(hud + 8, (innerHeight - hgt) / 2) }, { bottom: dock && dock.height ? innerHeight - dock.top + 8 : 16 }];
    let best = null;
    for (const s of spots) {
      spot(s);
      const a = coveredArea(b.getBoundingClientRect(), host);
      if (!best || a < best.a) best = { s, a };
      if (!a) break;
    }
    spot(best.s);
  };
  place();
  const tick = setInterval(place, 300);
  addEventListener('scroll', place, { passive: true });
  return () => { clearInterval(tick); removeEventListener('scroll', place); };
}
