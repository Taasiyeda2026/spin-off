// Illustrations for "שתייה בטיול" (a drink on a hike). Semi-realistic SVG markup that ships with the code.
// The same two bottles appear in every scene: A (darker, from the side pocket) and B (clear, from inside).
import * as k from './kit.js';

const THEME_ID = 'cd-theme';
const THEME_CSS = `
.app.mission-cool-drink .stage-briefing .brief-mission { display: none; }
.app.mission-cool-drink .coach { display: none; }
@media (min-width: 961px) {
  .app.mission-cool-drink .touch:has(.rest-measure[hidden]) {
    grid-template-columns: minmax(0, min(100%, calc(var(--stage-room) * 1.92)));
    justify-content: center;
  }
  .app.mission-cool-drink .touch:has(.rest-measure[hidden]) > :is(.row, .trade-out) {
    display: none;
  }
}
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-cool-drink');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

// The painted bottles are empty, with real transparency. The water is a live layer behind the bottle picture,
// clipped to the inside of the bottle, so its level can change.
const BW = 70, BH = 230, BX = 10, BY = 2; // the picture inside the bottle's 90×240 local box
const bp = (u, v) => `${(BX + u * BW).toFixed(1)} ${(BY + v * BH).toFixed(1)}`;
const INSIDE = `M${bp(.3, .14)} H${bp(.7, .14).split(' ')[0]} Q${bp(.97, .2)} ${bp(.97, .3)} V${bp(.97, .95).split(' ')[1]} Q${bp(.97, .985)} ${bp(.88, .985)} H${bp(.12, .985).split(' ')[0]} Q${bp(.03, .985)} ${bp(.03, .95)} V${bp(.03, .3).split(' ')[1]} Q${bp(.03, .2)} ${bp(.3, .14)}Z`;
function bottle(id, o) {
  // o: { tint: 'dark'|'light', level: 0..1, x, y, s }
  const top = BY + BH * (.24 + (1 - o.level) * .72);
  const pic = k.asset('cool-drink', o.tint === 'dark' ? 'bottle-dark' : 'bottle-light');
  return `<g class="bottle bottle-${id}" transform="translate(${o.x} ${o.y}) scale(${o.s || 1})">
<ellipse cx="45" cy="231" rx="44" ry="7" fill="#000" opacity=".28"/>
<defs><linearGradient id="${id}-w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f86c8"/><stop offset=".5" stop-color="#8cccf0"/><stop offset="1" stop-color="#2a78b6"/></linearGradient>
<clipPath id="${id}-c"><path d="${INSIDE}"/></clipPath></defs>
<g clip-path="url(#${id}-c)"><rect class="water" x="0" y="${top.toFixed(1)}" width="90" height="240" fill="url(#${id}-w)" opacity=".8"/><path d="M0 ${top.toFixed(1)} Q22 ${(top - 4).toFixed(1)} 45 ${top.toFixed(1)} T90 ${top.toFixed(1)}" stroke="#eaf7ff" stroke-width="3" fill="none" opacity=".9"/></g>
${k.img(pic, BX, BY, BW, BH)}
${o.drops ? '<g fill="#eef9ff" opacity=".9"><circle cx="58" cy="96" r="2.6"/><circle cx="64" cy="130" r="2"/><circle cx="50" cy="176" r="2.4"/><circle cx="36" cy="150" r="1.8"/></g>' : ''}
</g>`;
}

const badge = (x, y, text) => `<g transform="translate(${x} ${y})"><circle r="20" fill="#0b1238" stroke="#fff" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">${text}</text></g>`;

/** Act 1: the rest stop. Two bottles on the rock in the tree's shade, the bare rock in the sun, two thermometers. */
// in every scene A stands on the right and B on the left
export const TOUCH = { a: [424, 186, 76, 186], b: [262, 186, 76, 186], rock: [736, 340, 186, 128], w: 1000, h: 520 };
const BS = .74; // bottles on the rock, about a hand and a half tall
const onRock = r => ({ x: r[0] + r[2] / 2 - 45 * BS, y: r[1] + r[3] - 232 * BS });
export function restScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const therm = (k2, x) => `<g class="therm therm-${k2}" transform="translate(${x} 190)"><rect x="-13" y="0" width="26" height="190" rx="13" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><circle cx="0" cy="196" r="22" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><rect class="th-fill" x="-6" y="150" width="12" height="46" rx="6" fill="#e2503c"/><circle cx="0" cy="196" r="14" fill="#e2503c"/><g stroke="#9aa8b6" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M13 ${20 + i * 20} h-7"/>`).join('')}</g><g class="th-tag"><rect x="-42" y="-48" width="84" height="38" rx="19" fill="#0b1a33"/><text x="0" y="-22" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Heebo, sans-serif" class="th-text">—</text></g></g>`;
  const c = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
  const [ax, ay] = c(TOUCH.a), [bx, by] = c(TOUCH.b);
  return `<svg viewBox="0 0 1000 520" role="img" aria-label="${t.alt.rest || ''}">
<defs><filter id="${id('blur')}"><feGaussianBlur stdDeviation="16"/></filter><radialGradient id="${id('sun')}" cx=".95" cy=".05" r=".5"><stop offset="0" stop-color="#fff6cf" stop-opacity=".8"/><stop offset=".35" stop-color="#ffe9a3" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
${k.img(k.asset('cool-drink', 'trail-rest-background'), 0, 0, 1000, 520, { fit: 'slice' })}
<rect width="1000" height="520" fill="url(#${id('sun')})"/>
<ellipse class="rock-hot tr" cx="829" cy="404" rx="96" ry="60" fill="#ff7a3c" opacity="0" filter="url(#${id('blur')})"/><g class="hot-rock"><g class="heat" stroke="#ffb36b" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"><path d="M780 336 q10 -14 0 -28 t0 -28"/><path d="M830 326 q10 -14 0 -28 t0 -28"/><path d="M880 340 q10 -14 0 -28 t0 -28"/></g></g>
${[['a', ax, ay], ['b', bx, by]].map(([key, x, y]) => `<circle class="halo halo-${key} tr" cx="${x}" cy="${y}" r="76" opacity="0"/>`).join('')}
${bottle(id('A'), { tint: 'dark', level: .72, s: BS, ...onRock(TOUCH.a) })}
${bottle(id('B'), { tint: 'light', level: .95, s: BS, drops: true, ...onRock(TOUCH.b) })}
${[['a', ax], ['b', bx]].map(([key, x]) => `${badge(x, TOUCH.a[1] + TOUCH.a[3] + 26, t.labels[key])}<g class="feel feel-${key} tr" opacity="0" data-warm="${t.labels.warm}" data-cool="${t.labels.cool}" transform="translate(${x} ${TOUCH.a[1] - 34})"><rect x="-76" y="-24" width="152" height="46" rx="23"/><text y="7" text-anchor="middle" font-size="22" font-weight="700" fill="#fff"></text></g>`).join('')}
${therm('a', 562)}${therm('b', 200)}
</svg>`;
}
// felt: the bottles touched so far. again: bottle A after the hot rock, so the same bottle feels cool.
export function restUpdate(svg, s) {
  for (const key of ['a', 'b']) {
    const g = svg.querySelector(`.feel-${key}`), on = !!s.felt?.includes(key) || (key === 'a' && !!s.again), warm = key === 'a' && !s.again;
    g.style.opacity = on ? 1 : 0;
    if (on) g.querySelector('text').textContent = g.dataset[warm ? 'warm' : 'cool'];
    if (on) g.querySelector('rect').setAttribute('fill', warm ? '#b0451f' : '#1f63a0');
    const h = svg.querySelector(`.halo-${key}`);
    h.style.opacity = on ? .38 : 0;
    if (on) h.setAttribute('fill', warm ? '#ff8c46' : '#6ec8ff');
    const th = svg.querySelector(`.therm-${key}`), deg = { a: 28, b: 20 }[key], len = 20 + deg * 4;
    th.style.opacity = s.measured ? 1 : 0;
    th.querySelector('.th-text').textContent = `${deg}°C`;
    th.querySelector('.th-fill').setAttribute('y', 196 - len);
    th.querySelector('.th-fill').setAttribute('height', len);
  }
  svg.querySelector('.rock-hot').style.opacity = s.hot ? .5 : 0;
}

/** Act 2: the trail strip, with sun and shade along the way and a backpack walking it. */
export function trailScene(uid) {
  return `<svg class="trail" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="השביל: קטעים בשמש וקטעים בצל">
${k.img(k.asset('cool-drink', 'trail-panorama'), 0, 0, 1000, 200, { fit: 'slice' })}
<g class="pack">${k.put('cool-drink/backpack', 0, 4, 46)}</g>
</svg>`;
}

/** A bottle as a small card picture: tint and water level. */
export function bottleMini(uid, tint, level) {
  return `<svg class="bmini" viewBox="0 0 90 245" aria-hidden="true">${bottle(`${uid}-m`, { tint, level, x: 0, y: 0 })}</svg>`;
}

/** "מה חשוב?": the backpack on the trail. Deep inside (cool, but hard to reach) or the side pocket (easy, warm).
 *  Layers: the open pack, the bottle deep inside, the pack's front, the side bottle, then the mesh in front of it. */
const PK = { x: 383, y: 98, h: 332 }; PK.w = PK.h * k.R['cool-drink/backpack'];   // standing on the near ground of the trail
const pk = (u, v) => [PK.x + u / 746 * PK.w, PK.y + v / 1057 * PK.h];
export function packScene(uid) {
  const id = s => `${uid}-${s}`;
  const layer = n => k.img(k.asset('cool-drink', n), PK.x, PK.y, PK.w, PK.h);
  const [mx0, my0] = pk(558, 615), [mx1] = pk(701, 913);
  const sideS = (mx1 - mx0 - 6) / 70; // the side bottle fills the mesh pocket
  return `<svg class="packscene" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="תרמיל על השביל, עם כיס צד מרשת ותא פנימי">
<defs><radialGradient id="${id('sun')}" cx=".92" cy=".08" r=".55"><stop offset="0" stop-color="#fff6cf" stop-opacity=".85"/><stop offset=".35" stop-color="#ffe9a3" stop-opacity=".4"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
${k.img(k.asset('cool-drink', 'trail-panorama'), 0, 0, 1000, 440, { fit: 'slice', align: 'xMidYMax' })}
<rect width="1000" height="440" fill="url(#${id('sun')})"/>
<ellipse cx="${PK.x + PK.w / 2}" cy="${PK.y + PK.h - 6}" rx="${PK.w * .52}" ry="16" fill="#2b1d0e" opacity=".35"/>
${layer('backpack')}
<g class="b-deep">${bottle(id('D'), { tint: 'dark', level: .7, x: PK.x + PK.w / 2 - 24, y: PK.y + 22, s: .5})}</g>
${layer('backpack-front-layer')}
<g class="b-side">${bottle(id('S'), { tint: 'dark', level: .7, x: mx0 + 3 - 10 * sideS, y: pk(0, 896)[1] - 232 * sideS, s: sideS})}</g>
${layer('backpack-mesh-pocket')}
<g class="items"><ellipse cx="${PK.x - 92}" cy="${PK.y + PK.h - 8}" rx="88" ry="9" fill="#2b1d0e" opacity=".35"/>${k.box('navigation-equipment/coat-olive', PK.x - 176, PK.y + PK.h - 2 - 170 / k.R['navigation-equipment/coat-olive'], 170)}</g>
<g class="heat" stroke="#ff9b4a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M${mx1 + 30} 230 q12 -16 0 -32 t0 -32"/><path d="M${mx1 + 66} 250 q12 -16 0 -32 t0 -32"/></g>
<g class="sign-stop" transform="translate(${PK.x - 70} ${PK.y + 70}) scale(.68)"><circle r="56" fill="#0b1a33" stroke="#ffd36b" stroke-width="5"/><rect x="-20" y="-24" width="14" height="48" rx="4" fill="#ffd36b"/><rect x="6" y="-24" width="14" height="48" rx="4" fill="#ffd36b"/></g>
<g class="mini-therm" transform="translate(${mx1 + 96} ${PK.y + 96}) scale(.78)"><rect x="-14" y="0" width="28" height="170" rx="14" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><circle cx="0" cy="176" r="22" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><rect class="mt-fill" x="-7" y="110" width="14" height="66" rx="7"/><circle class="mt-bulb" cx="0" cy="176" r="14"/></g>
</svg>`;
}

/** Act 2: two bottles and the place of each in the backpack; only one thing differs in every test. */
export const FACTORS = { place: [698, 500, 230, 50], color: [415, 500, 170, 50], water: [72, 500, 230, 50] };
const FP = { x: 398, y: 118, h: 350 }; FP.w = FP.h * k.R['cool-drink/backpack'];
const fp = (u, v) => [FP.x + u / 746 * FP.w, FP.y + v / 1057 * FP.h];
export function fairScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const layer = n => k.img(k.asset('cool-drink', n), FP.x, FP.y, FP.w, FP.h);
  const [pocketX, pocketY] = fp(630, 640), [topX, topY] = fp(373, 120);
  const S = 1.12, kinds = [['dark', .5], ['light', .95], ['dark', .95], ['light', .5]];
  const stand = (key, x) => `<g class="fb fb-${key}">${kinds.map(([tint, level]) => `<g class="kind ${tint}-${level * 100}" style="opacity:0">${bottle(id(`${key}${tint}${level * 100}`), { tint, level, s: S, x: x - 45 * S, y: 462 - 232 * S })}</g>`).join('')}
${badge(x - 78, 440, t.labels[key])}<g class="deg deg-${key}" transform="translate(${x} 160)"><rect x="-54" y="-27" width="108" height="54" rx="27" fill="#0b1238"/><text y="10" text-anchor="middle" font-size="29" font-weight="700" fill="#fff"></text></g></g>`;
  const wire = (cls, x0, x, y) => `<g class="${cls} tr" opacity="0"><path d="M${x0} 330 L${x} ${y}" stroke="#fff" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y}" r="13" fill="#FFE08A" stroke="#0b1238" stroke-width="4"/></g>`;
  return `<svg viewBox="0 0 1000 560" role="img" aria-label="${t.alt.pack || ''}">
<defs><filter id="${id('far')}"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
<g filter="url(#${id('far')})">${k.img(k.asset('cool-drink', 'trail-panorama'), -20, -20, 1040, 600, { fit: 'slice', align: 'xMidYMax' })}</g>
<ellipse cx="${FP.x + FP.w / 2}" cy="${FP.y + FP.h - 6}" rx="${FP.w * .52}" ry="16" fill="#2b1d0e" opacity=".35"/>
${layer('backpack')}
${stand('b', 215)}${stand('a', 795)}
${wire('w-a-pocket', 750, pocketX, pocketY)}${wire('w-a-top', 750, topX + 26, topY)}${wire('w-b-top', 262, topX - 26, topY)}
<g class="picks tr" opacity="0">${Object.entries(FACTORS).map(([key, [x, y, w, h]]) => `<g class="fp fp-${key}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="25" fill="#0B1238"/><text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">${t.labels[key]}</text></g>`).join('')}</g>
${hourClock()}
</svg>`;
}
/** The hour of walking goes by: the minute hand makes one full round, the hour hand moves from 10 to 11. */
const CLOCK = { x: 505, y: 262, r: 104 };
const hourClock = () => { const { x, y, r } = CLOCK; return `<g class="hour" opacity="0" transform="translate(${x} ${y})"><circle r="${r + 14}" fill="#0b1238"/><circle r="${r}" fill="#FFFBF2"/><path class="gone" fill="#4FE0C0" opacity=".55"/>
${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r + 8} V${-r + (i % 3 ? 17 : 24)}" transform="rotate(${i * 30})" stroke="#0b1238" stroke-width="${i % 3 ? 4 : 7}" stroke-linecap="round"/>`).join('')}
<path class="hh" d="M0 12 V-50" stroke="#0b1238" stroke-width="11" stroke-linecap="round"/><path class="mh" d="M0 16 V-80" stroke="#C20D5C" stroke-width="7" stroke-linecap="round"/><circle r="10" fill="#0b1238"/></g>`; };
function hourUpdate(svg, u) {
  const g = svg.querySelector('.hour'), r = CLOCK.r - 4, on = u !== undefined && u !== false;
  g.setAttribute('opacity', on ? Math.min(1, u / .06, (1 - u) / .06 + .001) : 0);
  if (!on) return;
  const w = Math.min(1, Math.max(0, (u - .08) / .84)), turn = w * 2 * Math.PI, end = [r * Math.sin(turn), -r * Math.cos(turn)];
  g.querySelector('.mh').setAttribute('transform', `rotate(${w * 360})`);
  g.querySelector('.hh').setAttribute('transform', `rotate(${300 + w * 30})`);
  g.querySelector('.gone').setAttribute('d', w >= 1 ? `M0 ${-r} A${r} ${r} 0 1 1 -.01 ${-r}Z` : `M0 0 V${-r} A${r} ${r} 0 ${w > .5 ? 1 : 0} 1 ${end[0].toFixed(1)} ${end[1].toFixed(1)}Z`);
  return w;
}
// each test starts from B (light, full, inside the pack) and changes one thing in A; degrees after an hour of walking
const TEST = { '': ['dark-50', 'pocket', 28], place: ['light-95', 'pocket', 24], color: ['dark-95', 'top', 20.5], water: ['light-50', 'top', 22] };
export function fairUpdate(svg, s) {
  const [kind, where, deg] = TEST[s.factor], start = s.picks && !s.factor;
  svg.querySelectorAll('.fb-a .kind').forEach(g => { g.style.opacity = g.classList.contains(start ? 'light-95' : kind) ? 1 : 0; });
  svg.querySelectorAll('.fb-b .kind').forEach(g => { g.style.opacity = g.classList.contains('light-95') ? 1 : 0; });
  svg.querySelector('.w-a-pocket').style.opacity = !start && where === 'pocket' ? 1 : 0;
  svg.querySelector('.w-a-top').style.opacity = start || where === 'top' ? 1 : 0;
  svg.querySelector('.w-b-top').style.opacity = 1;
  const gone = hourUpdate(svg, s.hour) ?? 0;   // the water warms up while the hour goes by
  for (const [key, d] of [['a', deg], ['b', 20]]) {
    const now = s.walked || gone === 1 ? d : Math.floor(18 + (d - 18) * gone);
    svg.querySelector(`.deg-${key} text`).textContent = `${now}°`;
    svg.querySelector(`.deg-${key} rect`).setAttribute('fill', now > 21 ? '#b0451f' : '#0b1238');
  }
  svg.querySelector('.picks').style.opacity = s.picks ? 1 : 0;
  for (const key of Object.keys(FACTORS)) {
    const on = s.factor === key, g = svg.querySelector(`.fp-${key}`);
    g.querySelector('rect').setAttribute('fill', on ? '#4FE0C0' : s.done?.includes(key) ? '#22306B' : '#0B1238');
    g.querySelector('text').setAttribute('fill', on ? '#0B1238' : '#fff');
  }
}

/** Space: one station at two places of its orbit around the Earth, in the sun and in the Earth's shadow. The far half of
 *  the orbit passes behind the Earth; the arrows show the way round. The temperatures point at the station's surface. */
export const SIDES = { sun: [650, 170, 280, 210], shade: [70, 170, 280, 210] };
export function sidesScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const ORX = 290, ORY = 168;
  const half = near => `<path d="M210 276 A${ORX} ${ORY} 0 0 ${near ? 0 : 1} 790 276" fill="none" stroke="#cfe6ff" stroke-width="${near ? 5 : 3.5}" stroke-dasharray="14 11" opacity="${near ? .95 : .6}"/>`;
  const arrow = (x, y, turn) => `<path d="M-12 -14 L14 0 L-12 14" transform="translate(${x} ${y}) rotate(${turn})" fill="none" stroke="#cfe6ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tag = (key, x) => `<g class="t-${key} tr" opacity="0" transform="translate(${x} 137)"><path d="M0 27 V98" stroke="#fff" stroke-width="4"/><circle cy="102" r="9" fill="#fff" stroke="${key === 'sun' ? '#b0451f' : '#1f63a0'}" stroke-width="5"/><rect x="-86" y="-27" width="172" height="54" rx="27" fill="${key === 'sun' ? '#b0451f' : '#1f63a0'}"/><text y="10" text-anchor="middle" font-size="28" font-weight="700" fill="#fff" direction="ltr">${key === 'sun' ? '&gt; 100°' : '&lt; −100°'}</text></g>`;
  // one station, drawn behind the Earth and in front of it; its dark picture covers the lit one in the shadow
  const ship = half => { const pic = style => k.img(k.asset('shared', 'space-station'), -120, -73, 240, 146, style ? { style } : {}); return `<g class="ship ${half}">${pic()}<g class="dark">${pic('filter:brightness(.38) saturate(.6)')}</g></g>`; };
  return `<svg viewBox="0 0 1000 560" role="img" aria-label="${t.alt.orbit || ''}">
<defs><radialGradient id="${id('sun')}" cx="1" cy=".5" r=".6"><stop offset="0" stop-color="#fffbe6"/><stop offset=".2" stop-color="#ffe17a" stop-opacity=".9"/><stop offset=".55" stop-color="#ffb43b" stop-opacity=".25"/><stop offset="1" stop-color="#ffb43b" stop-opacity="0"/></radialGradient>
<linearGradient id="${id('cone')}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
<linearGradient id="${id('night')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset=".42" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
${k.img(k.asset('shared', 'deep-space'), 0, 0, 1000, 560, { fit: 'slice' })}
<rect width="1000" height="560" fill="url(#${id('sun')})"/>
<path d="M500 144 H0 V408 H500Z" fill="url(#${id('cone')})"/>
${half(0)}${arrow(500, 276 - ORY, 180)}${ship('far')}
${k.img(k.asset('cool-drink', 'earth-orbit'), 366, 142, 268, 268 / k.R['cool-drink/earth-orbit'])}<circle cx="500" cy="276" r="132" fill="url(#${id('night')})"/>
${half(1)}${arrow(500, 276 + ORY, 0)}
${ship('near')}${tag('shade', 210)}${tag('sun', 790)}
${k.tag(500, 500, t.labels.orbit, { w: 400 })}
</svg>`;
}
// where the station is on its way round: 0 in the sun, π in the shadow; the first half of the round passes behind the Earth
const PLACE = { sun: 0, shade: Math.PI }, ROUND = 2 * Math.PI;
const orbits = new WeakMap();   // svg → { at, last, goal, until }
function sidesPlace(svg, at) {
  const x = 500 + 290 * Math.cos(at), y = 276 - 168 * Math.sin(at), far = Math.sin(at) > .02;
  const shade = Math.min(1, Math.max(0, (520 - x) / 90)) * Math.min(1, Math.max(0, (150 - Math.abs(y - 276)) / 36));
  for (const g of svg.querySelectorAll('.ship')) {
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.9 - .16 * Math.sin(at)).toFixed(3)})`);
    g.setAttribute('visibility', g.classList.contains('far') === far ? 'visible' : 'hidden');
    g.querySelector('.dark').setAttribute('opacity', shade.toFixed(2));
  }
}
const sidesTags = (svg, seen) => { for (const key of ['sun', 'shade']) svg.querySelector(`.t-${key}`).style.opacity = seen.includes(key) ? 1 : 0; };
/** The station goes round all the time. A pressed side calls it: it comes, stops there to be measured, and goes on. */
export function sidesLive(svg, t) {
  const o = orbits.get(svg) || { at: .5, seen: [] }, dt = Math.min(.1, t - (o.last ?? t));
  orbits.set(svg, o); o.last = t;
  if (o.goal) {
    const left = (PLACE[o.goal] - o.at % ROUND + ROUND) % ROUND, step = Math.max(2.2, left * 3) * dt;
    if (left <= step || left > ROUND - .02) { o.at = PLACE[o.goal]; o.goal = null; o.until = t + 2.4; sidesTags(svg, o.seen); } else o.at += step;
  } else if (!(t < o.until)) o.at += ROUND / 14 * dt;
  sidesPlace(svg, o.at);
}
export function sidesUpdate(svg, s) {
  const o = orbits.get(svg) || { at: .5, seen: [] }, fresh = s.seen.filter(x => !o.seen.includes(x)).at(-1);
  orbits.set(svg, o); o.seen = [...s.seen];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { if (fresh) sidesPlace(svg, PLACE[fresh]); return sidesTags(svg, s.seen); }
  if (fresh) o.goal = fresh;
  else if (!o.goal) sidesTags(svg, s.seen);
}
/** Space console: the station's orbit around Earth, with the Sun on one side and Earth's shadow on the other. */
export const ORBIT = { cx: 380, cy: 230, rx: 250, ry: 120 };
export function orbitScene(uid) {
  const id = s => `${uid}-${s}`;
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 137.5) % 1000}" cy="${(i * 71.3) % 460}" r="${i % 7 ? .9 : 1.7}" fill="#fff" opacity="${.3 + (i % 5) * .12}"/>`).join('');
  return `<svg class="orbit" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="מסלול תחנת החלל סביב כדור הארץ: צד אחד מואר בשמש, והצד השני בצל של כדור הארץ">
<defs>
  <radialGradient id="${id('sun')}" cx="1" cy=".5" r=".6"><stop offset="0" stop-color="#fffbe6"/><stop offset=".2" stop-color="#ffe17a" stop-opacity=".9"/><stop offset=".55" stop-color="#ffb43b" stop-opacity=".25"/><stop offset="1" stop-color="#ffb43b" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id('night')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset=".42" stop-color="#000" stop-opacity=".55"/><stop offset=".56" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id('shadow')}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
</defs>
<rect width="1000" height="460" fill="#030a18"/>${stars}
<rect width="1000" height="460" fill="url(#${id('sun')})"/>
<g stroke="#ffe17a" stroke-width="2" opacity=".35">${Array.from({ length: 7 }, (_, i) => `<path d="M1000 ${80 + i * 50} L700 ${80 + i * 50}" stroke-dasharray="8 14"/>`).join('')}</g>
<path d="M${ORBIT.cx} ${ORBIT.cy - 95} H0 V${ORBIT.cy + 95} H${ORBIT.cx}Z" fill="url(#${id('shadow')})"/>
<text x="190" y="${ORBIT.cy - 104}" text-anchor="middle" font-size="20" font-weight="800" fill="#9fb4d6" font-family="Heebo, sans-serif">הצל של כדור הארץ</text>
<text x="930" y="60" text-anchor="end" font-size="20" font-weight="800" fill="#ffe7a8" font-family="Heebo, sans-serif">השמש</text>
<ellipse cx="${ORBIT.cx}" cy="${ORBIT.cy}" rx="${ORBIT.rx}" ry="${ORBIT.ry}" fill="none" stroke="#6fa8ff" stroke-width="2.5" stroke-dasharray="6 10" opacity=".7"/>
<g class="earth">${k.img(k.asset('cool-drink', 'earth-orbit'), ORBIT.cx - 97, ORBIT.cy - 96, 194, 192)}
  <circle cx="${ORBIT.cx}" cy="${ORBIT.cy}" r="96" fill="none" stroke="#8fd0ff" stroke-width="5" opacity=".35"/>
  <circle cx="${ORBIT.cx}" cy="${ORBIT.cy}" r="96" fill="url(#${id('night')})"/></g>
<g class="orb-st"><circle r="30" class="st-halo"/><rect x="-26" y="-6" width="18" height="12" fill="#2e5aa8" stroke="#9cc0ff"/><rect x="8" y="-6" width="18" height="12" fill="#2e5aa8" stroke="#9cc0ff"/><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#dfe6ee"/><rect class="face-s" x="5" y="-9" width="4" height="18" fill="#ffb43b"/><rect class="face-d" x="-9" y="-9" width="4" height="18" fill="#6fa8ff"/></g>
<text x="500" y="446" text-anchor="middle" font-size="15" font-weight="700" fill="#9fb4d6" font-family="Heebo, sans-serif">לא בקנה מידה: התחנה קרובה הרבה יותר לכדור הארץ</text>
</svg>`;
}
