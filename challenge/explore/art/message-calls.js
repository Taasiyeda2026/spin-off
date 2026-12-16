// Illustrations for "שיחות בנסיעה" (calls from the bus keep dropping on the way home).
import * as k from './kit.js';

const FONT = k.FONT;
// the road, in 7 stretches; signal 0-3 bars on each
export const ROAD = [
  { x: 900, sig: 3, name: 'יער' }, { x: 770, sig: 2, name: 'ירידה' }, { x: 640, sig: 0, name: 'בין הגבעות' },
  { x: 510, sig: 1, name: 'גבעות' }, { x: 380, sig: 3, name: 'יישוב' }, { x: 250, sig: 0, name: 'מנהרה' }, { x: 120, sig: 3, name: 'שטח פתוח' }
];
const Y = 300;

/** Act 1: the road from the forest to the city, a bus, and the signal on every stretch. */
export function rideScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'הכביש מהיער לעיר, האוטובוס, וסימני הקליטה בכל קטע', `${k.defs(id)}
${k.sky(id, 1000, 520)}
<path d="M520 300 Q600 120 680 300 M560 300 Q640 90 760 300" fill="#7a9a5a"/><path d="M470 300 Q520 160 600 300" fill="#8aa86a"/>
${k.tree(880, 300, .8, 'pine')}${k.tree(940, 300, .7, 'pine')}${k.tree(830, 300, .6, 'pine')}
<g transform="translate(380 300)"><rect x="-40" y="-50" width="36" height="50" fill="#e9d8b8"/><path d="M-44 -50 L-22 -70 L0 -50Z" fill="#c0392b"/><rect x="6" y="-40" width="30" height="40" fill="#e9d8b8"/><path d="M2 -40 L21 -58 L40 -40Z" fill="#a8323c"/></g>
<path d="M200 300 Q250 200 300 300Z" fill="#8a7a62"/><rect x="225" y="270" width="50" height="30" rx="20" fill="#2a2620"/>
<g transform="translate(70 300)">${k.building(id, -40, -120, 70, 120, { rows: 1, cols: 2 })}</g>
<rect y="300" width="1000" height="40" fill="#5a5f66"/><path d="M0 320 H1000" stroke="#f2f2f2" stroke-width="3" stroke-dasharray="24 18"/>
<rect y="340" width="1000" height="180" fill="#0b1a33"/>
${ROAD.map((r, i) => `<g class="seg seg-${i}" transform="translate(${r.x} 395)"><g class="bars" opacity="0" transform="scale(1.5)">${[0, 1, 2].map(b => `<rect x="${-20 + b * 14}" y="${-b * 10}" width="10" height="${14 + b * 10}" rx="2" fill="${b < r.sig ? '#5ee3a1' : '#30455e'}"/>`).join('')}</g><text y="48" text-anchor="middle" font-size="24" fill="#b9d3e5" font-family="${FONT}">${r.name}</text><rect class="said" x="-62" y="62" width="124" height="40" rx="10" fill="#1d3a5a" opacity="0"/><text class="word" y="90" text-anchor="middle" font-size="22" font-weight="800" fill="#ecf8ff" font-family="${FONT}"></text></g>`).join('')}
<g class="bus tr-slow"><g transform="translate(0 ${Y - 6})"><rect x="-64" y="-58" width="128" height="58" rx="12" fill="#f2c94c"/><rect x="-54" y="-48" width="108" height="22" rx="4" fill="#cfeaf7"/><circle cx="-36" cy="0" r="12" fill="#2a2a2a"/><circle cx="36" cy="0" r="12" fill="#2a2a2a"/><g class="phone tr-fast" opacity="0"><circle cx="0" cy="-86" r="22" fill="#0b1a33"/><path class="ph-ic" d="M-9 -95 q-2 12 9 20 q6 4 10 -1 l-5 -5 q-3 3 -6 0 q-5 -5 -2 -8 l-5 -6Z" fill="#5ee3a1"/></g></g></g>`, 'ride');
}
export function rideUpdate(svg, s) {
  svg.querySelector('.bus').style.transform = `translateX(${ROAD[s.pos].x}px)`;
  ROAD.forEach((r, i) => {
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
<rect width="1000" height="460" fill="#efe1c8"/><rect y="380" width="1000" height="80" fill="#b88a5a"/>
<g transform="translate(260 390)">${k.adult(0, 0, .95, { shirt: '#b05a7a', hair: '#3a2a1e', arm: 'point' })}</g>
<g transform="translate(330 140)"><rect x="-10" y="-20" width="44" height="74" rx="8" fill="#2a3138"/><rect x="-5" y="-12" width="34" height="56" fill="#cfeaf7"/></g>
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
<rect width="1000" height="420" fill="#d8e6ef"/><rect x="60" y="40" width="880" height="200" rx="20" fill="#9fc3da"/>${k.hills(id, 1000, 230, '#7a9a5a')}
<rect y="250" width="1000" height="170" fill="#e9d8b8"/>
<g transform="translate(500 400)">${k.kid(0, 0, 1.1, { shirt: '#2f83ff', arm: 'up' })}</g>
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
<g transform="translate(640 220)"><circle r="190" fill="none" stroke="#4beeff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="8 10"/><circle r="130" fill="url(#${id('moon')})"/>
<g class="craft tr-slow"><g transform="translate(-190 0)"><path d="M-14 -12 L14 0 L-14 12Z" fill="#e9eef1"/><rect x="-26" y="-8" width="14" height="16" fill="#c9d0d6"/></g></g></g>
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
