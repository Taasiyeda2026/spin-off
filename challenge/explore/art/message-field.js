// Illustrations for "קשר בין קבוצות בשטח" (two groups in a nature park, no signal between them).
import * as k from './kit.js';

const FONT = k.FONT;
export const SPOTS = {
  rest: [700, 190, 'א'], shade: [860, 330, 'א'], bridge: [250, 250, 'ב'], late: [140, 120, 'ב']
};

/** Act 1: the park map. Each group sees only its own half; the other half is in fog. */
export function mapScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 460', 'מפת הפארק: פינת המנוחה, החניון, השביל לנחל והגשר', `${k.defs(id)}
<rect width="1000" height="460" rx="18" fill="#cfe0b0"/>
<path d="M0 300 Q120 260 200 280 T380 250 T520 320" stroke="#6fb3e0" stroke-width="26" fill="none" stroke-linecap="round"/>
<rect x="225" y="226" width="60" height="44" rx="6" fill="#a7774c" stroke="#7a5638" stroke-width="4"/>
<path d="M120 120 Q300 160 420 200 T700 170 L860 330" stroke="#e9d8b8" stroke-width="18" fill="none" stroke-linecap="round" stroke-dasharray="2 0"/>
<path d="M120 120 Q160 200 250 250" stroke="#e9d8b8" stroke-width="14" fill="none" stroke-linecap="round"/>
${k.tree(590, 185, .55)}${k.tree(800, 190, .6)}${k.tree(330, 110, .5, 'pine')}${k.tree(80, 350, .6, 'pine')}
<g transform="translate(860 330)"><rect x="-60" y="-24" width="120" height="70" rx="6" fill="#9aa4ad"/>${[0, 1, 2].map(i => `<rect x="${-50 + i * 36}" y="-16" width="28" height="18" rx="4" fill="${['#c0392b', '#2f83ff', '#f2c94c'][i]}"/>`).join('')}${k.tag(0, 80, 'חניון', { w: 90, size: 22 })}</g>
<g transform="translate(700 170)"><rect x="-40" y="0" width="80" height="12" fill="#a7774c"/>${k.tag(0, -56, 'פינת המנוחה', { w: 160, size: 22 })}</g>
<g class="fogA tr"><rect x="480" y="0" width="520" height="460" rx="18" fill="#dfe6ee" opacity=".92"/><text x="740" y="240" text-anchor="middle" font-size="30" font-weight="800" fill="#7a8a9a" font-family="${FONT}">לא רואים מכאן</text></g>
<g class="fogB tr"><rect x="0" y="0" width="480" height="460" rx="18" fill="#dfe6ee" opacity=".92"/><text x="240" y="240" text-anchor="middle" font-size="30" font-weight="800" fill="#7a8a9a" font-family="${FONT}">לא רואים מכאן</text></g>
<g class="grpA tr">${k.kid(650, 200, .38, { shirt: '#2f83ff' })}${k.kid(680, 200, .36, { shirt: '#e2503c' })}${k.adult(720, 200, .34, { shirt: '#3aa57a' })}</g>
<g class="grpB tr">${k.kid(150, 150, .38, { shirt: '#f08a3c' })}${k.kid(180, 150, .36, { shirt: '#8e5bd0' })}${k.adult(110, 150, .34, { shirt: '#b05a7a' })}</g>
${Object.entries(SPOTS).map(([key, [x, y]]) => `<g class="note note-${key} tr" opacity="0" transform="translate(${x} ${y - 70})"><circle r="26" fill="#0b1a33"/><text y="10" text-anchor="middle" font-size="30" font-weight="900" fill="#ffd36b" font-family="${FONT}">!</text></g>`).join('')}
<g class="pin tr" opacity="0">${Object.keys(SPOTS).map(key => `<circle class="pin-${key}" r="0"/>`).join('')}</g>
<path class="goA tr" d="M700 190 L850 300" stroke="#2f83ff" stroke-width="10" fill="none" stroke-dasharray="18 12" opacity="0"/>
<path class="goB tr" d="M250 230 Q480 300 680 190" stroke="#f08a3c" stroke-width="10" fill="none" stroke-dasharray="18 12" opacity="0"/>
<g class="clash tr" opacity="0">${k.tag(560, 410, 'אף אחד לא פגש אף אחד', { w: 300, bg: '#c2512e' })}</g>`, 'fieldmap');
}
export function mapUpdate(svg, s) {
  const alone = s.alone;
  svg.querySelector('.fogA').style.opacity = !alone && s.view === 'a' ? 1 : 0;
  svg.querySelector('.fogB').style.opacity = !alone && s.view === 'b' ? 1 : 0;
  for (const key of Object.keys(SPOTS)) svg.querySelector(`.note-${key}`).style.opacity = s.found.includes(key) ? 1 : 0;
  svg.querySelector('.goA').style.opacity = alone ? 1 : 0;
  svg.querySelector('.goB').style.opacity = alone ? 1 : 0;
  svg.querySelector('.clash').style.opacity = alone ? 1 : 0;
  svg.querySelector('.grpA').style.transform = alone ? 'translate(150px, 130px)' : '';
}

/** Act 2: the guide climbs the path to find a moment of signal; the children stay in the shade below. */
export function hillScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 480', 'המדריך עולה בשביל, הילדים נשארים בצל למטה', `${k.defs(id)}
${k.sky(id, 1000, 480)}
<path d="M0 480 V400 Q300 390 500 300 T1000 60 V480Z" fill="#8aa86a"/><path d="M0 480 V430 Q300 420 520 350 T1000 140 V480Z" fill="#6f8f52"/>
<path d="M200 420 Q420 380 560 300 T860 120" stroke="#e9d8b8" stroke-width="14" fill="none" stroke-linecap="round"/>
${k.tree(120, 420, .7)}${k.tree(250, 425, .6)}
<g class="kids">${k.kid(150, 440, .45, { shirt: '#2f83ff' })}${k.kid(190, 440, .42, { shirt: '#e2503c' })}${k.kid(230, 440, .44, { shirt: '#f2c94c' })}</g>
<g class="guide tr-slow"><g class="g-in">${k.adult(0, 0, .5, { shirt: '#3aa57a', arm: 'up' })}</g></g>
<g class="sight tr" opacity="0">${k.tag(200, 330, 'הילדים לא בטווח ראייה!', { w: 290, bg: '#c2512e', size: 22 })}</g>
<g class="sig tr"></g>
<g transform="translate(830 400)"><rect x="-150" y="-50" width="300" height="100" rx="16" fill="#0b1a33" opacity=".92"/><text class="st1" x="130" y="-8" text-anchor="start" font-size="26" font-weight="800" fill="#ecf8ff" font-family="${FONT}"></text><text class="st2" x="130" y="30" text-anchor="start" font-size="26" font-weight="800" fill="#5ee3a1" font-family="${FONT}"></text></g>`, 'hill');
}
const STEPS = [[260, 420], [480, 330], [640, 250], [860, 120]];
export function hillUpdate(svg, s) {
  const [x, y] = STEPS[s.h];
  svg.querySelector('.guide').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.sight').style.opacity = s.h === 3 ? 1 : 0;
  const bars = s.h >= 2 ? (s.h === 3 ? 2 : 1) : 0;
  svg.querySelector('.sig').innerHTML = `<g transform="translate(${x + 40} ${y - 160})">${[0, 1, 2].map(b => `<rect x="${b * 16}" y="${-b * 12}" width="12" height="${16 + b * 12}" rx="2" fill="${b < bars ? '#5ee3a1' : '#30455e'}"/>`).join('')}</g>`;
  svg.querySelector('.st1').textContent = s.acked ? 'ההודעה: ✓✓ התקבלה' : s.sent ? 'ההודעה: ✓ נשלחה' : s.queued ? 'ההודעה: מחכה…' : 'ההודעה: עוד לא';
  svg.querySelector('.st2').textContent = s.acked ? '״ממשיכים לפינת המנוחה״' : '';
}

/** What matters: wait at the rest corner, or move to better shade. */
export function restScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'פינת המנוחה והחניון', `${k.defs(id)}
${k.sky(id, 1000, 420)}<rect y="300" width="1000" height="120" fill="#b9a77a"/>
${k.tree(260, 300, 1)}${k.tree(160, 300, .8)}<rect x="200" y="280" width="140" height="14" fill="#a7774c"/>
<g transform="translate(800 300)"><rect x="-120" y="-30" width="240" height="40" rx="8" fill="#9aa4ad"/>${k.tag(0, -60, 'חניון', { w: 100 })}</g>
<g class="grp tr">${k.kid(220, 310, .55, { shirt: '#2f83ff' })}${k.kid(270, 310, .55, { shirt: '#e2503c' })}${k.adult(320, 310, .5, { shirt: '#3aa57a' })}</g>
<g class="wait tr" opacity="0">${k.tag(270, 60, 'מחכים עוד שעה…', { w: 220, bg: '#c2512e' })}</g>
<g class="lost tr" opacity="0">${k.tag(260, 200, 'קבוצה ב׳: איפה כולם?', { w: 280, bg: '#c2512e' })}</g>`, 'rest');
}
export function restUpdate(svg, e) {
  svg.querySelector('.grp').style.transform = e === 'move' ? 'translateX(480px)' : '';
  svg.querySelector('.wait').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.lost').style.opacity = e === 'move' ? 1 : 0;
}

/** Space console: a command from Earth to a rover far away. How long until it arrives? */
export const FAR = { moon: [1, 'הירח', 'שנייה אחת'], near: [180, 'מאדים, כשקרוב', '3 דקות'], far: [1320, 'מאדים, כשרחוק', '22 דקות'] };
export function roverScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'כדור הארץ שולח פקודה לרובוט רחוק', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 9)}
<g transform="translate(100 200)"><circle r="60" fill="url(#${id('earth')})"/>${k.tag(0, 96, 'כדור הארץ', { w: 140, size: 20 })}</g>
<g transform="translate(640 0)"><rect y="250" width="360" height="170" fill="#c2643a"/><path d="M0 250 Q120 230 240 250 L260 420 H0Z" fill="#b0552f"/><path d="M300 250 L360 250 V420 H330Z" fill="#3a1a10"/></g>
<g class="rover tr-slow"><g transform="translate(700 236)"><rect x="-34" y="-22" width="68" height="22" rx="4" fill="#e9eef1"/><circle cx="-24" cy="6" r="9" fill="#3a3a3a"/><circle cx="0" cy="6" r="9" fill="#3a3a3a"/><circle cx="24" cy="6" r="9" fill="#3a3a3a"/><path d="M10 -22 V-44" stroke="#c9d0d6" stroke-width="4"/><rect x="2" y="-54" width="20" height="12" rx="3" fill="#c9d0d6"/></g></g>
<g class="cliff">${k.tag(930, 200, 'מצוק', { w: 90, size: 20, bg: '#c2512e' })}</g>
<circle class="cmd" cx="170" cy="200" r="12" fill="#ffd36b" opacity="0"/>
<text class="dly" x="420" y="80" text-anchor="middle" font-size="30" font-weight="900" fill="#ecf8ff" font-family="${FONT}"></text>`, 'rover');
}
export function roverUpdate(svg, s) {
  const c = svg.querySelector('.cmd');
  c.style.transition = s.sending ? `transform ${s.where === 'far' ? 2.4 : s.where === 'near' ? 1.4 : .5}s linear, opacity .2s` : 'none';
  c.style.opacity = s.sending ? 1 : 0;
  c.style.transform = s.sending ? 'translate(540px, 30px)' : '';
  svg.querySelector('.rover').style.transform = `translateX(${s.drive}px)`;
  svg.querySelector('.dly').textContent = s.where ? `הפקודה בדרך: ${FAR[s.where][2]}` : '';
}
