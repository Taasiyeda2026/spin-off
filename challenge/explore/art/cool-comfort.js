// Illustrations for "נוחות בימי חום וקור" (comfort on hot and cold days): the school yard on sports day.
import * as k from './kit.js';

const FONT = k.FONT;
const bubble = (key, x, y) => `<g class="bubble bubble-${key} tr" transform="translate(${x} ${y})" opacity="0"><rect x="-74" y="-28" width="148" height="50" rx="25" fill="#0b1a33"/><path d="M-10 21 L0 36 L10 21Z" fill="#0b1a33"/><text y="9" text-anchor="middle" font-size="25" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>`;

// Painted layers: bench, kids and canopy stand on the paving with their feet on the ground line; every shadow
// is drawn here, never taken from a picture, so it can follow the sun.
const BENCH_W = 230, benchH = w => w / k.R['cool-comfort/bench'];
// a seated kid: the seat of the painted bench is at 45% of its height, the kid's thighs at 57% of theirs
const seated = (key, x, ground, bw) => k.put(key, x, ground + 12, benchH(bw) * 1.3); // feet forward of the bench
const benchAt = (x, ground, w = BENCH_W) => k.img(k.asset('cool-comfort', 'bench'), x - w / 2, ground - benchH(w) + 4, w, benchH(w));

/** Act 1: three waiting stations that look almost the same. A in the sun, B in the shade, C in the wind. */
export const STATIONS = { a: [70, 250, 260, 270], b: [370, 250, 260, 270], c: [670, 250, 280, 270] };
export function yardScene(uid) {
  const id = s => `${uid}-${s}`;
  const G = 476; // the stations' ground line
  const station = (key, x, kidLayer, o = {}) => `<g class="st st-${key}">
  ${o.shade ? `<path d="M${x - 150} ${G + 10} L${x + 150} ${G + 10} L${x + 128} ${G - 26} L${x - 128} ${G - 26}Z" fill="#26323a" opacity=".26"/>` : `<ellipse cx="${x + 14}" cy="${G + 2}" rx="${BENCH_W * .55}" ry="13" fill="#26323a" opacity=".3"/>`}
  ${benchAt(x, G)}
  ${kidLayer}
  ${o.shade ? k.img(k.asset('cool-comfort', 'shade-canopy'), x - 160, G - 300, 320, 300 / 1, { fit: 'meet', align: 'xMidYMax' }) : ''}
  <g class="therm-g therm-${key} tr" opacity="0">${k.thermo(x + 92, 452, .62)}<g transform="translate(${x + 92} 330)"><rect x="-38" y="-22" width="76" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>
  ${bubble(key, x - 30, 270)}
  <g class="station-marker" transform="translate(${x - 112} ${G + 40})"><circle r="19" fill="#0b1a33" stroke="#fff" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">${{ a: 'א', b: 'ב', c: 'ג' }[key]}</text></g>
</g>`;
  return k.svg('0 0 1000 560', 'חצר בית הספר ביום ספורט: שלוש תחנות המתנה עם ספסלים', `${k.defs(id)}
<linearGradient id="${id('beam')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd25e" stop-opacity=".3"/></linearGradient>
${k.img(k.asset('cool-comfort', 'schoolyard-background'), 0, 0, 1000, 560, { fit: 'slice' })}
${k.sun(id, 92, 64, 34)}
<g class="sunrays-a tr" opacity="0"><path d="M92 64 L${200 - 150} ${G + 8} L${200 + 150} ${G + 8}Z" fill="url(#${id('beam')})"/><g class="heat" stroke="#ff9a5a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M92 ${G - 30} q8 -12 0 -24 t0 -24"/><path d="M118 ${G - 52} q8 -12 0 -24 t0 -24"/><path d="M262 ${G - 52} q8 -12 0 -24 t0 -24"/></g></g>
<g class="flagpole"><ellipse cx="934" cy="${G}" rx="16" ry="5" fill="#26323a" opacity=".35"/><path d="M930 ${G} V250" stroke="#8a949c" stroke-width="7"/><circle cx="930" cy="248" r="6" fill="#c9d1d7"/><path class="flag tr" d="M930 254 Q890 262 850 252 Q870 272 850 292 Q890 300 930 292Z" fill="#2f83ff"/></g>
<g class="wind-c tr" opacity="0" stroke="#e8f4ff" stroke-width="7" stroke-linecap="round" fill="none"><path d="M990 330 H760 q-30 0 -30 -24"/><path d="M990 380 H720"/><path d="M990 420 H780 q-26 0 -26 22"/><g fill="#7aa85a" stroke="none"><ellipse cx="740" cy="352" rx="10" ry="5" transform="rotate(-30 740 352)"/><ellipse cx="700" cy="398" rx="9" ry="4" transform="rotate(20 700 398)"/></g></g>
${station('a', 200, seated('shared/boy-sitting', 170, G, BENCH_W))}
${station('b', 500, seated('shared/girl-sitting', 470, G, BENCH_W), { shade: true })}
${station('c', 800, `<ellipse cx="${756}" cy="${G + 2}" rx="26" ry="6" fill="#26323a" opacity=".3"/>${k.put('shared/boy-01', 750, G + 2, 196)}`)}`, 'yard');
}

/** Act 2: the shade runs away. A wall, a tree and three benches; the sun crosses the sky. */
export const BENCHES = { wall: [450, 330, 190, 150], tree: [765, 330, 200, 150], east: [140, 330, 190, 150] };
// the painted yard has sky only in the middle; morning and afternoon suns shine through the corner treetops
export const SUN = [{ x: 30, y: 52 }, { x: 510, y: 30 }, { x: 968, y: 40 }];
export function shadowScene(uid) {
  const id = s => `${uid}-${s}`;
  const b = (key, x) => `<g class="bn bn-${key}"><g class="bench-surface" style="--bench-shade:url(#${id('bench-shade')})">${benchAt(x, 452, 190)}</g><g class="bn-mark tr" opacity="0" transform="translate(${x} 486)"><rect x="-60" y="-16" width="120" height="30" rx="15" fill="#0b1a33"/><text class="bn-text" y="6" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>`;
  // the wall: a section of the painted wall, standing 300 tall at x 380 to 460
  const WH = 304 / 345 * 529, WW = WH * k.R['cool-comfort/schoolyard-wall'];
  return k.svg('0 0 1000 520', 'חצר עם קיר, עץ ושלושה ספסלים. השמש עוברת בשמים', `${k.defs(id)}
<filter id="${id('bench-shade')}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".61"/><feFuncG type="linear" slope=".68"/><feFuncB type="linear" slope=".78"/></feComponentTransfer></filter>
<clipPath id="${id('wc')}"><rect x="380" y="136" width="80" height="304"/></clipPath>
${k.img(k.asset('cool-comfort', 'shadow-yard-background'), 0, 0, 1000, 520)}
<path d="M30 52 Q510 -12 968 40" stroke="#fff" stroke-width="3" stroke-dasharray="6 10" fill="none" opacity=".6"/>
<rect class="daylight tr-slow" width="1000" height="520" fill="#ffb15a" opacity=".14" style="mix-blend-mode:multiply"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 52)}</g>
<g class="chalk" stroke="#fff" stroke-width="3" stroke-dasharray="8 6" fill="none" opacity=".8"><rect x="462" y="420" width="166" height="40" rx="4"/></g>
<path class="sh sh-wall tr-slow" d="" fill="#26323c" opacity=".52" filter="url(#${id('soft')})"/>
<path class="sh sh-tree tr-slow" d="" fill="#26323c" opacity=".52" filter="url(#${id('soft')})"/>
<g><g clip-path="url(#${id('wc')})">${k.img(k.asset('cool-comfort', 'schoolyard-wall'), 460 - WW * .985, 136, WW, WH)}</g><path d="M380 440 H460" stroke="#5d564a" stroke-width="3" opacity=".5"/></g>
${k.put('shared/tree-01', 900, 446, 300)}
${b('east', 235)}${b('wall', 545)}${b('tree', 860)}

<g class="clock" transform="translate(62 470)"><circle r="40" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="${FONT}">9:00</text></g>`, 'shadow');
}
/** Shadow polygons for time t (0 morning, 1 noon, 2 afternoon). The sun is low on one side, then high. */
export function shadows(t) {
  const len = [260, 30, 260][t], dir = [1, 0, -1][t];
  // the wall's shadow lies on the ground strip where the benches stand, on the side away from the sun
  const wall = dir > 0 ? `M460 390 L${460 + len + 25} 390 L${490 + len + 35} 478 L460 478Z`
    : dir < 0 ? `M380 390 L${380 - len - 25} 390 L${350 - len - 35} 478 L380 478Z`
      : `M372 430 H468 V470 H372Z`;
  const tx = 900 + dir * 200;
  const tree = `M${tx - 145} 470 Q${tx} 360 ${tx + 145} 470 Q${tx + 95} 515 ${tx} 510 Q${tx - 95} 515 ${tx - 145} 470Z`;
  return { wall, tree };
}

/** "What matters": the group starts in direct sun; a real canopy and its cast shadow are visible at the alternative station. */
export function groupScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 460', 'המדריכה והקבוצה בחצר: שמש ישירה בצד אחד וסוכך שמטיל צל על הספסל בצד השני', `${k.defs(id)}
${k.img(k.asset('cool-comfort', 'schoolyard-background'), 0, 0, 1000, 460, { fit: 'slice', align: 'xMidYMax' })}
<g class="sun-base">${k.sun(id, 220, 66, 54)}</g>
<g class="sun-big tr" opacity="0">${k.sun(id, 220, 66, 76)}</g>
<g class="shade-r tr">
  <path d="M650 382 Q820 348 990 382 L980 448 Q820 426 660 448Z" fill="#152b43" opacity=".68"/>
  <ellipse cx="820" cy="420" rx="174" ry="24" fill="#274b61" opacity=".48"/>
</g>
<g class="group-canopy">${k.img(k.asset('cool-comfort', 'shade-canopy'), 650, 75, 340, 330, { fit: 'meet', align: 'xMidYMax' })}</g>
<g class="shade-label">${k.tag(820, 242, 'צל מהסוכך', { bg: '#145263', w: 154 })}</g>
<g class="sun-label">${k.tag(220, 242, 'שמש ישירה', { bg: '#a8462c', w: 142 })}</g>
${[220, 520, 820].map(x => `<ellipse cx="${x + 10}" cy="402" rx="110" ry="11" fill="#26323a" opacity=".28"/>${benchAt(x, 400, 200)}`).join('')}
<g class="hot-tag tr" opacity="0">${k.tag(220, 196, 'חם מאוד', { bg: '#c2512e', w: 130 })}</g>
<g class="route tr" opacity="0" stroke="#4beeff" stroke-width="6" stroke-dasharray="14 10" fill="none" stroke-linecap="round"><path d="M260 330 Q370 270 480 330"/><path d="M560 330 Q670 270 780 330"/></g>
<g class="route tr" opacity="0">${k.tag(370, 250, '12:00', { w: 96 })}${k.tag(670, 250, '15:00', { w: 96 })}</g>
<g class="group tr">${[[150, 'shared/guide-standing', 210], [212, 'shared/boy-02', 150], [252, 'shared/girl-01', 146], [292, 'shared/boy-01', 152]].map(([x, key, hh]) => `<ellipse cx="${x}" cy="436" rx="${key.includes('guide') ? 34 : 20}" ry="6" fill="#26323a" opacity=".32"/>${k.put(key, x, 438, hh)}`).join('')}</g>`, 'group');
}

/** Space console: an astronaut on a spacewalk, the station's sun and shadow, and the heat inside the suit. */
export function suitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 800 400', 'אסטרונאוט בהליכת חלל ליד תחנת החלל', `${k.spaceDefs(id)}
${k.img(k.asset('shared', 'space-earth-horizon'), 0, 0, 800, 400, { fit: 'slice', align: 'xMidYMax' })}
<g class="night tr" opacity="0"><rect width="800" height="400" fill="#000" opacity=".75"/></g>
<g class="sunlight tr"><circle cx="760" cy="40" r="90" fill="#fff6c9" opacity=".25" filter="url(#${id('glow')})"/><circle cx="760" cy="40" r="26" fill="#fffbe6"/></g>
<rect x="0" y="250" width="800" height="18" fill="url(#${id('metal')})"/><path d="${Array.from({ length: 41 }, (_, i) => `M${i * 20} 250 l10 18 l10 -18`).join('')}" stroke="#6d7880" stroke-width="1.4" fill="none"/>
<g transform="translate(420 140)"><g class="astro float">
  <g class="body-heat tr" opacity="0"><ellipse cx="0" cy="-10" rx="80" ry="110" fill="#ff7a4a" opacity=".35" filter="url(#${id('glow')})"/></g>
  <g class="suit">${k.img(k.asset('shared', 'astronaut'), -74, -130, 148, 259)}</g>
  <g class="tubes tr" opacity="0" stroke="#4fb4ff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-24 -50 Q-8 -40 -24 -28 Q-8 -16 -24 -4 Q-8 8 -24 16"/><path d="M14 -50 Q-2 -40 14 -28 Q-2 -16 14 -4 Q-2 8 14 16"/></g>
  <g class="tool tr" opacity="0"><rect x="64" y="-10" width="16" height="44" rx="4" fill="#9aa6b0" transform="rotate(30 72 12)"/></g>
</g></g>
<g transform="translate(120 70)"><rect x="-95" y="-30" width="190" height="56" rx="12" fill="#0b1a33" stroke="#4beeff" opacity=".9"/><text y="-8" text-anchor="middle" font-size="15" fill="#b9d3e5" font-family="${FONT}">משטחים בחוץ</text><text class="out-t" y="16" text-anchor="middle" font-size="19" font-weight="900" fill="#ffd36b" font-family="${FONT}">—</text></g>
<g transform="translate(120 150)"><rect x="-95" y="-30" width="190" height="56" rx="12" fill="#0b1a33" stroke="#4beeff" opacity=".9"/><text y="-8" text-anchor="middle" font-size="15" fill="#b9d3e5" font-family="${FONT}">בתוך החליפה</text><text class="in-t" y="16" text-anchor="middle" font-size="22" font-weight="900" fill="#5ee3a1" font-family="${FONT}">—</text></g>`, 'suit');
}

// ---------- scene updates (state → picture) ----------
const TEMP = { a: 24, b: 23, c: 23 };
export function yardUpdate(svg, s) {
  for (const key of ['a', 'b', 'c']) {
    const b = svg.querySelector(`.bubble-${key}`), f = s.felt.includes(key);
    b.style.opacity = f ? 1 : 0;
    if (f) { b.querySelector('text').textContent = s.words[key]; b.querySelector('rect').style.fill = b.querySelector('path').style.fill = { a: '#c2512e', b: '#2a8a5c', c: '#1f6fb4' }[key]; }
    const th = svg.querySelector(`.therm-${key}`);
    th.style.opacity = s.measured ? 1 : 0;
    k.thermoSet(th, s.measured ? (TEMP[key] - 10) / 25 : 0);
    th.querySelector('.th-text').textContent = s.measured ? `${TEMP[key]}°` : '—';
  }
  svg.querySelector('.sunrays-a').style.opacity = s.look.includes('a') ? 1 : 0;
  svg.querySelector('.wind-c').style.opacity = s.sel === 'c' || s.look.includes('c') ? 1 : 0;
}

const GOOD = ['wall', 'tree', 'east'], CLOCK = ['9:00', '12:00', '15:00'];
export function shadowUpdate(svg, s) {
  const { wall, tree } = shadows(s.t);
  const op = s.shown === false ? 0 : .74;
  for (const [c, d] of [['.sh-wall', wall], ['.sh-tree', tree]]) { const e = svg.querySelector(c); e.setAttribute('d', d); e.style.opacity = op; }
  const p = SUN[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${p.x}px, ${p.y}px)`;
  svg.querySelector('.clock-t').textContent = CLOCK[s.t];
  const light = svg.querySelector('.daylight'); // low warm light in the morning and afternoon, none at noon
  light.style.opacity = [.14, 0, .2][s.t]; light.style.fill = ['#ffc27a', '#ffb15a', '#ff9a4a'][s.t];
  for (const key of GOOD) {
    const i = GOOD.indexOf(key), m = svg.querySelector(`.bn-${key} .bn-mark`);
    svg.querySelector(`.bn-${key}`).classList.toggle('in-shade', s.shown !== false && key === GOOD[s.t]);
    m.style.opacity = s.picked[i] ? 1 : 0;
    m.querySelector('.bn-text').textContent = `בצל ב־${CLOCK[i]}`;
  }
}
export const shadeAt = t => GOOD[t];

export function groupUpdate(svg, effect) {
  svg.querySelector('.sun-big').style.opacity = effect === 'stay' ? 1 : 0;
  svg.querySelector('.hot-tag').style.opacity = effect === 'stay' ? 1 : 0;
  svg.querySelectorAll('.route').forEach(r => { r.style.opacity = effect === 'move' ? 1 : 0; });
  svg.querySelector('.shade-r').style.opacity = 1;
  svg.querySelector('.group').style.transform = effect === 'move' ? 'translateX(600px)' : '';
}

export function suitUpdate(svg, s) {
  svg.querySelector('.night').style.opacity = s.sun ? 0 : 1;
  svg.querySelector('.sunlight').style.opacity = s.sun ? 1 : 0;
  svg.querySelector('.out-t').textContent = s.sun ? 'מעל 100°' : 'פחות ממינוס 100°';
  svg.querySelector('.in-t').textContent = s.work ? 'מתחמם!' : 'נוח';
  svg.querySelector('.in-t').style.fill = s.work ? '#ff8a7a' : '#5ee3a1';
  svg.querySelector('.body-heat').style.opacity = s.work ? 1 : 0;
  svg.querySelector('.tubes').style.opacity = s.work ? 1 : 0;
  svg.querySelector('.tool').style.opacity = s.work ? 1 : 0;
}
