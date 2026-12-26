// Illustrations for "הדלת שלא נסגרת" (the library's automatic glass door that sometimes stays open).
import * as k from './kit.js';

const FONT = k.FONT;

const A = n => k.asset('leak-door', n);
const PANEL = 469 / 1377;
// The doorway of the painted entrance, in each scene's box: the door is four painted frames over live glass:
// two fixed side lights and two sliding panels that meet in the middle and slide behind them.
function doorway(id, D, o = {}) {
  const h = D.y1 - D.y0, w = h * PANEL, mid = (D.x0 + D.x1) / 2;
  const pane = (x, cls = '') => `<g class="${cls}"><rect x="${x + w * .04}" y="${D.y0 + h * .015}" width="${w * .92}" height="${h * .97}" fill="url(#${id('gl')})"/>${k.img(A('sliding-door-panel'), x, D.y0, w, h)}</g>`;
  return `<defs><linearGradient id="${id('gl')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f4fa" stop-opacity=".26"/><stop offset=".45" stop-color="#cfe6f0" stop-opacity=".1"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".2"/><stop offset="1" stop-color="#bcd8e6" stop-opacity=".14"/></linearGradient></defs>
${pane(D.x0)}${pane(D.x1 - w)}
<g class="${o.l || 'panel-l'} tr">${pane(mid - w)}</g><g class="${o.r || 'panel-r'} tr">${pane(mid)}</g>`;
}
const slideBy = D => (D.x1 - D.x0) / 2 - (D.y1 - D.y0) * PANEL;   // how far a sliding panel travels to open
const D1 = { x0: 240, x1: 756, y0: 48, y1: 457 };                // the doorway in act 1 (1000×500)
const sensor = (cx, y, w) => `<g class="sensor">${k.img(A('door-motion-sensor'), cx - w / 2, y, w, w * 418 / 1024)}<circle class="led tr" cx="${cx + w * .32}" cy="${y + w * .2}" r="${w * .045}" fill="#5ee3a1"/></g>`;
const shadowAt = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .18}" fill="#3a2a1a" opacity=".28"/>`;
const standArt = h => `${shadowAt(0, -2, h * .3)}${k.img(A('library-display-stand'), -h * .257, -h, h * .514, h)}<g class="flaps"><path d="M${h * .24} ${-h * .9} q30 10 40 -4 M${h * .24} ${-h * .72} q34 8 44 -6" stroke="#e2503c" stroke-width="6" fill="none"/></g>`;

/** Act 1: the library entrance. A sliding glass door, the motion sensor above it and its zone, a display stand. */
export function doorScene(uid, t) {
  const id = s => `${uid}-${s}`;
  return k.svg('88 0 824 500', t.alt.door || '', `${k.defs(id)}
${k.img(A('library-entrance-background'), 0, -31.5, 1000, 563)}
<g class="who-far"></g>
${k.put('leak-door/librarian', 676, 400, 172)}
<g class="zone tr"><path d="M500 46 L330 492 H670Z" fill="#4beeff" opacity=".14"/><ellipse cx="500" cy="482" rx="176" ry="16" fill="#4beeff" opacity=".22"/><path d="M500 46 L330 492 M500 46 L670 492" stroke="#4beeff" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/></g>
${doorway(id, D1)}
${sensor(500, 14, 84)}
<g class="stand tr">${standArt(230)}</g>
<g class="who tr" opacity="0"><g class="who-in"></g></g>
<g class="time tr" opacity="0" transform="translate(${D1.x1 + 62} 46)"><rect x="-90" y="-30" width="180" height="60" rx="30" fill="#0b1a33"/><g transform="translate(58 0)" stroke="#4beeff" stroke-width="3.5" fill="none" stroke-linecap="round"><circle r="15"/><path d="M0 -8 V0 H6"/></g><text class="timer" x="34" y="9" text-anchor="start" font-size="25" font-weight="700" fill="#fff" data-t='${JSON.stringify(t.labels.secs)}'></text></g>`, 'door');
}
// who comes in: drawn with their feet at 0,0 and about life size at the threshold
const WHO = {
  fast: () => `${shadowAt(0, 0, 30)}${k.put('shared/boy-01', 0, 2, 276)}`,
  slow: () => `${shadowAt(0, 0, 70)}${k.put('leak-door/library-visitor-wheelchair', 0, 4, 260)}`,
  group: () => [[-76, 'shared/girl-01', 260], [0, 'shared/boy-02', 270], [72, 'shared/girl-03', 264]].map(([x, key, hh]) => `${shadowAt(x, 0, 26)}${k.put(key, x, 2, hh)}`).join('')
};
// three moments of walking in: in front of the door, in the doorway, inside the library
const STEPS = [{ x: 470, y: 496, s: 1.08 }, { x: 498, y: 458, s: .9 }, { x: 540, y: 392, s: .58 }];
export function doorUpdate(svg, s) {
  const open = s.open, d = slideBy(D1);
  svg.querySelector('.panel-l').style.transform = open ? `translateX(${-d}px)` : '';
  svg.querySelector('.panel-r').style.transform = open ? `translateX(${d}px)` : '';
  svg.querySelector('.led').style.fill = open ? '#ffd36b' : '#5ee3a1';
  const w = svg.querySelector('.who');
  if (s.who && w.dataset.k !== s.who) { w.dataset.k = s.who; w.querySelector('.who-in').innerHTML = WHO[s.who](); }
  // once past the door the visitor is behind it
  const far = svg.querySelector('.who-far');
  if (s.walk === 2 && w.parentNode !== far) far.append(w);
  if (s.walk !== 2 && w.parentNode === far) svg.querySelector('.stand').after(w);
  w.style.opacity = s.who ? 1 : 0;
  w.style.transition = `transform ${s.who === 'slow' ? 3 : 1.6}s linear, opacity .3s`;
  const p = STEPS[s.walk] || STEPS[0];
  w.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
  svg.querySelector('.stand').style.transform = `translate(180px, 486px)`;
  svg.querySelector('.flaps').style.opacity = 0;
  // how long the door stayed open, once it is known
  const tm = svg.querySelector('.timer');
  svg.querySelector('.time').style.opacity = s.last ? 1 : 0;
  if (s.last) tm.textContent = JSON.parse(tm.dataset.t)[s.last];
}

/** Act 2: the librarian's log, one row for every opening. The hour and the seconds are there from the start; a column is
 *  added for each detail the player chooses to write down. Who, wind and stand are pictures, so they need no words. */
export const ROWS = [
  // the same visitors as in act 1, with the same times; the long ones happen morning and afternoon alike
  { time: '9:10', secs: 5, who: 'fast', both: false },
  { time: '15:40', secs: 40, who: '', both: true },
  { time: '9:30', secs: 38, who: '', both: true },
  { time: '10:05', secs: 26, who: 'group', both: false },
  { time: '11:30', secs: 14, who: 'slow', both: false },
  { time: '17:00', secs: 42, who: '', both: true }
];
export function logScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const Y = i => 116 + i * 78, none = (x, y) => `<path d="M${x - 14} ${y + 34} h28" stroke="#7f97b0" stroke-width="5" stroke-linecap="round"/>`;
  const pic = {
    fast: (x, y) => k.put('shared/boy-01', x, y + 70, 66),
    slow: (x, y) => k.put('leak-door/library-visitor-wheelchair', x, y + 70, 66),
    group: (x, y) => [[-30, 'shared/girl-01'], [0, 'shared/boy-02'], [30, 'shared/girl-03']].map(([d, key]) => k.put(key, x + d, y + 70, 66)).join('')
  };
  const wind = (x, y) => `<g transform="translate(${x} ${y + 36})" stroke="#8fd0ff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-34 -8 H16 q16 0 16 -10 q0 -9 -10 -9"/><path d="M-34 6 H30 q12 0 12 10 q0 9 -10 9"/><path d="M-26 20 H8"/></g>`;
  const stand = (x, y) => k.img(A('library-display-stand'), x - 18, y + 3, 35, 68);
  const X = { people: 545, wind: 350, stand: 132 };
  const cell = { people: (row, i) => row.who ? pic[row.who](X.people, Y(i)) : none(X.people, Y(i)), wind: (row, i) => (row.both ? wind : none)(X.wind, Y(i)), stand: (row, i) => (row.both ? stand : none)(X.stand, Y(i)) };
  const col = key => `<g class="col col-${key} tr" opacity="0"><text x="${X[key]}" y="72" text-anchor="middle" font-size="21" font-weight="700" fill="#4beeff">${t.labels[key]}</text>${ROWS.map(cell[key]).join('')}</g>`;
  return k.svg('0 0 1000 608', t.alt.log || '', `
<rect width="1000" height="608" fill="#07172d"/>
<g class="hl tr" opacity="0">${ROWS.map((row, i) => row.both ? `<rect x="18" y="${Y(i) + 3}" width="964" height="72" rx="12" fill="#ffd36b" opacity=".17"/>` : '').join('')}</g>
<g transform="translate(908 64)" stroke="#4beeff" stroke-width="4" fill="none" stroke-linecap="round"><circle r="19"/><path d="M0 -11 V0 H8"/></g>
<g transform="translate(748 64)" stroke="#4beeff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="-24" y="-20" width="48" height="40" rx="4"/><path d="M-7 -20 V20 M7 -20 V20 M-12 0 H-19 M12 0 H19"/></g>
${ROWS.map((row, i) => `<path d="M18 ${Y(i)} H982" stroke="#1d3a5a" stroke-width="2"/><text x="908" y="${Y(i) + 47}" text-anchor="middle" font-size="25" fill="#ecf8ff">${row.time}</text><rect x="${842 - row.secs * 3}" y="${Y(i) + 52}" width="${row.secs * 3}" height="10" rx="5" fill="${row.secs > 30 ? '#ff9a7a' : '#5ee3a1'}"/><text x="842" y="${Y(i) + 40}" text-anchor="start" font-size="24" font-weight="700" fill="#ecf8ff">${t.labels.secs[row.secs] || `${row.secs}${t.labels.sec ? ` ${t.labels.sec}` : ''}`}</text>`).join('')}
${col('people')}${col('wind')}${col('stand')}`, 'log');
}
export function logUpdate(svg, s) {
  for (const c of ['people', 'wind', 'stand']) svg.querySelector(`.col-${c}`).style.opacity = s.cols.includes(c) ? 1 : 0;
  svg.querySelector('.hl').style.opacity = s.hl ? 1 : 0;
}

/** What matters: shorten the open time, or keep it. */
const D2 = { x0: 240, x1: 756, y0: 40, y1: 449 };   // the doorway in the 1000×420 box
export function entryScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'הכניסה לספרייה ומבקרים', `${k.defs(id)}
${k.img(A('library-entrance-background'), 0, -40, 1000, 563)}
${k.put('leak-door/librarian', 660, 382, 172)}
${doorway(id, D2, { l: 'pl', r: 'pr' })}
${sensor(500, 6, 84)}
<g transform="translate(110 418)">${standArt(200)}</g>
<g class="hot tr" opacity="0"><g stroke="#ff9a5a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M480 300 q10 -14 0 -28 t0 -28"/><path d="M520 300 q10 -14 0 -28 t0 -28"/></g>${k.tag(500, 70, 'אוויר חם נכנס', { w: 200, bg: '#c2512e' })}</g>
<g class="slow tr">${shadowAt(320, 416, 70)}${k.put('leak-door/library-visitor-wheelchair', 320, 420, 230)}</g>
<g class="warn tr" opacity="0">${k.tag(320, 150, 'רגע, עוד לא עברתי!', { w: 250, bg: '#c2512e' })}</g>`, 'entry');
}
export function entryUpdate(svg, e) {
  const open = e === 'keep', d = slideBy(D2);
  svg.querySelector('.pl').style.transform = open || e === '' ? `translateX(${-d}px)` : '';
  svg.querySelector('.pr').style.transform = open || e === '' ? `translateX(${d}px)` : '';
  svg.querySelector('.hot').style.opacity = open ? 1 : 0;
  svg.querySelector('.warn').style.opacity = e === 'short' ? 1 : 0;
  svg.querySelector('.slow').style.transform = open ? 'translate(178px, -14px) scale(.94)' : '';
}

/** Space: Voyager 1 far beyond the planets, and two screens: what it reports about its direction, and the signal that
 *  reaches the Earth. The beam to the Earth is the explanation, so it is lit only after the question. */
export const SCREENS = { att: [556, 60, 400, 220], sig: [556, 326, 400, 220] };
export function voyagerScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const [, y0] = SCREENS.att, [, y1] = SCREENS.sig;
  const frame = (key, y) => `<rect x="556" y="${y}" width="400" height="220" rx="20" fill="#07172d" stroke="#4beeff" stroke-opacity=".5" stroke-width="3"/><text x="932" y="${y + 44}" text-anchor="start" font-size="25" font-weight="700" fill="#eaf6ff">${t.labels[key]}</text><g class="off-${key} tr"><rect x="580" y="${y + 64}" width="352" height="132" rx="10" fill="#0f2544"/><circle cx="756" cy="${y + 130}" r="24" fill="none" stroke="#4beeff" stroke-width="5"/><path d="M756 ${y + 98} V${y + 128}" stroke="#4beeff" stroke-width="6" stroke-linecap="round"/></g>`;
  // the direction it reports jumps about without any order; the signal stays high and even
  const jump = [[640, -30], [706, 160], [772, 75], [838, 250], [904, 10]].map(([x, d], i) => `<g transform="translate(${x - 16} ${y0 + (i % 2 ? 158 : 112)}) rotate(${d})"><path d="M0 22 V-20 M-11 -9 L0 -22 L11 -9" stroke="#ff9a7a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
  const wave = Array.from({ length: 45 }, (_, i) => `${i ? 'L' : 'M'}${590 + i * 7.6} ${(y1 + 104 + Math.sin(i * .9) * 26).toFixed(1)}`).join(' ');
  return k.svg('0 0 1000 608', t.alt.voyager || '', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 608, 41)}
<g class="beam tr" opacity="0"><path d="M250 262 L78 556" stroke="#5ee3a1" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/></g>
<g><circle cx="70" cy="568" r="17" fill="#4aa3e0"/><path d="M60 560 q8 -8 16 -2 q-2 8 -8 8z" fill="#7cb86a"/><circle cx="70" cy="568" r="24" fill="none" stroke="#8fd0ff" stroke-width="3" opacity=".6"/></g>
${k.img(A('voyager-1'), 60, 60, 420, 411)}
${frame('att', y0)}<g class="on-att tr" opacity="0">${jump}</g>
${frame('sig', y1)}<g class="on-sig tr" opacity="0"><path d="${wave}" fill="none" stroke="#5ee3a1" stroke-width="6" stroke-linejoin="round"/><g fill="#5ee3a1">${[0, 1, 2, 3].map(i => `<rect x="${590 + i * 22}" y="${y1 + 190 - i * 11}" width="15" height="${10 + i * 11}" rx="3"/>`).join('')}</g></g>`, 'voyager');
}
export function voyagerUpdate(svg, s) {
  for (const key of ['att', 'sig']) {
    svg.querySelector(`.on-${key}`).style.opacity = s.seen.includes(key) ? 1 : 0;
    svg.querySelector(`.off-${key}`).style.opacity = s.seen.includes(key) ? 0 : 1;
  }
  svg.querySelector('.beam').style.opacity = s.beam ? 1 : 0;
}
