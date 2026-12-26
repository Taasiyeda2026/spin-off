// Illustrations for "שיחות בנסיעה" (calls from the bus keep dropping on the way home).
import * as k from './kit.js';

const A = n => k.asset('message-calls', n);
const wide = (text, size = 22) => ({ w: Math.max(84, text.length * size * .5 + 44), size });

// the road, right to left: up to which x each stretch reaches, and its signal (0-3 bars)
const ROAD = [[790, 3], [612, 2], [510, 0], [430, 1], [250, 3], [150, 0], [-99, 3]];
export const signalAt = x => ROAD.find(([from]) => x >= from)[1];
const PLACES = { forest: 890, hills: 560, tunnel: 238, open: 84 };   // the stretches that have a name, by their x
const Y = 296, BUS = 124;                                            // the near lane of the painted road; the width of the coach
const bars = (n, cls = '') => [0, 1, 2].map(b => `<rect class="${cls}" x="${-21 + b * 15}" y="${8 - b * 9}" width="11" height="${10 + b * 9}" rx="2" fill="${b < n ? '#5ee3a1' : '#4a6078'}"/>`).join('');
const cross = s => `<path d="M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}" stroke="#ff8a7a" stroke-width="7" stroke-linecap="round"/>`;

/** Act 1: the bus on the painted road, with the signal it has at that moment; below, the call between Yoav and his mother.
 *  s: { x: where the bus is, call: is there a call, map: the signal of the whole road } */
export function rideScene(uid, t) {
  return k.svg('0 0 1000 608', t.alt.ride, `
${k.img(A('signal-road-background'), 0, 0, 1000, 340, { fit: 'slice' })}
<rect y="340" width="1000" height="268" fill="#0b1a33"/>
${Object.entries(PLACES).map(([key, x]) => `<g transform="translate(${x} 0)"><path d="M0 350 V366" stroke="#b9d3e5" stroke-width="3" stroke-linecap="round"/><text y="394" text-anchor="middle" font-size="22" font-weight="700" fill="#ecf8ff">${t.labels[key]}</text><g class="map tr" opacity="0" transform="translate(0 420)">${bars(signalAt(x))}</g></g>`).join('')}
<path d="M24 446 H976" stroke="#24405f" stroke-width="2"/>
${k.put('message-calls/boy-phone', 890, 602, 146)}${k.put('message-calls/mother-at-home', 110, 602, 146)}
<path class="line-on" d="M820 526 H180" stroke="#5ee3a1" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"/>
<g class="line-off"><path d="M820 526 H550 M450 526 H180" stroke="#ff8a7a" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 18"/><g transform="translate(500 526)">${cross(17)}</g></g>
<g class="bus"><ellipse cy="${Y + 2}" rx="${BUS * .46}" ry="6" fill="#000" opacity=".32"/>${k.img(A('bus-side'), -BUS / 2, Y - BUS / 3, BUS, BUS * .4)}
<g transform="translate(0 ${Y - 82})"><path d="M-9 24 L0 36 L9 24Z" fill="#0b1a33"/><rect x="-40" y="-28" width="80" height="54" rx="14" fill="#0b1a33"/><g class="now"></g></g></g>`, 'ride');
}
export function rideUpdate(svg, s) {
  const n = signalAt(s.x), show = (c, on) => svg.querySelectorAll(c).forEach(e => { e.style.opacity = on ? 1 : 0; });
  svg.querySelector('.bus').setAttribute('transform', `translate(${s.x} 0)`);
  const now = svg.querySelector('.now');
  if (now.dataset.n !== `${n}`) { now.dataset.n = n; now.innerHTML = bars(n) + (n ? '' : `<g transform="scale(.8)">${cross(14)}</g>`); }
  show('.line-on', s.call && n > 0);
  show('.line-off', s.call && !n);
  show('.map', s.map);
}

/** Act 2: Yoav's message, one part on a line, and Mom at home who reads it. Only the first 7 words get through.
 *  s: { parts: the parts in the order they were chosen, ok: she knows when and where } */
const ROOM = 7;
export function noteScene(uid, t) {
  return k.svg('0 0 1000 608', t.alt.note, `
${k.img(A('home-interior-background'), 0, 0, 1000, 608, { fit: 'slice' })}
<ellipse cx="190" cy="590" rx="74" ry="11" fill="#3a2a1a" opacity=".28"/>${k.put('message-calls/mother-at-home', 190, 594, 500)}
<g transform="translate(330 96)"><path d="M28 0 H592 Q620 0 620 28 V382 Q620 410 592 410 H28 Q0 410 0 382 V130 L-44 96 L0 84 V28 Q0 0 28 0Z" fill="#e6f7ec" stroke="#7fb894" stroke-width="4"/>
${[0, 1, 2, 3, 4].map(i => `<text class="part" x="588" y="${62 + i * 54}" text-anchor="start" font-size="34" font-weight="600"></text>`).join('')}
${Array.from({ length: ROOM }, (_, i) => `<rect class="slot" x="${526 - i * 76}" y="344" width="64" height="30" rx="10" stroke="#2f6a48" stroke-width="3"/>`).join('')}</g>
<g class="ok tr" opacity="0" transform="translate(300 92)"><circle r="42" fill="#1d7a4f" stroke="#fff" stroke-width="5"/><path d="M-18 1 l13 14 l24 -29" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`, 'note');
}
export function noteUpdate(svg, s) {
  let n = 0;
  svg.querySelectorAll('.part').forEach((line, i) => {
    line.replaceChildren(...(s.parts[i] || '').split(/\s+/).filter(Boolean).map((word, j) => {
      const w = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'), lost = ++n > ROOM;
      w.textContent = (j ? ' ' : '') + word;
      w.setAttribute('fill', lost ? '#a33a1c' : '#1a2a3a');
      if (lost) w.setAttribute('text-decoration', 'line-through');
      return w;
    }));
  });
  svg.querySelectorAll('.slot').forEach((e, i) => e.setAttribute('fill', i >= n ? '#fff' : n > ROOM ? '#e08a6a' : '#4fb884'));
  svg.querySelector('.ok').style.opacity = s.ok ? 1 : 0;
}

/** Space: Apollo 8 around the Moon, seen from above (not to scale). The line to the Earth is cut for as long as the Moon
 *  stands between them. s: { turn: of one orbit, from the side of the Earth, why: the part the Moon hides } */
const EARTH = [120, 304], MOON = [640, 304], R = 131, ORBIT = 205;
export const craftAt = turn => { const a = turn * 2 * Math.PI; return [MOON[0] - ORBIT * Math.cos(a), MOON[1] - ORBIT * Math.sin(a)]; };
export function hidden(turn) {
  const [x, y] = craftAt(turn), dx = x - EARTH[0], dy = y - EARTH[1];
  return x > MOON[0] && Math.abs(dy * (MOON[0] - EARTH[0])) / Math.hypot(dx, dy) < R;
}
export function moonScene(uid, t) {
  const id = s => `${uid}-${s}`, a = Math.asin(R / (MOON[0] - EARTH[0])), far = Math.tan(a) * (1000 - EARTH[0]);
  const from = [MOON[0] - R * Math.sin(a), R * Math.cos(a)];   // where the lines from the Earth touch the Moon
  return k.svg('0 0 1000 608', t.alt.moon, `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 608, 17)}
<g class="why tr" opacity="0"><path d="M${from[0]} ${MOON[1] - from[1]} L1000 ${MOON[1] - far} V${MOON[1] + far} L${from[0]} ${MOON[1] + from[1]}Z" fill="#ff8a7a" opacity=".2"/><path d="M${EARTH} L1000 ${MOON[1] - far} M${EARTH} L1000 ${MOON[1] + far}" stroke="#ff8a7a" stroke-width="3" stroke-dasharray="10 8" opacity=".8"/></g>
<circle cx="${MOON[0]}" cy="${MOON[1]}" r="${ORBIT}" fill="none" stroke="#4beeff" stroke-opacity=".4" stroke-width="3" stroke-dasharray="8 10"/>
<path class="link" stroke="#5ee3a1" stroke-width="6" stroke-dasharray="12 10" fill="none"/>
${k.img(A('earth-globe'), EARTH[0] - 62, EARTH[1] - 62, 124, 124)}${k.tag(EARTH[0], EARTH[1] + 96, t.labels.earth, wide(t.labels.earth))}
${k.img(A('moon'), MOON[0] - R, MOON[1] - R, R * 2, R * 2)}${k.tag(MOON[0], MOON[1], t.labels.moon, wide(t.labels.moon))}
<g class="cut" transform="translate(${MOON[0] - R - 26} ${MOON[1]})">${cross(16)}</g>
<g class="craft">${k.img(A('apollo-8'), -47, -22, 94, 44)}</g>
${k.tag(150, 566, t.labels.scale, wide(t.labels.scale, 20))}`, 'moon');
}
export function moonUpdate(svg, s) {
  const [x, y] = craftAt(s.turn), lost = hidden(s.turn);
  svg.querySelector('.craft').setAttribute('transform', `translate(${x} ${y}) rotate(${s.turn * 360 - 90})`);
  const link = svg.querySelector('.link');
  link.setAttribute('d', `M${EARTH[0] + 66} ${EARTH[1]} L${x} ${y}`);
  link.style.opacity = lost ? 0 : 1;
  svg.querySelector('.cut').style.opacity = lost ? 1 : 0;
  svg.querySelector('.why').style.opacity = s.why ? 1 : 0;
}
