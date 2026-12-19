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
export const LESSONS = [[8, 9, 'חשבון'], [9, 9.5, 'הפסקה'], [9.5, 10.5, 'מדעים'], [10.5, 11.5, 'אומנות'], [11.5, 12, 'הפסקה'], [12, 14, 'עברית']];
export const EVENTS = [8.6, 9.8, 10.8, 11.2, 12.7];          // when the corner light flickered (seen only in art)
export const VISITS = [9.2, 11.0, 11.7, 13.3];              // when the inspector can come (11:00 is in the art lesson)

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
function room(id, hgt = 563) {
  return `${lightDefs(id)}${k.img(A('classroom-background'), 0, 0, 1000, hgt, { fit: 'slice', align: 'xMidYMin' })}
<g transform="translate(872 64) scale(.62)"><circle r="40" fill="#fff" stroke="#3a4450" stroke-width="5"/><path class="hand-h" d="M0 0 V-22" stroke="#3a4450" stroke-width="5" stroke-linecap="round"/><path d="M0 0 H18" stroke="#3a4450" stroke-width="3" stroke-linecap="round"/></g>
${k.put('leak-light/classroom-teacher', 440, 384, 168)}
${artTable()}
${k.tag(ART.x + 44, 250, 'פינת היצירה', { w: 170, bg: '#5a3b8a', size: 20 })}
${fixture(id, 250, 'lamp-a', [250, 330, 280], { mirror: true, w: 210, top: -44 })}${fixture(id, ART.x, 'lamp-b flick', [ART.x, ART.ground - 70, 280], { w: 210, top: -44 })}`;
}

/** Act 1: the classroom and the day's timeline. */
export function dayScene(uid) {
  const id = s => `${uid}-${s}`;
  // the room above (0..500), the day's timeline below it (500..600): the timeline never covers anyone
  const T = 500;
  return k.svg('0 0 1000 600', 'הכיתה, גוף התאורה מעל פינת היצירה, וציר הזמן של יום הלימודים', `${k.defs(id)}
${room(id, 500)}
<g class="insp tr" opacity="0"><ellipse cx="522" cy="430" rx="34" ry="7" fill="#3a2a1a" opacity=".3"/>${k.put('shared/maintenance-worker', 522, 434, 198)}</g>
<g class="eyes tr" opacity="0">${[[380, 492, 'shared/girl-02'], [764, 486, 'shared/boy-03'], [814, 494, 'shared/girl-03']].map(([x, g, key]) => `<ellipse cx="${x}" cy="${g - 4}" rx="20" ry="5" fill="#3a2a1a" opacity=".3"/>${k.put(key, x, g, 150)}`).join('')}</g>
<rect x="0" y="${T}" width="1000" height="100" fill="#0b1a33"/><path d="M0 ${T} H1000" stroke="#4beeff" stroke-opacity=".35" stroke-width="2"/>
${LESSONS.map(([a, b, n]) => `<rect x="${X(b) + 2}" y="${T + 12}" width="${(b - a) * 140 - 4}" height="32" rx="8" fill="${n === 'אומנות' ? '#5a3b8a' : n === 'הפסקה' ? '#2a3a52' : '#1d3a5a'}"/><text x="${(X(a) + X(b)) / 2}" y="${T + 35}" text-anchor="middle" font-size="18" font-weight="800" fill="#dfeefc" font-family="${FONT}">${n}</text>`).join('')}
${[8, 10, 12, 14].map(h => `<text x="${X(h)}" y="${T + 92}" text-anchor="middle" font-size="16" fill="#9fb6cc" font-family="${FONT}">${h}:00</text>`).join('')}
<g class="evs">${EVENTS.map((h, i) => `<g class="ev ev-${i} tr" opacity="0" transform="translate(${X(h)} ${T + 62})"><path d="M0 -10 L-7 4 H-1 L-4 14 L8 -2 H2 L6 -10Z" fill="#ffd36b"/></g>`).join('')}</g>
<g class="seen">${EVENTS.map((h, i) => `<circle class="rep rep-${i} tr" opacity="0" cx="${X(h)}" cy="${T + 62}" r="15" fill="none" stroke="#5ee3a1" stroke-width="4"/>`).join('')}</g>
<g class="vmarks">${VISITS.map((h, i) => `<g class="vm vm-${i} tr" opacity="0" transform="translate(${X(h)} ${T + 48})"><path d="M0 0 V30" stroke="#4beeff" stroke-width="4" stroke-linecap="round"/><circle r="6" fill="#4beeff"/></g>`).join('')}</g>
<g class="now tr"><path d="M0 ${T + 46} V${T + 80}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`, 'light');
}
export function dayUpdate(svg, s) {
  const hNow = s.visit >= 0 ? VISITS[s.visit] : s.log ? 14 : 10.8;
  svg.querySelector('.now').style.transform = `translateX(${X(hNow)}px)`;
  svg.querySelector('.hand-h').style.transform = `rotate(${(hNow % 12) * 30}deg)`;
  svg.querySelector('.insp').style.opacity = s.visit >= 0 && !s.log ? 1 : 0;
  svg.querySelector('.eyes').style.opacity = s.visit < 0 && !s.log ? 1 : 0;
  svg.querySelector('.lamp-b .glow').classList.toggle('blink', !!s.flick);
  svg.querySelector('.lamp-b .beam').style.opacity = s.flick ? .05 : .28;
  svg.querySelector('.lamp-b .dim ellipse').style.opacity = s.flick ? .35 : 0;
  s.visits.forEach(i => { svg.querySelector(`.vm-${i}`).style.opacity = 1; });
  EVENTS.forEach((h, i) => {
    svg.querySelector(`.ev-${i}`).style.opacity = s.log || (h > 10.5 && h < 11.5) ? 1 : 0;
    svg.querySelector(`.rep-${i}`).style.opacity = s.log && h > 10.5 && h < 11.5 ? 1 : 0;
  });
}

/** Act 2: the same school day as act 1, the light in the corner measured from afar: the same 5 dips, each dark
 *  for a different number of seconds (the dips are drawn wider than real, so a short one can be seen). */
export const DIPS = EVENTS.map((h, i) => [h, [1, 3, 1, 2, 6][i]]);   // [hour, seconds dark]
export function minuteScene(uid) {
  const id = s => `${uid}-${s}`;
  const sx = h => 930 - (h - 8) * 145, ww = w => 10 + w * 4;
  let d = 'M60 90';
  for (const [h, w] of [...DIPS].sort((a, b) => b[0] - a[0])) d += ` H${sx(h) - ww(w) / 2} V250 H${sx(h) + ww(w) / 2} V90`;
  d += ' H930';
  return k.svg('0 0 1000 440', 'גרף האור בפינה במשך יום לימודים: ירידות קצרות וארוכות', `${k.defs(id)}
<rect width="1000" height="440" rx="18" fill="#07172d"/>
<text x="940" y="50" text-anchor="start" font-size="22" font-weight="800" fill="#9fb6cc" font-family="${FONT}">כמה אור יש בפינה, יום לימודים שלם</text>
<path d="M60 250 H930" stroke="#1d3a5a" stroke-width="2"/>
${[[8, '8:00'], [14, '14:00']].map(([h, l]) => `<text x="${sx(h)}" y="274" text-anchor="middle" font-size="17" fill="#9fb6cc" font-family="${FONT}">${l}</text>`).join('')}
<path d="${d}" fill="none" stroke="#ffe27a" stroke-width="6" stroke-linejoin="round"/>
${DIPS.map(([h, w], i) => `<g class="dip dip-${i}" transform="translate(${sx(h)} 300)"><circle r="20" fill="#1d3a5a"/><text class="dn" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}"></text><text y="46" text-anchor="middle" font-size="19" fill="#9fb6cc" font-family="${FONT}">${w === 1 ? 'שנייה' : `${w} שנ׳`}</text></g>`).join('')}
<g transform="translate(420 395)">${k.put('shared/girl-02', 30, 34, 58)}<text class="o1" x="0" y="8" font-size="28" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start"></text></g>
<g transform="translate(860 395)">${k.put('shared/girl-03', 30, 34, 58)}<text class="o2" x="0" y="8" font-size="28" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start"></text></g>`, 'minute');
}
export function minuteUpdate(svg, s) {
  let n = 0;
  DIPS.forEach(([, w], i) => {
    const on = w >= s.min;
    const g = svg.querySelector(`.dip-${i}`);
    g.querySelector('circle').style.fill = on ? '#e2503c' : '#1d3a5a';
    g.querySelector('.dn').textContent = on ? ++n : '';
  });
  svg.querySelector('.o1').textContent = s.agreed ? `הילה ספרה ${n}` : `הילה ספרה ${s.hila ?? '?'}`;
  svg.querySelector('.o2').textContent = s.agreed ? `החברה ספרה ${n}` : `החברה ספרה ${s.friend ?? '?'}`;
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

/** Space console: Hubble and the readings of one gyroscope, over an hour, a day or a week. */
const SPIKES = { hour: [], day: [.55], week: [.12, .31, .55, .74, .9] };
export function gyroScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'טלסקופ החלל האבל וגרף הקריאות של ג׳ירוסקופ', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 23)}
<g transform="translate(165 92)"><g class="float">${k.img(A('hubble-telescope'), -120, -80, 240, 158)}</g></g>${k.tag(165, 192, 'האבל', { w: 110, size: 20 })}
<g transform="translate(165 228)">${k.img(A('gyroscope'), -50, 0, 100, 138)}</g>${k.tag(165, 392, 'ג׳ירוסקופ', { w: 120, size: 17 })}
<g transform="translate(330 56)">
  <rect width="640" height="330" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4"/>
  <text x="620" y="38" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">קריאות הג׳ירוסקופ</text>
  <rect x="30" y="146" width="580" height="60" fill="#5ee3a1" opacity=".1"/>
  <path class="g-line" d="" fill="none" stroke="#5ee3a1" stroke-width="4" stroke-linejoin="round"/>
  <text class="g-span" x="320" y="308" text-anchor="middle" font-size="22" font-weight="900" fill="#ecf8ff" font-family="${FONT}"></text>
</g>`, 'gyro');
}
export function gyroUpdate(svg, s) {
  const sp = SPIKES[s.span] || [];
  let d = 'M30 180';
  for (let i = 1; i <= 58; i++) {
    const f = i / 58, hit = sp.some(p => Math.abs(p - f) < .009);
    d += ` L${30 + f * 580} ${hit ? 60 : 180 + Math.sin(i * 1.7) * 8}`;
  }
  const line = svg.querySelector('.g-line');
  line.setAttribute('d', d);
  line.style.stroke = sp.length ? '#ffd36b' : '#5ee3a1';
  svg.querySelector('.g-span').textContent = { hour: 'שעה אחת', day: 'יום אחד', week: 'שבוע שלם' }[s.span] || '';
}
