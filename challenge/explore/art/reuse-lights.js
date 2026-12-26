// Illustrations for "תאורה חסכונית" (all the lights are on, so why is it still dark here?). Painted assets from
// challenge/explore/assets/reuse-lights/game/ and the shared characters; SVG only adds honest overlays:
// light-meter bars, a dimming layer for clouds, a sensor's field, light cones and an energy meter.
// The children never touch the electrical system: every change of the lamps here is a simulation.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('reuse-lights', n);
const P = n => `reuse-lights/${n}`;

const THEME_ID = 'rl-theme';
const THEME_CSS = `
.app.mission-reuse-lights .stage-briefing .brief-mission { display: none; }
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-reuse-lights');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

const txt = (x, y, s, size = 20, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${size}" font-weight="${o.weight || 800}" fill="${o.fill || '#fff'}" font-family="${FONT}">${s}</text>`;
const chip = (x, y, s, o = {}) => k.tag(x, y, s, { w: o.w || 150, size: o.size || 18, cls: o.cls || '' });
const fade = (cls, body, on = 0) => `<g class="${cls} tr" opacity="${on}">${body}</g>`;
const show = (svg, sel, on) => svg.querySelectorAll(sel).forEach(g => { g.style.opacity = on ? 1 : 0; });
/** A light-meter reading: n of 4 bars lit, with a word under it. */
const bars = (x, y, n, word, cls) => `<g class="${cls} tr" opacity="0" transform="translate(${x} ${y})"><rect x="-70" y="-62" width="140" height="104" rx="14" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".7"/>${[0, 1, 2, 3].map(i => `<rect x="${-52 + i * 28}" y="${-12 - i * 10}" width="20" height="${20 + i * 10}" rx="3" fill="${i < n ? '#ffd36b' : '#2b3f5c'}"/>`).join('')}${txt(0, 32, word, 18, { fill: '#ffe9a8' })}</g>`;

// ---------- Act 1: the same lamps, not the same light ----------
export const SPOTS = [
  { k: 'window', area: [20, 120, 230, 330], label: 'ליד החלונות', n: 4, word: 'הרבה אור', at: [140, 110] },
  { k: 'middle', area: [330, 200, 230, 230], label: 'באמצע המסדרון', n: 2, word: 'בינוני', at: [445, 160] },
  { k: 'corner', area: [700, 110, 280, 330], label: 'בפנייה הצדדית', n: 1, word: 'מעט אור', at: [840, 90] }
];
export function hallScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'מסדרון בית ספר עם חלונות משמאל ופנייה למסדרון צדדי מימין', `${k.defs(id)}
<defs><linearGradient id="${id('shade')}" x1="0" y1="0" x2="1" y2="0"><stop offset="52%" stop-color="#06101f" stop-opacity="0"/><stop offset="100%" stop-color="#06101f" stop-opacity=".36"/></linearGradient></defs>
${k.backdrop(A('school-corridor-background'), 1000, 560)}
<rect width="1000" height="560" fill="url(#${id('shade')})"/>
${k.put('shared/boy-02', 600, 552, 250)}
${k.box(P('light-meter'), 655, 380, 60)}
${chip(620, 270, 'איתן ומד האור', { w: 170 })}
${SPOTS.map(s => `${fade(`ring ring-${s.k}`, `<rect x="${s.area[0]}" y="${s.area[1]}" width="${s.area[2]}" height="${s.area[3]}" rx="18" fill="none" stroke="#ffd36b" stroke-width="4" stroke-dasharray="14 10"/>`)}${bars(s.at[0], s.at[1], s.n, s.word, `m-${s.k}`)}`).join('')}`, 'rl-hall');
}
export function hallUpdate(svg, s) {
  for (const p of SPOTS) { show(svg, `.m-${p.k}`, s.seen.includes(p.k)); show(svg, `.ring-${p.k}`, s.at === p.k); }
}

// ---------- Act 2: the sun is not a clock ----------
// the same hour, a sunny day or a cloud, and the evening; the daylight sensor by the window reads it
export const SKY = { sun: { label: 'שמש', n: 4, word: 'הרבה אור' }, cloud: { label: 'ענן', n: 2, word: 'פחות אור' }, evening: { label: 'ערב', n: 1, word: 'מעט אור' } };
export function skyScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'אותו מסדרון בשמש, עם ענן ובערב, וחיישן אור ליד החלון', `${k.defs(id)}
${k.backdrop(A('school-corridor-background'), 1000, 560)}
<g class="eve tr" opacity="0">${k.backdrop(A('school-corridor-evening'), 1000, 560)}</g>
<rect class="cloudy tr" width="1000" height="560" fill="#2a3446" opacity="0"/>
${k.box(P('daylight-sensor'), 250, 60, 110)}
<path d="M300 170 L300 230" stroke="#4beeff" stroke-width="3" stroke-dasharray="6 6"/>
${Object.entries(SKY).map(([key, v]) => bars(300, 300, v.n, v.word, `sk-${key}`)).join('')}
<g transform="translate(830 70)"><rect x="-110" y="-30" width="220" height="60" rx="16" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".6"/><text class="clock" y="10" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="${FONT}">10:00 · שמש</text></g>`, 'rl-sky');
}
export function skyUpdate(svg, s) {
  for (const key of Object.keys(SKY)) show(svg, `.sk-${key}`, s.sky === key);
  svg.querySelector('.eve').style.opacity = s.sky === 'evening' ? 1 : 0;
  svg.querySelector('.cloudy').style.opacity = s.sky === 'cloud' ? .38 : 0;
  svg.querySelector('.clock').textContent = s.sky === 'evening' ? '17:30 · ערב' : `10:00 · ${SKY[s.sky].label}`;
}

// ---------- Act 3: empty now? ----------
// the side corridor, an occupancy sensor on the ceiling, and four moments of the same afternoon
export const MOMENTS = [
  { who: [], time: '13:00' },
  { who: ['shared/boy-01', 'shared/girl-01', 'shared/girl-03'], time: '13:02' },
  { who: [], time: '13:10' },
  { who: ['shared/guide-male'], time: '13:11' }
];
export function sideScene(uid) {
  const id = s => `${uid}-${s}`;
  const people = (m, i) => fade(`who who-${i}`, m.who.map((key, j) => k.put(key, 420 + j * 150, 548, key === 'shared/guide-male' ? 360 : 280)).join(''));
  return k.svg('0 0 1000 560', 'מסדרון צדדי עם חיישן נוכחות בתקרה', `${k.defs(id)}
${k.backdrop(A('corridor-corner-background'), 1000, 560)}
${k.box(P('occupancy-sensor'), 560, 6, 110)}
<path class="cone tr" d="M615 80 L330 540 H900Z" fill="#4beeff" opacity="0"/>
${MOMENTS.map(people).join('')}
<g transform="translate(140 60)"><rect x="-110" y="-30" width="220" height="60" rx="16" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".6"/><text class="time" y="10" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="${FONT}">13:00</text></g>
<g transform="translate(140 470)"><rect x="-120" y="-44" width="240" height="88" rx="14" fill="#081a33" opacity=".92"/>${txt(0, -14, 'מה החיישן רשם', 17, { fill: '#ffd36b' })}${MOMENTS.map((m, i) => `<circle class="dot dot-${i}" cx="${-66 + i * 44}" cy="18" r="13" fill="#2b3f5c" stroke="#cfe6ff" stroke-width="2"/>`).join('')}</g>
${fade('empty', chip(615, 300, 'ריק עכשיו', { w: 150 }))}`, 'rl-side');
}
export function sideUpdate(svg, s) {
  const m = MOMENTS[s.i];
  MOMENTS.forEach((x, i) => {
    show(svg, `.who-${i}`, i === s.i);
    svg.querySelector(`.dot-${i}`).setAttribute('fill', i > s.i ? '#2b3f5c' : x.who.length ? '#5ee3a1' : '#7d8ea6');
  });
  svg.querySelector('.cone').style.opacity = m.who.length ? .2 : 0;
  show(svg, '.empty', !m.who.length);
  svg.querySelector('.time').textContent = m.time;
}

// ---------- Act 4: enough light, less energy ----------
// two zones, each with its own lamp level; daylight helps only by the windows, and only while the sun shines
export const LEVEL = { full: { label: 'מלא', lamp: 2 }, low: { label: 'חלש', lamp: 1 }, off: { label: 'כבוי', lamp: 0 } };
export const ZONES = { win: { x: 230, label: 'ליד החלונות', day: { sun: 2, cloud: 0 } }, side: { x: 800, label: 'הפנייה הצדדית', day: { sun: 0, cloud: 0 } } };
export const enough = (z, s) => LEVEL[s[z]].lamp + ZONES[z].day[s.sky] >= 2;
export const energy = s => LEVEL[s.win].lamp + LEVEL[s.side].lamp;
export function zoneScene(uid) {
  const id = s => `${uid}-${s}`;
  const zone = (key, z) => `<g class="z z-${key}">
<path class="beam beam-${key} tr" d="M${z.x - 70} 130 L${z.x - 190} 470 H${z.x + 190} L${z.x + 70} 130Z" fill="#fff3c4" opacity=".3"/>
<g class="lamp-on lamp-on-${key} tr">${k.box(P('ceiling-light-on'), z.x - 120, 60, 240)}</g>
<g class="lamp-off lamp-off-${key} tr" opacity="0">${k.box(P('ceiling-light-off'), z.x - 120, 60, 240)}</g>
<g class="ok ok-${key} tr" opacity="0">${k.tag(z.x, 500, `${z.label}: מספיק אור`, { w: 260, size: 17, bg: '#1f6b46' })}</g>
<g class="dark dark-${key} tr" opacity="0">${k.tag(z.x, 500, `${z.label}: חשוך מדי`, { w: 260, size: 17, bg: '#7a2b2b' })}</g></g>`;
  return k.svg('0 0 1000 560', 'שני אזורים במסדרון, מנורה מעל כל אחד ומד אנרגיה', `${k.defs(id)}
<defs><linearGradient id="${id('zshade')}" x1="0" y1="0" x2="1" y2="0"><stop offset="46%" stop-color="#06101f" stop-opacity="0"/><stop offset="100%" stop-color="#06101f" stop-opacity=".38"/></linearGradient></defs>
${k.backdrop(A('school-corridor-background'), 1000, 560)}
<rect width="1000" height="560" fill="url(#${id('zshade')})"/>
<rect class="cloudy tr" width="1000" height="560" fill="#2a3446" opacity="0"/>
${Object.entries(ZONES).map(([key, z]) => zone(key, z)).join('')}
<g transform="translate(515 260)">${k.box(P('energy-monitor'), -110, -80, 220)}<g transform="translate(0 -14)">${[0, 1, 2, 3].map(i => `<rect class="eb eb-${i}" x="${-62 + i * 32}" y="-18" width="24" height="36" rx="4" fill="#2b3f5c"/>`).join('')}</g>${k.tag(0, 110, 'חשמל למנורות', { w: 180, size: 17 })}</g>
${fade('sky-tag', chip(515, 40, 'ענן מעל בית הספר', { w: 220 }))}`, 'rl-zone');
}
export function zoneUpdate(svg, s) {
  for (const key of Object.keys(ZONES)) {
    const lamp = LEVEL[s[key]].lamp, ok = enough(key, s);
    svg.querySelector(`.beam-${key}`).style.opacity = lamp ? lamp * .18 : 0;
    show(svg, `.lamp-on-${key}`, lamp > 0); show(svg, `.lamp-off-${key}`, lamp === 0);
    show(svg, `.ok-${key}`, ok); show(svg, `.dark-${key}`, !ok);
  }
  const e = energy(s);
  for (let i = 0; i < 4; i++) svg.querySelector(`.eb-${i}`).setAttribute('fill', i < e ? '#ffb547' : '#2b3f5c');
  svg.querySelector('.cloudy').style.opacity = s.sky === 'cloud' ? .35 : 0;
  show(svg, '.sky-tag', s.sky === 'cloud');
}

// ---------- Act 5 (space console): light on the station ----------
export const MODES = { work: { label: 'עבודה', fill: '#cfe8ff', op: .22 }, evening: { label: 'לפני שינה', fill: '#ffb25c', op: .3 }, sleep: { label: 'שינה', fill: '#0a1430', op: .55 } };
export const STATION_HITS = [{ k: 'solar', area: [20, 120, 230, 230], label: 'החלון אל הלוחות הסולאריים' }];
export function stationScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'מודול עבודה בתחנת החלל עם פנל תאורת LED', `${k.defs(id)}
${k.backdrop(A('space-station-work-module'), 1000, 520)}
<rect class="tint" width="1000" height="520" fill="#cfe8ff" opacity=".22" style="transition:fill .6s,opacity .6s"/>
${k.box(P('space-station-led-panel'), 330, 30, 340)}
<g class="win-cue tr"><rect x="24" y="124" width="222" height="222" rx="18" fill="none" stroke="#4beeff" stroke-width="3.5" stroke-dasharray="10 8" opacity=".88"/>${chip(135, 114, 'געו בחלון', { w: 140, size: 17 })}</g>
${fade('solar', `<rect x="20" y="300" width="300" height="200" rx="16" fill="#081a33" opacity=".92"/>${k.box(P('orbital-solar-array'), 40, 315, 180)}${txt(230, 420, 'חשמל', 18, { fill: '#ffd36b' })}${txt(230, 444, 'מהשמש', 18, { fill: '#ffd36b' })}`)}
<g transform="translate(500 190)"><rect x="-110" y="-28" width="220" height="56" rx="16" fill="#081a33" opacity=".9" stroke="#ffd36b" stroke-opacity=".6"/><text class="mode" y="9" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">אור לעבודה</text></g>`, 'rl-station');
}
export function stationUpdate(svg, s) {
  const m = MODES[s.mode];
  const t = svg.querySelector('.tint'); t.setAttribute('fill', m.fill); t.setAttribute('opacity', m.op);
  svg.querySelector('.mode').textContent = s.mode === 'work' ? 'אור לעבודה' : s.mode === 'evening' ? 'אור חם לפני שינה' : 'אור עמום לשינה';
  show(svg, '.solar', s.solar);
  show(svg, '.win-cue', !s.solar);
}

// ================= The new screen (stories/reuse-lights.js) =================
const wide = (text, size = 22) => ({ w: Math.max(64, text.length * size * .5 + 40), size });

/** Act 1: the same lamps, not the same light. s: { seen: the places that were measured, words: the labels } */
const METER = { win: [122, 210, 4, 'much'], mid: [420, 250, 2, 'less'], corner: [862, 210, 1, 'little'] };
export const PLACES = { win: [14, 70, 206, 400], mid: [318, 170, 200, 300], corner: [724, 110, 262, 400] };
export function meterScene(uid, t) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 608', t.alt.hall, `<defs><linearGradient id="${id('dim')}"><stop offset=".5" stop-color="#06101f" stop-opacity="0"/><stop offset="1" stop-color="#06101f" stop-opacity=".5"/></linearGradient></defs>
${k.backdrop(A('school-corridor-background'), 1000, 608)}<rect width="1000" height="608" fill="url(#${id('dim')})"/>
<ellipse cx="620" cy="592" rx="44" ry="8" fill="#000" opacity=".28"/>${k.put('shared/boy-02', 620, 594, 270)}
${Object.entries(METER).map(([key, [x, y, n, word]]) => `<g class="rl-m-${key} tr" opacity="0" transform="translate(${x} ${y})"><rect x="-100" y="-62" width="200" height="124" rx="18" fill="#081a33" stroke="#FFC45C" stroke-width="3"/>${k.box(P('light-meter'), -92, -54, 68)}${[0, 1, 2, 3].map(i => `<rect x="${-16 + i * 27}" y="${22 - i * 14}" width="20" height="${20 + i * 14}" rx="4" fill="${i < n ? '#ffd36b' : '#2b3f5c'}"/>`).join('')}</g>
<g class="rl-word tr" opacity="0">${k.tag(x, y + 92, t.labels[word], wide(t.labels[word]))}</g>`).join('')}`, 'rl-meter');
}
export function meterUpdate(svg, s) {
  for (const key of Object.keys(METER)) show(svg, `.rl-m-${key}`, s.seen.includes(key));
  show(svg, '.rl-word', !!s.words);
}

/** Act 2: a lamp by the windows and a lamp in the corner. A lamp gives 0, 1 or 2; the sun adds 2 by the windows; 2 is enough.
 *  s: { win, side: the lamps, cloud: over the sun (0 → 1) }. What is not named stays as it was: the cloud meets the lamps the child chose. */
const FULL = { win: 2, side: 2, cloud: 0 }, LAMP_X = { win: 200, side: 852 };
const lightOf = s => ({ win: s.win + 2 * (1 - s.cloud), side: s.side });
/** 'bad' too dark somewhere · 'ok' enough light with less electricity · '' enough light, nothing saved */
export function judge(win, side) {
  const l = lightOf({ ...FULL, win, side });
  return l.win < 2 || l.side < 2 ? 'bad' : win + side < 4 ? 'ok' : '';
}
export function lampScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const dark = (key, x1, x2) => `<linearGradient id="${id(key)}" x1="${x1}" x2="${x2}"><stop offset=".55" stop-color="#050c1a"/><stop offset="1" stop-color="#050c1a" stop-opacity="0"/></linearGradient>`;
  const lamp = (key, x) => `<path class="rl-beam-${key}" d="M${x - 84} 128 H${x + 84} L${x + 176} 590 H${x - 176}Z" fill="#fff3c4" opacity="0"/>${k.box(P('ceiling-light-off'), x - 120, 44, 240)}<g class="rl-lamp-${key}">${k.box(P('ceiling-light-on'), x - 120, 44, 240)}</g>`;
  return k.svg('0 0 1000 608', t.alt.zones, `${k.defs(id)}<defs>${dark('dl', 0, 1)}${dark('dr', 1, 0)}<clipPath id="${id('sky-in')}"><circle cx="524" cy="140" r="86"/></clipPath></defs>
${k.backdrop(A('school-corridor-background'), 1000, 608)}
<path class="rl-day" d="M0 60 L190 140 L440 580 L130 608 L0 500Z" fill="#fff0a0" opacity=".34"/>
<rect class="rl-dark-win" width="560" height="608" fill="url(#${id('dl')})" opacity="0"/><rect class="rl-dark-side" x="440" width="560" height="608" fill="url(#${id('dr')})" opacity="0"/>
${Object.entries(LAMP_X).map(([key, x]) => lamp(key, x)).join('')}
<g clip-path="url(#${id('sky-in')})"><rect x="430" y="50" width="190" height="180" fill="url(#${id('sky')})"/>${k.sun(id, 524, 136, 62)}<rect class="rl-grey" x="430" y="50" width="190" height="180" fill="#5d6b7c" opacity="0"/><g class="rl-cloud">${k.cloud(0, 0, 1.15, 1)}</g></g><circle cx="524" cy="140" r="86" fill="none" stroke="#fff" stroke-width="7"/>
<g class="rl-sun">${k.tag(524, 250, t.labels.sun, wide(t.labels.sun))}</g>
<g transform="translate(524 400)">${k.box(P('energy-monitor'), -105, -80, 210)}${[0, 1, 2, 3].map(i => `<rect class="rl-e" x="${-60 + i * 31}" y="-40" width="24" height="46" rx="5" fill="#2b3f5c"/>`).join('')}${k.tag(0, 94, t.labels.power, wide(t.labels.power))}</g>`, 'rl-zones');
}
export function lampUpdate(svg, next) {
  const s = svg.lamps = { ...(svg.lamps || FULL), ...next }, light = lightOf(s), o = (cls, v) => { svg.querySelector(cls).style.opacity = v; };
  for (const key of ['win', 'side']) {
    o(`.rl-lamp-${key}`, s[key] / 2);
    o(`.rl-beam-${key}`, s[key] * .16);
    o(`.rl-dark-${key}`, Math.max(0, 2 - light[key]) * .36);
  }
  o('.rl-day', .34 * (1 - s.cloud)); o('.rl-grey', .5 * s.cloud); o('.rl-sun', s.cloud ? 0 : 1);
  svg.querySelector('.rl-cloud').style.transform = `translate(${350 + 170 * s.cloud}px, 152px)`;
  svg.querySelectorAll('.rl-e').forEach((e, i) => e.setAttribute('fill', i < s.win + s.side ? '#ffb547' : '#2b3f5c'));
}

/** Space: the LED lamp of the station. s: { mode: 'plain' | 'white' | 'warm' } */
const GLOW = { plain: ['#eaf4ff', .1, .16], white: ['#eaf4ff', .5, 0], warm: ['#ff9d45', .3, .52] };   // colour, light, darkness around
export function ledScene(uid, t) {
  return k.svg('0 0 1000 608', t.alt.station, `${k.backdrop(A('space-station-work-module'), 1000, 608)}
<rect class="rl-night" width="1000" height="608" fill="#120a14" opacity="0" style="transition:opacity .8s"/><rect class="rl-tint" width="1000" height="608" opacity="0" style="transition:fill .8s,opacity .8s"/>
<path class="rl-cone" d="M352 190 L668 118 L860 608 H170Z" opacity="0" style="transition:fill .8s,opacity .8s"/>
${k.box(P('space-station-led-panel'), 330, 50, 350)}`, 'rl-led');
}
export function ledUpdate(svg, s) {
  const [c, light, dark] = GLOW[s.mode], $ = x => svg.querySelector(x);
  $('.rl-night').style.opacity = dark;
  $('.rl-tint').style.fill = $('.rl-cone').style.fill = c;
  $('.rl-tint').style.opacity = light * .5;
  $('.rl-cone').style.opacity = light;
}
