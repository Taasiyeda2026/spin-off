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
export function tripScene(uid) {
  const id = s => `${uid}-${s}`;
  // the other cars share the far lane, behind the bus: about 0.4 of its height, as a car is beside a bus
  const cars = [[110, 0], [880, 1], [1080, 2]].map(([x, i]) => `<g transform="translate(${x} 318)"><ellipse cx="0" cy="-2" rx="104" ry="7" fill="#000" opacity=".25"/>${k.put('cool-food/traffic-car', 0, 0, 84, { style: i ? 'filter:hue-rotate(' + (i * 150) + 'deg) saturate(.6)' : '' })}</g>`).join('');
  return k.svg('0 0 1000 600', 'האוטובוס של הכיתה בדרך, עם תא נוסעים ותא מטען', `${k.defs(id)}
${k.img(k.asset('cool-food', 'road-background'), 0, 0, 1000, 400, { fit: 'slice', align: 'xMidYMax' })}
<g class="sun-g tr-slow" opacity=".75">${k.sun(id, 860, 60, 46)}</g>
<g class="cars tr">${cars}</g>
<g class="bus-g tr-slow" transform="translate(240 110)">${bus(id)}</g>
<g class="trunk-tag tr" opacity="0" transform="translate(485 255)"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="#c2512e"/><text class="trunk-t" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>
<g class="cabin-tag tr" opacity="0" transform="translate(485 100)"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="#1f6fb4"/><text class="cabin-t" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>
<rect y="396" width="1000" height="204" fill="#0b1a33"/>
<g class="log" transform="translate(60 402)">
  <rect width="880" height="190" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4" stroke-width="2"/>
  <text x="850" y="30" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">חום בתא המטען לאורך הדרך</text>
  <path d="M60 165 H840" stroke="#2a4a6a" stroke-width="2"/><path d="M60 165 V50" stroke="#2a4a6a" stroke-width="2"/>
  <path d="M60 130 H840" stroke="#ff8a7a" stroke-width="2" stroke-dasharray="8 8" opacity=".6"/>
  ${['8:00', 'פקק', 'עומדים', 'הגענו'].map((t, i) => `<text x="${120 + i * 230}" y="184" text-anchor="middle" font-size="18" fill="#b9d3e5" font-family="${FONT}">${t}</text>`).join('')}
  <polyline class="log-line" points="" fill="none" stroke="#ffb48a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="log-dots"></g>
  <g class="log-hide tr"><rect x="62" y="44" width="790" height="119" fill="#07172d"/><text x="455" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#6a8aa8" font-family="${FONT}">אין רישום. רואים רק את הסוף.</text></g>
</g>`, 'trip');
}
const LOG_X = i => 120 + i * 230, LOG_Y = t => 160 - (t - 20) * 7;   // plot from y 160 (20°) up; the title stays clear
export const TRUNK = [26, 31, 33, 23];
export function tripUpdate(svg, s) {
  const pos = [240, 140, 140, 40][s.seg];
  svg.querySelector('.bus-g').setAttribute('transform', `translate(${pos} 110)`);
  svg.querySelector('.cars').style.transform = s.seg === 1 || s.seg === 2 ? 'translateX(-30px)' : '';
  svg.querySelector('.sun-g').style.transform = s.seg === 3 ? 'translate(-120px, 30px)' : '';
  const cab = svg.querySelector('.cabin-tag'), tr = svg.querySelector('.trunk-tag');
  cab.style.opacity = s.seen.includes('cabin') ? 1 : 0; cab.querySelector('.cabin-t').textContent = 'נוסעים 22°';
  tr.style.opacity = s.seen.includes('hold') ? 1 : 0; tr.querySelector('.trunk-t').textContent = `מטען ${TRUNK[s.seg]}°`;
  const pts = s.log ? TRUNK.slice(0, s.seg + 1) : [];
  svg.querySelector('.log-line').setAttribute('points', pts.map((t, i) => `${LOG_X(i)},${LOG_Y(t)}`).join(' '));
  const dots = s.log ? pts : s.opened ? [null, null, null, TRUNK[3]] : [];
  svg.querySelector('.log-dots').innerHTML = dots.map((t, i) => t == null ? '' : `<circle cx="${LOG_X(i)}" cy="${LOG_Y(t)}" r="10" fill="${t > 27 ? '#ff8a7a' : '#5ee3a1'}"/><text x="${LOG_X(i)}" y="${LOG_Y(t) - 18}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">${t}°</text>`).join('');
  svg.querySelector('.log-hide').style.opacity = s.log ? 0 : 1;
  svg.querySelector('.log-hide rect').setAttribute('width', s.opened && !s.log ? '560' : '790');
}

// The open lid (painted, hinged at the back). Same scale as the body (260 wide); its hinge edge, the bottom
// 50 px of the 1024-wide image, hides behind the body's back rim, which is drawn over it.
const LID_OPEN = k.box('cool-food/cooler-lid-open', -130, -178 - (560 - 50) * 260 / 1024, 260);
/** Act 2: two lunch boxes that look the same. One is opened again and again, and waits by the door. */
export const BOXES = { a: [150, 190, 260, 230], b: [590, 190, 260, 230] };
export function boxScene(uid) {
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
    <path d="M100 -335 C130 -300 100 -270 110 -240" stroke="#ff8a5a" stroke-width="9"/><path d="M96 -254 L110 -236 L122 -256" stroke="#ff8a5a" stroke-width="9"/></g>
    <g transform="translate(-10 -372)"><rect x="-82" y="-20" width="164" height="38" rx="19" fill="#c2512e"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">אוויר חם נכנס</text></g></g>
  <g class="therm-g tr" opacity="0" transform="translate(160 0)">${k.thermo(0, -20, .7)}<g transform="translate(0 -150)"><rect x="-40" y="-22" width="80" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>
  <text x="0" y="-48" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" stroke="#0b2a4a" stroke-width="2" paint-order="stroke" font-family="${FONT}" class="bx-name">${key === 'a' ? 'א׳' : 'ב׳'}</text>
</g>`;
  return k.svg('0 0 1000 480', 'שני ארגזי אוכל שנראים אותו דבר, ליד האוטובוס', `${k.defs(id)}
${k.backdrop(k.asset('cool-food', 'rest-area-background'), 1000, 480, { align: 'xMidYMax' })}
<g class="sunny tr" opacity="0"><linearGradient id="${id('sunw')}"><stop offset="0" stop-color="#ffd25e" stop-opacity=".35"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></linearGradient><rect width="600" height="480" fill="url(#${id('sunw')})"/>${k.sun(id, 80, 70, 60)}</g>
<g class="busdoor">${k.box('cool-food/bus-door', -430, 12, 540)}</g>
<g class="ball tr" opacity="0" transform="translate(372 436)"><ellipse cy="20" rx="22" ry="5" fill="#000" opacity=".3"/><defs><radialGradient id="${id('ball')}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff9a7a"/><stop offset=".6" stop-color="#e2503c"/><stop offset="1" stop-color="#9a2a1e"/></radialGradient></defs><circle r="21" fill="url(#${id('ball')})"/><path d="M-20 -4 Q0 6 20 -4 M-6 -20 Q4 0 -6 20" stroke="#fff3e0" stroke-width="3" fill="none" opacity=".85"/></g>
${box('a', 280)}${box('b', 720)}`, 'boxes');
}
// open: the closed lid fades out and the painted open lid, hinged behind the back rim, fades in
const lid = (g, open) => { g.querySelector('.lid, .lid2').style.opacity = open ? 0 : 1; g.querySelector('.lid-up, .lid2-up').style.opacity = open ? 1 : 0; };
export function boxUpdate(svg, s) {
  const a = svg.querySelector('.bx-a'), b = svg.querySelector('.bx-b');
  lid(a, s.lidOpen || s.reveal);
  a.querySelector('.inside').style.opacity = s.lidOpen || s.reveal ? 1 : 0;
  lid(b, s.reveal);
  a.querySelector('.gust').style.opacity = s.lidOpen ? 1 : 0;
  b.querySelector('.inside').style.opacity = s.reveal ? 1 : 0;
  svg.querySelector('.sunny').style.opacity = s.door ? 1 : 0;
  svg.querySelector('.ball').style.opacity = s.opens > 0 ? 1 : 0;
  a.setAttribute('transform', `translate(${s.door ? 210 : 280} 400)`);
  for (const [g, t] of [[a, s.ta], [b, 21]]) {
    const th = g.querySelector('.therm-g');
    th.style.opacity = s.reveal ? 1 : 0;
    k.thermoSet(th, (t - 10) / 25);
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

/** Space console: the journey of a cold science sample, from launch to landing. */
export const LEGS = [{ k: 'launch', x: 140 }, { k: 'station', x: 380 }, { k: 'gap', x: 560 }, { k: 'capsule', x: 700 }, { k: 'land', x: 880 }];
export function stowScene(uid) {
  const id = s => `${uid}-${s}`;
  const icons = {
    launch: k.put('shared/launch-rocket', 0, 50, 104),
    station: k.img(k.asset('shared', 'space-station'), -56, -34, 112, 68),
    gap: `<circle r="30" fill="#2a1a00" stroke="#ffb400" stroke-width="4" stroke-dasharray="6 6"/><text y="12" text-anchor="middle" font-size="34" font-weight="900" fill="#ffb400" font-family="${FONT}">?</text>`,
    capsule: k.img(k.asset('shared', 'return-capsule'), -42, -36, 84, 72),
    land: k.img(k.asset('shared', 'recovery-vehicle'), -52, -24, 104, 48)
  };
  return k.svg('0 0 1000 420', 'המסע של דגימה קפואה: שיגור, תחנה, חזרה ונחיתה', `${k.spaceDefs(id)}
${k.backdrop(k.asset('shared', 'space-earth-horizon'), 1000, 420, { align: 'xMidYMin' })}
<path d="M140 150 Q380 60 560 130 T880 160" stroke="#4beeff" stroke-width="4" stroke-dasharray="10 10" fill="none" opacity=".6"/>
${LEGS.map((l, i) => `<g class="leg leg-${l.k}" transform="translate(${l.x} ${[150, 92, 128, 148, 165][i]})"><circle r="58" fill="#07172d" opacity=".75" stroke="#4beeff" stroke-opacity=".4"/>${icons[l.k]}</g>`).join('')}
<g transform="translate(60 240)"><rect width="880" height="150" rx="14" fill="#07172d" stroke="#4beeff" stroke-opacity=".4"/>
  <text x="850" y="30" text-anchor="start" font-size="18" font-weight="800" fill="#b9d3e5" font-family="${FONT}">רישום הקור של הדגימה</text>
  <path d="M40 120 H850" stroke="#2a4a6a" stroke-width="2"/>
  <g class="stow-log"></g></g>`, 'stow');
}
export function stowUpdate(svg, s) {
  const xs = { launch: 140, station: 380, gap: 560, capsule: 700, land: 880 };
  svg.querySelector('.stow-log').innerHTML = s.seen.map(key => key === 'gap'
    ? `<g transform="translate(${xs[key] - 60} 80)"><rect x="-50" y="-26" width="100" height="44" rx="10" fill="#2a1a00" stroke="#ffb400" stroke-width="3" stroke-dasharray="6 5"/><text y="6" text-anchor="middle" font-size="22" font-weight="900" fill="#ffb400" font-family="${FONT}">אין מידע</text></g>`
    : `<g transform="translate(${xs[key] - 60} 80)"><circle r="12" fill="#6cc8ff"/><path d="M-60 0 H60" stroke="#6cc8ff" stroke-width="6" opacity=".7"/></g>`).join('');
  for (const l of LEGS) svg.querySelector(`.leg-${l.k}`).style.opacity = s.seen.includes(l.k) || l.k === 'gap' ? 1 : .55;
}
