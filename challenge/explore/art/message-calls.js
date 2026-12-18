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

// the painted coach (bus-side, 900×360, front to the left, the way it drives); wheels rest on y = 0
const BUS_W = 124, BUS_SC = BUS_W / 900;
const bus = () => `<ellipse cy="2" rx="${BUS_W * .46}" ry="6" fill="#000" opacity=".32"/>${k.img(k.asset('message-calls', 'bus-side'), -BUS_W / 2, -300 * BUS_SC, BUS_W, 360 * BUS_SC)}`;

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

/** Act 2: Yoav writes an update (his phone bubble, one part per line); Mom, at home, gets only what fits.
 *  s.parts: the parts in order; s.got: how many of them reached her whole; s.think: what she thinks. */
export function noteScene(uid) {
  const id = s => `${uid}-${s}`;
  const line = i => `<g class="part part-${i}" opacity="0"><text class="pt" x="250" y="${-68 + i * 40}" text-anchor="start" font-size="28" font-weight="800" fill="#1a2a3a" font-family="${FONT}"></text><text class="pcut" x="-250" y="${-68 + i * 40}" text-anchor="end" font-size="20" font-weight="800" fill="#c2512e" font-family="${FONT}">לא הגיע</text></g>`;
  return k.svg('0 0 1000 460', 'ההודעה של יואב, ואמא בבית שקוראת אותה', `${k.defs(id)}
${k.img(k.asset('message-calls', 'home-interior-background'), 0, 0, 1000, 460, { fit: 'slice' })}
<ellipse cx="200" cy="440" rx="58" ry="9" fill="#3a2a1a" opacity=".28"/>${k.put('message-calls/mother-at-home', 200, 444, 380)}
<g transform="translate(624 150)"><path d="M-270 -124 H270 Q290 -124 290 -104 V100 Q290 120 270 120 H210 L250 150 L170 120 H-270 Q-290 120 -290 100 V-104 Q-290 -124 -270 -124Z" fill="#e6f7ec" stroke="#7fb894" stroke-width="3"/>
<text x="262" y="-98" text-anchor="start" font-size="20" font-weight="800" fill="#2f6a48" font-family="${FONT}">יואב:</text>
<text class="empty" x="250" y="-48" text-anchor="start" font-size="28" fill="#6a7a70" font-family="${FONT}">…</text>
${[0, 1, 2, 3, 4].map(line).join('')}</g>
<g class="thought tr" opacity="0"><circle cx="300" cy="150" r="9" fill="#fff" stroke="#c0b090" stroke-width="2"/><circle cx="330" cy="200" r="13" fill="#fff" stroke="#c0b090" stroke-width="2"/>
<g transform="translate(624 378)"><rect x="-290" y="-54" width="580" height="108" rx="54" fill="#fff" stroke="#c0b090" stroke-width="3"/>
<text x="262" y="-20" text-anchor="start" font-size="20" font-weight="800" fill="#8a6a3a" font-family="${FONT}">אמא חושבת:</text>
<text class="think" x="250" y="26" text-anchor="start" font-size="30" font-weight="900" font-family="${FONT}"></text></g></g>`, 'note');
}
export function noteUpdate(svg, s) {
  svg.querySelector('.empty').style.opacity = s.parts.length ? 0 : 1;
  [0, 1, 2, 3, 4].forEach(i => {
    const g = svg.querySelector(`.part-${i}`), p = s.parts[i], lost = i >= s.got;
    g.style.opacity = p ? 1 : 0;
    g.querySelector('.pt').textContent = p || '';
    g.querySelector('.pt').style.fill = lost ? '#9aa3ad' : '#1a2a3a';
    g.querySelector('.pt').style.textDecoration = lost ? 'line-through' : 'none';
    g.querySelector('.pcut').style.opacity = p && lost ? 1 : 0;
  });
  svg.querySelector('.thought').style.opacity = s.think ? 1 : 0;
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
<g class="call tr" opacity="0">${k.tag(280, 112, 'הלו? אמא? …', { w: 240, bg: '#c2512e' })}${k.tag(730, 112, 'שומעים את התשובה', { w: 240, bg: '#2f8a5a' })}</g>
<g class="text tr" opacity="0">${k.tag(300, 112, 'נשלח ✓', { w: 160, bg: '#2f8a5a' })}${k.tag(720, 112, 'נקרא? לא ידוע', { w: 220, bg: '#c2512e' })}</g>`, 'choice');
}
export function choiceUpdate(svg, e) {
  svg.querySelector('.call').style.opacity = e === 'call' ? 1 : 0;
  svg.querySelector('.text').style.opacity = e === 'text' ? 1 : 0;
}

/** Space console: Apollo 8 around the Moon, seen from above (not to scale). The craft moves a quarter orbit at a
 *  time (s.step counts the quarters, so the turn never runs backwards). The line to the Earth is cut while the
 *  Moon stands between them; after the first loss the shadow of the Moon shows, and the child marks on the orbit
 *  where they think the line will come back (s.plan). */
export const ORBIT = [[0, 'מול כדור הארץ'], [90, 'מעל הירח'], [180, 'מאחורי הירח'], [270, 'בצד השני']];
const MOON = [640, 220], RO = 190;
export const craftAt = pos => { const a = ORBIT[pos][0] * Math.PI / 180; return [MOON[0] - RO * Math.cos(a), MOON[1] - RO * Math.sin(a)]; };
export function moonScene(uid) {
  const id = s => `${uid}-${s}`;
  const mark = (pos, cls) => { const [x, y] = craftAt(pos); return `<g class="mark ${cls} tr" opacity="0" transform="translate(${x} ${y})"><circle r="30" fill="none" stroke="#ffd36b" stroke-width="5" stroke-dasharray="7 6"/><circle r="6" fill="#ffd36b"/></g>`; };
  return k.svg('0 0 1000 440', 'הירח, החללית אפולו 8 סביבו, וכדור הארץ הרחוק. לא בקנה מידה', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 440, 17)}
<g class="shade tr" opacity="0"><path d="M640 ${MOON[1] - 131} H1000 V${MOON[1] + 131} H640Z" fill="#000" opacity=".45"/><path d="M640 ${MOON[1] - 131} H1000 M640 ${MOON[1] + 131} H1000" stroke="#ff8a7a" stroke-width="3" stroke-dasharray="10 8" opacity=".8"/>${k.tag(905, MOON[1], 'הירח מסתיר', { w: 150, size: 19, bg: '#5a2a2a' })}</g>
<g transform="translate(120 220)">${k.img(k.asset('message-calls', 'earth-globe'), -56, -56, 112, 112)}${k.tag(0, 90, 'כדור הארץ', { w: 140, size: 20 })}</g>
<circle cx="${MOON[0]}" cy="${MOON[1]}" r="${RO}" fill="none" stroke="#4beeff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="8 10"/>
<path class="link tr" d="" stroke="#5ee3a1" stroke-width="5" stroke-dasharray="12 10" fill="none"/>
<path class="cut tr" d="M${MOON[0] - 131} ${MOON[1]} m-14 -14 l28 28 m0 -28 l-28 28" stroke="#ff8a7a" stroke-width="6" stroke-linecap="round" opacity="0"/>
<g transform="translate(${MOON[0]} ${MOON[1]})">${k.img(k.asset('message-calls', 'moon'), -131, -132, 262, 264)}</g>
${mark(3, 'mark-3')}${mark(0, 'mark-0')}
<g transform="translate(${MOON[0]} ${MOON[1]})"><g class="craft tr-slow"><g transform="translate(${-RO} 0) rotate(-90)">${k.img(k.asset('message-calls', 'apollo-8'), -41, -19, 82, 38)}</g></g></g>
<g class="lost tr" opacity="0">${k.tag(640, 40, 'אין קשר', { w: 140, bg: '#c2512e' })}</g>
<g class="clock tr" opacity="0">${k.tag(160, 380, 'כ־45 דקות בכל הקפה', { w: 240, bg: '#0b1a33', size: 20 })}</g>
${k.tag(915, 420, 'לא בקנה מידה', { w: 150, size: 17, bg: '#0b1a33', op: .75 })}`, 'moon');
}
export function moonUpdate(svg, s) {
  const pos = s.step % 4, craft = svg.querySelector('.craft');
  // the group already stands at the Moon's centre, so the turn is about its own origin
  craft.style.transformOrigin = '0 0';
  craft.style.transform = `rotate(${s.step * 90}deg)`;
  const lost = pos === 2, [x, y] = craftAt(pos);
  svg.querySelector('.link').setAttribute('d', lost ? `M176 ${MOON[1]} L${MOON[0] - 131} ${MOON[1]}` : `M176 ${MOON[1]} L${x.toFixed(0)} ${y.toFixed(0)}`);
  svg.querySelector('.link').style.stroke = lost ? '#ff8a7a' : '#5ee3a1';
  svg.querySelector('.cut').style.opacity = lost ? 1 : 0;
  svg.querySelector('.lost').style.opacity = lost ? 1 : 0;
  svg.querySelector('.shade').style.opacity = s.seen.includes(2) ? 1 : 0;
  svg.querySelector('.clock').style.opacity = s.seen.includes(2) ? 1 : 0;
  svg.querySelector('.mark-3').style.opacity = s.plan === 3 ? 1 : 0;
  svg.querySelector('.mark-0').style.opacity = s.plan === 0 ? 1 : 0;
}
