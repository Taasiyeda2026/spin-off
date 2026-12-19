// Illustrations for "החממה" (a tall seedling that looks weak). Painted assets from
// challenge/explore/assets/plants-greenhouse/game/ and the shared characters; SVG only adds honest overlays:
// a ruler, a moisture reading, labels, a day counter, rays of light and drops of water.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('plants-greenhouse', n);
const P = n => `plants-greenhouse/${n}`;

const THEME_ID = 'pg-theme';
const THEME_CSS = `
.app.mission-plants-greenhouse .stage-briefing .brief-mission { display: none; }
@media (min-width: 961px) {
  .app.mission-plants-greenhouse .tx-story { padding: 10px 12px; font-size: .92rem; line-height: 1.42; }
  .app.mission-plants-greenhouse .tx-bridge { gap: 8px; }
  .app.mission-plants-greenhouse .tx-bridge .br-col { gap: 6px; }
  .app.mission-plants-greenhouse .tx-bridge .br-item { padding: 7px 10px; font-size: .9rem; min-height: 40px; }
  .app.mission-plants-greenhouse .tx-head { margin-bottom: 4px; }
}
`;

export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-plants-greenhouse');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

const txt = (x, y, s, size = 20, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${size}" font-weight="${o.weight || 800}" fill="${o.fill || '#fff'}" font-family="${FONT}">${s}</text>`;
const chip = (x, y, s, o = {}) => k.tag(x, y, s, { w: o.w || 150, size: o.size || 18, cls: o.cls || '' });
/** A seedling in its pot, standing on y (the pot's base); h is the picture's height. */
const pot = (name, x, y, h, cls = '') => `<g class="${cls}">${k.put(P(name), x, y, h)}</g>`;
const fade = (cls, body, on = 0) => `<g class="${cls} tr" opacity="${on}">${body}</g>`;
const show = (svg, sel, on) => svg.querySelectorAll(sel).forEach(g => { g.style.opacity = on ? 1 : 0; });

// ---------- Act 1: three seedlings on the greenhouse table ----------
// x of each pot and how it looks up close (height, leaves, stem); the tall one is first
export const SEEDS = [
  { k: 'tall', x: 350, name: 'seedling-tall-weak', h: 270, rank: 1, fresh: 3, lines: ['הכי גבוה', 'עלים בהירים', 'גבעול דק'] },
  { k: 'mid', x: 545, name: 'seedling-healthy', h: 210, rank: 2, fresh: 1, lines: ['בינוני', 'עלים ירוקים', 'גבעול עבה'] },
  { k: 'low', x: 735, name: 'seedling-wilted', h: 180, rank: 3, fresh: 2, lines: ['נמוך', 'עלים שמוטים', 'גבעול כפוף'] }
];
const TABLE = 344;
export const SEED_HITS = SEEDS.map(s => ({ k: s.k, area: [s.x - 86, TABLE - s.h, 172, s.h] }));

export function tableScene(uid) {
  const id = s => `${uid}-${s}`;
  const card = s => fade(`card card-${s.k}`, `<rect x="${s.x - 78}" y="${TABLE + 16}" width="156" height="96" rx="12" fill="#081a33" opacity=".92" stroke="#4beeff" stroke-opacity=".55"/>${s.lines.map((l, i) => txt(s.x, TABLE + 44 + i * 28, l, 19, { weight: i ? 600 : 800, fill: i ? '#cfe6ff' : '#ffd36b' })).join('')}`);
  const rank = s => fade(`rank rank-${s.k}`, `<g transform="translate(${s.x} ${TABLE + 42})"><rect x="-60" y="-20" width="120" height="40" rx="12" fill="#1d3a5a"/>${txt(0, 7, `גובה ${s.rank}`, 18)}</g><g transform="translate(${s.x} ${TABLE + 88})"><rect x="-60" y="-20" width="120" height="40" rx="12" fill="${s.fresh === 1 ? '#1f6b46' : '#4a2b2b'}"/>${txt(0, 7, `רעננות ${s.fresh}`, 18)}</g>`);
  return k.svg('0 0 1000 560', 'שלושה שתילים על שולחן בחממה, מיכל והמדריכה', `${k.defs(id)}
${k.backdrop(A('greenhouse-interior'), 1000, 560)}
${k.put('shared/girl-01', 110, 548, 330)}${k.put('shared/guide-standing', 905, 552, 380)}
${SEEDS.map(s => `${fade(`ring ring-${s.k}`, `<ellipse cx="${s.x}" cy="${TABLE - 4}" rx="86" ry="15" fill="none" stroke="#4beeff" stroke-width="4"/>`)}${pot(s.name, s.x, TABLE, s.h)}`).join('')}
${fade('ruler', `<path d="M236 ${TABLE} V${TABLE - 270}" stroke="#ffd36b" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<path d="M228 ${TABLE - i * 85} H244" stroke="#ffd36b" stroke-width="3"/>`).join('')}${SEEDS.map(s => `<path d="M240 ${TABLE - s.h + 26} H${s.x - 26}" stroke="#ffd36b" stroke-width="2" stroke-dasharray="6 6"/>`).join('')}`)}
${SEEDS.map(card).join('')}${SEEDS.map(rank).join('')}`, 'gh-table');
}
export function tableUpdate(svg, s) {
  SEEDS.forEach(x => { show(svg, `.card-${x.k}`, s.seen.includes(x.k) && !s.sorted); show(svg, `.ring-${x.k}`, s.at === x.k && !s.sorted); show(svg, `.rank-${x.k}`, s.sorted); });
  show(svg, '.ruler', s.sorted);
}

// ---------- Act 2: under the soil ----------
// two pots that look the same from above; a moisture probe reads the depth, a cutaway shows it
export const POTS = { a: { x: 330, label: 'א׳ · ליד הקיר השקוף', deep: 'dry' }, b: { x: 670, label: 'ב׳ · בשורה הרחוקה', deep: 'moist' } };
const BASE2 = 500;
export const SOIL_HITS = Object.entries(POTS).map(([key, p]) => ({ k: `top-${key}`, area: [p.x - 120, BASE2 - 175, 240, 70], label: `פני האדמה בעציץ ${key === 'a' ? 'א׳' : 'ב׳'}` }));
export function soilScene(uid) {
  const id = s => `${uid}-${s}`;
  const one = (key, p) => {
    const cut = p.deep === 'dry' ? 'soil-dry-cutaway' : 'soil-moist-cutaway';
    const level = p.deep === 'dry' ? .18 : .72;
    return `<g class="pot-${key}">
${fade(`out out-${key}`, pot('seedling-healthy', p.x, BASE2, 340), 1)}
${fade(`cut cut-${key}`, k.box(P(cut), p.x - 170, BASE2 - 340, 340))}
${fade(`wet wet-${key}`, `<ellipse cx="${p.x}" cy="${BASE2 - 142}" rx="86" ry="14" fill="#4beeff" opacity=".35"/>${chip(p.x, BASE2 - 190, 'פני הקרקע: לחים', { w: 178, size: 16 })}`)}
${fade(`probe probe-${key}`, `${k.box(P('plant-monitoring-sensor'), p.x + 10, BASE2 - 256, 84)}<g transform="translate(${p.x + 144} ${BASE2 - 280})"><rect x="0" y="0" width="34" height="150" rx="10" fill="#0b2140" stroke="#4beeff" stroke-opacity=".6"/><rect class="lvl" x="5" y="${145 - 140 * level}" width="24" height="${140 * level}" rx="6" fill="${p.deep === 'dry' ? '#ff9a5a' : '#4beeff'}"/>${txt(17, 180, p.deep === 'dry' ? 'יבש בעומק' : 'לח בעומק', 17, { fill: p.deep === 'dry' ? '#ffb27a' : '#8fe9ff' })}</g>`)}
${chip(p.x, BASE2 + 26, p.label, { w: 230, size: 17 })}</g>`;
  };
  return k.svg('0 0 1000 560', 'שני עציצים עם שתילים דומים, חיישן לחות וחתך של האדמה', `${k.defs(id)}
${k.backdrop(A('greenhouse-interior'), 1000, 560, { cls: 'bg-soft' })}<rect width="1000" height="560" fill="#04101f" opacity=".35"/>
${Object.entries(POTS).map(([key, p]) => one(key, p)).join('')}`, 'gh-soil');
}
export function soilUpdate(svg, s) {
  for (const key of ['a', 'b']) {
    show(svg, `.wet-${key}`, s.top.includes(key) && !s.cut);
    show(svg, `.probe-${key}`, s.probed.includes(key));
    show(svg, `.out-${key}`, !s.cut);
    show(svg, `.cut-${key}`, s.cut);
  }
}

// ---------- Act 3: light, a week at a time ----------
// two seedlings of the same kind, the same soil and water; only the light over B changes.
const BASE3 = 352;
export const LIGHT = { shade: 'צל', normal: 'אור רגיל', extra: 'תאורה נוספת' };
export function lightScene(uid) {
  const id = s => `${uid}-${s}`;
  const grow = (side, x) => `<g class="g3 g3-${side}">
${fade(`d0 d0-${side}`, pot('seedling-healthy', x, BASE3, 145), 1)}
${fade(`r-ok r-ok-${side}`, pot('seedling-healthy', x, BASE3, 225))}
${fade(`r-tall r-tall-${side}`, pot('seedling-tall-weak', x, BASE3, 285))}</g>`;
  return k.svg('0 0 1000 560', 'שני שתילים מאותו סוג על שולחן ניסוי, ומעל אחד מהם צל או תאורה', `${k.defs(id)}
${k.backdrop(A('greenhouse-experiment-background'), 1000, 560)}
${grow('a', 330)}${grow('b', 680)}
${fade('shade', `<rect x="535" y="20" width="300" height="300" rx="20" fill="#071a33" opacity=".48" stroke="#8ceeff" stroke-width="5" stroke-dasharray="12 8"/>${k.box(P('greenhouse-shade-screen'), 540, 20, 290)}<path d="M560 150 L620 ${BASE3 - 30} M680 160 L700 ${BASE3 - 30} M790 150 L760 ${BASE3 - 30}" stroke="#071a33" stroke-width="48" opacity=".42"/><path d="M550 286H830" stroke="#8ceeff" stroke-width="4" stroke-dasharray="10 8" opacity=".85"/>`)}
${fade('lamp', `${k.box(P('greenhouse-grow-light'), 560, 30, 240)}<path d="M580 120L610 ${BASE3 - 38}H770L800 120Z" fill="#fff0a8" opacity=".48"/><path d="M610 135L635 ${BASE3 - 42}M680 135V${BASE3 - 42}M750 135L725 ${BASE3 - 42}" stroke="#ffe58a" stroke-width="9" stroke-linecap="round" opacity=".75"/>`)}
<g transform="translate(500 508)"><rect x="-200" y="-22" width="400" height="44" rx="14" fill="#081a33" opacity=".88"/>${txt(0, 8, 'אותה אדמה · אותם מים · אותו שתיל', 19, { fill: '#cfe6ff', weight: 700 })}</g>
${chip(330, 62, 'א׳ · אור רגיל', { w: 170 })}<g class="lab-b">${chip(680, 62, 'ב׳', { w: 170, cls: 'lab-b-tag' })}</g>
<g class="cal" transform="translate(90 120)"><rect x="-60" y="-50" width="120" height="110" rx="14" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".6"/>${txt(0, -18, 'יום', 20, { fill: '#ffd36b' })}<text class="day" x="0" y="38" text-anchor="middle" font-size="46" font-weight="900" fill="#fff" font-family="${FONT}">0</text></g>`, 'gh-light');
}
export function lightUpdate(svg, s) {
  const result = s.day >= 7;
  svg.querySelector('.day').textContent = String(s.day);
  for (const side of ['a', 'b']) {
    const tall = side === 'b' && s.light === 'shade';
    show(svg, `.d0-${side}`, !result);
    show(svg, `.r-ok-${side}`, result && !tall);
    show(svg, `.r-tall-${side}`, result && tall);
  }
  show(svg, '.shade', s.light === 'shade');
  show(svg, '.lamp', s.light === 'extra');
  const lab = svg.querySelector('.lab-b-tag text');
  if (lab) lab.textContent = `ב׳ · ${LIGHT[s.light] || 'בחרו אור'}`;
}

// ---------- Act 4: a fair test with the drip line and sensors ----------
const BASE4 = 310;
export function fairScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 560', 'שולחן ניסוי עם מכל מים, מערכת טפטוף, שני עציצים וחיישנים', `${k.defs(id)}
<defs><mask id="${id('kit-mask')}"><rect width="1000" height="560" fill="#fff"/><rect class="kit-hole" x="626" y="132" width="146" height="176" rx="12" fill="#000" opacity="0"/></mask></defs>
${k.backdrop(A('greenhouse-experiment-background'), 1000, 560)}
<g mask="url(#${id('kit-mask')})">${k.box(P('drip-irrigation-kit'), 175, 92, 650)}</g>
<g class="f4-b">
${['tall', 'wilt', 'rec'].map(v => fade(`f4 f4-b-${v}`, pot({ tall: 'seedling-tall-weak', wilt: 'seedling-wilted', rec: 'seedling-recovered' }[v], 698, BASE4, v === 'tall' ? 196 : 168), 0)).join('')}
</g>
${fade('sh4', `${k.box(P('greenhouse-shade-screen'), 585, 18, 230)}`)}
${fade('drop4', `${chip(698, 344, 'מעט מים', { w: 130 })}`)}
${chip(555, 58, 'א׳ · כרגיל', { w: 140 })}${chip(698, 58, 'ב׳', { w: 110 })}
<g class="cal" transform="translate(275 72)"><rect x="-70" y="-32" width="140" height="64" rx="14" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".6"/><text class="day" x="0" y="10" text-anchor="middle" font-size="28" font-weight="900" fill="#fff" font-family="${FONT}">יום 0</text></g>`, 'gh-fair');
}
export function fairUpdate(svg, s) {
  const bState = (s.result || {}).b || 'ok';
  const hole = svg.querySelector('.kit-hole');
  if (hole) hole.setAttribute('opacity', bState === 'ok' ? '0' : '1');
  for (const v of ['tall', 'wilt', 'rec']) show(svg, `.f4-b-${v}`, bState === v);
  show(svg, '.sh4', s.light === 'shade');
  show(svg, '.drop4', s.water === 'little');
  svg.querySelector('.day').textContent = `יום ${s.day}`;
}

// ---------- Act 5 (space console): a growth chamber inside the station ----------
export const CHAMBER_HITS = [
  { k: 'led', area: [430, 90, 400, 90], label: 'מנורות ה־LED מעל הצמחים' },
  { k: 'water', area: [450, 330, 360, 90], label: 'כריות השתילה ופתילי המים' },
  { k: 'cam', area: [820, 170, 110, 120], label: 'המצלמה והחיישנים' }
];
export function chamberScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'תא גידול צמחים בתחנת החלל, אסטרונאוטית ומסך לכדור הארץ', `${k.defs(id)}
${k.backdrop(A('space-greenhouse-interior'), 1000, 520)}<rect width="1000" height="520" fill="#020918" opacity=".35"/>
${k.put('shared/astronaut', 200, 500, 380)}
${k.box(P('space-plant-growth-chamber'), 400, 60, 470)}
${fade('beams', `<path d="M480 150 L460 340 H800 L780 150Z" fill="#ff7ad9" opacity=".22"/>${chip(630, 62, 'LED: אין שמש בפנים', { w: 210 })}`)}
${fade('drop', `<rect x="500" y="356" width="310" height="22" rx="10" fill="#174a68" stroke="#8fe9ff" stroke-width="3"/><path d="M540 355V320M620 355V312M700 355V320M780 355V312" stroke="#8fe9ff" stroke-width="7" stroke-linecap="round" stroke-dasharray="8 6"/><g fill="#8fe9ff"><circle cx="540" cy="316" r="8"/><circle cx="620" cy="308" r="8"/><circle cx="700" cy="316" r="8"/><circle cx="780" cy="308" r="8"/></g>${chip(655, 430, 'פתילים מובילים מים לשורשים', { w: 280, size: 17 })}`)}
${fade('feed', `<rect x="850" y="190" width="56" height="40" rx="8" fill="#0b2140" stroke="#4beeff" stroke-width="3"/><circle cx="878" cy="210" r="11" fill="none" stroke="#4beeff" stroke-width="3"/><path d="M878 190 Q906 130 936 106" stroke="#4beeff" stroke-width="3" stroke-dasharray="8 8" fill="none"/><circle cx="942" cy="96" r="14" fill="url(#${id('sky')})" stroke="#bfe6ff" stroke-width="2"/>${chip(880, 268, 'נשלח לכדור הארץ', { w: 170 })}`)}`, 'gh-space');
}
export function chamberUpdate(svg, s) {
  show(svg, '.beams', s.seen.includes('led'));
  show(svg, '.drop', s.seen.includes('water'));
  show(svg, '.feed', s.seen.includes('cam'));
}
