// Illustrations for "קן ציפורים" (who saw the bird at the nest?). Painted assets from
// challenge/explore/assets/observe-nest/game/ and the shared characters; SVG only adds honest overlays:
// question marks, sight lines, a viewfinder, a hidden-zone outline, a day timeline and clouds.
// The children stay at the allowed watch spot; nothing is placed on or near the nest.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('observe-nest', n);
const P = n => `observe-nest/${n}`;

const THEME_ID = 'on-theme';
const THEME_CSS = `
.app.mission-observe-nest .stage-briefing .brief-mission { display: none; }
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-observe-nest');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

const txt = (x, y, s, size = 20, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${size}" font-weight="${o.weight || 800}" fill="${o.fill || '#fff'}" font-family="${FONT}">${s}</text>`;
const chip = (x, y, s, o = {}) => k.tag(x, y, s, { w: o.w || 150, size: o.size || 18, cls: o.cls || '', bg: o.bg });
const fade = (cls, body, on = 0) => `<g class="${cls} tr" opacity="${on}">${body}</g>`;
const show = (svg, sel, on) => svg.querySelectorAll(sel).forEach(g => { g.style.opacity = on ? 1 : 0; });
const q = (x, y, cls) => `<g class="${cls} tr nq" transform="translate(${x} ${y})"><circle r="19" fill="#ffb400" stroke="#2a1a00" stroke-width="2"/>${txt(0, 7, '?', 22, { fill: '#2a1a00', weight: 900 })}</g>`;
// gentle motion: leaves sway in the wind (they rest when it is calm), the bird hops on its own
const MOTION = `<style>
.on-sway{transform-box:fill-box;transform-origin:50% 90%;animation:on-sway 2.2s ease-in-out infinite}
.on-sway.b{animation-duration:2.9s;animation-delay:-.8s}
.calm .on-sway{animation-play-state:paused}
.on-hop{transform-box:fill-box;transform-origin:50% 100%;animation:on-hop 3.4s ease-in-out infinite}
.nq{animation:on-pulse 1.6s ease-in-out infinite}
@keyframes on-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg) translateX(6px)}}
@keyframes on-hop{0%,62%,100%{transform:none}70%{transform:translateY(-14px) rotate(-6deg)}78%{transform:none}86%{transform:translateX(10px) rotate(4deg)}}
@keyframes on-pulse{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.on-sway,.on-hop,.nq{animation:none}}
</style>`;

// ---------- Act 1: what moves between the branches? ----------
// the tree is far away (left); the children sit at the allowed watch spot (right)
export const MOVERS = [
  { k: 'leafA', area: [40, 50, 230, 170], label: 'תנועה למעלה בצמרת' },
  { k: 'bird', area: [380, 140, 150, 130], label: 'תנועה ליד קצה הענף' },
  { k: 'leafB', area: [250, 250, 170, 130], label: 'תנועה מתחת לקן' }
];
export function yardScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'עץ גבוה בקצה החצר ובו קן, וילדים יושבים בפינת התצפית', `${MOTION}${k.defs(id)}
${k.backdrop(A('nesting-tree-background'), 1000, 560)}
${k.box(P('nesting-branch'), 140, 200, 400)}
${k.box(P('nest-empty'), 250, 150, 150)}
<g class="on-hop">${k.box(P('adult-bird-perched'), 410, 150, 110)}</g>
<g class="on-sway">${k.box(P('foreground-leaf-cluster'), 50, 40, 220)}</g>
<g class="on-sway b">${k.box(P('foreground-leaf-cluster'), 430, 160, 120)}</g>
<g class="on-sway">${k.box(P('foreground-leaf-cluster'), 260, 250, 160)}</g>
${k.put('shared/boy-01', 760, 552, 250)}${k.put('shared/girl-02', 880, 552, 245)}
${chip(820, 270, 'פינת התצפית המותרת', { w: 220 })}
<path d="M700 300 L520 230" stroke="#ffd36b" stroke-width="3" stroke-dasharray="10 10" opacity=".8"/>
${q(150, 70, 'q-leafA')}${q(455, 140, 'q-bird')}${q(330, 260, 'q-leafB')}
${fade('n-leafA', chip(155, 230, 'עלה ברוח', { w: 130 }))}${fade('n-bird', chip(470, 120, 'ציפור', { w: 100 }))}${fade('n-leafB', chip(335, 400, 'עלה ברוח', { w: 130 }))}
${fade('calm-tag', chip(820, 70, 'רגע בלי רוח', { w: 170 }))}`, 'on-yard');
}
export function yardUpdate(svg, s) {
  svg.classList.toggle('calm', !!s.calm);
  for (const m of MOVERS) { show(svg, `.q-${m.k}`, !s.seen.includes(m.k)); show(svg, `.n-${m.k}`, s.seen.includes(m.k)); }
  show(svg, '.calm-tag', s.calm);
}

// ---------- Act 2: closer in the picture, not on the ground ----------
// a camera on a tripod at the watch spot; zooming makes the nest bigger, the view smaller,
// and the leaves in front of the nest stay in front of it
const NX = 500, NY = 300;
export const ZOOM = { 1: 1, 3: 2.2, 8: 4 };
export function zoomScene(uid) {
  const id = s => `${uid}-${s}`;
  const corner = (x, y, sx, sy) => `<path d="M${x} ${y + 40 * sy} V${y} H${x + 40 * sx}" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>`;
  return k.svg('0 0 1000 560', 'מבט דרך מצלמה על חצובה אל צמרת העץ והקן', `${k.defs(id)}
<g class="zoomg" style="transform-box:view-box;transform-origin:${NX}px ${NY}px;transition:transform .9s cubic-bezier(.2,.8,.2,1)">
${k.backdrop(A('tree-canopy-background'), 1000, 560)}
${k.box(P('nesting-branch'), 300, 300, 420)}
${k.box(P('nest-with-eggs'), 440, 262, 120)}
<g transform="translate(978 0) scale(-1 1)">${k.box(P('foreground-leaf-cluster'), 400, 222, 190)}</g>${k.box(P('foreground-leaf-cluster'), 405, 228, 190)}
${k.box(P('adult-bird-perched'), 770, 120, 120)}
</g>
${corner(250, 40, 1, 1)}${corner(990, 40, -1, 1)}${corner(250, 520, 1, -1)}${corner(990, 520, -1, -1)}
<g transform="translate(70 60)"><rect x="-50" y="-26" width="100" height="52" rx="14" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".7"/><text class="zx" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="#ffd36b" font-family="${FONT}">×1</text></g>
${k.put(P('observation-camera-tripod'), 130, 552, 330)}
${chip(130, 520, 'מנקודת התצפית', { w: 190, size: 17 })}
${fade('hid', `<rect x="330" y="40" width="500" height="300" rx="24" fill="none" stroke="#ffd36b" stroke-width="5" stroke-dasharray="16 12"/>${chip(580, 380, 'מוסתר גם בהגדלה', { w: 220 })}`)}`, 'on-zoom');
}
export function zoomUpdate(svg, s) {
  svg.querySelector('.zoomg').style.transform = `scale(${ZOOM[s.zoom] || 1})`;
  svg.querySelector('.zx').textContent = `×${s.zoom}`;
  show(svg, '.hid', s.hid);
}

// ---------- Act 3: the same bird, two allowed watch spots ----------
// one picture of the tree; a sight line from each spot, and the leaves that stand in its way
const BIRD = [585, 300];
// t: the words drawn in the picture, per language (content/<lang>/observe-nest.js)
export const SPOTS = { a: { x: 250, leaf: 470 }, b: { x: 750, leaf: 190 } };
export function sightScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const pill = (key, on) => `<g class="pill-${on ? 'on' : 'off'} tr"><rect x="-86" y="-24" width="172" height="48" rx="24" fill="${on ? '#4FE0C0' : '#0B1238'}"/><g fill="none" stroke="${on ? '#0B1238' : '#fff'}" stroke-width="2.6"><path d="M48 0 Q61 -16 74 0 Q61 16 48 0Z"/><circle cx="61" r="3.6"/></g>${txt(-16, 7, key === 'a' ? t.labels.spotA : t.labels.spotB, 21, { fill: on ? '#0B1238' : '#fff' })}</g>`;
  const spot = (key, p) => `<g class="spot spot-${key}" transform="translate(${p.x} 515)">${pill(key, false)}${pill(key, true)}</g>`;
  const line = (key, p) => fade(`ln ln-${key}`, `<path d="M${p.x} 490 L${BIRD[0]} ${BIRD[1]}" stroke="${key === 'a' ? '#ff8a7a' : '#5ee3a1'}" stroke-width="5" stroke-dasharray="14 10"/>`);
  return k.svg('0 0 1000 560', t.alt.sight || '', `${k.defs(id)}
${k.backdrop(A('tree-canopy-background'), 1000, 560)}<rect width="1000" height="560" fill="#04101f" opacity=".18"/>
${k.box(P('nesting-branch'), 280, 310, 460)}
${k.box(P('nest-empty'), 420, 270, 150)}
<g class="bird-in tr" style="transition:transform .9s ease-out,opacity .3s" opacity="0">${k.box(P('adult-bird-flying'), 520, 240, 150)}</g>
${fade('bird-sit', k.box(P('adult-bird-perched'), 540, 225, 100))}
<g class="leaf" style="transition:transform .7s cubic-bezier(.2,.8,.2,1)">${k.box(P('foreground-leaf-cluster'), 0, 150, 320)}<g transform="translate(330 0) scale(-1 1)">${k.box(P('foreground-leaf-cluster'), 10, 175, 300)}</g><g transform="rotate(160 125 280)">${k.box(P('foreground-leaf-cluster'), 5, 190, 240)}</g><g transform="rotate(80 120 275)">${k.box(P('foreground-leaf-cluster'), 10, 192, 220)}</g></g>
${line('a', SPOTS.a)}${line('b', SPOTS.b)}
${spot('a', SPOTS.a)}${spot('b', SPOTS.b)}`, 'on-sight');
}
export function sightUpdate(svg, s) {
  const p = SPOTS[s.from] || SPOTS.a;
  svg.querySelector('.leaf').style.transform = `translateX(${p.leaf}px)`;
  for (const key of ['a', 'b']) { show(svg, `.spot-${key} .pill-on`, s.from === key); show(svg, `.spot-${key} .pill-off`, s.from !== key); }
  show(svg, '.ln-a', s.from === 'a' && s.phase === 'sit');
  show(svg, '.ln-b', s.from === 'b' && s.phase === 'sit');
  const fly = svg.querySelector('.bird-in');
  fly.style.opacity = s.phase === 'fly' ? 1 : 0;
  fly.style.transform = s.phase === 'fly' ? 'translate(0,0)' : 'translate(420px,-220px)';
  show(svg, '.bird-sit', s.phase === 'sit');
}

// ---------- Act 4: a visit nobody saw ----------
// a later period (the chicks have hatched), a day from 08:00 to 18:00 and three watch windows
export const VISITS = [8.4, 9.05, 10.5, 11.3, 13.4, 14.1, 15.2, 15.5, 15.8, 17.3];
export const WINDOWS = { morning: { from: 9, to: 9 + 10 / 60 }, noon: { from: 12, to: 12 + 10 / 60 }, after: { from: 15, to: 16 } };
export const countIn = w => VISITS.filter(t => t >= WINDOWS[w].from && t < WINDOWS[w].to).length;
const TX = t => 110 + (t - 8) * 78;
export function dayScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const band = (key, w) => `<rect class="band band-${key}" x="${TX(w.from)}" y="440" width="${Math.max(10, TX(w.to) - TX(w.from))}" height="52" rx="4" fill="#ffd36b" opacity=".25"/>`;
  return k.svg('0 0 1000 560', t.alt.day || '', `${k.defs(id)}
${k.backdrop(A('tree-canopy-background'), 1000, 560)}<rect width="1000" height="560" fill="#04101f" opacity=".3"/>
${k.box(P('nesting-branch'), 120, 250, 420)}
${k.box(P('nest-with-chicks'), 258, 228, 150)}
${fade('feed', k.box(P('adult-bird-feeding'), 355, 168, 130))}
${fade('fly', k.box(P('adult-bird-flying'), 470, 90, 150))}
${fade('perch', k.box(P('adult-bird-perched'), 470, 170, 100), 1)}
${k.box(P('wildlife-camera'), 732, 248, 82)}
<rect x="100" y="440" width="800" height="52" rx="10" fill="#081a33" opacity=".92" stroke="#4beeff" stroke-opacity=".5"/>
${Object.entries(WINDOWS).map(([key, w]) => band(key, w)).join('')}
${[8, 10, 12, 14, 16, 18].map(h => `<path d="M${TX(h)} 492 V502" stroke="#cfe6ff" stroke-width="2"/>${txt(TX(h), 524, `${String(h).padStart(2, '0')}:00`, 18, { fill: '#cfe6ff', weight: 700 })}`).join('')}
${VISITS.map((t, i) => `<circle class="v v-${i}" cx="${TX(t)}" cy="466" r="9" fill="#5ee3a1" stroke="#04101f" stroke-width="2" opacity="0"/>`).join('')}`, 'on-day');
}
export function dayUpdate(svg, s) {
  for (const w of Object.keys(WINDOWS)) {
    const on = s.done.includes(w);
    svg.querySelector(`.band-${w}`).setAttribute('opacity', s.win === w ? .75 : on ? .4 : 0);
  }
  VISITS.forEach((t, i) => {
    const inSeen = s.done.some(w => t >= WINDOWS[w].from && t < WINDOWS[w].to);
    svg.querySelector(`.v-${i}`).setAttribute('opacity', s.all || inSeen ? 1 : 0);
  });
  show(svg, '.feed', s.phase === 'feed');
  show(svg, '.fly', s.phase === 'fly');
  show(svg, '.perch', !s.phase);
}

// ---------- Act 5 (space console): a camera in orbit over the land ----------
export function orbitScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const puffs = (fill, list) => `<g fill="${fill}">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  return k.svg('0 0 1000 560', t.alt.sky || '', `${k.defs(id)}
<filter id="${id('soft')}"><feGaussianBlur stdDeviation="8"/></filter>
${k.backdrop(A('earth-observation-landscape'), 1000, 560)}
<g class="clouds" style="transition:transform 1.6s ease" filter="url(#${id('soft')})"><g transform="translate(170 70) scale(1.2)">${puffs('#D9E3EC', [[150, 245, 72], [300, 285, 88], [455, 262, 82], [560, 215, 48]])}${puffs('#fff', [[110, 205, 62], [190, 165, 86], [310, 195, 112], [400, 130, 74], [470, 200, 88], [250, 255, 68], [545, 180, 50]])}</g></g>
${k.box('shared/satellite', 95, 25, 290)}`, 'on-orbit');
}
export function orbitUpdate(svg, s) {
  svg.querySelector('.clouds').style.transform = s.cloud ? 'none' : 'translateX(1000px)';
}
