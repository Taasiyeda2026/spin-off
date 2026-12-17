// Illustrations for "קשר בין קבוצות בשטח" (two groups in a nature park, no signal between them).
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('message-field', n);
export const SPOTS = {
  rest: [650, 175, 'א'], shade: [860, 350, 'א'], bridge: [262, 240, 'ב'], late: [140, 120, 'ב']
};

/** Act 1: the park map. Each group sees only its own half; the other half is in fog.
 *  Group A (rest corner, parking) is on the right half, group B (bridge, stream) on the left:
 *  fogA is what group A cannot see (the left half), fogB what group B cannot see (the right half). */
export function mapScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 460', 'מפת הפארק: פינת המנוחה, החניון, השביל לנחל והגשר', `${k.defs(id)}
${k.img(A('nature-park-map'), 0, 0, 1000, 460, { fit: 'slice' })}
${k.tag(870, 420, 'חניון', { w: 90, size: 22 })}
${k.tag(650, 70, 'פינת המנוחה', { w: 160, size: 22 })}
<g class="grpA tr">${k.put('shared/girl-01', 640, 200, 48)}${k.put('shared/boy-01', 662, 200, 46)}${k.put('shared/guide-male', 690, 200, 62)}</g>
<g class="grpB tr">${k.put('shared/boy-03', 150, 150, 48)}${k.put('shared/girl-03', 172, 150, 46)}${k.put('shared/guide-standing', 120, 150, 62)}</g>
<g class="fogA tr"><rect x="0" y="0" width="480" height="460" rx="18" fill="#dfe6ee" opacity=".92"/><text x="240" y="240" text-anchor="middle" font-size="30" font-weight="800" fill="#7a8a9a" font-family="${FONT}">לא רואים מכאן</text></g>
<g class="fogB tr"><rect x="480" y="0" width="520" height="460" rx="18" fill="#dfe6ee" opacity=".92"/><text x="740" y="240" text-anchor="middle" font-size="30" font-weight="800" fill="#7a8a9a" font-family="${FONT}">לא רואים מכאן</text></g>
${Object.entries(SPOTS).map(([key, [x, y]]) => `<g class="spot spot-${key} tr" opacity="0" transform="translate(${x} ${y - 70})"><circle r="22" fill="#0b1a33" opacity=".75" stroke="#dfe6ee" stroke-width="3"/><circle r="6" fill="#dfe6ee"/></g><g class="note note-${key} tr" opacity="0" transform="translate(${x} ${y - 70})"><circle r="26" fill="#0b1a33"/><text y="10" text-anchor="middle" font-size="30" font-weight="900" fill="#ffd36b" font-family="${FONT}">!</text></g>`).join('')}
<g class="pin tr" opacity="0">${Object.keys(SPOTS).map(key => `<circle class="pin-${key}" r="0"/>`).join('')}</g>
<path class="goA tr" d="M660 190 Q760 250 850 340" stroke="#2f83ff" stroke-width="10" fill="none" stroke-dasharray="18 12" opacity="0"/>
<path class="goB tr" d="M262 240 Q460 270 640 180" stroke="#f08a3c" stroke-width="10" fill="none" stroke-dasharray="18 12" opacity="0"/>
<g class="clash tr" opacity="0">${k.tag(560, 410, 'אף אחד לא פגש אף אחד', { w: 300, bg: '#c2512e' })}</g>`, 'fieldmap');
}
export function mapUpdate(svg, s) {
  const alone = s.alone;
  svg.querySelector('.fogA').style.opacity = !alone && s.view === 'a' ? 1 : 0;
  svg.querySelector('.fogB').style.opacity = !alone && s.view === 'b' ? 1 : 0;
  for (const [key, [, , g]] of Object.entries(SPOTS)) {
    const mine = (g === 'א' ? 'a' : 'b') === s.view, found = s.found.includes(key);
    svg.querySelector(`.note-${key}`).style.opacity = found ? 1 : 0;
    svg.querySelector(`.spot-${key}`).style.opacity = !alone && mine && !found ? 1 : 0;   // a plain mark to tap; the news shows only after the tap
  }
  svg.querySelector('.goA').style.opacity = alone ? 1 : 0;
  svg.querySelector('.goB').style.opacity = alone ? 1 : 0;
  svg.querySelector('.clash').style.opacity = alone ? 1 : 0;
  svg.querySelector('.grpA').style.transform = alone ? 'translate(190px, 160px)' : '';
}

/** Act 2: the guide climbs the path to find a moment of signal; the children stay in the shade below. */
export function hillScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 480', 'המדריך עולה בשביל, הילדים נשארים בצל למטה', `${k.defs(id)}
${k.img(A('hill-trail-background'), 0, 0, 1000, 480, { fit: 'slice' })}
<g class="kids">${k.put('shared/boy-01', 70, 452, 104)}${k.put('shared/girl-01', 118, 456, 100)}${k.put('shared/boy-03', 166, 452, 106)}</g>
<g class="guide tr-slow"><g class="g-in"><ellipse cy="2" rx="34" ry="6" fill="#000" opacity=".25"/>${k.put('message-field/guide-phone-raised', 0, 4, 150)}</g></g>
<g class="sight tr" opacity="0">${k.tag(200, 330, 'הילדים לא בטווח ראייה!', { w: 290, bg: '#c2512e', size: 22 })}</g>
<g class="sig tr"></g>
<g transform="translate(830 400)"><rect x="-150" y="-50" width="300" height="100" rx="16" fill="#0b1a33" opacity=".92"/><text class="st1" x="130" y="-8" text-anchor="start" font-size="26" font-weight="800" fill="#ecf8ff" font-family="${FONT}"></text><text class="st2" x="130" y="30" text-anchor="start" font-size="26" font-weight="800" fill="#5ee3a1" font-family="${FONT}"></text></g>`, 'hill');
}
const STEPS = [[262, 462, 1], [384, 380, .8], [556, 292, .6], [730, 190, .42]];   // along the painted trail; the guide gets smaller as he climbs away
export function hillUpdate(svg, s) {
  const [x, y, sc] = STEPS[s.h];
  svg.querySelector('.guide').style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
  svg.querySelector('.sight').style.opacity = s.h === 3 ? 1 : 0;
  const bars = s.h >= 2 ? (s.h === 3 ? 2 : 1) : 0;
  svg.querySelector('.sig').innerHTML = `<g transform="translate(${x + 40} ${y - 150 * sc - 30})">${[0, 1, 2].map(b => `<rect x="${b * 16}" y="${-b * 12}" width="12" height="${16 + b * 12}" rx="2" fill="${b < bars ? '#5ee3a1' : '#30455e'}"/>`).join('')}</g>`;
  svg.querySelector('.st1').textContent = s.acked ? 'ההודעה: ✓✓ התקבלה' : s.sent ? 'ההודעה: ✓ נשלחה' : s.queued ? 'ההודעה: מחכה…' : 'ההודעה: עוד לא';
  svg.querySelector('.st2').textContent = s.acked ? '״ממשיכים לפינת המנוחה״' : '';
}

/** What matters: wait at the rest corner, or move to better shade. */
export function restScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'פינת המנוחה והחניון', `${k.defs(id)}
${k.img(A('park-rest-parking-background'), 0, 0, 1000, 420, { fit: 'slice' })}
${k.tag(830, 200, 'חניון', { w: 100 })}
<g class="grp tr">${k.put('shared/girl-01', 150, 352, 118)}${k.put('shared/boy-01', 205, 354, 116)}${k.put('shared/guide-male', 270, 356, 158)}</g>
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
<g class="ground-mars">${k.box('message-field/mars-terrain', 0, -52, 1000)}</g>
<g class="ground-moon" opacity="0"><path d="M0 338 Q180 328 360 336 T720 334 L950 336 L972 420 H0Z" fill="#8e8e8a"/><path d="M0 338 Q180 328 360 336 T720 334 L950 336" fill="none" stroke="#b9b9b4" stroke-width="3"/><ellipse cx="240" cy="372" rx="46" ry="9" fill="#6f6f6b"/><ellipse cx="560" cy="396" rx="30" ry="6" fill="#6f6f6b"/><ellipse cx="820" cy="364" rx="22" ry="5" fill="#6f6f6b"/></g>
<g class="rover tr-slow"><g transform="translate(700 336)">${k.box('message-field/mars-rover', -60, -120 / k.R['message-field/mars-rover'], 120)}</g></g>
<g class="cliff">${k.tag(900, 140, 'מצוק', { w: 90, size: 20, bg: '#c2512e' })}</g>
<circle class="cmd" cx="170" cy="200" r="12" fill="#ffd36b" opacity="0"/>
<text class="dly" x="420" y="80" text-anchor="middle" font-size="30" font-weight="900" fill="#ecf8ff" font-family="${FONT}"></text>`, 'rover');
}
export function roverUpdate(svg, s) {
  const c = svg.querySelector('.cmd');
  c.style.transition = s.sending ? `transform ${s.where === 'far' ? 2.4 : s.where === 'near' ? 1.4 : .5}s linear, opacity .2s` : 'none';
  c.style.opacity = s.sending ? 1 : 0;
  c.style.transform = s.sending ? 'translate(540px, 30px)' : '';
  svg.querySelector('.rover').style.transform = `translateX(${s.drive}px)`;
  svg.querySelector('.ground-mars').style.opacity = s.where === 'moon' ? 0 : 1;
  svg.querySelector('.ground-moon').style.opacity = s.where === 'moon' ? 1 : 0;
  svg.querySelector('.dly').textContent = s.where && s.arrived ? `הפקודה הייתה בדרך: ${FAR[s.where][2]}` : '';   // told only once it arrives
}
