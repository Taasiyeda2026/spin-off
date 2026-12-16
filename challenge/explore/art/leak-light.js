// Illustrations for "האור בכיתה" (a light over the art table that flickers, and is fine whenever the inspector comes).
import * as k from './kit.js';

const FONT = k.FONT;
// the school day on the timeline: x from 80 (8:00) to 920 (14:00), 140 units per hour
const X = h => 80 + (h - 8) * 140;
export const LESSONS = [[8, 9, 'חשבון'], [9, 9.5, 'הפסקה'], [9.5, 10.5, 'מדעים'], [10.5, 11.5, 'אומנות'], [11.5, 12, 'הפסקה'], [12, 14, 'עברית']];
export const EVENTS = [8.6, 9.8, 10.8, 11.2, 12.7];          // when the corner light flickered (seen only in art)
export const VISITS = [9.2, 11.7, 13.3];                    // when the inspector can come

function room(id) {
  const lamp = (x, cls) => `<g class="${cls}" transform="translate(${x} 70)"><rect x="-90" y="-10" width="180" height="22" rx="6" fill="#d9dee3" stroke="#a9b2ba" stroke-width="3"/><rect class="tube" x="-80" y="10" width="160" height="10" rx="5" fill="#fffbe0"/><path class="beam" d="M-80 20 L-150 300 H150 L80 20Z" fill="#fff6c4" opacity=".28"/></g>`;
  return `<rect width="1000" height="560" fill="#efe8da"/><rect y="0" width="1000" height="60" fill="#d8d0c0"/>
<rect x="60" y="100" width="300" height="160" rx="8" fill="#2f5a46" stroke="#8a6a4a" stroke-width="8"/><text x="210" y="190" text-anchor="middle" font-size="34" direction="ltr" fill="#e9f2ea" opacity=".8" font-family="${FONT}">2 + 3 = 5</text>
<g transform="translate(760 110)"><circle r="40" fill="#fff" stroke="#3a4450" stroke-width="5"/><path class="hand-h" d="M0 0 V-22" stroke="#3a4450" stroke-width="5" stroke-linecap="round"/><path d="M0 0 H18" stroke="#3a4450" stroke-width="3" stroke-linecap="round"/></g>
<rect y="330" width="1000" height="80" fill="#c9b99c"/>
<g transform="translate(240 330)"><rect x="-110" y="-14" width="220" height="16" rx="4" fill="#a7774c"/><rect x="-100" y="2" width="10" height="60" fill="#7a5638"/><rect x="90" y="2" width="10" height="60" fill="#7a5638"/></g>
<g transform="translate(720 330)"><rect x="-130" y="-14" width="260" height="16" rx="4" fill="#a7774c"/><rect x="-120" y="2" width="10" height="60" fill="#7a5638"/><rect x="110" y="2" width="10" height="60" fill="#7a5638"/><rect x="-80" y="-30" width="70" height="16" fill="#8e5bd0"/><rect x="10" y="-26" width="60" height="12" fill="#e2503c"/>${k.tag(0, -70, 'פינת היצירה', { w: 170, bg: '#5a3b8a', size: 20 })}</g>
${lamp(240, 'lamp-a')}${lamp(720, 'lamp-b flick')}`;
}

/** Act 1: the classroom and the day's timeline. */
export function dayScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'הכיתה, גוף התאורה מעל פינת היצירה, וציר הזמן של יום הלימודים', `${k.defs(id)}
${room(id)}
<g class="insp tr" opacity="0">${k.adult(560, 405, .6, { shirt: '#3a6ea5', cap: '#f2c94c' })}</g>
<g class="eyes tr" opacity="0">${[150, 300, 420].map(x => k.kid(x, 405, .5, { shirt: ['#e2503c', '#3aa57a', '#2f83ff'][x % 3] , arm: 'point' })).join('')}</g>
<rect x="40" y="430" width="920" height="120" rx="14" fill="#0b1a33" opacity=".94"/>
${LESSONS.map(([a, b, n]) => `<rect x="${X(a) + 2}" y="452" width="${(b - a) * 140 - 4}" height="34" rx="8" fill="${n === 'אומנות' ? '#5a3b8a' : n === 'הפסקה' ? '#2a3a52' : '#1d3a5a'}"/><text x="${(X(a) + X(b)) / 2}" y="476" text-anchor="middle" font-size="18" font-weight="800" fill="#dfeefc" font-family="${FONT}">${n}</text>`).join('')}
${[8, 10, 12, 14].map(h => `<text x="${X(h)}" y="540" text-anchor="middle" font-size="16" fill="#9fb6cc" font-family="${FONT}">${h}:00</text>`).join('')}
<g class="evs">${EVENTS.map((h, i) => `<g class="ev ev-${i} tr" opacity="0" transform="translate(${X(h)} 504)"><path d="M0 -10 L-7 4 H-1 L-4 14 L8 -2 H2 L6 -10Z" fill="#ffd36b"/></g>`).join('')}</g>
<g class="seen">${EVENTS.map((h, i) => `<circle class="rep rep-${i} tr" opacity="0" cx="${X(h)}" cy="504" r="15" fill="none" stroke="#5ee3a1" stroke-width="4"/>`).join('')}</g>
<g class="vmarks">${VISITS.map((h, i) => `<g class="vm vm-${i} tr" opacity="0" transform="translate(${X(h)} 446)"><path d="M0 0 V60" stroke="#4beeff" stroke-width="4"/><circle r="8" fill="#4beeff"/></g>`).join('')}</g>
<g class="now tr"><path d="M0 446 V520" stroke="#fff" stroke-width="3"/></g>`, 'light');
}
export function dayUpdate(svg, s) {
  const hNow = s.visit >= 0 ? VISITS[s.visit] : s.log ? 14 : 10.8;
  svg.querySelector('.now').style.transform = `translateX(${X(hNow)}px)`;
  svg.querySelector('.hand-h').style.transform = `rotate(${(hNow % 12) * 30}deg)`;
  svg.querySelector('.insp').style.opacity = s.visit >= 0 && !s.log ? 1 : 0;
  svg.querySelector('.eyes').style.opacity = s.visit < 0 && !s.log ? 1 : 0;
  svg.querySelector('.lamp-b').classList.toggle('blink', !!s.flick);
  svg.querySelector('.lamp-b .beam').style.opacity = s.flick ? .05 : .28;
  s.visits.forEach(i => { svg.querySelector(`.vm-${i}`).style.opacity = 1; });
  EVENTS.forEach((h, i) => {
    svg.querySelector(`.ev-${i}`).style.opacity = s.log || (h > 10.5 && h < 11.5) ? 1 : 0;
    svg.querySelector(`.rep-${i}`).style.opacity = s.log && h > 10.5 && h < 11.5 ? 1 : 0;
  });
}

/** Act 2: one minute of brightness, measured from afar. Dips of different lengths. */
export const DIPS = [[6, .2], [14, 1.6], [22, .4], [31, 3], [42, .3], [50, .8]];   // [second, how long dark]
export function minuteScene(uid) {
  const id = s => `${uid}-${s}`;
  const sx = t => 60 + t * 14.5;
  let d = 'M60 90';
  for (const [t, w] of DIPS) d += ` H${sx(t)} V250 H${sx(t + Math.max(w, .25))} V90`;
  d += ' H930';
  return k.svg('0 0 1000 440', 'גרף האור בדקה אחת: ירידות קצרות וארוכות', `${k.defs(id)}
<rect width="1000" height="440" rx="18" fill="#07172d"/>
<text x="940" y="50" text-anchor="start" font-size="22" font-weight="800" fill="#9fb6cc" font-family="${FONT}">כמה אור יש בפינה, דקה אחת</text>
<path d="M60 250 H930" stroke="#1d3a5a" stroke-width="2"/>
<g class="thr tr"><rect x="60" y="260" width="870" height="0" fill="#ffd36b" opacity=".0"/></g>
<path d="${d}" fill="none" stroke="#ffe27a" stroke-width="6" stroke-linejoin="round"/>
${DIPS.map(([t, w], i) => `<g class="dip dip-${i}" transform="translate(${sx(t + Math.max(w, .25) / 2)} 290)"><circle r="20" fill="#1d3a5a"/><text class="dn" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}"></text><text y="48" text-anchor="middle" font-size="22" fill="#9fb6cc" font-family="${FONT}">${w < 1 ? `${w * 10}/10` : w} שנ׳</text></g>`).join('')}
<g transform="translate(420 395)">${k.kid(30, 30, .3, { shirt: '#8e5bd0' })}<text class="o1" x="0" y="8" font-size="28" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start"></text></g>
<g transform="translate(860 395)">${k.kid(30, 30, .3, { shirt: '#3aa57a', hair: '#8a5a2a' })}<text class="o2" x="0" y="8" font-size="28" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start"></text></g>`, 'minute');
}
export function minuteUpdate(svg, s) {
  let n = 0;
  DIPS.forEach(([, w], i) => {
    const on = w * 10 >= s.min - .01;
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
  return k.svg('0 0 1000 420', 'פינת היצירה בכיתה', `${k.defs(id)}
<rect width="1000" height="420" fill="#efe8da"/><rect y="320" width="1000" height="100" fill="#c9b99c"/>
<g transform="translate(500 70)"><rect x="-90" y="-10" width="180" height="22" rx="6" fill="#d9dee3"/><rect class="tube blink" x="-80" y="10" width="160" height="10" rx="5" fill="#fffbe0"/></g>
<g transform="translate(500 320)"><rect x="-150" y="-14" width="300" height="16" rx="4" fill="#a7774c"/><rect x="-140" y="2" width="10" height="60" fill="#7a5638"/><rect x="130" y="2" width="10" height="60" fill="#7a5638"/></g>
<g class="tape tr" opacity="0"><path d="M300 200 H700" stroke="#f2c94c" stroke-width="16" stroke-dasharray="30 20"/>${k.tag(500, 160, 'סגור עד הבדיקה', { w: 210, bg: '#c2512e' })}</g>
<g class="kids-in tr">${k.kid(420, 330, .7, { shirt: '#e2503c' })}${k.kid(580, 330, .7, { shirt: '#3aa57a' })}</g>
<g class="kids-out tr" opacity="0">${k.kid(120, 330, .62, { shirt: '#e2503c' })}${k.kid(180, 330, .62, { shirt: '#3aa57a' })}${k.kid(850, 330, .62, { shirt: '#2f83ff' })}${k.kid(900, 330, .62, { shirt: '#f08a3c' })}</g>
<g class="warn tr" opacity="0">${k.tag(500, 260, 'עובדים מתחת לאור מהבהב', { w: 290, bg: '#c2512e' })}</g>`, 'corner');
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
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'טלסקופ החלל האבל וגרף הקריאות של ג׳ירוסקופ', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 23)}
<g transform="translate(160 200)"><g class="float"><g transform="rotate(-20)"><rect x="-110" y="-34" width="200" height="68" rx="30" fill="url(#${id('foil')})"/><rect x="90" y="-30" width="40" height="60" rx="8" fill="#5a646c"/><rect x="-30" y="-110" width="40" height="76" fill="url(#${id('sol')})" stroke="#8a6a2a"/><rect x="-30" y="34" width="40" height="76" fill="url(#${id('sol')})" stroke="#8a6a2a"/></g></g>${k.tag(0, 150, 'האבל', { w: 110, size: 20 })}</g>
<g transform="translate(330 40)">
  <rect width="640" height="340" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4"/>
  <text x="620" y="40" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">קריאות הג׳ירוסקופ</text>
  <rect x="30" y="150" width="580" height="60" fill="#5ee3a1" opacity=".1"/>
  <path class="g-line" d="" fill="none" stroke="#5ee3a1" stroke-width="4" stroke-linejoin="round"/>
  <text class="g-span" x="320" y="320" text-anchor="middle" font-size="22" font-weight="900" fill="#ecf8ff" font-family="${FONT}"></text>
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
