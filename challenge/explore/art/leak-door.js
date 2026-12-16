// Illustrations for "הדלת שלא נסגרת" (the library's automatic glass door that sometimes stays open).
import * as k from './kit.js';

const FONT = k.FONT;

/** Act 1: the entrance, side view. Sliding glass door, a motion sensor and its zone, a display stand. */
export function doorScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 500', 'כניסה לספרייה: דלת זכוכית אוטומטית, חיישן מעליה, ותצוגת ספרים', `${k.defs(id)}
<rect width="1000" height="500" fill="#e9e2d4"/>
<rect x="0" y="0" width="1000" height="60" fill="#cfc4ae"/>
<rect y="420" width="1000" height="80" fill="#b9ad96"/><path d="M0 420 H1000" stroke="#9a8e78" stroke-width="3"/>
<g opacity=".6">${[60, 160, 760, 860].map(x => `<rect x="${x}" y="120" width="80" height="220" rx="6" fill="#8a6a4a"/>${[0, 1, 2, 3].map(r => `<rect x="${x + 6}" y="${132 + r * 52}" width="68" height="40" fill="${['#c0392b', '#2f83ff', '#3aa57a', '#f0a03c'][(r + x) % 4]}" opacity=".8"/>`).join('')}`).join('')}</g>
<g class="zone tr"><path d="M500 92 L360 420 H640Z" fill="#4beeff" opacity=".12"/><path d="M500 92 L360 420 M500 92 L640 420" stroke="#4beeff" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/></g>
<rect x="390" y="90" width="220" height="330" fill="#8a949c"/>
<g class="panel-l tr"><rect x="398" y="98" width="102" height="322" fill="url(#${id('glass')})" stroke="#6d7880" stroke-width="4"/></g>
<g class="panel-r tr"><rect x="500" y="98" width="102" height="322" fill="url(#${id('glass')})" stroke="#6d7880" stroke-width="4"/></g>
<rect x="470" y="70" width="60" height="22" rx="6" fill="#2a3138"/><circle class="led tr" cx="500" cy="81" r="6" fill="#5ee3a1"/>
<g class="stand tr"><rect x="-40" y="-120" width="80" height="120" rx="6" fill="#6a3fa0"/>${[0, 1, 2].map(r => `<rect x="-32" y="${-110 + r * 36}" width="64" height="26" fill="#f2c94c" opacity=".9"/>`).join('')}<g class="flaps"><path d="M40 -110 q30 10 40 -4 M40 -80 q34 8 44 -6" stroke="#e2503c" stroke-width="6" fill="none"/></g></g>
<g class="wind tr" opacity="0" stroke="#7fb5d6" stroke-width="6" stroke-linecap="round" fill="none"><path d="M60 250 H260 q30 0 30 -24"/><path d="M40 300 H230"/><path d="M80 350 H250 q24 0 24 20"/></g>
<g class="who tr" opacity="0"><g class="who-in"></g></g>
<g transform="translate(860 40)"><rect x="-110" y="-24" width="220" height="56" rx="12" fill="#0b1a33"/><text class="timer" y="14" text-anchor="middle" font-size="28" font-weight="900" fill="#fff" font-family="${FONT}">סגורה</text></g>`, 'door');
}
const WHO = {
  fast: () => k.kid(0, 0, .8, { shirt: '#2f83ff', arm: 'down' }),
  slow: () => `${k.adult(0, 0, .72, { shirt: '#8a5a3a', hair: '#c9c9c9' })}<rect x="22" y="-90" width="34" height="44" rx="6" fill="#e9e2d4" stroke="#8a7a5a" stroke-width="3"/>`,
  group: () => `${k.kid(-50, 0, .65, { shirt: '#e2503c' })}${k.kid(0, 0, .7, { shirt: '#3aa57a' })}${k.kid(50, 0, .62, { shirt: '#f08a3c' })}`
};
export function doorUpdate(svg, s) {
  const open = s.open;
  svg.querySelector('.panel-l').style.transform = open ? 'translateX(-92px)' : '';
  svg.querySelector('.panel-r').style.transform = open ? 'translateX(92px)' : '';
  svg.querySelector('.led').style.fill = open ? '#ffd36b' : '#5ee3a1';
  const w = svg.querySelector('.who');
  if (s.who && w.dataset.k !== s.who) { w.dataset.k = s.who; w.querySelector('.who-in').innerHTML = WHO[s.who](); }
  w.style.opacity = s.who ? 1 : 0;
  w.style.transition = `transform ${s.who === 'slow' ? 3 : 1.6}s linear, opacity .3s`;
  w.style.transform = `translate(${[160, 500, 860][s.walk]}px, 420px)`;
  svg.querySelector('.stand').style.transform = `translate(${s.windy ? 420 : 250}px, 420px)`;
  svg.querySelector('.stand').style.transition = 'transform 1.2s ease';
  svg.querySelector('.wind').style.opacity = s.windy ? 1 : 0;
  svg.querySelector('.timer').textContent = open ? (s.secs ? `פתוחה ${s.secs} שנ׳` : 'נפתחת…') : s.last ? `הייתה פתוחה ${s.last} שנ׳` : 'סגורה';
}

/** Act 2: the librarian's log, one row per event. Columns appear when the player chooses to note them. */
export const ROWS = [
  { time: 'א׳ 9:10', secs: 6, people: 'אחד', wind: false, stand: false },
  { time: 'א׳ 15:40', secs: 40, people: 'אין', wind: true, stand: true },
  { time: 'ב׳ 10:05', secs: 14, people: 'קבוצה', wind: false, stand: false },
  { time: 'ב׳ 16:20', secs: 38, people: 'אין', wind: true, stand: true },
  { time: 'ג׳ 11:30', secs: 12, people: 'אחת, לאט', wind: false, stand: false },
  { time: 'ג׳ 17:00', secs: 42, people: 'אין', wind: true, stand: true }
];
export function logScene(uid) {
  const id = s => `${uid}-${s}`;
  const col = (key, x, head) => `<g class="col col-${key} tr" opacity="0"><text x="${x}" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">${head}</text>${ROWS.map((r, i) => `<text x="${x}" y="${116 + i * 62}" text-anchor="middle" font-size="24" font-weight="700" fill="#ecf8ff" font-family="${FONT}" class="cell">${key === 'people' ? r.people : key === 'wind' ? (r.wind ? 'רוח חזקה' : '—') : (r.stand ? 'ליד הדלת' : '—')}</text>`).join('')}</g>`;
  return k.svg('0 0 1000 520', 'יומן האירועים של הספרנית', `${k.defs(id)}
<rect width="1000" height="520" rx="18" fill="#07172d"/>
<g class="hl"></g>
<text x="900" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">מתי</text>
<text x="740" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#4beeff" font-family="${FONT}">כמה זמן</text>
${ROWS.map((r, i) => `<path d="M30 ${80 + i * 62} H970" stroke="#1d3a5a"/><text x="900" y="${116 + i * 62}" text-anchor="middle" font-size="24" fill="#ecf8ff" font-family="${FONT}">${r.time}</text><g transform="translate(740 ${108 + i * 62})"><rect x="-60" y="-18" width="${Math.min(120, r.secs * 2.8)}" height="20" rx="8" fill="${r.secs > 30 ? '#ff8a7a' : '#5ee3a1'}"/><text x="70" y="0" font-size="22" font-weight="800" fill="#ecf8ff" font-family="${FONT}" text-anchor="start">${r.secs}</text></g>`).join('')}
${col('people', 560, 'מי היה שם')}${col('wind', 380, 'רוח')}${col('stand', 180, 'תצוגה')}
<g class="nofaces tr" opacity="0">${k.tag(500, 488, 'לא מצלמים פנים', { w: 230, bg: '#c2512e' })}</g>`, 'log');
}
export function logUpdate(svg, s) {
  for (const c of ['people', 'wind', 'stand']) svg.querySelector(`.col-${c}`).style.opacity = s.cols.includes(c) ? 1 : 0;
  svg.querySelector('.nofaces').style.opacity = s.faces ? 1 : 0;
  svg.querySelector('.hl').innerHTML = s.cols.includes('wind') ? ROWS.map((r, i) => r.wind ? `<rect x="30" y="${82 + i * 62}" width="940" height="58" rx="8" fill="#ffd36b" opacity=".16"/>` : '').join('') : '';
}

/** What matters: shorten the open time, or keep it. */
export function entryScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'הכניסה לספרייה ומבקרים', `${k.defs(id)}
<rect width="1000" height="420" fill="#e9e2d4"/><rect y="350" width="1000" height="70" fill="#b9ad96"/>
<rect x="400" y="60" width="200" height="290" fill="#8a949c"/>
<g class="pl tr"><rect x="406" y="66" width="94" height="284" fill="url(#${id('glass')})" stroke="#6d7880" stroke-width="4"/></g><g class="pr tr"><rect x="500" y="66" width="94" height="284" fill="url(#${id('glass')})" stroke="#6d7880" stroke-width="4"/></g>
<g class="hot tr" opacity="0" stroke="#ff9a5a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M480 300 q10 -14 0 -28 t0 -28"/><path d="M520 300 q10 -14 0 -28 t0 -28"/>${k.tag(500, 40, 'אוויר חם נכנס', { w: 200, bg: '#c2512e' })}</g>
<g class="slow tr">${k.adult(300, 360, .72, { shirt: '#8a5a3a', hair: '#c9c9c9' })}</g>
<g class="warn tr" opacity="0">${k.tag(300, 120, 'רגע, עוד לא עברתי!', { w: 250, bg: '#c2512e' })}</g>`, 'entry');
}
export function entryUpdate(svg, e) {
  const open = e === 'keep';
  svg.querySelector('.pl').style.transform = open || e === '' ? 'translateX(-88px)' : '';
  svg.querySelector('.pr').style.transform = open || e === '' ? 'translateX(88px)' : '';
  svg.querySelector('.hot').style.opacity = open ? 1 : 0;
  svg.querySelector('.warn').style.opacity = e === 'short' ? 1 : 0;
  svg.querySelector('.slow').style.transform = open ? 'translateX(300px)' : '';
}

/** Space console: Voyager 1's data, far beyond the planets. One stream of numbers makes no sense. */
export function voyagerScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'החללית וויאג׳ר 1, רחוק מאוד מכדור הארץ, ומסכי הנתונים', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 41)}
<g transform="translate(200 210)"><g class="vg float"><circle r="70" fill="#e9eef1" opacity=".1"/><path d="M-60 -10 Q0 -60 60 -10Z" fill="#f2f4f6" stroke="#aab4bb" stroke-width="3"/><rect x="-20" y="-10" width="40" height="44" fill="url(#${id('foil')})"/><path d="M0 34 L-80 110 M0 34 L90 90 M20 0 L140 -40" stroke="#c9d0d6" stroke-width="4"/><circle cx="-80" cy="110" r="8" fill="#8a949c"/></g></g>
<path class="beam" d="M260 190 L980 120" stroke="#4beeff" stroke-width="3" stroke-dasharray="10 12" opacity=".6"/>
<g transform="translate(560 40)">
  <rect width="420" height="340" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4"/>
  <g class="tile-sig"><rect x="20" y="20" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="52" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">עוצמת האות</text><path class="sig-line" d="M40 90 H380" stroke="#5ee3a1" stroke-width="5"/></g>
  <g class="tile-att"><rect x="20" y="126" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="158" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">דיווח הכיוון</text><text class="att-v" x="40" y="196" direction="ltr" text-anchor="start" font-size="26" font-weight="900" fill="#ff8a7a" font-family="monospace">7F 00 ## 3A ??</text></g>
  <g class="tile-ant"><rect x="20" y="232" width="380" height="90" rx="12" fill="#0b2140"/><text x="380" y="264" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">האנטנה מכוונת לכדור הארץ</text><text class="ant-v" x="380" y="302" text-anchor="start" font-size="26" font-weight="900" fill="#5ee3a1" font-family="${FONT}">?</text></g>
</g>`, 'voyager');
}
export function voyagerUpdate(svg, s) {
  svg.querySelector('.att-v').textContent = s.noise;
  svg.querySelector('.ant-v').textContent = s.ant ? 'כן, האות מגיע' : '—';
  svg.querySelector('.tile-att rect').style.stroke = s.seen.includes('att') ? '#ff8a7a' : 'none';
  svg.querySelector('.tile-sig rect').style.stroke = s.seen.includes('sig') ? '#5ee3a1' : 'none';
  svg.querySelector('.tile-ant rect').style.stroke = s.ant ? '#5ee3a1' : 'none';
  svg.querySelectorAll('.tile-att rect, .tile-sig rect, .tile-ant rect').forEach(r => { r.style.strokeWidth = '4px'; });
}
