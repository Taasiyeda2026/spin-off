// Illustrations for "אוכל בדרכים" (food on the road): the class bus stuck in traffic, its luggage hold,
// and lunch boxes that look the same from outside.
import * as k from './kit.js';

const FONT = k.FONT;

/** The bus, side view, cut open: the passenger cabin (air-conditioned) above, the luggage hold below. */
function bus(id) {
  // painted cutaway: passengers in the cabin above, three coolers in the hold below; wheels end at y 248
  return `<g class="bus">${k.box('cool-food/bus-cutaway', 0, -14, 520)}
<g class="ac" transform="translate(452 40)"><g stroke="#6cc8ff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M-14 18 v14 M0 18 v18 M14 18 v14"/></g></g></g>`;
}

/** Act 1: the trip. A road with traffic, the bus moving, a temperature log of the hold. */
export const TRIP = { cabin: [330, 120, 300, 90], hold: [370, 216, 230, 80] };
export function tripScene(uid, t) {
  const id = s => `${uid}-${s}`;
  // the other cars share the far lane, behind the bus: about 0.4 of its height, as a car is beside a bus
  const cars = [[112, 0], [892, 1], [1108, 2]].map(([x, i]) => `<g transform="translate(${x} 318)"><ellipse cx="0" cy="-2" rx="104" ry="7" fill="#000" opacity=".25"/>${k.put('cool-food/traffic-car', 0, 0, 84, { style: i ? 'filter:hue-rotate(' + (i * 150) + 'deg) saturate(.6)' : '' })}</g>`).join('');
  return k.svg('0 0 1000 600', t.alt.trip || '', `${k.defs(id)}
${k.img(k.asset('cool-food', 'road-background'), 0, 0, 1000, 400, { fit: 'slice', align: 'xMidYMax' })}
<g class="sun-g tr-slow" opacity=".75">${k.sun(id, 860, 60, 46)}</g>
<g class="cars tr-slow">${cars}</g>
<g class="bus-g tr-slow" style="transform:translate(240px,110px)">${bus(id)}
<g class="trunk-tag tr" opacity="0" transform="translate(245 145)"><rect x="-38" y="-22" width="76" height="44" rx="22" fill="#c2512e"/><text class="trunk-t" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g></g>
<rect y="388" width="1000" height="212" fill="#0b1a33"/>
<g class="log" transform="translate(60 394)">
  <rect width="880" height="190" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4" stroke-width="2"/>
  <path d="M60 165 H840" stroke="#2a4a6a" stroke-width="2"/><path d="M60 165 V50" stroke="#2a4a6a" stroke-width="2"/>
  <path d="M60 120 H840" stroke="#5ee3a1" stroke-width="2" stroke-dasharray="8 8" opacity=".7"/>
  <text x="40" y="127" text-anchor="middle" font-size="20" font-weight="700" fill="#5ee3a1" font-family="${FONT}">5°</text>
  ${['8:00', '9:00', '10:00', '11:00'].map((h, i) => `<text x="${120 + i * 230}" y="184" text-anchor="middle" font-size="18" fill="#b9d3e5" font-family="${FONT}">${h}</text>`).join('')}
  <polyline class="log-line" points="" fill="none" stroke="#ffb48a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="log-dots"></g>
  <g class="log-hide tr"><rect x="62" y="44" width="790" height="119" fill="#07172d"/><text x="455" y="112" text-anchor="middle" font-size="54" font-weight="800" fill="#8fb0cc" font-family="${FONT}">?</text></g>
</g>`, 'trip');
}
const LOG_X = i => 120 + i * 230, LOG_Y = t => 160 - t * 8;   // plot from y 160 (0°) up; 5° (cold enough) at y 120
// inside the cooler, with ice packs: cold at the start, warmer in the sunny jam, back to cold in the shade at arrival
export const BOX = [4, 9, 12, 5];
export function tripUpdate(svg, s) {
  const pos = [240, 140, 140, 40][s.seg];
  svg.querySelector('.bus-g').style.transform = `translate(${pos}px, 110px)`;
  svg.querySelector('.cars').style.transform = `translateX(${pos - 240}px)`;   // the line of cars moves with the bus, never behind it
  svg.querySelector('.sun-g').style.transform = s.seg === 3 ? 'translate(-120px, 30px)' : '';
  const tr = svg.querySelector('.trunk-tag');
  // without checks on the way, the box's temperature stays unknown until the end
  const known = s.log || s.seg === 0 || s.seg === 3;
  tr.style.opacity = 1; tr.querySelector('.trunk-t').textContent = known ? `${BOX[s.seg]}°` : '?';
  tr.querySelector('rect').setAttribute('fill', !known ? '#0b1238' : BOX[s.seg] > 5 ? '#c2512e' : '#1d7a4f');   // the colours of the graph
  const pts = s.log ? BOX.slice(0, s.seg + 1) : [];
  svg.querySelector('.log-line').setAttribute('points', pts.map((t, i) => `${LOG_X(i)},${LOG_Y(t)}`).join(' '));
  const dots = s.log ? pts : s.opened ? [null, null, null, BOX[3]] : [];
  svg.querySelector('.log-dots').innerHTML = dots.map((t, i) => t == null ? '' : `<circle cx="${LOG_X(i)}" cy="${LOG_Y(t)}" r="10" fill="${t > 5 ? '#ff8a7a' : '#5ee3a1'}"/><text x="${LOG_X(i)}" y="${LOG_Y(t) - 18}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">${t}°</text>`).join('');
  svg.querySelector('.log-hide').style.opacity = s.log ? 0 : 1;
  svg.querySelector('.log-hide rect').setAttribute('width', s.opened && !s.log ? '560' : '790');
}

// The open lid (painted, hinged at the back). Same scale as the body (260 wide); its hinge edge, the bottom
// 50 px of the 1024-wide image, hides behind the body's back rim, which is drawn over it.
const LID_OPEN = k.box('cool-food/cooler-lid-open', -130, -178 - (560 - 50) * 260 / 1024, 260);
/** Act 2: two lunch boxes that look the same. One is opened again and again, and waits by the door. */
export const BOXES = { a: [590, 190, 260, 230], b: [150, 190, 260, 230] };
export function boxScene(uid, t) {
  const id = s => `${uid}-${s}`;
  // a cooler built from painted layers: body (with the open inside), the food, the front wall that hides
  // the bottom of the food, and the closed lid (painted on the body's own canvas, so it takes the body's box)
  const box = (key, x) => `<g class="bx bx-${key}" transform="translate(${x} 400)">
  <ellipse cx="0" cy="4" rx="140" ry="16" fill="#000" opacity=".28"/>
  <g class="lid-up tr-fast" opacity="0">${LID_OPEN}</g>
  ${k.box('cool-food/cooler-body', -130, -260 / k.R['cool-food/cooler-body'], 260)}
  <g class="inside tr" opacity="0">${k.box('cool-food/cooler-food-insert', -104, -170, 208)}
</g>
  ${k.box('cool-food/cooler-front-layer', -130, -178, 260)}
  <g class="lid tr-fast">${k.box('cool-food/cooler-lid', -130, -260 / k.R['cool-food/cooler-lid'], 260)}</g>
<g class="gust tr" opacity="0"><g class="hot-air" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-150 -330 C-110 -300 -130 -260 -80 -235" stroke="#ff9a5a" stroke-width="9"/><path d="M-92 -248 L-76 -232 L-98 -226" stroke="#ff9a5a" stroke-width="9"/>
    <path d="M-30 -350 C10 -320 -20 -280 20 -250" stroke="#ffb067" stroke-width="9"/><path d="M8 -262 L22 -246 L0 -240" stroke="#ffb067" stroke-width="9"/>
    <path d="M100 -335 C130 -300 100 -270 110 -240" stroke="#ff8a5a" stroke-width="9"/><path d="M96 -254 L110 -236 L122 -256" stroke="#ff8a5a" stroke-width="9"/></g></g>
  <g class="therm-g tr" opacity="0" transform="translate(160 0)">${k.thermo(0, -20, .7)}<g transform="translate(0 -150)"><rect x="-40" y="-22" width="80" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>
  <text x="0" y="-48" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" stroke="#0b2a4a" stroke-width="2" paint-order="stroke" font-family="${FONT}" class="bx-name">${t.labels[key]}</text>
</g>`;
  return k.svg('0 0 1000 480', t.alt.boxes || '', `${k.defs(id)}
${k.backdrop(k.asset('cool-food', 'rest-area-background'), 1000, 480, { align: 'xMidYMax' })}
<g class="sunny tr" opacity="0"><linearGradient id="${id('sunw')}"><stop offset="0" stop-color="#ffd25e" stop-opacity=".35"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></linearGradient><rect width="600" height="480" fill="url(#${id('sunw')})"/>${k.sun(id, 80, 70, 60)}</g>
<g class="busdoor">${k.box('cool-food/bus-door', -430, 12, 540)}</g>
${box('a', 720)}${box('b', 280)}`, 'boxes');
}
// open: the closed lid fades out and the painted open lid, hinged behind the back rim, fades in
const lid = (g, open) => { g.querySelector('.lid, .lid2').style.opacity = open ? 0 : 1; g.querySelector('.lid-up, .lid2-up').style.opacity = open ? 1 : 0; };
export function boxUpdate(svg, s) {
  const a = svg.querySelector('.bx-a'), b = svg.querySelector('.bx-b');
  lid(a, s.lidOpen);   // it was opened and closed again, so it is measured closed, like the other one
  a.querySelector('.inside').style.opacity = s.lidOpen ? 1 : 0;
  lid(b, false);
  a.querySelector('.gust').style.opacity = s.lidOpen ? 1 : 0;
  b.querySelector('.inside').style.opacity = 0;
  b.dataset.closed = String(b.querySelector('.lid').style.opacity !== '0');
  svg.querySelector('.sunny').style.opacity = s.door ? 1 : 0;
  a.setAttribute('transform', `translate(${s.door ? 790 : 720} 400)`);
  for (const [g, t] of [[a, s.ta], [b, 5]]) {
    const th = g.querySelector('.therm-g');
    th.style.opacity = s.reveal ? 1 : 0;
    k.thermoSet(th, t / 15);
    th.querySelector('.th-text').textContent = s.reveal ? `${Math.round(t)}°` : '—';
  }
}

const GUST2 = `<g class="gust2 tr" opacity="0"><g class="hot-air" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-150 -330 C-110 -300 -130 -260 -80 -235" stroke="#ff9a5a" stroke-width="9"/><path d="M-92 -248 L-76 -232 L-98 -226" stroke="#ff9a5a" stroke-width="9"/>
    <path d="M-30 -350 C10 -320 -20 -280 20 -250" stroke="#ffb067" stroke-width="9"/><path d="M8 -262 L22 -246 L0 -240" stroke="#ffb067" stroke-width="9"/>
    <path d="M100 -335 C130 -300 100 -270 110 -240" stroke="#ff8a5a" stroke-width="9"/><path d="M96 -254 L110 -236 L122 -256" stroke="#ff8a5a" stroke-width="9"/></g>
    <g transform="translate(-10 -372)"><rect x="-82" y="-20" width="164" height="38" rx="19" fill="#c2512e"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">אוויר חם נכנס</text></g></g>`;
/** What matters: open the box to check now, or keep it closed until the break. */
export function waitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'המדריכה ליד ארגזי האוכל', `${k.defs(id)}
${k.backdrop(k.asset('cool-food', 'rest-area-background'), 1000, 440, { align: 'xMidYMax' })}
<g class="clk tr" opacity="0" transform="translate(820 110)"><circle r="56" fill="#0b1a33" stroke="#ffd36b" stroke-width="5"/><path d="M0 0 V-38 M0 0 L26 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${k.tag(0, 92, 'עוד שעה…', { w: 140, size: 22 })}</g>
<g transform="translate(540 430) scale(.64)"><ellipse cy="4" rx="140" ry="16" fill="#000" opacity=".28"/>
  <g class="lid2-up tr-fast" opacity="0">${LID_OPEN}</g>
  ${k.box('cool-food/cooler-body', -130, -260 / k.R['cool-food/cooler-body'], 260)}
  <g class="food2 tr" opacity="0">${k.box('cool-food/cooler-food-insert', -104, -170, 208)}</g>
  ${k.box('cool-food/cooler-front-layer', -130, -178, 260)}
  <g class="lid2 tr-fast">${k.box('cool-food/cooler-lid', -130, -260 / k.R['cool-food/cooler-lid'], 260)}</g>
  ${GUST2}</g>
<g class="q tr" opacity="0">${k.tag(560, 250, 'מה קרה בפנים?', { w: 220 })}</g>
<ellipse cx="300" cy="426" rx="46" ry="8" fill="#000" opacity=".25"/>${k.put('shared/guide-standing', 300, 428, 330)}`, 'wait');
}
export function waitUpdate(svg, e) {
  lid(svg, e === 'open');
  svg.querySelector('.food2').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.gust2').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.clk').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.q').style.opacity = e === 'wait' ? 1 : 0;
}

/** Space: a cold sample on its way back to Earth, in three stages. */
const STAGE_AT = { station: [235, 215], capsule: [520, 330], land: [790, 425] };
export const STAGES = Object.fromEntries(Object.entries(STAGE_AT).map(([key, [x, y]]) => [key, [x - 118, y - 98, 236, 196]]));
export function stowScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const pic = { station: ['space-station', 200, 122], capsule: ['return-capsule', 150, 130], land: ['recovery-vehicle', 190, 88] };
  return k.svg('0 0 1000 560', t.alt.stow || '', `${k.spaceDefs(id)}
${k.backdrop(k.asset('shared', 'space-earth-horizon'), 1000, 560, { align: 'xMidYMin' })}
<path d="M235 215 Q400 230 520 330 T790 425" stroke="#4beeff" stroke-width="5" stroke-dasharray="12 12" fill="none" opacity=".8"/>
${Object.entries(STAGE_AT).map(([key, [x, y]]) => { const [n, w, d] = pic[key]; return `<g class="leg leg-${key}" transform="translate(${x} ${y})"><rect x="-112" y="-92" width="224" height="184" rx="30" fill="#07172d" fill-opacity=".78" stroke="#4beeff" stroke-opacity=".5" stroke-width="3"/>${key === 'land' ? `<clipPath id="${id('road')}"><rect x="-110" y="-90" width="220" height="180" rx="28"/></clipPath><g clip-path="url(#${id('road')})">${k.img(k.asset('inspect-pole', 'street-background'), -146, -90, 292, 180, { fit: 'slice' })}</g><ellipse cx="0" cy="74" rx="92" ry="7" fill="#000" opacity=".35"/>` : ''}${k.img(k.asset('shared', n), -w / 2, key === 'land' ? 78 - d : -d / 2, w, d)}
<g class="cold tr" opacity="0" transform="translate(84 -66)"><circle r="26" fill="#6cc8ff"/><path d="M0 -15 V15 M-13 -7.5 L13 7.5 M-13 7.5 L13 -7.5" stroke="#07172d" stroke-width="4" stroke-linecap="round"/></g></g>`; }).join('')}`, 'stow');
}
export function stowUpdate(svg, s) {
  for (const key of Object.keys(STAGE_AT)) {
    const g = svg.querySelector(`.leg-${key}`), on = s.seen.includes(key);
    g.querySelector('.cold').style.opacity = on ? 1 : 0;
    g.querySelector('rect').setAttribute('stroke', on ? '#6cc8ff' : '#4beeff');
    g.querySelector('rect').setAttribute('stroke-opacity', on ? 1 : .5);
  }
}
