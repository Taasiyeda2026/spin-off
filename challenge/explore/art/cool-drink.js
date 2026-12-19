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

/** Act 1: the rest stop. Two bottles on the rock in the tree's shade, the bare rock in the sun, two thermometers. */
export const TOUCH = { a: [262, 186, 76, 186], b: [424, 186, 76, 186], rock: [736, 340, 186, 128], w: 1000, h: 520 };
const BS = .74; // bottles on the rock, about a hand and a half tall
const onRock = r => ({ x: r[0] + r[2] / 2 - 45 * BS, y: r[1] + r[3] - 232 * BS });
export function restScene(uid) {
  const id = s => `${uid}-${s}`;
  const therm = (k2, x) => `<g class="therm therm-${k2}" transform="translate(${x} 190)"><rect x="-13" y="0" width="26" height="190" rx="13" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><circle cx="0" cy="196" r="22" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><rect class="th-fill" x="-6" y="150" width="12" height="46" rx="6" fill="#e2503c"/><circle cx="0" cy="196" r="14" fill="#e2503c"/><g stroke="#9aa8b6" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M13 ${20 + i * 20} h-7"/>`).join('')}</g><g class="th-tag"><rect x="-42" y="-48" width="84" height="38" rx="19" fill="#0b1a33"/><text x="0" y="-22" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Heebo, sans-serif" class="th-text">—</text></g></g>`;
  const c = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
  const [ax, ay] = c(TOUCH.a), [bx, by] = c(TOUCH.b);
  return `<svg class="rest" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="עצירה בשביל: שני בקבוקים על סלע בצל העץ, וסלע חשוף בשמש">
<defs><radialGradient id="${id('sun')}" cx=".95" cy=".05" r=".5"><stop offset="0" stop-color="#fff6cf" stop-opacity=".8"/><stop offset=".35" stop-color="#ffe9a3" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
${k.img(k.asset('cool-drink', 'trail-rest-background'), 0, 0, 1000, 520, { fit: 'slice' })}
<rect width="1000" height="520" fill="url(#${id('sun')})"/>
<g class="hot-rock"><g class="heat" stroke="#ffb36b" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"><path d="M780 336 q10 -14 0 -28 t0 -28"/><path d="M830 326 q10 -14 0 -28 t0 -28"/><path d="M880 340 q10 -14 0 -28 t0 -28"/></g></g>
<g class="feel feel-a" transform="translate(${ax} ${ay})"><circle r="70" class="halo"/></g>
<g class="feel feel-b" transform="translate(${bx} ${by})"><circle r="70" class="halo"/></g>
${bottle(id('A'), { tint: 'dark', level: .72, s: BS, ...onRock(TOUCH.a) })}
${bottle(id('B'), { tint: 'light', level: .95, s: BS, drops: true, ...onRock(TOUCH.b) })}
<g class="bubble bubble-a" transform="translate(${ax} ${TOUCH.a[1] - 30})"><rect x="-70" y="-26" width="140" height="48" rx="24"/><path d="M-10 22 L0 36 L10 22Z"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" font-family="Heebo, sans-serif">—</text></g>
<g class="bubble bubble-b" transform="translate(${bx} ${TOUCH.b[1] - 30})"><rect x="-70" y="-26" width="140" height="48" rx="24"/><path d="M-10 22 L0 36 L10 22Z"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" font-family="Heebo, sans-serif">—</text></g>
<g class="hand" transform="translate(830 300)"><circle r="48" class="hand-glow"/><path d="M-14 16 V-22 a7 7 0 0 1 14 0 V-4 m0 -8 a7 7 0 0 1 14 0 V-2 m0 -6 a7 7 0 0 1 14 0 v18 a28 28 0 0 1 -28 26 a22 22 0 0 1 -20 -12 l-12 -18 a7 7 0 0 1 11 -8 l7 8" fill="#f3c9a3" stroke="#8a5a3a" stroke-width="3" stroke-linejoin="round" transform="scale(1.3)"/></g>
${therm('a', 236)}${therm('b', 580)}
</svg>`;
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
