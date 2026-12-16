// Illustrations for "התמצאות במקום גדול" (a family at a park map board, looking for the picnic area).
import * as k from './kit.js';

const FONT = k.FONT;

/** The park map, north up, in a 400×400 box centred on 0,0. */
function parkMap(id, o = {}) {
  return `<rect x="-200" y="-200" width="400" height="400" rx="16" fill="#e7efd2" stroke="#7a8a5a" stroke-width="5"/>
<path d="M0 190 V40 M0 40 Q-40 -40 0 -120 M0 40 Q60 -10 40 -120 M190 0 H60 Q20 0 0 40" stroke="#d9c49a" stroke-width="16" fill="none" stroke-linecap="round"/>
<path d="M-120 -150 Q-60 -200 0 -150 Q60 -200 120 -150" fill="#9ab87a"/>
<g transform="translate(0 40)"><circle r="26" fill="#6fb3e0" stroke="#fff" stroke-width="4"/><circle r="8" fill="#fff"/></g>
<g transform="translate(-120 30)"><path d="M-26 20 L-6 -24 H6 L26 20" stroke="#e2503c" stroke-width="7" fill="none"/><rect x="-10" y="-30" width="20" height="10" fill="#e2503c"/></g>
<g transform="translate(120 70)">${[0, 1, 2].map(i => `<circle cx="${-18 + i * 18}" cy="${(i % 2) * 10}" r="12" fill="${['#e86a9a', '#f2c94c', '#b06ad0'][i]}"/>`).join('')}</g>
<g transform="translate(0 -150)"><rect x="-30" y="-10" width="60" height="12" rx="3" fill="#a7774c"/><rect x="-26" y="2" width="6" height="16" fill="#7a5638"/><rect x="20" y="2" width="6" height="16" fill="#7a5638"/></g>
${o.gates !== false ? `<g class="gate-s"><circle cx="0" cy="185" r="16" fill="#2f83ff"/></g><g class="gate-e"><circle cx="185" cy="0" r="16" fill="#2f83ff"/></g>` : ''}
<g class="here tr" opacity="0"><circle cx="0" cy="185" r="26" fill="none" stroke="#ffd36b" stroke-width="6"/></g>`;
}

/** Act 1: what Lia sees from the gate (left) and the map board (right). */
export const GATES = { s: [785, 455], e: [935, 300] };   // where the two gates show on the turned map, in the scene
export function boardScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'משמאל: מה שליה רואה מהכניסה. מימין: לוח המפה', `${k.defs(id)}
<g><rect width="500" height="560" fill="#bfe0f5"/>${k.hills(id, 500, 300, '#9ab87a')}<rect y="320" width="500" height="240" fill="#a8c47e"/>
<path d="M250 560 L230 320 H270Z" fill="#d9c49a"/>
<g transform="translate(250 330)"><ellipse rx="56" ry="16" fill="#6fb3e0" stroke="#fff" stroke-width="4"/><path d="M0 -6 V-48" stroke="#cfeaf7" stroke-width="8"/><path d="M0 -48 Q-20 -40 -24 -14 M0 -48 Q20 -40 24 -14" stroke="#cfeaf7" stroke-width="5" fill="none"/></g>
<g transform="translate(80 400)"><path d="M-40 40 L-10 -40 H10 L40 40" stroke="#e2503c" stroke-width="10" fill="none"/><rect x="-16" y="-52" width="32" height="14" fill="#e2503c"/></g>
<g transform="translate(420 410)">${[0, 1, 2, 3].map(i => `<circle cx="${-36 + i * 24}" cy="${(i % 2) * 12}" r="16" fill="${['#e86a9a', '#f2c94c', '#b06ad0', '#e86a9a'][i]}"/>`).join('')}</g>
${k.tree(170, 300, .6)}${k.tree(330, 300, .55)}
${k.tag(250, 40, 'מה שרואים מהכניסה', { w: 250, size: 22 })}
${k.tag(80, 500, 'מגלשות', { w: 110, size: 22 })}${k.tag(420, 500, 'פרחים', { w: 100, size: 22 })}</g>
<rect x="500" width="500" height="560" fill="#5a4630"/>
<g transform="translate(750 290)"><g class="rot tr">${parkMap(id)}</g></g>
<g class="up tr" opacity="0">${k.tag(750, 40, 'עכשיו המפה כמו השטח', { w: 280, bg: '#2f8a5a', size: 22 })}</g>`, 'board');
}
export function boardUpdate(svg, s) {
  svg.querySelector('.rot').style.transform = `rotate(${s.rot}deg)`;
  svg.querySelector('.rot').style.transformOrigin = '750px 290px';
  svg.querySelector('.up').style.opacity = s.rot % 360 === 0 ? 1 : 0;
  svg.querySelector('.here').style.opacity = s.here ? 1 : 0;
}

/** Act 2: two ways to the picnic area, as the map draws them and as they are. */
export function routeScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 500', 'שתי דרכים לאזור הפיקניק: קצרה עם מדרגות, וארוכה מסביב לגינה', `${k.defs(id)}
<rect width="1000" height="500" fill="#a8c47e"/>
<path d="M120 420 Q140 260 260 200 T520 90" stroke="#d9c49a" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M120 420 Q500 470 800 330 Q880 200 600 100 L520 90" stroke="#d9c49a" stroke-width="22" fill="none" stroke-linecap="round"/>
<g transform="translate(560 300)">${[0, 1, 2, 3, 4].map(i => `<circle cx="${-60 + i * 30}" cy="${(i % 2) * 14}" r="18" fill="${['#e86a9a', '#f2c94c', '#b06ad0', '#e86a9a', '#f2c94c'][i]}"/>`).join('')}</g>
${k.tree(760, 220, .6)}${k.tree(700, 420, .5)}${k.tree(860, 380, .55)}
<g class="stairs tr" opacity="0" transform="translate(255 205)">${[0, 1, 2, 3].map(i => `<rect x="${-30 + i * 6}" y="${-i * 12}" width="${60 - i * 12}" height="12" fill="#9a8e78" stroke="#6a5e48"/>`).join('')}${k.tag(0, -70, 'מדרגות', { w: 110, bg: '#c2512e', size: 22 })}</g>
<g class="shade tr" opacity="0">${k.tag(860, 270, 'צל וספסל', { w: 140, bg: '#2f8a5a', size: 22 })}</g>
<g transform="translate(520 90)"><rect x="-40" y="-14" width="80" height="14" rx="3" fill="#a7774c"/>${k.tag(0, -46, 'פיקניק', { w: 110, size: 22 })}</g>
${k.tag(120, 470, 'כאן', { w: 80, size: 22 })}
<g class="fam tr-slow"><g class="fam-in">${k.adult(0, 0, .42, { shirt: '#3a6ea5' })}<rect x="8" y="-50" width="26" height="18" rx="4" fill="#c99a5a"/>${k.kid(-30, 0, .36, { shirt: '#f2c94c' })}<g transform="translate(-30 0)"><path d="M-14 0 H14 M10 0 L6 -40" stroke="#2a2a2a" stroke-width="4"/></g></g></g>
<g class="stop tr" opacity="0">${k.tag(250, 270, 'הקורקינט נתקע!', { w: 200, bg: '#c2512e', size: 22 })}</g>`, 'route');
}
export const PATHS = { short: [[120, 420], [200, 260], [250, 215]], long: [[120, 420], [500, 445], [800, 330], [600, 110], [520, 100]] };
export function routeUpdate(svg, s) {
  const [x, y] = s.at;
  svg.querySelector('.fam').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.stairs').style.opacity = s.walked.includes('short') ? 1 : 0;
  svg.querySelector('.stop').style.opacity = s.stuck ? 1 : 0;
  svg.querySelector('.shade').style.opacity = s.walked.includes('long') ? 1 : 0;
}

/** What matters: a sign with words, or with pictures. */
export function signScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'שלט הכוונה בצומת', `${k.defs(id)}
${k.sky(id, 1000, 420)}<rect y="320" width="1000" height="100" fill="#a8c47e"/>
<rect x="490" y="120" width="20" height="210" fill="#7a5638"/>
<g transform="translate(500 140)"><path d="M-200 -40 H170 L210 0 L170 40 H-200Z" fill="#2f6a4a" stroke="#fff" stroke-width="4"/>
<text class="w" x="150" y="12" text-anchor="start" font-size="34" font-weight="800" fill="#fff" font-family="${FONT}">אזור פיקניק ושולחנות</text>
<g class="p" opacity="0"><rect x="-40" y="-12" width="80" height="12" fill="#fff"/><rect x="-34" y="0" width="8" height="22" fill="#fff"/><rect x="26" y="0" width="8" height="22" fill="#fff"/><circle cx="-110" r="20" fill="#fff"/><path d="M90 -20 L110 20 H70Z" fill="#fff"/></g></g>
<g transform="translate(330 400)">${k.kid(0, 0, .62, { shirt: '#f2c94c' })}</g>
<g class="q tr" opacity="0">${k.tag(330, 230, '', { w: 260, bg: '#c2512e', tcls: 'qt', size: 22 })}</g>`, 'sign');
}
export function signUpdate(svg, e) {
  svg.querySelector('.w').style.opacity = e === 'pic' ? 0 : 1;
  svg.querySelector('.p').style.opacity = e === 'pic' ? 1 : 0;
  svg.querySelector('.q').style.opacity = e ? 1 : 0;
  svg.querySelector('.qt').textContent = e === 'words' ? 'מה כתוב שם?' : e === 'pic' ? 'שולחן או ספסל?' : '';
}

/** Space console: navigation satellites. Each one says how far you are; the rings cross where you stand. */
export const SATS = [[150, 150, 292], [820, 180, 408], [560, 400, 198], [200, 380, 251]];
export function gpsScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'לווייני ניווט, ומעגלי המרחק מכל אחד', `${k.spaceDefs(id)}
<rect width="1000" height="440" fill="#0b2140"/>
<g opacity=".35" stroke="#4beeff">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 100} 0 V440"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 100} H1000"/>`).join('')}</g>
${SATS.map(([x, y, r], i) => `<g class="s s-${i} tr" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${['#5ee3a1', '#ffd36b', '#ff8a7a', '#b9a0ff'][i]}" stroke-width="5" stroke-dasharray="${i === 3 ? '0' : '14 8'}"/>${k.satellite(id, x, y, .45)}</g>`).join('')}
<g class="two tr" opacity="0"><circle cx="420" cy="260" r="14" fill="#fff"/><circle cx="429" cy="64" r="14" fill="#fff"/>${k.tag(600, 160, 'כאן? או כאן?', { w: 180, size: 20 })}</g>
<g class="one tr" opacity="0"><circle cx="420" cy="260" r="16" fill="#ffd36b"/><circle cx="420" cy="260" r="30" fill="none" stroke="#ffd36b" stroke-width="4" class="ping"/></g>`, 'gps');
}
export function gpsUpdate(svg, s) {
  SATS.forEach((_, i) => { svg.querySelector(`.s-${i}`).style.opacity = i < s.n ? 1 : 0; });
  svg.querySelector('.two').style.opacity = s.n === 2 ? 1 : 0;
  svg.querySelector('.one').style.opacity = s.n >= 3 ? 1 : 0;
}
