// Illustrations for "שיחות בנסיעה" (calls from the bus keep dropping on the way home).
import * as k from './kit.js';

const FONT = k.FONT;
// the road, in 7 stretches; signal 0-3 bars on each.
// x = label slot in the panel under the picture; at = where the stretch is on the painted road [cx, cy, rx, ry]
export const ROAD = [
  { x: 900, sig: 3, name: 'יער', at: [895, 165, 100, 105] }, { x: 770, sig: 2, name: 'ירידה', at: [690, 212, 72, 62] },
  { x: 640, sig: 0, name: 'בין הגבעות', at: [560, 228, 42, 48] }, { x: 510, sig: 1, name: 'גבעות', at: [474, 226, 38, 46] },
  { x: 380, sig: 3, name: 'יישוב', at: [345, 186, 96, 40] }, { x: 250, sig: 0, name: 'מנהרה', at: [205, 240, 36, 30] },
  { x: 120, sig: 3, name: 'שטח פתוח', at: [72, 238, 72, 40] }
];
const Y = 296;   // the near lane of the painted road

const bus = () => `<g transform="scale(.82)"><ellipse cy="4" rx="70" ry="7" fill="#000" opacity=".3"/>
<path d="M-70 -8 V-48 Q-70 -60 -56 -60 H60 Q70 -60 70 -50 V-8 Q70 0 62 0 H-62 Q-70 0 -70 -8Z" fill="#f2c94c" stroke="#8a6a1a" stroke-width="2"/>
<path d="M-70 -30 H70" stroke="#d9a52a" stroke-width="3"/><rect x="-66" y="-54" width="16" height="22" rx="3" fill="#2a3a4a"/>
${[-44, -18, 8, 34].map(x => `<rect x="${x}" y="-54" width="22" height="18" rx="3" fill="#9fd0ea" stroke="#5b6b78" stroke-width="1.5"/>`).join('')}
<rect x="-70" y="-16" width="140" height="6" fill="#5b6b78"/><circle cx="-68" cy="-10" r="3" fill="#ffe9a0"/>
${[-42, 42].map(x => `<circle cx="${x}" cy="0" r="12" fill="#232323"/><circle cx="${x}" cy="0" r="5" fill="#9aa3ab"/>`).join('')}</g>`;

/** Act 1: the painted road from the forest to the open country, a bus, and the signal on every stretch. */
export function rideScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'הכביש מהיער לשטח הפתוח, האוטובוס, וסימני הקליטה בכל קטע', `${k.defs(id)}
${k.img(k.asset('message-calls', 'signal-road-background'), 0, 0, 1000, 340, { fit: 'slice' })}
${ROAD.map((r, i) => { const [cx, cy, rx, ry] = r.at; return `<g class="zone zone-${i} tr" opacity="0"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-width="3" stroke-dasharray="10 7"/></g>`; }).join('')}
<rect y="340" width="1000" height="180" fill="#0b1a33"/>
${ROAD.map((r, i) => `<path class="lead lead-${i} tr" d="M${r.x} 352 C ${r.x} 330, ${r.at[0]} 326, ${r.at[0]} 304" fill="none" stroke="#b9d3e5" stroke-width="2" stroke-dasharray="4 5" opacity=".35"/>`).join('')}
${ROAD.map((r, i) => `<g class="seg seg-${i}" transform="translate(${r.x} 395)"><g class="bars" opacity="0" transform="scale(1.5)">${[0, 1, 2].map(b => `<rect x="${-20 + b * 14}" y="${-b * 10}" width="10" height="${14 + b * 10}" rx="2" fill="${b < r.sig ? '#5ee3a1' : '#30455e'}"/>`).join('')}</g><text y="48" text-anchor="middle" font-size="24" fill="#b9d3e5" font-family="${FONT}">${r.name}</text><rect class="said" x="-62" y="62" width="124" height="40" rx="10" fill="#1d3a5a" opacity="0"/><text class="word" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#ecf8ff" font-family="${FONT}"></text></g>`).join('')}
<g class="bus tr-slow"><g transform="translate(0 ${Y})">${bus()}<g class="phone tr-fast" opacity="0"><circle cx="0" cy="-78" r="22" fill="#0b1a33" stroke="#e9f6ff" stroke-width="2"/><path class="ph-ic" d="M-9 -87 q-2 12 9 20 q6 4 10 -1 l-5 -5 q-3 3 -6 0 q-5 -5 -2 -8 l-5 -6Z" fill="#5ee3a1"/></g></g></g>`, 'ride');
}
export function rideUpdate(svg, s) {
  svg.querySelector('.bus').style.transform = `translateX(${ROAD[s.pos].at[0]}px)`;
  ROAD.forEach((r, i) => {
    svg.querySelector(`.zone-${i}`).style.opacity = i === s.pos ? 1 : 0;
    svg.querySelector(`.lead-${i}`).style.opacity = i === s.pos ? 1 : .35;
    const g = svg.querySelector(`.seg-${i}`);
    g.querySelector('.bars').style.opacity = s.mapped.includes(i) ? 1 : 0;
    const w = s.words[i] || '';
    g.querySelector('.word').textContent = w;
    g.querySelector('.said').style.opacity = w ? 1 : 0;
    g.querySelector('.said').style.fill = w === '...' ? '#5a2a2a' : '#1d3a5a';
  });
  svg.querySelector('.phone').style.opacity = s.calling ? 1 : 0;
  svg.querySelector('.ph-ic').style.fill = s.dropped ? '#ff8a7a' : '#5ee3a1';
}

/** Act 2: Yoav writes an update; Mom, at home, reads it and thinks what she can do. */
export function noteScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 460', 'ההודעה של יואב, ואמא בבית שקוראת אותה', `${k.defs(id)}
<defs><radialGradient id="${id('room')}" cx=".3" cy=".45" r=".9"><stop offset="0" stop-color="#f6ead4"/><stop offset=".7" stop-color="#e6d3b3"/><stop offset="1" stop-color="#cdb48e"/></radialGradient></defs>
<rect width="1000" height="460" fill="url(#${id('room')})"/><rect y="404" width="1000" height="56" fill="#a87b4f"/><rect y="400" width="1000" height="6" fill="#8a6440"/>
<rect x="40" y="70" width="150" height="190" rx="6" fill="#cfe6f2" stroke="#fff" stroke-width="10"/><path d="M115 70 V260 M40 165 H190" stroke="#fff" stroke-width="6"/>
<ellipse cx="270" cy="440" rx="58" ry="9" fill="#3a2a1a" opacity=".28"/>${k.put('message-calls/mother-at-home', 270, 444, 380)}
<g transform="translate(680 150)"><path d="M-260 -110 H260 Q280 -110 280 -90 V90 Q280 110 260 110 H-160 L-220 150 L-200 110 H-260 Q-280 110 -280 90 V-90 Q-280 -110 -260 -110Z" fill="#fff" stroke="#c0b090" stroke-width="3"/>
<text class="msg" x="250" y="-56" text-anchor="start" font-size="34" font-weight="800" fill="#1a2a3a" font-family="${FONT}"></text>
<text class="msg2" x="250" y="-10" text-anchor="start" font-size="34" font-weight="800" fill="#1a2a3a" font-family="${FONT}"></text>
<path d="M-250 20 H250" stroke="#e2d6bf" stroke-width="2"/>
<text class="think" x="250" y="74" text-anchor="start" font-size="34" font-weight="900" font-family="${FONT}"></text></g>`, 'note');
}
export function noteUpdate(svg, s) {
  const parts = s.parts;
  const line1 = parts.slice(0, 2).join(' · '), line2 = parts.slice(2).join(' · ');
  svg.querySelector('.msg').textContent = line1 || '…';
  svg.querySelector('.msg2').textContent = line2;
  const t = svg.querySelector('.think');
  t.textContent = s.think || '';
  t.style.fill = s.ready ? '#2f8a5a' : '#c2512e';
}

/** What matters: call, or send a message. */
export function choiceScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'יואב באוטובוס עם הטלפון', `${k.defs(id)}
${k.img(k.asset('message-calls', 'bus-interior-background'), 0, 0, 1000, 420, { fit: 'slice' })}
<ellipse cx="500" cy="412" rx="60" ry="9" fill="#000" opacity=".3"/>${k.put('message-calls/boy-phone', 500, 418, 330)}
<g class="call tr" opacity="0">${k.tag(500, 80, 'הלו? אמא? …', { w: 240, bg: '#c2512e' })}${k.tag(760, 150, 'שומעים את התשובה', { w: 240, bg: '#2f8a5a' })}</g>
<g class="text tr" opacity="0">${k.tag(500, 80, 'נשלח ✓', { w: 160, bg: '#2f8a5a' })}${k.tag(760, 150, 'נקרא? לא ידוע', { w: 220, bg: '#c2512e' })}</g>`, 'choice');
}
export function choiceUpdate(svg, e) {
  svg.querySelector('.call').style.opacity = e === 'call' ? 1 : 0;
  svg.querySelector('.text').style.opacity = e === 'text' ? 1 : 0;
}

/** Space console: Apollo 8 around the Moon. Behind the Moon there is no line to the Earth. */
export const ORBIT = [[0, 'מול כדור הארץ'], [90, 'בצד'], [180, 'מאחורי הירח']];
export function moonScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'הירח, החללית אפולו 8 סביבו, וכדור הארץ הרחוק', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 440, 17)}
<g transform="translate(120 220)"><circle r="56" fill="url(#${id('earth')})"/>${k.tag(0, 90, 'כדור הארץ', { w: 140, size: 20 })}</g>
<g transform="translate(640 220)"><circle r="190" fill="none" stroke="#4beeff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="8 10"/>${k.img(k.asset('message-calls', 'moon'), -131, -132, 262, 264)}
<g class="craft tr-slow"><g transform="translate(-190 0) rotate(-90)">${k.img(k.asset('message-calls', 'apollo-8'), -41, -19, 82, 38)}</g></g></g>
<path class="link tr" d="M176 220 L450 220" stroke="#5ee3a1" stroke-width="5" stroke-dasharray="12 10"/>
<g class="lost tr" opacity="0">${k.tag(640, 40, 'אין קשר', { w: 140, bg: '#c2512e' })}</g>
<g class="clock tr" opacity="0">${k.tag(640, 410, 'כ־45 דקות בכל הקפה', { w: 240, bg: '#0b1a33', size: 20 })}</g>`, 'moon');
}
export function moonUpdate(svg, s) {
  svg.querySelector('.craft').style.transform = `rotate(${ORBIT[s.pos][0]}deg)`;
  svg.querySelector('.craft').style.transformOrigin = '640px 220px';
  const lost = s.pos === 2;
  svg.querySelector('.link').style.opacity = lost ? 0 : s.pos === 1 ? .5 : 1;
  svg.querySelector('.lost').style.opacity = lost ? 1 : 0;
  svg.querySelector('.clock').style.opacity = s.seen.includes(2) ? 1 : 0;
}
