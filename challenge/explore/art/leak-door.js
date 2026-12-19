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
export function doorScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 500', 'כניסה לספרייה: דלת זכוכית אוטומטית, חיישן מעליה, ותצוגת ספרים', `${k.defs(id)}
${k.img(A('library-entrance-background'), 0, -31.5, 1000, 563)}
<g class="who-far"></g>
${k.put('leak-door/librarian', 676, 400, 172)}
<g class="zone tr"><path d="M500 46 L330 492 H670Z" fill="#4beeff" opacity=".14"/><ellipse cx="500" cy="482" rx="176" ry="16" fill="#4beeff" opacity=".22"/><path d="M500 46 L330 492 M500 46 L670 492" stroke="#4beeff" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/></g>
${doorway(id, D1)}
${sensor(500, 14, 84)}
<g class="stand tr">${standArt(230)}</g>
<g class="wind tr" opacity="0" stroke="#7fb5d6" stroke-width="6" stroke-linecap="round" fill="none"><path d="M60 250 H260 q30 0 30 -24"/><path d="M40 300 H230"/><path d="M80 350 H250 q24 0 24 20"/></g>
<g class="who tr" opacity="0"><g class="who-in"></g></g>
<g transform="translate(858 40)"><rect x="-136" y="-24" width="272" height="56" rx="12" fill="#0b1a33"/><text class="timer" y="12" text-anchor="middle" font-size="25" font-weight="900" fill="#fff" font-family="${FONT}">סגורה</text></g>`, 'door');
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
  svg.querySelector('.stand').style.transform = `translate(${s.windy ? 360 : 150}px, 486px)`;
  svg.querySelector('.stand').style.transition = 'transform 1.2s ease';
  svg.querySelector('.wind').style.opacity = s.windy ? 1 : 0;
  svg.querySelector('.flaps').style.opacity = s.windy ? 1 : 0;
  svg.querySelector('.timer').textContent = open ? (s.secs ? `פתוחה ${s.secs} שנ׳` : 'נפתחת…') : s.last ? `הייתה פתוחה ${s.last} שנ׳` : 'סגורה';
}

/** Act 2: the librarian's log, one row per event. Columns appear when the player chooses to note them. */
export const ROWS = [
  // the same visitors as in act 1, with the same times; the long ones happen morning and afternoon alike
  { time: 'א׳ 9:10', secs: 5, people: 'ילד ממהר', wind: false, stand: false },
  { time: 'א׳ 15:40', secs: 40, people: 'אין', wind: true, stand: true },
  { time: 'ב׳ 9:30', secs: 38, people: 'אין', wind: true, stand: true },
  { time: 'ב׳ 10:05', secs: 26, people: 'קבוצה', wind: false, stand: false },
  { time: 'ג׳ 11:30', secs: 14, people: 'כיסא גלגלים', wind: false, stand: false },
  { time: 'ג׳ 17:00', secs: 42, people: 'אין', wind: true, stand: true }
];
export function logScene(uid) {
  const id = s => `${uid}-${s}`;
  const col = (key, x, head) => `<g class="col col-${key} tr" opacity="0"><text x="${x}" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">${head}</text>${ROWS.map((r, i) => `<text x="${x}" y="${116 + i * 62}" text-anchor="middle" font-size="24" font-weight="700" fill="#ecf8ff" font-family="${FONT}" class="cell">${key === 'people' ? r.people : key === 'wind' ? (r.wind ? 'רוח חזקה' : '—') : (r.stand ? 'ליד הדלת' : '—')}</text>`).join('')}</g>`;
  return k.svg('0 0 1000 520', 'יומן האירועים של הספרנית', `${k.defs(id)}
<rect width="1000" height="520" rx="18" fill="#07172d"/>
<g class="hl"></g>
<text x="900" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">מתי</text>
<text x="740" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">כמה שניות</text>
${ROWS.map((r, i) => `<path d="M30 ${80 + i * 62} H970" stroke="#1d3a5a"/><text x="900" y="${116 + i * 62}" text-anchor="middle" font-size="24" fill="#ecf8ff" font-family="${FONT}">${r.time}</text><g transform="translate(740 ${108 + i * 62})"><rect x="-84" y="-17" width="${Math.min(120, r.secs * 2.8)}" height="18" rx="8" fill="${r.secs > 30 ? '#ff8a7a' : '#5ee3a1'}"/><text x="46" y="0" direction="ltr" font-size="22" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start">${r.secs}</text></g>`).join('')}
${col('people', 560, 'מי היה שם')}${col('wind', 380, 'רוח')}${col('stand', 180, 'תצוגה')}
<g class="nofaces tr" opacity="0">${k.tag(500, 488, 'לא מצלמים פנים', { w: 230, bg: '#c2512e' })}</g>`, 'log');
}
export function logUpdate(svg, s) {
  for (const c of ['people', 'wind', 'stand']) svg.querySelector(`.col-${c}`).style.opacity = s.cols.includes(c) ? 1 : 0;
  svg.querySelector('.nofaces').style.opacity = s.faces ? 1 : 0;
  svg.querySelector('.hl').innerHTML = s.cols.includes('wind') ? ROWS.map((r, i) => r.wind ? `<rect x="30" y="${82 + i * 62}" width="940" height="58" rx="8" fill="#ffd36b" opacity=".16"/>` : '').join('') : '';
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

/** Space console: Voyager 1's data, far beyond the planets. One stream of numbers makes no sense. */
export function voyagerScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'החללית וויאג׳ר 1, רחוק מאוד מכדור הארץ, ומסכי הנתונים', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 41)}
<g transform="translate(220 200)"><g class="vg float">${k.img(A('voyager-1'), -170, -167, 340, 333)}</g></g>
<path class="beam" d="M260 190 L980 120" stroke="#4beeff" stroke-width="3" stroke-dasharray="10 12" opacity=".6"/>
<g transform="translate(560 40)">
  <rect width="420" height="340" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4"/>
  <g class="tile-sig"><rect x="20" y="20" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="52" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">עוצמת האות</text><path class="sig-line" d="M40 90 H380" stroke="#5ee3a1" stroke-width="5"/></g>
  <g class="tile-att"><rect x="20" y="126" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="158" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">דיווח הכיוון</text><text class="att-v" x="40" y="196" direction="ltr" text-anchor="start" font-size="26" font-weight="900" fill="#ff8a7a" font-family="monospace">7F 00 ## 3A ??</text></g>
  <g class="tile-ant"><rect x="20" y="232" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="264" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">האנטנה מכוונת לכדור הארץ?</text><text class="ant-v" x="380" y="302" text-anchor="start" font-size="26" font-weight="900" fill="#ffd36b" font-family="${FONT}">?</text></g>
</g>`, 'voyager');
}
export function voyagerUpdate(svg, s) {
  svg.querySelector('.att-v').textContent = s.noise;
  const av = svg.querySelector('.ant-v');
  av.textContent = s.ant ? 'כן: האות חזק' : '?';
  av.style.fill = s.ant ? '#5ee3a1' : '#ffd36b';
  svg.querySelector('.tile-att rect').style.stroke = s.seen.includes('att') ? '#ff8a7a' : 'none';
  svg.querySelector('.tile-sig rect').style.stroke = s.seen.includes('sig') ? '#5ee3a1' : 'none';
  svg.querySelector('.tile-ant rect').style.stroke = s.ant ? '#5ee3a1' : 'none';
  svg.querySelectorAll('.tile-att rect, .tile-sig rect, .tile-ant rect').forEach(r => { r.style.strokeWidth = '4px'; });
}
