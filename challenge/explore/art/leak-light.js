// Illustrations for "האור בכיתה" (a light over the art table that flickers, and is fine whenever the inspector comes).
import * as k from './kit.js';

const FONT = k.FONT;

const THEME_ID = 'll-theme';
const THEME_CSS = `
.app.mission-leak-light .stage-briefing .brief-mission { display: none; }
.app.mission-leak-light .coach { display: none; }
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-leak-light');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}
// the school day on the timeline, read right to left like the page: x from 920 (8:00) to 80 (14:00), 140 units per hour
const X = h => 920 - (h - 8) * 140;
export const EVENTS = [8.6, 9.8, 10.8, 11.2, 12.7];          // when the corner light flickered; never during a visit
export const VISITS = [9 + 1 / 6, 11, 11 + 2 / 3, 13 + 1 / 3];   // when the worker can come: 9:10, 11:00, 11:40, 13:20

const A = n => k.asset('leak-light', n);
// A painted ceiling fixture (its panel faces down to the room) with a live glow and beam, so on, off and the
// flicker stay in code. cx is the panel's middle; mirror turns it to face the other side of the room.
function fixture(id, cx, cls, beamTo, o = {}) {
  const w = o.w || 250, sc = w / 1370, hh = 1086 * sc, mir = o.mirror ? -1 : 1, top = o.top ?? -30;
  const [bx, by, bw] = beamTo;
  return `<g class="${cls}">
  <path class="beam" d="M${cx - w * .32} ${top + 150 * sc + 40} L${bx - bw / 2} ${by} H${bx + bw / 2} L${cx + w * .32} ${top + 150 * sc + 40}Z" fill="url(#${id('beam')})" opacity=".28"/>
  <g transform="translate(${cx} 0) scale(${mir} 1)">${k.img(A('classroom-light-fixture'), -w / 2 - 42 * sc, top - 219 * sc + 20, 1448 * sc, hh)}</g>
  <g class="glow"><ellipse cx="${cx}" cy="${top + hh * .42}" rx="${w * .44}" ry="${hh * .16}" transform="rotate(${-14 * mir} ${cx} ${top + hh * .42})" fill="#fff8d6" opacity=".55" filter="url(#${id('gl')})"/></g>
  <g class="dim"><ellipse cx="${cx}" cy="${top + hh * .42}" rx="${w * .4}" ry="${hh * .12}" transform="rotate(${-14 * mir} ${cx} ${top + hh * .42})" fill="#2c3440" opacity="0"/></g>
</g>`;
}
const lightDefs = id => `<defs><linearGradient id="${id('beam')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></linearGradient>
<filter id="${id('gl')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
const ART = { x: 610, ground: 424, w: 240 };  // the art table, on the open floor, under the second fixture
const artTable = (x = ART.x, g = ART.ground, w = ART.w) => `<ellipse cx="${x}" cy="${g - 4}" rx="${w * .5}" ry="10" fill="#3a2a1a" opacity=".25"/>${k.img(A('art-table'), x - w / 2 - 40 * w / 1367, g - 1083 * w / 1367, 1448 * w / 1367, 1086 * w / 1367)}`;
function room(id, t, hgt = 563) {
  return `${lightDefs(id)}${k.img(A('classroom-background'), 0, 0, 1000, hgt, { fit: 'slice', align: 'xMidYMin' })}
<g transform="translate(872 64) scale(.62)"><circle r="40" fill="#fff" stroke="#3a4450" stroke-width="5"/><path class="hand-h" d="M0 0 V-22" stroke="#3a4450" stroke-width="5" stroke-linecap="round"/><path d="M0 0 H18" stroke="#3a4450" stroke-width="3" stroke-linecap="round"/></g>
${k.put('leak-light/classroom-teacher', 440, 384, 168)}
${artTable()}
${k.tag(ART.x + 44, 250, t.labels.corner, { w: 176, bg: '#5a3b8a', size: 22 })}
${fixture(id, 250, 'lamp-a', [250, 330, 280], { mirror: true, w: 210, top: -44 })}${fixture(id, ART.x, 'lamp-b flick', [ART.x, ART.ground - 70, 280], { w: 210, top: -44 })}`;
}

/** Act 1: the classroom, and under it the day from 8:00 to 14:00. A visit leaves a mark on the line; the flickers are
 *  drawn there only once the whole day was written down. */
export function dayScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const T = 500;
  return k.svg('0 0 1000 608', t.alt.day || '', `${k.defs(id)}
${room(id, t, 500)}
<g class="insp tr" opacity="0"><ellipse cx="522" cy="430" rx="34" ry="7" fill="#3a2a1a" opacity=".3"/>${k.put('shared/maintenance-worker', 522, 434, 198)}</g>
<g class="eyes tr" opacity="0">${[[380, 492, 'shared/girl-02'], [764, 486, 'shared/boy-03'], [814, 494, 'shared/girl-03']].map(([x, g, key]) => `<ellipse cx="${x}" cy="${g - 4}" rx="20" ry="5" fill="#3a2a1a" opacity=".3"/>${k.put(key, x, g, 150)}`).join('')}</g>
<rect y="${T}" width="1000" height="108" fill="#0b1a33"/>
<path d="M${X(14)} ${T + 50} H${X(8)}" stroke="#4a6a92" stroke-width="8" stroke-linecap="round"/>
<path class="watched" d="M${X(14)} ${T + 50} H${X(8)}" stroke="#4FE0C0" stroke-width="8" stroke-linecap="round" opacity="0"/>
${[8, 9, 10, 11, 12, 13, 14].map(h => `<path d="M${X(h)} ${T + 42} v16" stroke="#9fb6cc" stroke-width="3"/><text x="${X(h)}" y="${T + 82}" text-anchor="middle" font-size="20" fill="#cfe0f0">${h}:00</text>`).join('')}
${VISITS.map((h, i) => `<g class="vm vm-${i} tr" opacity="0" transform="translate(${X(h)} ${T + 50})"><circle r="17" fill="#fff" stroke="#4beeff" stroke-width="4"/><circle cy="-5" r="5" fill="#0b1a33"/><path d="M-9 10 Q0 -4 9 10Z" fill="#0b1a33"/></g>`).join('')}
${EVENTS.map((h, i) => `<g class="ev ev-${i} tr" opacity="0" transform="translate(${X(h)} ${T + 44}) scale(1.7)"><path d="M0 -14 L-9 3 H-1 L-5 17 L10 -3 H2 L7 -14Z" fill="#ffd36b" stroke="#0b1a33" stroke-width="1.5"/></g>`).join('')}`, 'light');
}
export function dayUpdate(svg, s) {
  const hNow = s.at ?? (s.visit >= 0 ? VISITS[s.visit] : s.log ? 14 : 8);
  svg.querySelector('.hand-h').style.transform = `rotate(${(hNow % 12) * 30}deg)`;
  svg.querySelector('.insp').style.opacity = s.visit >= 0 && !s.log ? 1 : 0;
  svg.querySelector('.eyes').style.opacity = s.visit < 0 || s.log ? 1 : 0;
  svg.querySelector('.lamp-b .glow').classList.toggle('blink', !!s.flick);
  svg.querySelector('.lamp-b .beam').style.opacity = s.flick ? .05 : .28;
  svg.querySelector('.lamp-b .glow').style.opacity = s.flick ? 0 : 1;
  svg.querySelector('.lamp-b .dim ellipse').style.opacity = s.flick ? .5 : 0;
  if (!s.log) VISITS.forEach((_, i) => { svg.querySelector(`.vm-${i}`).style.opacity = s.visits.includes(i) ? 1 : 0; });
  svg.querySelector('.watched').style.opacity = s.log ? 1 : 0;
  EVENTS.forEach((h, i) => { svg.querySelector(`.ev-${i}`).style.opacity = s.log && h <= hNow ? 1 : 0; });
}

/** Act 2: the same school day as act 1, the light in the corner written down: the same 5 dips, each dark for a different
 *  number of seconds (drawn wider than real, so a short one can be seen). Below, what each girl counted. */
export const DIPS = EVENTS.map((h, i) => [h, [1, 3, 1, 2, 6][i]]);   // [hour, seconds dark]
export function minuteScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const sx = h => 880 - (h - 8) * 132, ww = w => 12 + w * 7, HI = 84, LO = 220;
  let d = `M88 ${HI}`;
  for (const [h, w] of [...DIPS].sort((a, b) => b[0] - a[0])) d += ` H${sx(h) - ww(w) / 2} V${LO} H${sx(h) + ww(w) / 2} V${HI}`;
  d += ' H880';
  const bulb = (y, on) => `<g transform="translate(936 ${y})"><circle r="17" fill="${on ? '#ffe27a' : '#2c3f58'}" stroke="${on ? '#fff6c4' : '#7f97b0'}" stroke-width="3"/><path d="M-7 21 h14 M-5 27 h10" stroke="#cfe0f0" stroke-width="4" stroke-linecap="round"/></g>`;
  const girl = (cls, x, key, name) => `<g class="who-${cls}" transform="translate(${x} 0)"><rect x="-215" y="400" width="430" height="186" rx="24" fill="#12294a"/><clipPath id="${id(cls)}"><rect x="60" y="400" width="150" height="186"/></clipPath><g clip-path="url(#${id(cls)})">${k.put(key, 135, 790, 380)}</g>
<text x="30" y="452" text-anchor="start" font-size="27" font-weight="700" fill="#eaf6ff">${name}</text><text class="n-${cls}" x="-70" y="534" text-anchor="middle" font-size="76" font-weight="700" fill="#ffd36b"></text></g>`;
  return k.svg('0 0 1000 608', t.alt.minute || '', `
<rect width="1000" height="608" fill="#07172d"/>
${bulb(HI, true)}${bulb(LO, false)}
<path d="${d}" fill="none" stroke="#ffe27a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
${DIPS.map(([h, w], i) => `<g class="dip dip-${i}" transform="translate(${sx(h)} 296)"><path d="M0 -58 V-36" stroke="#4a6a92" stroke-width="3"/><circle r="25" fill="#1d3a5a" stroke="#4a6a92" stroke-width="4"/><text y="10" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">${w}</text></g>`).join('')}
<g transform="translate(936 296)" stroke="#4beeff" stroke-width="4" fill="none" stroke-linecap="round"><circle r="19"/><path d="M0 -11 V0 H8"/></g><text x="936" y="346" text-anchor="middle" font-size="22" font-weight="700" fill="#cfe0f0">${t.labels.sec}</text>
${girl('hila', 735, 'shared/girl-02', t.labels.hila)}${girl('friend', 265, 'shared/girl-03', t.labels.friend)}`, 'minute');
}
export function minuteUpdate(svg, s) {
  DIPS.forEach(([, w], i) => {
    const on = s.min && w >= s.min, c = svg.querySelector(`.dip-${i} circle`);
    c.style.fill = on ? '#C20D5C' : '#1d3a5a';
    c.style.stroke = on ? '#fff' : '#4a6a92';
  });
  svg.querySelector('.n-hila').textContent = 5;
  svg.querySelector('.n-friend').textContent = 1;
  // the rule on trial belongs to the girl who counted that way
  svg.querySelector('.who-hila').style.opacity = s.min === 5 ? .4 : 1;
  svg.querySelector('.who-friend').style.opacity = s.min === 1 ? .4 : 1;
}

/** What matters: close the art corner, or keep working there. */
export function cornerScene(uid) {
  const id = s => `${uid}-${s}`;
  const kid = (x, key, hh = 168, g = 400) => `<ellipse cx="${x}" cy="${g - 2}" rx="22" ry="6" fill="#3a2a1a" opacity=".3"/>${k.put(key, x, g, hh)}`;
  return k.svg('0 0 1000 420', 'פינת היצירה בכיתה', `${k.defs(id)}${lightDefs(id)}
${k.img(A('classroom-background'), 0, 0, 1000, 420, { fit: 'slice', align: 'xMidYMin' })}
${artTable(500, 380, 175)}
${fixture(id, 500, 'lamp-c', [500, 330, 340], { w: 240, top: -50 }).replace('class="glow"', 'class="glow blink"')}
<g class="tape tr" opacity="0"><path d="M380 300 H620" stroke="#f2c94c" stroke-width="16" stroke-dasharray="30 20"/>${k.tag(500, 200, 'סגור עד הבדיקה', { w: 210, bg: '#c2512e' })}</g>
<g class="kids-in tr">${kid(380, 'shared/girl-02')}${kid(622, 'shared/girl-03')}</g>
<g class="kids-out tr" opacity="0">${kid(236, 'shared/girl-02', 160, 410)}${kid(292, 'shared/girl-03', 156, 410)}${kid(682, 'shared/boy-03', 162, 410)}${kid(724, 'shared/boy-01', 164, 410)}</g>
${k.put('leak-light/classroom-teacher', 760, 404, 220)}
<g class="warn tr" opacity="0">${k.tag(500, 192, 'עובדים מתחת לאור מהבהב', { w: 290, bg: '#c2512e' })}</g>`, 'corner');
}
export function cornerUpdate(svg, e) {
  svg.querySelector('.tape').style.opacity = e === 'close' ? 1 : 0;
  svg.querySelector('.kids-in').style.opacity = e === 'close' ? 0 : 1;
  svg.querySelector('.kids-out').style.opacity = e === 'close' ? 1 : 0;
  svg.querySelector('.warn').style.opacity = e === 'stay' ? 1 : 0;
}

/** Space: Hubble and the readings of one device that helps to point it, over an hour or over a week. In the hour that
 *  was watched nothing happens; in a week the same line jumps five times. */
const JUMPS = [.12, .31, .55, .74, .9];
export function gyroScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const [x0, x1, y] = [70, 930, 456];
  const line = jumps => { let d = `M${x0} ${y}`; for (let i = 1; i <= 86; i++) { const f = i / 86; d += ` L${(x0 + f * (x1 - x0)).toFixed(0)} ${jumps.some(p => Math.abs(p - f) < .006) ? y - 84 : (y + Math.sin(i * 1.7) * 7).toFixed(1)}`; } return d; };
  const at = p => x0 + Math.round(p * 86) / 86 * (x1 - x0);
  return k.svg('0 0 1000 608', t.alt.gyro || '', `${k.spaceDefs(id)}
${k.img(k.asset('shared', 'space-earth-horizon'), 0, 0, 1000, 608, { fit: 'slice', align: 'xMidYMax' })}
<g>${k.img(A('hubble-telescope'), 430, 22, 440, 292)}</g>${k.tag(836, 268, t.labels.hubble, { w: 130, size: 24 })}
<g transform="translate(226 158)"><path d="M118 0 L330 -4" stroke="#fff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/><circle r="116" fill="#07172d" stroke="#4beeff" stroke-width="4"/>${k.img(A('gyroscope'), -64, -96, 128, 176)}</g>${k.tag(226, 286, t.labels.device, { w: 130, size: 24 })}
<rect x="24" y="330" width="952" height="254" rx="22" fill="#07172d" stroke="#4beeff" stroke-opacity=".5" stroke-width="3"/>
<rect x="${x0}" y="${y - 24}" width="${x1 - x0}" height="48" rx="8" fill="#5ee3a1" opacity=".14"/>
<path class="g-wait" d="M${x0} ${y} H${x1}" stroke="#4a6a92" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>
<path class="g-hour tr" d="${line([])}" fill="none" stroke="#5ee3a1" stroke-width="5" stroke-linejoin="round" opacity="0"/>
<g class="g-week tr" opacity="0"><path d="${line(JUMPS)}" fill="none" stroke="#ffd36b" stroke-width="5" stroke-linejoin="round"/>${JUMPS.map(p => `<circle cx="${at(p).toFixed(0)}" cy="${y - 84}" r="13" fill="#C20D5C" stroke="#fff" stroke-width="4"/>`).join('')}</g>
<g class="g-span tr" opacity="0" data-hour="${t.labels.hour}" data-week="${t.labels.week}"><path d="M${x0} 520 v22 M${x1} 520 v22 M${x0} 531 H${x1}" stroke="#cfe0f0" stroke-width="3"/><rect x="430" y="508" width="140" height="46" fill="#07172d"/><text x="500" y="540" text-anchor="middle" font-size="27" font-weight="700" fill="#eaf6ff">${t.labels.hour}</text></g>`, 'gyro');
}
export function gyroUpdate(svg, s) {
  svg.querySelector('.g-wait').style.opacity = s.span ? 0 : 1;
  svg.querySelector('.g-hour').style.opacity = s.span === 'hour' ? 1 : 0;
  svg.querySelector('.g-week').style.opacity = s.span === 'week' ? 1 : 0;
  const g = svg.querySelector('.g-span');
  g.style.opacity = s.span ? 1 : 0;
  if (s.span) g.querySelector('text').textContent = g.dataset[s.span];
}
