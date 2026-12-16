// Illustrations for "נוחות בימי חום וקור" (comfort on hot and cold days): the school yard on sports day.
import * as k from './kit.js';

const FONT = k.FONT;
const bubble = (key, x, y) => `<g class="bubble bubble-${key} tr" transform="translate(${x} ${y})" opacity="0"><rect x="-74" y="-28" width="148" height="50" rx="25" fill="#0b1a33"/><path d="M-10 21 L0 36 L10 21Z" fill="#0b1a33"/><text y="9" text-anchor="middle" font-size="25" font-weight="900" fill="#fff" font-family="${FONT}">—</text></g>`;

/** Act 1: three waiting stations that look almost the same. A in the sun, B in the shade, C in the wind. */
export const STATIONS = { a: [70, 250, 260, 270], b: [370, 250, 260, 270], c: [670, 250, 280, 270] };
export function yardScene(uid) {
  const id = s => `${uid}-${s}`;
  const station = (key, x, o) => `<g class="st st-${key}">
  ${o.shade ? `<path d="M${x - 130} 300 L${x + 130} 300 L${x + 110} 330 L${x - 110} 330Z" fill="#e9eef1"/><path d="M${x - 120} 300 V470 M${x + 120} 300 V470" stroke="#7d8890" stroke-width="6"/><ellipse cx="${x}" cy="470" rx="150" ry="26" fill="#1b2a1b" opacity=".32"/>` : ''}
  ${k.bench(id, x, 470, .9)}
  ${k.kid(x - 30, 470, .78, o.kid)}
  <g class="therm-g therm-${key} tr" opacity="0">${k.thermo(x + 92, 452, .62)}<g transform="translate(${x + 92} 330)"><rect x="-38" y="-22" width="76" height="40" rx="20" fill="#0b1a33"/><text class="th-text" y="7" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>
  ${bubble(key, x - 30, 270)}
</g>`;
  return k.svg('0 0 1000 560', 'חצר בית הספר ביום ספורט: שלוש תחנות המתנה עם ספסלים', `${k.defs(id)}
${k.sky(id, 1000, 560)}
${k.sun(id, 120, 70, 60)}
${k.cloud(620, 70, .8)}${k.cloud(880, 110, .6, .8)}
${k.building(id, 300, 120, 420, 150, { roof: '#9b4a35' })}
<rect x="0" y="262" width="1000" height="298" fill="url(#${id('pave')})"/>
<path d="M0 262 H1000" stroke="#a89f8e" stroke-width="3"/>
<g stroke="#fff" stroke-width="4" opacity=".55" fill="none"><path d="M40 520 H960"/><circle cx="500" cy="540" r="60"/></g>
<g class="sunrays-a tr" opacity="0"><path d="M120 240 L200 380 M160 236 L230 370 M80 250 L170 400" stroke="#ffd25e" stroke-width="10" stroke-linecap="round" opacity=".75"/><g class="heat" stroke="#ff9a5a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M150 420 q8 -12 0 -24 t0 -24"/><path d="M200 420 q8 -12 0 -24 t0 -24"/><path d="M250 420 q8 -12 0 -24 t0 -24"/></g></g>
<g class="flagpole"><path d="M930 470 V250" stroke="#8a949c" stroke-width="7"/><path class="flag tr" d="M930 254 Q890 262 850 252 Q870 272 850 292 Q890 300 930 292Z" fill="#2f83ff" style="transform-origin:930px 270px"/></g>
<g class="wind-c tr" opacity="0" stroke="#e8f4ff" stroke-width="7" stroke-linecap="round" fill="none"><path d="M990 330 H760 q-30 0 -30 -24"/><path d="M990 380 H720"/><path d="M990 420 H780 q-26 0 -26 22"/><g fill="#7aa85a" stroke="none"><ellipse cx="740" cy="352" rx="10" ry="5" transform="rotate(-30 740 352)"/><ellipse cx="700" cy="398" rx="9" ry="4" transform="rotate(20 700 398)"/></g></g>
${station('a', 200, { kid: { shirt: '#e2503c', hair: '#4a2a1a' } })}
${station('b', 500, { shade: true, kid: { shirt: '#2f83ff', hair: '#1e1612', skin: '#c98d66' } })}
${station('c', 800, { kid: { shirt: '#3aa57a', hair: '#6a4a2a', cap: '#0b3a6a' } })}
<rect width="1000" height="560" fill="url(#${id('vig')})" pointer-events="none"/>`, 'yard');
}

/** Act 2: the shade runs away. A wall, a tree and three benches; the sun crosses the sky. */
export const BENCHES = { wall: [450, 330, 190, 150], tree: [765, 330, 200, 150], east: [140, 330, 190, 150] };
export const SUN = [{ x: 90, y: 170 }, { x: 500, y: 60 }, { x: 910, y: 170 }];
export function shadowScene(uid) {
  const id = s => `${uid}-${s}`;
  const b = (key, x) => `<g class="bn bn-${key}">${k.bench(id, x, 450, .82)}<g class="bn-mark tr" opacity="0" transform="translate(${x} 486)"><rect x="-60" y="-16" width="120" height="30" rx="15" fill="#0b1a33"/><text class="bn-text" y="6" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g></g>`;
  return k.svg('0 0 1000 520', 'חצר עם קיר, עץ ושלושה ספסלים. השמש עוברת בשמים', `${k.defs(id)}
<rect class="sky-r tr-slow" width="1000" height="520" fill="url(#${id('sky')})"/>
<path d="M80 200 Q500 -40 920 200" stroke="#fff" stroke-width="3" stroke-dasharray="6 10" fill="none" opacity=".6"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 52)}</g>
${k.cloud(300, 90, .6, .8)}
<rect x="0" y="300" width="1000" height="220" fill="url(#${id('pave')})"/>
<g class="chalk" stroke="#fff" stroke-width="3" stroke-dasharray="8 6" fill="none" opacity=".8"><rect x="462" y="420" width="166" height="40" rx="4"/></g>
<path class="sh sh-wall tr-slow" d="" fill="#2c3a44" opacity=".42"/>
<path class="sh sh-tree tr-slow" d="" fill="#2c3a44" opacity=".42"/>
<g><rect x="380" y="140" width="80" height="300" fill="url(#${id('wall')})"/><rect x="380" y="140" width="80" height="300" fill="#000" opacity=".08"/><path d="M380 140 h80" stroke="#a4523a" stroke-width="12"/>${Array.from({ length: 9 }, (_, i) => `<path d="M380 ${170 + i * 30} h80" stroke="#c9b99c" stroke-width="2"/>`).join('')}</g>
${k.tree(900, 440, 1.05)}
${b('east', 235)}${b('wall', 545)}${b('tree', 860)}

<g class="clock" transform="translate(70 60)"><circle r="40" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="${FONT}">9:00</text></g>`, 'shadow');
}
/** Shadow polygons for time t (0 morning, 1 noon, 2 afternoon). The sun is low on one side, then high. */
export function shadows(t) {
  const wallBase = [[380, 440], [460, 440]];
  const len = [260, 30, 260][t], dir = [1, 0, -1][t];
  const wall = dir > 0 ? `M460 440 L460 300 L${460 + len} 380 L${460 + len} 470 L460 470Z`
    : dir < 0 ? `M380 440 L380 300 L${380 - len} 380 L${380 - len} 470 L380 470Z`
      : `M372 440 H468 V458 H372Z`;
  const tx = 900 + dir * 200;
  const tree = `M${tx - 95} 475 Q${tx} 405 ${tx + 95} 475 Q${tx} 520 ${tx - 95} 475Z`;
  void wallBase;
  return { wall, tree };
}

/** "What matters": the instructor and the group by the stations. */
export function groupScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 460', 'המדריכה והקבוצה בחצר', `${k.defs(id)}
${k.sky(id, 1000, 460)}
<g class="sun-big tr" opacity="0">${k.sun(id, 520, 60, 70)}</g>
<rect x="0" y="240" width="1000" height="220" fill="url(#${id('pave')})"/>
${k.bench(id, 220, 400, .8)}${k.bench(id, 520, 400, .8)}${k.bench(id, 820, 400, .8)}
<g class="hot-tag tr" opacity="0">${k.tag(220, 300, 'חם מאוד', { bg: '#c2512e', w: 130 })}</g>
<g class="route tr" opacity="0" stroke="#4beeff" stroke-width="6" stroke-dasharray="14 10" fill="none" stroke-linecap="round"><path d="M260 330 Q370 270 480 330"/><path d="M560 330 Q670 270 780 330"/></g>
<g class="route tr" opacity="0">${k.tag(370, 250, '10:00', { w: 96 })}${k.tag(670, 250, '12:00', { w: 96 })}</g>
<g class="group tr">${k.adult(150, 420, .7, { shirt: '#6a3fa0' })}${k.kid(200, 420, .55, { shirt: '#e2503c' })}${k.kid(240, 420, .55, { shirt: '#2f83ff' })}${k.kid(280, 420, .55, { shirt: '#3aa57a' })}</g>`, 'group');
}

/** Space console: an astronaut on a spacewalk, the station's sun and shadow, and the heat inside the suit. */
export function suitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 800 400', 'אסטרונאוט בהליכת חלל ליד תחנת החלל', `${k.spaceDefs(id)}
${k.spaceBg(id, 800, 400, 11)}
<g class="night tr" opacity="0"><rect width="800" height="400" fill="#000" opacity=".6"/></g>
${k.earthLimb(id, 400, 1100, 820)}
<g class="sunlight tr"><circle cx="760" cy="40" r="90" fill="#fff6c9" opacity=".25" filter="url(#${id('glow')})"/><circle cx="760" cy="40" r="26" fill="#fffbe6"/></g>
<rect x="0" y="250" width="800" height="18" fill="url(#${id('metal')})"/><path d="${Array.from({ length: 41 }, (_, i) => `M${i * 20} 250 l10 18 l10 -18`).join('')}" stroke="#6d7880" stroke-width="1.4" fill="none"/>
<g class="astro float" transform="translate(360 210)">
  <g class="suit"><rect x="-36" y="-20" width="72" height="86" rx="26" fill="#f2f4f6" stroke="#b5bec6" stroke-width="3"/>
  <rect x="-44" y="-30" width="88" height="40" rx="12" fill="#e4e8eb" stroke="#b5bec6" stroke-width="3"/>
  <path d="M-36 0 Q-70 10 -78 46" stroke="#f2f4f6" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M36 0 Q76 0 92 -24" stroke="#f2f4f6" stroke-width="22" stroke-linecap="round" fill="none"/>
  <circle cx="-78" cy="50" r="12" fill="#e9eef1"/><circle cx="94" cy="-28" r="12" fill="#e9eef1"/>
  <path d="M-20 66 V112 M20 66 V112" stroke="#f2f4f6" stroke-width="24" stroke-linecap="round"/>
  <circle cx="0" cy="-64" r="38" fill="#f2f4f6" stroke="#b5bec6" stroke-width="3"/><ellipse cx="4" cy="-62" rx="27" ry="23" fill="url(#${id('foil')})"/><ellipse cx="-6" cy="-70" rx="9" ry="6" fill="#fff" opacity=".6"/>
  <rect x="-18" y="8" width="36" height="26" rx="4" fill="#cfd6dc"/><circle cx="-8" cy="21" r="4" fill="#e2503c"/><circle cx="8" cy="21" r="4" fill="#5ee3a1"/></g>
  <g class="tubes tr" opacity="0" stroke="#4fb4ff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-28 -8 Q-10 4 -28 18 Q-10 30 -28 44 Q-10 56 -28 62"/><path d="M28 -8 Q10 4 28 18 Q10 30 28 44 Q10 56 28 62"/></g>
  <g class="body-heat tr" opacity="0"><ellipse cx="0" cy="20" rx="70" ry="80" fill="#ff7a4a" opacity=".35" filter="url(#${id('glow')})"/></g>
  <g class="tool tr" opacity="0"><rect x="92" y="-60" width="16" height="44" rx="4" fill="#9aa6b0" transform="rotate(30 100 -38)"/></g>
</g>
<g transform="translate(110 70)"><rect x="-70" y="-30" width="140" height="56" rx="12" fill="#0b1a33" stroke="#4beeff" opacity=".9"/><text y="-8" text-anchor="middle" font-size="15" fill="#b9d3e5" font-family="${FONT}">בחוץ</text><text class="out-t" y="16" text-anchor="middle" font-size="22" font-weight="900" fill="#ffd36b" font-family="${FONT}">—</text></g>
<g transform="translate(110 150)"><rect x="-70" y="-30" width="140" height="56" rx="12" fill="#0b1a33" stroke="#4beeff" opacity=".9"/><text y="-8" text-anchor="middle" font-size="15" fill="#b9d3e5" font-family="${FONT}">בתוך החליפה</text><text class="in-t" y="16" text-anchor="middle" font-size="22" font-weight="900" fill="#5ee3a1" font-family="${FONT}">—</text></g>`, 'suit');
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
  svg.querySelector('.wind-c').style.opacity = s.look.includes('c') ? 1 : 0;
  svg.querySelector('.flag').style.transform = s.look.includes('c') ? 'scaleX(1.25) skewY(-4deg)' : '';
}

const GOOD = ['wall', 'tree', 'east'], CLOCK = ['9:00', '12:00', '15:00'];
export function shadowUpdate(svg, s) {
  const { wall, tree } = shadows(s.t);
  svg.querySelector('.sh-wall').setAttribute('d', wall);
  svg.querySelector('.sh-tree').setAttribute('d', tree);
  const p = SUN[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${p.x}px, ${p.y}px)`;
  svg.querySelector('.clock-t').textContent = CLOCK[s.t];
  for (const key of GOOD) {
    const i = GOOD.indexOf(key), m = svg.querySelector(`.bn-${key} .bn-mark`);
    m.style.opacity = s.picked[i] ? 1 : 0;
    m.querySelector('.bn-text').textContent = `נעים ב־${CLOCK[i]}`;
  }
}
export const shadeAt = t => GOOD[t];

export function groupUpdate(svg, effect) {
  svg.querySelector('.sun-big').style.opacity = effect === 'stay' ? 1 : 0;
  svg.querySelector('.hot-tag').style.opacity = effect === 'stay' ? 1 : 0;
  svg.querySelectorAll('.route').forEach(r => { r.style.opacity = effect === 'move' ? 1 : 0; });
  svg.querySelector('.group').style.transform = effect === 'move' ? 'translateX(600px)' : '';
}

export function suitUpdate(svg, s) {
  svg.querySelector('.night').style.opacity = s.sun ? 0 : 1;
  svg.querySelector('.sunlight').style.opacity = s.sun ? 1 : 0;
  svg.querySelector('.out-t').textContent = s.sun ? 'מעל 100°' : 'מתחת ל־100°−';
  svg.querySelector('.in-t').textContent = s.work ? 'מתחמם!' : 'נוח';
  svg.querySelector('.in-t').style.fill = s.work ? '#ff8a7a' : '#5ee3a1';
  svg.querySelector('.body-heat').style.opacity = s.work ? 1 : 0;
  svg.querySelector('.tool').style.opacity = s.work ? 1 : 0;
}
