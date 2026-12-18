// Illustrations for "החממה" (a tall seedling that looks weak). Painted assets from
// challenge/explore/assets/plants-greenhouse/game/ and the shared characters; SVG only adds honest overlays:
// a ruler, a moisture reading, labels, a day counter, rays of light and drops of water.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('plants-greenhouse', n);
const P = n => `plants-greenhouse/${n}`;

export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-plants-greenhouse');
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
  { k: 'tall', x: 360, name: 'seedling-tall-weak', h: 330, rank: 1, fresh: 3, lines: ['הכי גבוה', 'עלים בהירים', 'גבעול דק'] },
  { k: 'mid', x: 560, name: 'seedling-healthy', h: 250, rank: 2, fresh: 1, lines: ['בינוני', 'עלים ירוקים', 'גבעול עבה'] },
  { k: 'low', x: 760, name: 'seedling-wilted', h: 215, rank: 3, fresh: 2, lines: ['נמוך', 'עלים שמוטים', 'גבעול כפוף'] }
];
const TABLE = 430;
export const SEED_HITS = SEEDS.map(s => ({ k: s.k, area: [s.x - 90, TABLE - s.h, 180, s.h] }));

export function tableScene(uid) {
  const id = s => `${uid}-${s}`;
  const card = s => fade(`card card-${s.k}`, `<rect x="${s.x - 78}" y="${TABLE - s.h - 108}" width="156" height="96" rx="12" fill="#081a33" opacity=".9" stroke="#4beeff" stroke-opacity=".5"/>${s.lines.map((l, i) => txt(s.x, TABLE - s.h - 80 + i * 28, l, 19, { weight: i ? 600 : 800, fill: i ? '#cfe6ff' : '#ffd36b' })).join('')}`);
  const rank = s => fade(`rank rank-${s.k}`, `<g transform="translate(${s.x} ${TABLE + 30})"><rect x="-60" y="-20" width="120" height="40" rx="12" fill="#1d3a5a"/>${txt(0, 7, `גובה ${s.rank}`, 18)}</g><g transform="translate(${s.x} ${TABLE + 76})"><rect x="-60" y="-20" width="120" height="40" rx="12" fill="${s.fresh === 1 ? '#1f6b46' : '#4a2b2b'}"/>${txt(0, 7, `רעננות ${s.fresh}`, 18)}</g>`);
  return k.svg('0 0 1000 560', 'שלושה שתילים על שולחן בחממה, מיכל והמדריכה', `${k.defs(id)}
${k.backdrop(A('greenhouse-interior'), 1000, 560)}
${k.put('shared/girl-01', 110, 548, 330)}${k.put('shared/guide-standing', 905, 552, 380)}
${SEEDS.map(s => `${fade(`ring ring-${s.k}`, `<ellipse cx="${s.x}" cy="${TABLE - 6}" rx="96" ry="18" fill="none" stroke="#4beeff" stroke-width="4"/>`)}${pot(s.name, s.x, TABLE, s.h)}`).join('')}
${fade('ruler', `<path d="M240 ${TABLE} V${TABLE - 320}" stroke="#ffd36b" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<path d="M232 ${TABLE - i * 100} H248" stroke="#ffd36b" stroke-width="3"/>`).join('')}${SEEDS.map(s => `<path d="M244 ${TABLE - s.h + 30} H${s.x - 30}" stroke="#ffd36b" stroke-width="2" stroke-dasharray="6 6"/>`).join('')}`)}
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
${fade(`wet wet-${key}`, `<ellipse cx="${p.x}" cy="${BASE2 - 142}" rx="86" ry="14" fill="#4beeff" opacity=".35"/>${chip(p.x, BASE2 - 190, 'לח מלמעלה', { w: 140 })}`)}
${fade(`probe probe-${key}`, `${k.box(P('plant-monitoring-sensor'), p.x + 40, BASE2 - 300, 96)}<g transform="translate(${p.x + 150} ${BASE2 - 280})"><rect x="0" y="0" width="34" height="150" rx="10" fill="#0b2140" stroke="#4beeff" stroke-opacity=".6"/><rect class="lvl" x="5" y="${145 - 140 * level}" width="24" height="${140 * level}" rx="6" fill="${p.deep === 'dry' ? '#ff9a5a' : '#4beeff'}"/>${txt(17, 180, p.deep === 'dry' ? 'יבש' : 'לח', 20, { fill: p.deep === 'dry' ? '#ffb27a' : '#8fe9ff' })}</g>`)}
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
const BASE3 = 470;
export const LIGHT = { shade: 'צל', normal: 'אור רגיל', extra: 'תאורה נוספת' };
export function lightScene(uid) {
  const id = s => `${uid}-${s}`;
  const grow = (side, x) => `<g class="g3 g3-${side}">
${fade(`d0 d0-${side}`, pot('seedling-healthy', x, BASE3, 170), 1)}
${fade(`r-ok r-ok-${side}`, pot('seedling-healthy', x, BASE3, 290))}
${fade(`r-tall r-tall-${side}`, pot('seedling-tall-weak', x, BASE3, 360))}</g>`;
  return k.svg('0 0 1000 560', 'שני שתילים מאותו סוג על שולחן ניסוי, ומעל אחד מהם צל או תאורה', `${k.defs(id)}
${k.backdrop(A('greenhouse-experiment-background'), 1000, 560)}
${grow('a', 330)}${grow('b', 680)}
${fade('shade', `${k.box(P('greenhouse-shade-screen'), 540, 20, 290)}<path d="M560 160 L620 ${BASE3 - 40} M680 170 L700 ${BASE3 - 40} M790 160 L760 ${BASE3 - 40}" stroke="#0b1a33" stroke-width="40" opacity=".18"/>`)}
${fade('lamp', `${k.box(P('greenhouse-grow-light'), 560, 30, 240)}<path d="M590 120 L610 ${BASE3 - 60} H750 L770 120Z" fill="#ffe9a8" opacity=".22"/>`)}
<g transform="translate(500 516)"><rect x="-200" y="-22" width="400" height="44" rx="14" fill="#081a33" opacity=".88"/>${txt(0, 8, 'אותה אדמה · אותם מים · אותו שתיל', 19, { fill: '#cfe6ff', weight: 700 })}</g>
${chip(330, 70, 'א׳ · אור רגיל', { w: 170 })}<g class="lab-b">${chip(680, 520 - 450, 'ב׳', { w: 170, cls: 'lab-b-tag' })}</g>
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
const BASE4 = 470;
export function fairScene(uid) {
  const id = s => `${uid}-${s}`;
  const look = (side, x) => `<g class="f4-${side}">
${['ok', 'tall', 'wilt', 'rec'].map(v => fade(`f4 f4-${side}-${v}`, pot({ ok: 'seedling-healthy', tall: 'seedling-tall-weak', wilt: 'seedling-wilted', rec: 'seedling-recovered' }[v], x, BASE4, v === 'tall' ? 380 : 330), v === 'ok' ? 1 : 0)).join('')}
${k.box(P('plant-monitoring-sensor'), x + 58, BASE4 - 150, 84)}</g>`;
  return k.svg('0 0 1000 560', 'שני עציצים בטפטוף, עם חיישנים, ושינוי אחד בכל פעם', `${k.defs(id)}
${k.backdrop(A('greenhouse-experiment-background'), 1000, 560)}
${k.box(P('drip-irrigation-kit'), 360, 448, 300, { cls: 'kit' })}
${look('a', 300)}${look('b', 700)}
${fade('sh4', `${k.box(P('greenhouse-shade-screen'), 560, 20, 280)}`)}
${fade('drop4', `<g fill="#4beeff">${[0, 1, 2].map(i => `<circle cx="${740 + i * 18}" cy="${BASE4 - 90 + i * 6}" r="5" opacity=".9"/>`).join('')}</g>${chip(700, BASE4 + 34, 'מעט מים', { w: 130 })}`)}
${chip(300, 60, 'א׳ · כרגיל', { w: 150 })}${chip(700, 60, 'ב׳', { w: 150 })}
<g class="cal" transform="translate(500 90)"><rect x="-70" y="-34" width="140" height="68" rx="14" fill="#081a33" opacity=".92" stroke="#ffd36b" stroke-opacity=".6"/><text class="day" x="0" y="12" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="${FONT}">יום 0</text></g>`, 'gh-fair');
}
export function fairUpdate(svg, s) {
  const r = s.result || {};
  for (const v of ['ok', 'tall', 'wilt', 'rec']) {
    show(svg, `.f4-a-${v}`, v === 'ok');
    show(svg, `.f4-b-${v}`, (r.b || 'ok') === v);
  }
  show(svg, '.sh4', s.light === 'shade');
  show(svg, '.drop4', s.water === 'little');
  svg.querySelector('.day').textContent = `יום ${s.day}`;
}

// ---------- Act 5 (space console): a growth chamber inside the station ----------
export const CHAMBER_HITS = [
  { k: 'led', area: [430, 90, 400, 90], label: 'המנורות בתקרת התא' },
  { k: 'water', area: [450, 330, 360, 90], label: 'כריות השורשים והמים' },
  { k: 'cam', area: [820, 170, 110, 120], label: 'המצלמה והחיישנים' }
];
export function chamberScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'תא גידול צמחים בתחנת החלל, אסטרונאוטית ומסך לכדור הארץ', `${k.defs(id)}
${k.backdrop(A('space-greenhouse-interior'), 1000, 520)}<rect width="1000" height="520" fill="#020918" opacity=".35"/>
${k.put('shared/astronaut', 200, 500, 380)}
${k.box(P('space-plant-growth-chamber'), 400, 60, 470)}
${fade('beams', `<path d="M480 150 L460 340 H800 L780 150Z" fill="#ff7ad9" opacity=".22"/>${chip(630, 62, 'LED: אין שמש בפנים', { w: 210 })}`)}
${fade('drop', `<circle cx="620" cy="300" r="22" fill="#8fe9ff" opacity=".85"/><circle cx="612" cy="292" r="6" fill="#fff" opacity=".8"/>${chip(630, 450, 'המים לא נופלים למטה', { w: 230 })}`)}
${fade('feed', `<rect x="850" y="190" width="56" height="40" rx="8" fill="#0b2140" stroke="#4beeff" stroke-width="3"/><circle cx="878" cy="210" r="11" fill="none" stroke="#4beeff" stroke-width="3"/><path d="M878 190 Q900 80 960 40" stroke="#4beeff" stroke-width="3" stroke-dasharray="8 8" fill="none"/><circle cx="962" cy="34" r="14" fill="url(#${id('sky')})" stroke="#bfe6ff" stroke-width="2"/>${chip(880, 268, 'נשלח לכדור הארץ', { w: 170 })}`)}`, 'gh-space');
}
export function chamberUpdate(svg, s) {
  show(svg, '.beams', s.seen.includes('led'));
  show(svg, '.drop', s.seen.includes('water'));
  show(svg, '.feed', s.seen.includes('cam'));
}
