// Illustrations for "אוכל בדרכים" (food on the road): the class bus stuck in traffic, its luggage hold,
// and lunch boxes that look the same from outside.
import * as k from './kit.js';

const FONT = k.FONT;

/** The bus, side view, cut open: the passenger cabin (air-conditioned) above, the luggage hold below. */
function bus(id) {
  return `<g class="bus">
<rect x="0" y="0" width="520" height="210" rx="26" fill="#f2c94c"/><rect x="0" y="150" width="520" height="60" rx="10" fill="#e0b23a"/>
<rect x="18" y="18" width="484" height="100" rx="14" fill="#cfe6f2"/>
${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${46 + i * 92} 64)"><circle r="16" fill="#e8b48c"/><path d="M-16 -4 Q0 -24 16 -4" fill="${['#3a2a1e', '#1e1612', '#6a4a2a', '#2a1d14', '#4a2a1a'][i]}"/><rect x="-22" y="16" width="44" height="40" rx="10" fill="${['#e2503c', '#2f83ff', '#3aa57a', '#6a3fa0', '#f08a3c'][i]}"/></g>`).join('')}
<g class="ac" transform="translate(470 34)"><rect x="-26" y="-12" width="52" height="24" rx="6" fill="#e9eef1"/><g stroke="#6cc8ff" stroke-width="3" stroke-linecap="round"><path d="M-14 18 v14 M0 18 v18 M14 18 v14"/></g></g>
<rect class="hold" x="70" y="128" width="380" height="78" rx="8" fill="#5a4a2e"/>
<rect x="70" y="128" width="380" height="78" rx="8" fill="none" stroke="#3a2e1a" stroke-width="4"/>
${[0, 1, 2].map(i => `<g transform="translate(${100 + i * 120} 142)"><rect width="96" height="56" rx="6" fill="#3f8fd0"/><rect width="96" height="14" rx="5" fill="#2f6fa8"/><rect x="38" y="22" width="20" height="10" rx="3" fill="#e9eef1"/></g>`).join('')}
<circle cx="110" cy="214" r="34" fill="#2a2a2a"/><circle cx="110" cy="214" r="14" fill="#9aa"/><circle cx="410" cy="214" r="34" fill="#2a2a2a"/><circle cx="410" cy="214" r="14" fill="#9aa"/>
<rect x="-6" y="96" width="14" height="30" rx="4" fill="#ffd36b"/></g>`;
}

/** Act 1: the trip. A road with traffic, the bus moving, a temperature log of the hold. */
export const TRIP = { cabin: [330, 120, 300, 90], hold: [370, 216, 230, 80] };
export function tripScene(uid) {
  const id = s => `${uid}-${s}`;
  const cars = [[60, '#c0392b'], [820, '#7f8c8d'], [930, '#2c3e50']].map(([x, c]) => `<g transform="translate(${x} 318)"><rect x="-50" y="-30" width="100" height="34" rx="12" fill="${c}"/><rect x="-32" y="-52" width="60" height="26" rx="8" fill="${c}"/><rect x="-26" y="-48" width="48" height="18" rx="4" fill="#cfe6f2"/><circle cx="-28" cy="6" r="12" fill="#222"/><circle cx="28" cy="6" r="12" fill="#222"/></g>`).join('');
  return k.svg('0 0 1000 600', 'האוטובוס של הכיתה בדרך, עם תא נוסעים ותא מטען', `${k.defs(id)}
${k.sky(id, 1000, 600)}
<g class="sun-g tr-slow">${k.sun(id, 860, 70, 56)}</g>
${k.hills(id, 1000, 210, '#c6cfb0', '#a9b98a')}
${k.building(id, 40, 120, 150, 140, { roof: '#7d8890' })}${k.building(id, 720, 100, 120, 160, { roof: '#7d8890' })}
<rect x="0" y="280" width="1000" height="90" fill="#5d6166"/><path d="M0 325 H1000" stroke="#f2f2f2" stroke-width="5" stroke-dasharray="40 30"/>
<g class="cars tr">${cars}</g>
<g class="bus-g tr-slow" transform="translate(240 110)">${bus(id)}</g>
<g class="trunk-tag tr" opacity="0" transform="translate(485 255)"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="#c2512e"/><text class="trunk-t" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>
<g class="cabin-tag tr" opacity="0" transform="translate(485 100)"><rect x="-70" y="-22" width="140" height="44" rx="22" fill="#1f6fb4"/><text class="cabin-t" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>
<g class="log" transform="translate(60 390)">
  <rect width="880" height="190" rx="16" fill="#07172d" stroke="#4beeff" stroke-opacity=".4" stroke-width="2"/>
  <text x="850" y="34" text-anchor="start" font-size="20" font-weight="800" fill="#b9d3e5" font-family="${FONT}">חום בתא המטען לאורך הדרך</text>
  <path d="M60 150 H840" stroke="#2a4a6a" stroke-width="2"/><path d="M60 150 V50" stroke="#2a4a6a" stroke-width="2"/>
  <path d="M60 96 H840" stroke="#ff8a7a" stroke-width="2" stroke-dasharray="8 8" opacity=".6"/>
  ${['8:00', 'פקק', 'עומדים', 'הגענו'].map((t, i) => `<text x="${120 + i * 230}" y="178" text-anchor="middle" font-size="18" fill="#b9d3e5" font-family="${FONT}">${t}</text>`).join('')}
  <polyline class="log-line" points="" fill="none" stroke="#ffb48a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <g class="log-dots"></g>
  <g class="log-hide tr"><rect x="62" y="44" width="790" height="110" fill="#07172d"/><text x="455" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#6a8aa8" font-family="${FONT}">אין רישום. רואים רק את הסוף.</text></g>
</g>`, 'trip');
}
const LOG_X = i => 120 + i * 230, LOG_Y = t => 150 - (t - 16) * 6.5;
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

/** Act 2: two lunch boxes that look the same. One is opened again and again, and waits by the door. */
export const BOXES = { a: [150, 190, 260, 230], b: [590, 190, 260, 230] };
export function boxScene(uid) {
  const id = s => `${uid}-${s}`;
  const box = (key, x) => `<g class="bx bx-${key}" transform="translate(${x} 400)">
  <ellipse cx="0" cy="6" rx="150" ry="18" fill="#000" opacity=".25"/>
  <rect x="-120" y="-150" width="240" height="150" rx="14" fill="#3f8fd0"/><rect x="-120" y="-150" width="240" height="150" rx="14" fill="url(#${id('glass')})" opacity=".15"/>
  <g class="inside tr" opacity="0"><rect x="-104" y="-136" width="208" height="124" rx="8" fill="#e8f2f8"/>${[-60, 0, 60].map(dx => `<rect x="${dx - 26}" y="-100" width="52" height="70" rx="6" fill="#f6efe2" stroke="#c9b99c" stroke-width="2"/>`).join('')}
    <g class="gust tr" opacity="0" stroke="#ffb48a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-80 -170 q20 30 0 60"/><path d="M0 -180 q20 30 0 60"/><path d="M80 -170 q20 30 0 60"/></g></g>
  <g class="lid tr-fast" style="transform-origin:${x - 120}px 250px"><rect x="-128" y="-176" width="256" height="34" rx="10" fill="#2f6fa8"/><rect x="-30" y="-166" width="60" height="14" rx="6" fill="#e9eef1"/></g>
  <g class="therm-g tr" opacity="0" transform="translate(150 0)">${k.thermo(0, -20, .7)}<g transform="translate(0 -150)"><rect x="-40" y="-22" width="80" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>
  <text x="0" y="-60" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="${FONT}" class="bx-name">${key === 'a' ? 'א׳' : 'ב׳'}</text>
</g>`;
  return k.svg('0 0 1000 480', 'שני ארגזי אוכל שנראים אותו דבר, ליד האוטובוס', `${k.defs(id)}
${k.sky(id, 1000, 480)}
<g class="sunny tr" opacity="0"><rect width="500" height="480" fill="#ffd25e" opacity=".22"/>${k.sun(id, 80, 70, 60)}</g>
<rect x="0" y="300" width="1000" height="180" fill="url(#${id('pave')})"/>
<g class="shade-tree">${k.tree(860, 300, .9)}</g><path d="M520 300 H1000 V480 H560Z" fill="#2c3a44" opacity=".25"/>
<g class="busdoor"><rect x="0" y="80" width="90" height="230" fill="#f2c94c"/><rect x="14" y="110" width="62" height="190" rx="6" fill="#cfe6f2" stroke="#e0b23a" stroke-width="4"/></g>
<g class="ball tr" opacity="0" transform="translate(300 300)"><circle r="18" fill="#e2503c"/><path d="M-18 0 H18 M0 -18 V18" stroke="#fff" stroke-width="2"/></g>
${box('a', 280)}${box('b', 720)}`, 'boxes');
}
export function boxUpdate(svg, s) {
  const a = svg.querySelector('.bx-a'), b = svg.querySelector('.bx-b');
  a.querySelector('.lid').style.transform = s.lidOpen ? 'rotate(-28deg)' : '';
  a.querySelector('.inside').style.opacity = s.lidOpen || s.reveal ? 1 : 0;
  a.querySelector('.gust').style.opacity = s.lidOpen ? 1 : 0;
  b.querySelector('.inside').style.opacity = s.reveal ? 1 : 0;
  svg.querySelector('.sunny').style.opacity = s.door ? 1 : 0;
  svg.querySelector('.ball').style.opacity = s.opens > 0 ? 1 : 0;
  a.setAttribute('transform', `translate(${s.door ? 230 : 280} 400)`);
  for (const [g, t] of [[a, s.ta], [b, 21]]) {
    const th = g.querySelector('.therm-g');
    th.style.opacity = s.reveal ? 1 : 0;
    k.thermoSet(th, (t - 10) / 25);
    th.querySelector('.th-text').textContent = s.reveal ? `${Math.round(t)}°` : '—';
  }
}

/** What matters: open the box to check now, or keep it closed until the break. */
export function waitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'המדריכה ליד ארגזי האוכל', `${k.defs(id)}
${k.sky(id, 1000, 440)}
<rect x="0" y="260" width="1000" height="180" fill="url(#${id('pave')})"/>
<g class="clk tr" opacity="0" transform="translate(820 110)"><circle r="56" fill="#0b1a33" stroke="#ffd36b" stroke-width="5"/><path d="M0 0 V-38 M0 0 L26 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/><text y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#0b1a33" font-family="${FONT}">עוד שעה…</text></g>
<g transform="translate(500 400)"><ellipse cy="6" rx="150" ry="18" fill="#000" opacity=".25"/><rect x="-120" y="-150" width="240" height="150" rx="14" fill="#3f8fd0"/>
  <g class="lid2 tr-fast" style="transform-origin:380px 250px"><rect x="-128" y="-176" width="256" height="34" rx="10" fill="#2f6fa8"/></g>
  <g class="gust2 tr" opacity="0" stroke="#ffb48a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-60 -170 q20 30 0 60"/><path d="M20 -180 q20 30 0 60"/></g>
  <g class="q tr" opacity="0">${k.tag(0, -220, 'מה קרה בפנים?', { w: 220 })}</g></g>
${k.adult(250, 410, .8, { shirt: '#6a3fa0', arm: 'point' })}`, 'wait');
}
export function waitUpdate(svg, e) {
  svg.querySelector('.lid2').style.transform = e === 'open' ? 'rotate(-30deg)' : '';
  svg.querySelector('.gust2').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.clk').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.q').style.opacity = e === 'wait' ? 1 : 0;
}

/** Space console: the journey of a cold science sample, from launch to landing. */
export const LEGS = [{ k: 'launch', x: 140 }, { k: 'station', x: 380 }, { k: 'gap', x: 560 }, { k: 'capsule', x: 700 }, { k: 'land', x: 880 }];
export function stowScene(uid) {
  const id = s => `${uid}-${s}`;
  const icons = {
    launch: `<path d="M0 -60 Q22 -30 18 20 H-18 Q-22 -30 0 -60Z" fill="url(#${id('metal')})"/><path d="M-18 10 L-34 34 H-18Z M18 10 L34 34 H18Z" fill="#c0392b"/><path d="M-10 26 Q0 60 10 26Z" fill="#ffb43b"/>`,
    station: `<rect x="-40" y="-14" width="80" height="28" rx="12" fill="url(#${id('metal')})"/><rect x="-80" y="-34" width="34" height="68" fill="url(#${id('sol')})"/><rect x="46" y="-34" width="34" height="68" fill="url(#${id('sol')})"/>`,
    gap: `<circle r="30" fill="#2a1a00" stroke="#ffb400" stroke-width="4" stroke-dasharray="6 6"/><text y="12" text-anchor="middle" font-size="34" font-weight="900" fill="#ffb400" font-family="${FONT}">?</text>`,
    capsule: `<path d="M-30 20 L-18 -30 H18 L30 20Z" fill="url(#${id('metal')})"/><rect x="-30" y="18" width="60" height="10" rx="4" fill="#5a3a20"/>`,
    land: `<path d="M-50 30 H50" stroke="#9ab" stroke-width="4"/><rect x="-36" y="-10" width="56" height="36" rx="6" fill="#e9eef1"/><rect x="20" y="0" width="22" height="26" rx="4" fill="#cfd6dc"/><circle cx="-22" cy="28" r="8" fill="#222"/><circle cx="28" cy="28" r="8" fill="#222"/>`
  };
  return k.svg('0 0 1000 420', 'המסע של דגימה קפואה: שיגור, תחנה, חזרה ונחיתה', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 19)}
${k.earthLimb(id, 500, 1500, 1240)}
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
