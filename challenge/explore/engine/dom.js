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
const SCENES = '.stage :is(.cmp-view, .soil-view, .trade-view, .sim-view, .tx-view, .hall-stage, .row-stage, .rest-stage, .cargo-stage, .ft-trail, .ft-cards, .orbit-map, .brief-screen)';
const READING = '.stage :is(.insight, .trade-result)';
export function keepClear(host, box = () => host) {
  // A feedback card must fit in a genuinely free rectangle. If none exists,
  // render it in the page flow instead of covering the next action.
  const root = host.closest('.app');
  const stage = root?.querySelector('.stage');
  const isToast = host.classList.contains('toast-region');
  let inline = false, raf = 0;
  host.classList.remove('feedback-inline');
  host.classList.add('feedback-positioned');
  host.style.cssText = '';
  if (root && host.parentNode === root) root.append(host);

  const place = () => {
    const el = box();
    if (!el || !host.isConnected || inline) return;
    const width = Math.min(innerWidth - 24, el.offsetWidth + (isToast ? 24 : 0));
    const height = el.offsetHeight;
    if (!width || !height) return;
    const hud = root?.querySelector('.hud')?.getBoundingClientRect().bottom || 0;
    const dock = root?.querySelector('.next-btn:not([hidden])')?.getBoundingClientRect();
    const low = Math.max(8, hud + 8);
    const high = Math.min(innerHeight - 8, dock?.height ? dock.top - 8 : innerHeight - 8);
    const controls = [...document.querySelectorAll(CONTROLS)].filter(c =>
      !c.disabled && !host.contains(c) && !c.closest('[hidden], [inert]'))
      .map(c => c.getBoundingClientRect())
      .filter(r => r.width && r.height && r.bottom > low && r.top < high);
    const otherFeedback = [...document.querySelectorAll('.toast, .discovery:not(.flying)')]
      .filter(c => c !== el && !host.contains(c)).map(c => c.getBoundingClientRect());
    // feedback never covers a result or a conclusion the child reads, and avoids the scene where the screen allows
    const scenes = [...document.querySelectorAll(SCENES)].filter(c => !host.contains(c))
      .map(c => c.getBoundingClientRect()).filter(r => r.width && r.height && r.bottom > low && r.top < high);
    const reading = [...document.querySelectorAll(READING)].filter(c => !host.contains(c))
      .map(c => c.getBoundingClientRect()).filter(r => r.width && r.height && r.bottom > low && r.top < high);
    const hard = controls.concat(otherFeedback, reading);
    const clampX = x => Math.max(8, Math.min(innerWidth - width - 8, x));
    const clampY = y => Math.max(low, Math.min(high - height, y));
    const pick = obstacles => {
      const xs = [...new Set([clampX((innerWidth-width)/2), 8, innerWidth-width-8,
        ...obstacles.flatMap(r => [clampX(r.left-width-8), clampX(r.right+8)])])];
      const ys = [...new Set([clampY(high-height), low, clampY((low+high-height)/2),
        ...obstacles.flatMap(r => [clampY(r.top-height-8), clampY(r.bottom+8)])])];
      let best = null;
      if (high - low >= height) for (const y of ys) for (const x of xs) {
        if (obstacles.some(r => x < r.right+6 && x+width > r.left-6 && y < r.bottom+6 && y+height > r.top-6)) continue;
        const score = Math.abs(x+width/2-innerWidth/2) + .5*Math.abs(y+height-high);
        if (!best || score < best.score) best = { x, y, score };
      }
      return best;
    };
    // first a place clear of the scene too; on a small screen that may not exist, then only controls are avoided
    const best = pick(hard.concat(scenes)) || pick(hard);
    if (best) {
      Object.assign(host.style, { left: best.x+'px', right: 'auto', top: best.y+'px', bottom: 'auto', width: width+'px' });
      return;
    }
    if (!stage) return;
    inline = true;
    host.classList.remove('feedback-positioned');
    host.classList.add('feedback-inline');
    host.style.cssText = '';
    // Place beside the current instructions, not over interactive elements.
    root.insertBefore(host, stage);
    const r = host.getBoundingClientRect();
    if (r.top < low || r.bottom > high) host.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  place();
  const tick = setInterval(schedule, 100);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  return () => { clearInterval(tick); cancelAnimationFrame(raf); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); };
}
