// Illustrations for "נוחות בימי חום וקור" (comfort on hot and cold days): the school yard on sports day.
import * as k from './kit.js';

const FONT = k.FONT;

// Painted layers: bench, kids and canopy stand on the paving with their feet on the ground line; every shadow
// is drawn here, never taken from a picture, so it can follow the sun.
const BENCH_W = 230, benchH = w => w / k.R['cool-comfort/bench'];
// a seated kid: the seat of the painted bench is at 45% of its height, the kid's thighs at 57% of theirs
const seated = (key, x, ground, bw) => k.put(key, x, ground + 12, benchH(bw) * 1.3); // feet forward of the bench
const benchAt = (x, ground, w = BENCH_W) => k.img(k.asset('cool-comfort', 'bench'), x - w / 2, ground - benchH(w) + 4, w, benchH(w));

/** Act 1: three waiting stations. A is the one to compare with: sun, no wind. In B only the sun is different (shade), in C
 *  only the wind. The sun, the shade and the wind are there from the first moment; a child reacts only after the player
 *  listened to them, and the thermometers come only with the measurement: nothing hints before it that the air at A is hot. */
export const STATIONS = { a: [56, 262, 284, 286], b: [356, 262, 284, 286], c: [656, 262, 284, 286] };
const G = 476, TEMP = { a: [292, 24], b: [592, 23], c: [892, 23] };   // the stations' ground line; thermometer x, degrees
const SLANT = .15;                                                    // how far the light moves right for every unit it falls
export function yardScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const soft = (x, rx, ry = 11) => `<ellipse cx="${x}" cy="${G + 4}" rx="${rx}" ry="${ry}" fill="#1c2733" opacity=".36" filter="url(#${id('b3')})"/>`;
  // parallel light down to the ground, behind the benches and the children; over station B it stops at the roof
  const rays = Array.from({ length: 13 }, (_, i) => {
    const x = -10 + i * 79, w = 38 + (i * 7 % 3) * 13, roof = x + 280 * SLANT > 338 && x + 280 * SLANT < 655, y = roof ? 287 : G + 44;
    return `<path class="ray" data-i="${i}" d="M${x} 0h${w}L${x + w + y * SLANT} ${y}h${-w}Z" fill="url(#${id(roof ? 'ray-roof' : 'ray')})"/>`;
  }).join('');
  const light = (name, end) => `<linearGradient id="${id(name)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity="0"/><stop offset=".4" stop-color="#fff8d6" stop-opacity=".12"/><stop offset=".72" stop-color="#fff4c4" stop-opacity=".5"/><stop offset=".86" stop-color="#fff1b8" stop-opacity=".55"/><stop offset="1" stop-color="#fff1b8" stop-opacity="${end}"/></linearGradient>`;
  const drop = (x, y, i) => `<path class="drop" data-i="${i}" data-x="${x}" data-y="${y}" d="M0 -7Q5 0 5 3.4A5 5 0 0 1 -5 3.4Q-5 0 0 -7Z" fill="#8fdcff" stroke="#2b8fc4" stroke-width="1.2" opacity="0"/>`;
  const thermo = key => `<g class="therm-${key} tr" opacity="0">${k.thermo(TEMP[key][0], 452, .62)}<g class="pill tr" transform="translate(${TEMP[key][0]} 330)"><rect x="-38" y="-22" width="76" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}"></text></g></g>`;
  const mark = (key, x) => `<g class="st-mark st-${key}" transform="translate(${x} ${G + 40})"><circle r="19" fill="#0b1a33" stroke="#fff" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="${FONT}">${t.labels[key]}</text></g>`;
  return k.svg('0 0 1000 560', t.alt.yard || '', `${k.defs(id)}
<filter id="${id('b3')}"><feGaussianBlur stdDeviation="3"/></filter><filter id="${id('rb')}"><feGaussianBlur stdDeviation="7 1.5"/></filter><filter id="${id('b1')}"><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="${id('shade')}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".62"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".82"/></feComponentTransfer></filter>
${light('ray', 0)}${light('ray-roof', .6)}
<linearGradient id="${id('cloth')}" x1="1" x2="0"><stop offset="0" stop-color="#2a6fe0"/><stop offset=".3" stop-color="#4b93ff"/><stop offset=".55" stop-color="#2466d2"/><stop offset=".8" stop-color="#4b93ff"/><stop offset="1" stop-color="#2a6fe0"/></linearGradient>
${k.img(k.asset('cool-comfort', 'schoolyard-no-branch'), 0, 0, 1000, 560, { fit: 'slice' })}
<g class="branch">${k.img(k.asset('cool-comfort', 'yard-branch'), 835, -6, 178, 178 / k.R['cool-comfort/yard-branch'])}</g>
${k.sun(id, 92, 58, 34)}
<g filter="url(#${id('rb')})"><g style="mix-blend-mode:soft-light">${rays}</g><g opacity=".34">${rays}</g></g>
<path class="roof-shade" d="M350 452H664L700 506H372Z" fill="#141f33" opacity=".56" filter="url(#${id('b3')})"/>
${soft(215, 128)}${benchAt(200, G)}<g class="kid-a">${seated('shared/boy-sitting', 170, G, BENCH_W)}</g>
<g filter="url(#${id('shade')})">${benchAt(500, G)}<g class="kid-b">${seated('shared/girl-sitting', 470, G, BENCH_W)}</g></g>
${k.img(k.asset('cool-comfort', 'shade-canopy'), 340, G - 198, 320, 198)}
${soft(815, 128)}${benchAt(800, G)}${soft(760, 30, 7)}<g class="kid-c">${k.put('shared/boy-01', 750, G + 2, 196)}<g class="shiver" opacity="0" stroke="#e9f6ff" stroke-width="3.2" fill="none" stroke-linecap="round"><path d="M712 322q-6 7 0 14t0 14"/><path d="M790 322q6 7 0 14t0 14"/></g></g>
<ellipse cx="934" cy="${G}" rx="17" ry="5" fill="#1c2733" opacity=".4"/><path d="M930 ${G}V226" stroke="#8f9aa3" stroke-width="7"/><circle cx="930" cy="224" r="6" fill="#d5dce1"/><path class="flag" fill="url(#${id('cloth')})"/>
<g class="wind" fill="none" stroke="#fff" stroke-linecap="round" filter="url(#${id('b1')})">${[[306, 5, 0], [340, 4, .4], [376, 6, .75], [412, 4.5, .2], [446, 4, .55]].map(([y, w, p]) => `<path data-p="${p}" stroke-width="${w}" pathLength="100" stroke-dasharray="34 200" d="M1010 ${y - 6}C950 ${y - 22} 890 ${y + 16} 820 ${y}S716 ${y - 12} 676 ${y + 4}"/>`).join('')}</g>
<g class="leaves">${[0, .45, .8].map(p => `<path data-p="${p}" d="M-9 0Q0 -7 9 0Q0 7 -9 0Z" fill="#7ea83c" stroke="#55782a"/>`).join('')}</g>
${drop(156, 341, 0)}${drop(184, 346, 1)}
${Object.keys(TEMP).map(thermo).join('')}${mark('a', 88)}${mark('b', 388)}${mark('c', 688)}`, 'yard');
}
/** s: { felt: the children heard so far, measured: 0 no thermometers … 1 the column has risen to the measured temperature } */
export function yardUpdate(svg, s) {
  svg.felt = s.felt;
  for (const key of ['a', 'b', 'c']) {
    const m = svg.querySelector(`.st-${key}`), f = s.felt.includes(key), th = svg.querySelector(`.therm-${key}`);
    m.querySelector('circle').setAttribute('fill', f ? '#4FE0C0' : '#0b1a33');
    m.querySelector('text').setAttribute('fill', f ? '#0b1a33' : '#fff');
    th.style.opacity = s.measured ? 1 : 0;
    k.thermoSet(th, (TEMP[key][1] - 10) / 25 * s.measured);
    th.querySelector('.pill').style.opacity = s.measured === 1 ? 1 : 0;   // the number comes when the column stops
    th.querySelector('.th-text').textContent = s.measured === 1 ? `${TEMP[key][1]}°` : '';
  }
}
/** The moving yard at second T: the wind at station C, always from right to left, the light, and the children who were heard. */
export function yardLive(svg, T) {
  const q = s => svg.querySelector(s), qa = s => svg.querySelectorAll(s), felt = k => svg.felt?.includes(k) ? 1 : 0;
  const gust = .72 + .28 * Math.sin(T * .9) * Math.sin(T * .37 + 1), pulse = u => Math.sin(Math.PI * u);
  q('.branch').setAttribute('transform', `translate(1000 168) skewX(${(2.2 * gust + 1.3 * Math.sin(T * 2.3)).toFixed(2)}) rotate(${(-.9 * gust + .7 * Math.sin(T * 1.7)).toFixed(2)}) translate(-1000 -168)`);
  // the flag: a travelling wave, tied to the pole and wider at the free end
  const top = [], bottom = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, x = 928 - 88 * u * (.94 + .06 * gust), w = Math.sin(u * 7.5 - T * 7) * 8.5 * u * gust + u * 7 * (1 - gust);
    top.push([x, 234 + w]); bottom.push([x + Math.sin(u * 7.5 - T * 7 + .7) * 2 * u, 280 + w * 1.06]);
  }
  q('.flag').setAttribute('d', outline([...top, ...bottom.reverse()]));
  qa('.wind path').forEach(e => { const u = (T * .55 + +e.dataset.p) % 1; e.setAttribute('stroke-dashoffset', 34 - 134 * u); e.style.opacity = .9 * pulse(u); });
  qa('.leaves path').forEach((e, i) => { const u = (T * .3 + +e.dataset.p) % 1; e.setAttribute('transform', `translate(${1005 - u * 330} ${[372, 300, 438][i] + Math.sin(u * 9 + i) * 13}) rotate(${u * 620 + i * 70}) scale(${.75 + .25 * Math.sin(u * 14)})`); e.style.opacity = Math.min(1, 6 * pulse(u)); });
  qa('.ray').forEach(e => { e.style.opacity = .72 + .28 * Math.sin(T * .8 + e.dataset.i * 1.9); });
  // sweat at A, rest at B, shivers now and then at C
  qa('.drop').forEach(e => { const u = (T * .42 + e.dataset.i * .5) % 1; e.setAttribute('transform', `translate(${e.dataset.x} ${+e.dataset.y + u * u * 26}) scale(.8)`); e.style.opacity = felt('a') * Math.min(1, 4 * pulse(u)); });
  q('.kid-a').setAttribute('transform', `translate(0 ${felt('a') * 1.6 * Math.sin(T * 3.4)})`);
  q('.kid-b').setAttribute('transform', `rotate(${felt('b') * 1.5 * Math.sin(T * 1.5)} 470 ${G})`);
  const cold = felt('c') * (Math.sin(T * .9) > -.35 ? 1 : 0);
  q('.kid-c').setAttribute('transform', `translate(${cold * 1.5 * Math.sin(T * 46)} 0)`);
  q('.shiver').style.opacity = cold * .95;
}
const outline = pts => `M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`;

/** Act 2: the shade moves. A wall, a tree and three benches; the sun goes from low on the left to high above. */
export const BENCHES = { wall: [450, 330, 190, 150], tree: [765, 330, 200, 150], east: [140, 330, 190, 150] };
/** The one function of time (0 = 9:00, 1 = 12:00): the sun, the clock and both shadows, so they always agree. */
export function shade(t) {
  const mix = (a, b, u = t) => a + (b - a) * u, m = Math.round(t * 18) * 10;
  const r = 470 + 250 * (1 - t) ** 1.25;   // how far the wall's shadow reaches on the ground
  return {
    sun: [mix(185, 510), 64 - 34 * Math.sin(Math.PI * t / 2)],
    clock: `${9 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`,
    wall: [[mix(460, 384, t ** 3), mix(392, 432)], [r + 25 * (1 - t), mix(392, 432)], [r + 60 * (1 - t) - 14 * t, mix(480, 470)], [mix(462, 376, t ** 3), mix(480, 470)]],
    edge: r + 42 * (1 - t) - 26 * t,        // where the shadow ends on the bench by the wall
    tree: 900 + 215 * (1 - t) ** 1.1        // the middle of the tree's shadow
  };
}
export function shadowScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const bench = key => benchAt(BENCHES[key][0] + 95, 452, 190), dark = key => `<g mask="url(#${id(`mask-${key}`)})"><g filter="url(#${id('shade')})">${bench(key)}</g></g>`;
  // the wall: a section of the painted wall, standing 304 tall at x 380 to 460
  const WH = 304 / 345 * 529, WW = WH * k.R['cool-comfort/schoolyard-wall'];
  const mask = name => `<mask id="${id(`mask-${name}`)}" maskUnits="userSpaceOnUse" x="0" y="280" width="1300" height="220"><rect class="mask-${name}" x="440" y="300" height="200" width="0" fill="url(#${id('edge')})"/></mask>`;
  return k.svg('0 0 1000 520', t.alt.shadow || '', `${k.defs(id)}
<filter id="${id('s4')}" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id="${id('edge')}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".05" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="${id('shade')}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".52"/><feFuncG type="linear" slope=".59"/><feFuncB type="linear" slope=".72"/></feComponentTransfer></filter>
<clipPath id="${id('wc')}"><rect x="380" y="136" width="80" height="304"/></clipPath>${mask('wall')}${mask('tree')}
${k.img(k.asset('cool-comfort', 'shadow-yard-background'), 0, 0, 1000, 520, { fit: 'slice' })}
<rect class="daylight" width="1000" height="520" fill="#ffb469" style="mix-blend-mode:multiply"/>
<path d="${Array.from({ length: 21 }, (_, i) => `${i ? 'L' : 'M'}${shade(i / 20).sun.map(v => v.toFixed(1)).join(' ')}`).join('')}" stroke="#fff" stroke-width="3" stroke-dasharray="5 11" stroke-linecap="round" fill="none" opacity=".75"/>
<g class="sun-g">${k.sun(id, 0, 0, 40)}</g>
<g class="sh"><path class="sh-wall" fill="#141f33" opacity=".62" filter="url(#${id('s4')})"/><path class="sh-tree" fill="#141f33" opacity=".62" filter="url(#${id('s4')})"/></g>
<path class="ghost" d="${outline(shade(0).wall)}" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="9 8" opacity="0"/>
<g clip-path="url(#${id('wc')})">${k.img(k.asset('cool-comfort', 'schoolyard-wall'), 460 - WW * .985, 136, WW, WH)}</g>
${k.put('shared/tree-01', 900, 446, 300)}
${bench('east')}${bench('wall')}${bench('tree')}<g class="sh">${dark('wall')}${dark('tree')}</g>
<g class="clock" transform="translate(660 74)"><circle r="46" fill="#0b1a33" stroke="#4FE0C0" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="27" font-weight="700" fill="#fff" font-family="${FONT}"></text></g>`, 'shadow');
}
/** s: { t, shown: how much the shadows are seen (they are away while the player guesses), ghost: where the shade was at 9:00 } */
export function shadowUpdate(svg, { t, shown = 1, ghost = false }) {
  const s = shade(t), x = s.tree, set = (c, o) => { for (const [a, v] of Object.entries(o)) svg.querySelector(c).setAttribute(a, v); };
  set('.sun-g', { transform: `translate(${s.sun.map(v => v.toFixed(1)).join(' ')})` });
  set('.sh-wall', { d: outline(s.wall) });
  set('.sh-tree', { d: `M${x - 150} 474Q${x - 90} 432 ${x} 430Q${x + 100} 432 ${x + 150} 474Q${x + 95} 512 ${x} 508Q${x - 95} 512 ${x - 150} 474Z` });
  set('.mask-wall', { x: 430, width: Math.max(0, s.edge - 430 > 25 ? s.edge - 422 : 0) });
  set('.mask-tree', { x: x - 158, width: 420 });
  set('.daylight', { opacity: .2 * (1 - t) });
  set('.ghost', { opacity: ghost ? .95 : 0 });
  svg.querySelector('.clock-t').textContent = s.clock;
  svg.querySelectorAll('.sh').forEach(e => { e.style.opacity = shown; });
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
export function suitScene(uid, t) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 800 400', t.alt.suit || '', `${k.spaceDefs(id)}
<radialGradient id="${id('sunlight')}"><stop offset=".15" stop-color="#fff6c9" stop-opacity=".8"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient><radialGradient id="${id('warm')}"><stop offset=".2" stop-color="#ff7a4a" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a4a" stop-opacity="0"/></radialGradient>
${k.img(k.asset('shared', 'space-earth-horizon'), 0, 0, 800, 400, { fit: 'slice', align: 'xMidYMax' })}
<g class="night tr" opacity="0"><rect width="800" height="400" fill="#000" opacity=".75"/></g>
<g class="sunlight tr"><circle cx="650" cy="60" r="110" fill="url(#${id('sunlight')})"/><circle cx="650" cy="60" r="22" fill="#fffbe6"/></g>
<rect x="0" y="250" width="800" height="18" fill="url(#${id('metal')})"/><path d="${Array.from({ length: 41 }, (_, i) => `M${i * 20} 250 l10 18 l10 -18`).join('')}" stroke="#6d7880" stroke-width="1.4" fill="none"/>
<g transform="translate(420 140)"><g class="astro float">
  <g class="body-heat tr" opacity="0"><ellipse cx="0" cy="-10" rx="125" ry="165" fill="url(#${id('warm')})"/></g>
  <g class="suit">${k.img(k.asset('shared', 'astronaut'), -74, -130, 148, 259)}</g>
  <g class="tubes tr" opacity="0" stroke="#4fb4ff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-24 -50 Q-8 -40 -24 -28 Q-8 -16 -24 -4 Q-8 8 -24 16"/><path d="M14 -50 Q-2 -40 14 -28 Q-2 -16 14 -4 Q-2 8 14 16"/></g>
</g></g>`, 'suit');
}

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
  svg.querySelector('.body-heat').style.opacity = s.work ? 1 : 0;
  svg.querySelector('.tubes').style.opacity = s.tubes ? 1 : 0;
}
