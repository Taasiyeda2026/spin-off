// Cross-section lab: place a water source (under the ground or on it), watch where the water goes,
// and compare the stain it makes with the stain that was observed.
// The mission supplies the drawing and a simple terrain model: surface(x), clayDepth, emerge(x), spot.
import { h, s, svgFrom, wait, reducedMotion } from '../engine/dom.js';
import { icon } from '../engine/icons.js';

export function mount(el, cfg, api) {
  const M = cfg.model;
  let phase = 'center', running = false, alive = true;
  const matches = [];
  const need = cfg.need || 2;
  const tried = new Set();

  const svg = svgFrom(cfg.scene('soil'));
  const wetL = svg.querySelector('.wet-layer'), waterL = svg.querySelector('.water-layer'), marksL = svg.querySelector('.marks-layer');
  const stage = h('div', { class: 'soil-view' }, svg);
  const tools = h('div', { class: 'soil-tools', hidden: true },
    ...(cfg.surface || []).map(src => h('button', { type: 'button', class: 'tool-btn', 'data-id': src.id, onclick: () => surfaceRun(src) }, icon(src.icon), h('span', {}, src.label))));
  const status = h('div', { class: 'soil-status' });
  const log = h('ol', { class: 'soil-log', 'aria-label': 'ניסיונות' });
  el.append(h('section', { class: 'soil-lab' }, h('h2', { class: 'step-title' }, cfg.title), stage, tools, h('div', { class: 'soil-foot' }, status, log)));

  const spotC = (M.spot.x0 + M.spot.x1) / 2;
  const clayY = x => M.surface(x) + M.clayDepth;
  api.prompt(cfg.prompt1);
  setStatus('leak');
  api.coach(stage, 'tap');

  function setStatus(kind) {
    const txt = phase === 'center' ? 'הניסוי של סהר' : phase === 'find' ? `נמצאו ${Math.min(matches.length, need)} מתוך ${need}` : `נוסו ${tried.size} מתוך 2 דרכים`;
    status.replaceChildren(icon(kind === 'leak' ? 'drop' : 'cloud'), h('span', {}, txt));
  }

  // pointer → svg coordinates
  const toSvg = ev => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  svg.addEventListener('click', ev => {
    if (running || phase === 'surface' || phase === 'end') return;
    const { x, y } = toSvg(ev);
    if (x < 10 || x > 990 || y < M.surface(x) + 6 || y > 505) {
      api.toast('info', 'געו בתוך האדמה — מתחת לפני השטח.', 2200);
      return;
    }
    if (phase === 'center' && (x < M.spot.x0 - 30 || x > M.spot.x1 + 30)) {
      api.toast('info', 'סהר הצביע על מרכז הכתם. געו באדמה שמתחת לקו הצהוב.', 2600);
      return;
    }
    leakRun(x, Math.min(y, clayY(x) - 6));
  });
  // keyboard: arrow keys move a cursor, Enter places the leak
  let kx = 420;
  const cursor = s('g', { class: 'k-cursor', opacity: 0 }, s('circle', { r: 14, fill: 'none', stroke: '#ffd36b', 'stroke-width': 3 }));
  marksL.append(cursor);
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', ev => {
    if (running || phase === 'surface' || phase === 'end') return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { kx = Math.max(20, Math.min(980, kx + (ev.key === 'ArrowRight' ? 30 : -30))); ev.preventDefault(); }
    else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      if (phase === 'center' && (kx < M.spot.x0 || kx > M.spot.x1)) kx = spotC;
      leakRun(kx, clayY(kx) - 20);
      return;
    } else return;
    cursor.setAttribute('opacity', 1);
    cursor.setAttribute('transform', `translate(${kx} ${clayY(kx) - 20})`);
  });

  function leakMarker(x, y, cls = '') {
    const g = s('g', { class: `leak-mark ${cls}`, transform: `translate(${x} ${y})` },
      s('circle', { r: 19, fill: '#0a2340', stroke: '#6cc8ff', 'stroke-width': 4 }),
      s('path', { d: 'M0 -10c-4 6-7 9-7 12a7 7 0 0 0 14 0C7 -1 4 -4 0 -10Z', fill: '#6cc8ff' }));
    marksL.append(g);
    return g;
  }

  async function animateAlong(points, count = 14, color = '#6cc8ff') {
    points = points.filter((pt, i) => i === 0 || Math.hypot(pt[0] - points[i - 1][0], pt[1] - points[i - 1][1]) > 0.5);
    if (points.length < 2) points = [points[0], [points[0][0], points[0][1] + 1]];
    const segs = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) { const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]); segs.push(d); total += d; }
    const at = t => {
      let d = t * total;
      for (let i = 0; i < segs.length; i++) {
        if (d <= segs[i]) { const f = d / segs[i]; return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f]; }
        d -= segs[i];
      }
      return points[points.length - 1];
    };
    // the wet trace stays, so the route remains visible
    const trace = s('polyline', { points: points.map(p => p.join(',')).join(' '), fill: 'none', stroke: color, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0, class: 'wet-trace' });
    // a moving dashed line on the trace shows which way the water went
    const flow = s('polyline', { points: trace.getAttribute('points'), fill: 'none', stroke: '#dff4ff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '7 11', opacity: 0, class: 'flow-dash' });
    wetL.append(trace, flow);
    const drops = Array.from({ length: count }, () => s('circle', { r: 6, fill: color, opacity: 0.95 }));
    waterL.append(...drops);
    const dur = reducedMotion() ? 200 : Math.max(1500, total * 2.6);
    const t0 = performance.now();
    api.play('water');
    await new Promise(res => {
      const tick = now => {
        if (!alive) return res();
        const k = (now - t0) / dur;
        drops.forEach((d, i) => {
          const t = Math.min(1, Math.max(0, k * 1.35 - i * 0.025));
          const [x, y] = at(t);
          d.setAttribute('cx', x); d.setAttribute('cy', y);
          d.setAttribute('opacity', t >= 1 ? 0 : 0.95);
        });
        trace.setAttribute('opacity', Math.min(0.6, k * 0.8));
        flow.setAttribute('opacity', Math.min(0.9, k));
        if (k < 1.4) requestAnimationFrame(tick); else res();
      };
      requestAnimationFrame(tick);
    });
    drops.forEach(d => d.remove());
    return trace;
  }

  function stain(cx, width = 120, cls = '') {
    const y = M.surface(cx) - 6;
    const g = s('g', { class: `stain ${cls}` },
      s('ellipse', { cx, cy: y + 2, rx: width / 2, ry: 9, fill: '#2b6aa0', opacity: 0.85 }),
      s('ellipse', { cx: cx - width * 0.12, cy: y, rx: width * 0.22, ry: 2.5, fill: '#cfeaff', opacity: 0.7 }));
    wetL.append(g);
    if (g.animate && !reducedMotion()) g.animate([{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 650, easing: 'ease-out' });
    return g;
  }

  async function leakRun(x, y) {
    running = true;
    api.play('tap');
    const mark = leakMarker(x, y);
    const cy = clayY(x) - 6;
    const ex = M.emerge(x);
    const route = [[x, y], [x, Math.max(y, cy)]];
    for (let xx = x + 20; xx < ex; xx += 20) route.push([xx, clayY(xx) - 6]);
    route.push([ex, clayY(ex) - 6], [ex, M.surface(ex) - 4]);
    await animateAlong(route);
    if (!alive) return;
    const ok = Math.abs(ex - spotC) <= 50;
    stain(ex, 110, ok ? 'is-match' : 'is-miss');
    addLog(ok, 'נזילה באדמה');
    if (phase === 'center') {
      api.toast('oops', cfg.wrongPlace, 4200);
      mark.classList.add('is-sahar');
      await wait(1500);
      phase = 'find';
      api.prompt(cfg.prompt2);
      api.resetHints();
      setStatus('leak');
    } else if (phase === 'find') {
      if (!ok) { api.toast('oops', cfg.nomatch, 3000); }
      else {
        const distinct = matches.every(m => Math.abs(m - x) >= 110);
        if (distinct) matches.push(x);
        mark.classList.add('is-good');
        if (matches.length >= need) {
          api.remember(cfg.rememberKey, true);
          setStatus('leak');
          if (cfg.surface) {
            api.toast('good', cfg.twoFound, 6500);
            await wait(2400);
            phase = 'surface';
            tools.hidden = false;
            api.prompt(cfg.prompt3);
            api.resetHints();
            setStatus('surface');
          } else {
            phase = 'end';
            api.toast('good', cfg.match, 4200);
            await wait(1600);
            finishInsight();
          }
        } else {
          api.toast('good', matches.length === 1 && distinct ? cfg.match + ' נסו למצוא מקום נוסף, רחוק מהראשון.' : cfg.matchAgain, 4200);
          setStatus('leak');
        }
      }
    }
    running = false;
  }

  async function surfaceRun(src) {
    if (running) return;
    running = true;
    tools.querySelectorAll('button').forEach(b => { b.disabled = true; });
    if (src.id === 'rain') {
      const drops = Array.from({ length: 40 }, (_, i) => s('line', { x1: 20 + i * 24, y1: -20, x2: 14 + i * 24, y2: 0, stroke: '#9fd8ff', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      waterL.append(...drops);
      api.play('water');
      const t0 = performance.now(), dur = reducedMotion() ? 200 : 1400;
      await new Promise(res => {
        const tick = now => {
          if (!alive) return res();
          const k = (now - t0) / dur;
          drops.forEach((d, i) => { const yy = ((k * 900 + i * 37) % 300); const gx = 20 + i * 24; const top = M.surface(gx); d.setAttribute('transform', `translate(0 ${Math.min(yy + 20, top)})`); });
          if (k < 1) requestAnimationFrame(tick); else res();
        };
        requestAnimationFrame(tick);
      });
      drops.forEach(d => d.remove());
      const film = [];
      for (let x = 0; x <= 1000; x += 20) film.push(`${x},${(M.surface(x) - 3).toFixed(1)}`);
      wetL.append(s('polyline', { points: film.join(' '), fill: 'none', stroke: '#3d86c4', 'stroke-width': 6, opacity: 0.5 }));
      stain(spotC, 130, 'is-match');
    } else if (src.id === 'wash') {
      const bx = spotC + 20, by = M.surface(spotC) - 70;
      const bucket = s('g', { transform: `translate(${bx} ${by}) rotate(-35)` }, s('path', { d: 'M-18 -16h36l-5 32h-26Z', fill: '#c8d4dc', stroke: '#7d8a94', 'stroke-width': 2 }));
      marksL.append(bucket);
      await animateAlong([[bx - 16, by + 4], [bx - 40, M.surface(spotC) - 30], [spotC, M.surface(spotC) - 4]], 16, '#8ed2ff');
      bucket.remove();
      stain(spotC, 120, 'is-match');
    } else if (src.id === 'tap') {
      const tx = M.tapX + 22, ty = M.surface(M.tapX) - 50;
      const route = [[tx, ty], [tx, M.surface(tx) - 4]];
      for (let x = tx + 25; x <= spotC; x += 25) route.push([x, M.surface(x) - 4]);
      await animateAlong(route, 16, '#8ed2ff');
      stain(spotC, 120, 'is-match');
    }
    if (!alive) return;
    tried.add(src.id);
    tools.querySelector(`[data-id="${src.id}"]`).classList.add('is-used');
    addLog(true, src.label);
    api.toast('good', src.msg, 3600);
    setStatus('surface');
    tools.querySelectorAll('button').forEach(b => { b.disabled = false; });
    running = false;
    if (tried.size >= 2 && phase === 'surface') {
      phase = 'end';
      await wait(1200);
      finishInsight();
    }
  }

  function finishInsight() {
    el.querySelector('.soil-lab').append(h('div', { class: 'insight' }, icon('search'), h('div', {}, h('p', {}, cfg.conclusion), cfg.safety ? h('p', { class: 'safety' }, icon('hand'), cfg.safety) : null)));
    api.prompt(cfg.conclusion);
    api.play('good');
    if (cfg.discovery) api.discover(cfg.discovery);
    api.ready();
  }

  function addLog(ok, what) {
    log.append(h('li', { class: ok ? 'ok' : 'no' }, icon(ok ? 'check' : 'x'), h('span', {}, what)));
  }

  return {
    hint(level) {
      if (phase === 'center') return { text: 'געו באדמה בדיוק מתחת לקו הצהוב המקווקו.', el: svg.querySelector('.observed') };
      if (phase === 'find') return level === 2 ? { text: cfg.hints[1], el: svg.querySelector('.pipe-line') } : { text: cfg.hints[0] };
      if (phase === 'surface') return { text: 'לחצו על אחד הכפתורים: גשם, שטיפה או ברזייה.', el: tools };
      return null;
    },
    destroy() { alive = false; }
  };
}
