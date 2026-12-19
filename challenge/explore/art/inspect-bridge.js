// Illustrations for "בדיקת גשר" (a footbridge over a stream, closed after heavy rain).
// Painted assets only (challenge/explore/assets/inspect-bridge/game/ and shared/); SVG draws honest overlays:
// sight lines, outlines of what was seen, photo labels, scan cells.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('inspect-bridge', n);
const RA = n => k.R['inspect-bridge/' + n];

const THEME_ID = 'ib-theme';
const THEME_CSS = `
.app.mission-inspect-bridge .stage-briefing .brief-mission { display: none; }
.app.mission-inspect-bridge .coach { display: none; }
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-inspect-bridge');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

/* ---------- the stream, seen along its course, with the bridge across it ----------
   river-bank-background looks down the stream, so a bridge across it is seen from the side: the painted
   elevation (bridge-full) spans from bank to bank. The background is drawn whole (no slicing), so the
   same picture can be laid again over the pier feet: the water and the stones then cover them. */
// a little of the sky is left out (the picture starts above the scene), so the bridge reads larger
const BG = { h: 600, w: 600 * 2.2727, y: -60 };
BG.x = (1000 - BG.w) / 2;
const BR = { x: -12, w: 1024 };         // the deck runs on past the frame, onto the banks
BR.h = BR.w / RA('bridge-full');
BR.foot = 432;                          // the pier feet, on the stream bed
BR.y = BR.foot - BR.h;
const WATER = 412;                      // the water line at the middle pier: under it, nothing can be seen
// piers of the painted bridge (centre, as a fraction of its width) and the shaft width
const PIER_F = { l: .062, m: .497, r: .939 };
const PX = p => BR.x + BR.w * PIER_F[p];
const SHAFT = BR.w * 60 / 1656;
const DECK_TOP = BR.y + BR.h * 55 / 270; // the walking surface, under the railing
const CAP = BR.y + BR.h * 100 / 270;    // bottom of the pier caps
/** the parts the viewpoints can show, in scene units */
export const PART = {
  top: [BR.x - 4, BR.y - 4, BR.w + 8, BR.h * 100 / 270 + 4],
  l: [PX('l') - SHAFT / 2 - 6, CAP, SHAFT + 12, WATER - 8 - CAP],
  m: [PX('m') - SHAFT / 2 - 6, CAP, SHAFT + 12, WATER - CAP],
  r: [PX('r') - SHAFT / 2 - 6, CAP, SHAFT + 12, WATER - 8 - CAP],
  base: [PX('m') - SHAFT / 2 - 14, WATER, SHAFT + 28, 46]
};
const box = ([x, y, w, h], cls, stroke, dash = '') => `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="none" stroke="${stroke}" stroke-width="5"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

function stream(id) {
  const bg = o => k.img(A('river-bank-background'), BG.x, BG.y, BG.w, BG.h, o);
  return `<defs><clipPath id="${id('feet')}"><rect x="0" y="${WATER}" width="1000" height="${540 - WATER}"/></clipPath>
<linearGradient id="${id('haze')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
${bg()}
<rect width="1000" height="300" fill="url(#${id('haze')})"/>
<ellipse cx="500" cy="${BR.foot + 4}" rx="480" ry="12" fill="#1b130a" opacity=".22"/>
<g class="bridge-g">${k.img(A('bridge-full'), BR.x, BR.y, BR.w, BR.h)}</g>
<g clip-path="url(#${id('feet')})">${bg()}</g>
<g class="ripple" fill="none" stroke="#f4ead6" stroke-width="2.5" opacity=".75"><path d="M${PX('m') - 34} ${WATER + 3} Q${PX('m')} ${WATER + 12} ${PX('m') + 34} ${WATER + 3}"/><path d="M${PX('m') - 50} ${WATER + 12} Q${PX('m')} ${WATER + 24} ${PX('m') + 52} ${WATER + 12}" opacity=".6"/></g>`;
}

/* ---------- Act 1: last year's inspection photo beside the camera now ---------- */
// one photo is 440×360; the middle pier stands at PHOTO_X[view] in it (the earlier photo: viewpoint 1)
const PHOTO = { w: 440, h: 360, y: 80, now: 34, old: 526 };
export const PHOTO_X = [250, 180, 110];
const PB = { w: 1500, y: 40 };
PB.h = PB.w / RA('bridge-full');
PB.foot = PB.y + PB.h * 262 / 270;
PB.cap = PB.y + PB.h * 100 / 270;
const PB_MID = PB.w * 823 / 1656;
const PB_SHAFT = PB.w * 56 / 1656;
const PBG = { h: PHOTO.h, w: PHOTO.h * 2.2727 };
/** scene areas for the hits: the dark mark on the pier, and the pier foot */
export const spotArea = v => [PHOTO.now + PHOTO_X[v] - 40, PHOTO.y + PB.cap - 8, 80, 70];
export const baseArea = v => [PHOTO.now + PHOTO_X[v] - 80, PHOTO.y + PB.foot - 40, 160, 80];

export function photoScene(uid) {
  const id = s => `${uid}-${s}`;
  const photo = cls => {
    const x0 = PHOTO[cls];
    const shade = `<path d="M${-PB_SHAFT / 2} ${PB.cap} H${PB_SHAFT / 2} V${PB.cap + 46} L${PB_SHAFT / 2 - 8} ${PB.cap + 54} L${PB_SHAFT / 2 - 18} ${PB.cap + 44} L${2} ${PB.cap + 62} L${-10} ${PB.cap + 48} L${-PB_SHAFT / 2} ${PB.cap + 56}Z" fill="url(#${id('shade')})"/>`;
    return `<g class="${cls}" transform="translate(${x0} ${PHOTO.y})">
<rect x="-10" y="-10" width="${PHOTO.w + 20}" height="${PHOTO.h + 20}" rx="12" fill="#f4f1ea" filter="url(#${id('drop')})"/>
<svg width="${PHOTO.w}" height="${PHOTO.h}" viewBox="0 0 ${PHOTO.w} ${PHOTO.h}"><g class="pic">
<g class="bgpan tr">${k.img(A('river-bank-background'), (PHOTO.w - PBG.w) / 2, 0, PBG.w, PBG.h)}</g>
<g class="pan tr">
  <g class="gap tr" opacity="0">${k.img(A('bridge-erosion-gap'), -84, PB.foot - 40, 168, 168 / RA('bridge-erosion-gap'))}</g>
  <path class="longsh tr" d="M${-PB_SHAFT / 2} ${PB.foot} H${PB_SHAFT / 2} L${PB_SHAFT / 2 + 150} ${PB.foot + 26} H${PB_SHAFT / 2 + 96}Z" fill="#20160a" opacity="0" filter="url(#${id('soft')})"/>
  ${k.img(A('bridge-full'), -PB_MID, PB.y, PB.w, PB.h)}
  <g class="spot tr" opacity="0">${shade}</g>
</g>
<rect class="warm tr" width="${PHOTO.w}" height="${PHOTO.h}" fill="#ffb25e" opacity="0"/></g></svg>
<text x="${PHOTO.w / 2 - (cls === 'old' ? 40 : 0)}" y="-24" text-anchor="middle" font-size="29" font-weight="900" fill="#eaf6ff" font-family="${FONT}">${cls === 'old' ? 'בדיקה קודמת' : 'המצלמה עכשיו'}</text>
<g transform="translate(${PHOTO.w / 2} ${PHOTO.h + 40})"><rect x="-150" y="-22" width="300" height="44" rx="22" fill="#0b1a33" stroke="#4beeff" stroke-opacity=".45"/><text class="meta" y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#ffd36b" font-family="${FONT}">—</text></g>
</g>`;
  };
  return k.svg('0 0 1000 540', 'שתי תמונות של התמיכה האמצעית של הגשר: מהבדיקה הקודמת ומהמצלמה עכשיו. מתחת לכל תמונה כתוב מאיפה ומתי צולמה', `${k.defs(id)}
<defs><linearGradient id="${id('shade')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0b08" stop-opacity=".92"/><stop offset="1" stop-color="#1a140c" stop-opacity=".7"/></linearGradient>
<radialGradient id="${id('desk')}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#173257"/><stop offset="1" stop-color="#081427"/></radialGradient></defs>
<rect width="1000" height="540" fill="url(#${id('desk')})"/>
${photo('old')}${photo('now')}
<g class="mark tr" opacity="0"><circle r="58" fill="none" stroke="#ffb400" stroke-width="7"/></g>`, 'photo');
}
const meta = (v, noon) => `נקודת צילום ${v + 1} · ${noon ? 'צהריים' : 'בוקר'}`;
export function photoUpdate(svg, s) {
  const set = (cls, v, noon, gap) => {
    const g = svg.querySelector(`.${cls}`), x = PHOTO_X[v];
    g.querySelector('.pan').style.transform = `translateX(${x}px)`;
    g.querySelector('.bgpan').style.transform = `translateX(${(x - PHOTO_X[0]) * .35}px)`;
    // noon: the sun is high and the deck shades the top of the pier (the dark mark); a low morning sun
    // lights the pier under the deck and throws its long shadow sideways over the water
    g.querySelector('.spot').style.opacity = noon ? 1 : 0;
    g.querySelector('.longsh').style.opacity = noon ? 0 : .42;
    g.querySelector('.warm').style.opacity = noon ? 0 : .12;
    g.querySelector('.gap').style.opacity = gap;
    g.querySelector('.meta').textContent = meta(v, noon);
  };
  set('old', 0, false, 0);
  // the washed-out soil at the foot: only in the same view and light as last year can it be told apart
  set('now', s.view, s.noon, s.found ? 1 : s.view === 0 && !s.noon ? .95 : .4);
  const m = svg.querySelector('.mark');
  m.style.opacity = s.found ? 1 : 0;
  m.setAttribute('transform', `translate(${PHOTO.now + PHOTO_X[0]} ${PHOTO.y + PB.foot - 4})`);
}

/* ---------- Act 2: safe viewpoints on the banks, and what each one shows ---------- */
// All four camera icons sit on dry ground: two higher and two lower along the banks.
export const POINT_AT = { p1: [105, 365], p2: [60, 420], p3: [940, 420], p4: [895, 365] };
// tap targets about 44 px wide even on a phone; kept inside the scene
// 84×84 targets cover each camera icon without overlapping the centre of a neighbouring target.
export const POINTS = Object.fromEntries(Object.entries(POINT_AT).map(([p, [x, y]]) => { const size = 84, x0 = Math.max(0, Math.min(1000 - size, x - size / 2)), y0 = Math.max(0, Math.min(540 - size, y - size / 2)); return [p, [x0, y0, size, size]]; }));
export const SHOWS = { p1: ['top', 'l'], p2: ['l', 'm'], p3: ['m', 'r'], p4: ['top', 'r'] };
/** every part of the bridge; the base of the middle pier, under the murky water, is never in SHOWS */
export const PARTS_N = 5;
export const MID_AREA = [PX('m') - 70, WATER - 14, 140, 74];
const cone = (p, part) => {
  const [px, py] = POINT_AT[p], [x, y, w, h] = PART[part];
  const cs = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([cx, cy]) => [Math.atan2(cy - py, cx - px), cx, cy]).sort((a, b) => a[0] - b[0]);
  const [a, b] = [cs[0], cs[3]];
  return `M${px} ${py} L${a[1].toFixed(1)} ${a[2].toFixed(1)} L${b[1].toFixed(1)} ${b[2].toFixed(1)}Z`;
};
export function bankScene(uid) {
  const id = s => `${uid}-${s}`;
  const pt = (key, [x, y]) => `<g class="pt pt-${key}" transform="translate(${x} ${y})"><circle r="33" fill="#0b1a33" stroke="#4beeff" stroke-width="5"/><path d="M-16 -6 h32 v18 h-32z M-7 -13 h14 v7 h-14z" fill="#fff"/><circle cx="0" cy="3" r="6" fill="#0b1a33"/></g>`;
  return k.svg('0 0 1000 540', 'הגשר מעל הנחל, מבט לאורך הנחל. על שתי הגדות נקודות תצפית בטוחות', `${k.defs(id)}
${stream(id)}
<g class="barrier">${k.img(A('bridge-barrier'), BR.x + 18, DECK_TOP + 2 - 72 / RA('bridge-barrier'), 72, 72 / RA('bridge-barrier'))}</g>
<g class="cones">${Object.keys(SHOWS).map(p => `<path class="cone cone-${p} tr" d="${SHOWS[p].map(part => cone(p, part)).join(' ')}" fill="#ffe08a" opacity="0"/>`).join('')}</g>
${['top', 'l', 'm', 'r'].map(part => `<g class="seen seen-${part} tr" opacity="0">${box(PART[part], '', '#5ee3a1')}</g>`).join('')}
<g class="q-m tr" opacity="0">${box(PART.base, '', '#ffd36b', '10 8')}${k.tag(PX('m'), WATER + 74, 'מה יש כאן?', { w: 150, bg: '#c2512e', size: 24 })}</g>
${Object.entries(POINT_AT).map(([p, [x, y]]) => `<g aria-hidden="true"><rect x="${x-43}" y="${y-43}" width="86" height="86" rx="16" fill="#b69b72" stroke="#f4e6c5" stroke-width="3"/><path d="M${x-36} ${y+35}h72" stroke="#72573a" stroke-width="4"/></g>` + pt(p, [x,y])).join('')}`, 'bank');
}
export function bankUpdate(svg, s) {
  const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
  for (const part of ['l', 'm', 'r', 'top']) svg.querySelector(`.seen-${part}`).style.opacity = seen.has(part) ? 1 : 0;
  svg.querySelector('.q-m').style.opacity = s.found ? 1 : 0;
  for (const p of Object.keys(POINT_AT)) {
    svg.querySelector(`.cone-${p}`).style.opacity = s.last === p ? .32 : 0;
    svg.querySelector(`.pt-${p} circle`).style.stroke = s.tried.includes(p) ? '#5ee3a1' : '#4beeff';
  }
}

/* ---------- What matters: open the bridge sooner, or wait for a full check ---------- */
export function gateScene(uid) {
  const id = s => `${uid}-${s}`;
  const bw = 78, bh = bw / RA('bridge-barrier');
  const pair = (x, y, h, cls) => `<g class="${cls} tr"><ellipse cx="${x + h * .14}" cy="${y}" rx="${h * .36}" ry="${h * .05}" fill="#000" opacity=".28"/>${k.put('shared/guide-male', x, y, h)}${k.put('shared/girl-01', x + h * .3, y, h * .72)}</g>`;
  return k.svg('0 0 1000 540', 'הגשר הסגור מעל הנחל, ומשפחה על הגשר מול המחסום', `${k.defs(id)}
${stream(id)}
<g class="tape tr">${k.img(A('bridge-barrier'), 116, DECK_TOP + 2 - bh, bw, bh)}</g>
<g class="detour tr" opacity="0"><path d="M30 ${DECK_TOP - 10} H-10" stroke="#ffd36b" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 10" fill="none"/><path d="M12 ${DECK_TOP - 24} L-6 ${DECK_TOP - 10} L12 ${DECK_TOP + 4}" stroke="#ffd36b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${k.tag(150, DECK_TOP - 80, 'שביל עוקף ארוך', { w: 210 })}</g>
<g class="unknown tr" opacity="0">${box(PART.base, '', '#ffd36b', '10 8')}${k.tag(PX('m'), WATER + 76, 'מה מתחת למים?', { w: 200, bg: '#c2512e' })}</g>
${pair(430, DECK_TOP + 2, 56, 'w-deck')}
${pair(60, DECK_TOP + 2, 56, 'w-home')}`, 'gate');
}
export function gateUpdate(svg, e) {
  svg.querySelector('.detour').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.unknown').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.tape').style.opacity = e === 'open' ? 0 : 1;
  svg.querySelector('.w-deck').style.opacity = e === 'open' ? 1 : 0;
  const home = svg.querySelector('.w-home');
  home.style.opacity = e === 'open' ? 0 : 1;
  home.style.transform = e === 'wait' ? 'translateX(-30px)' : '';
}

/* ---------- Space console: the shuttle in orbit; the boom's laser scans the heat shield ---------- */
export const TILES = 8;
// the painted shuttle, seen from below; its heat-shield belly runs from the nose (top left) to the engines
const SH = { x: 30, y: 40, w: 560 };
const SHS = SH.w / 1024;
const BELLY = [[SH.x + 179 * SHS, SH.y + 170 * SHS], [SH.x + 518 * SHS, SH.y + 636 * SHS]];   // along the tiles, from the picture
const BD = [BELLY[1][0] - BELLY[0][0], BELLY[1][1] - BELLY[0][1]];
const BLEN = Math.hypot(...BD);
const BELLY_DEG = Math.atan2(BD[1], BD[0]) * 180 / Math.PI;
const NORM = [-BD[1] / BLEN, BD[0] / BLEN];
/** where a scan cell lands for an arm pose: another pose sweeps the laser over another strip */
const cellAt = (i, pose) => { const t = i / (TILES - 1), off = -pose * 20; return [BELLY[0][0] + BD[0] * t + NORM[0] * off + BD[0] / BLEN * off * .6, BELLY[0][1] + BD[1] * t + NORM[1] * off + BD[1] / BLEN * off * .6]; };
const cell = ([x, y], cls, o = '') => `<rect class="${cls}" x="${(x - 14).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="28" height="28" rx="4" transform="rotate(${BELLY_DEG.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" ${o}/>`;
export const CHANGED = 5;
// the inspection boom reaches out from the payload bay; its camera end looks back at the belly
const BOOM = { x: SH.x + 562 * SHS, y: SH.y + 401 * SHS, w: 560 };
BOOM.h = BOOM.w / RA('shuttle-inspection-boom');
export const POSE = [0, -9, -18];
export function boomScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const cam = [BOOM.x + BOOM.w - 22, BOOM.y + BOOM.h * .3];
  const [d0, d1] = [cellAt(0, 0), cellAt(TILES - 1, 0)];
  const pb = 180 / RA('shuttle-inspection-boom');
  return k.svg('0 0 1000 540', 'מעבורת חלל במסלול. זרוע ארוכה עם לייזר סורקת את מגן החום בבטן המעבורת', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 540, 23)}
${k.earthLimb(id, 560, 1780, 1300)}
${k.img(A('space-shuttle-underside'), SH.x, SH.y, SH.w, SH.w / RA('space-shuttle-underside'))}
<g class="ding"><path d="M${cellAt(CHANGED, 0)[0] - 6} ${cellAt(CHANGED, 0)[1] - 4} l7 -3 l6 4 l-3 6 l-8 1z" fill="#d9d2c4" opacity=".85"/></g>
<g class="now-cells">${Array.from({ length: TILES }, (_, i) => `<g class="pc pc-${i}">${[0, 1, 2].map(p => cell(cellAt(i, p), `cl cl-${p} tr-fast`, 'fill="#4beeff" fill-opacity=".22" stroke="#4beeff" stroke-width="2.5" opacity="0"')).join('')}</g>`).join('')}</g>
<g class="ghost tr" opacity="0">${Array.from({ length: TILES }, (_, i) => cell(cellAt(i, 0), `gh gh-${i}`, 'fill="none" stroke="#ffd36b" stroke-width="3" stroke-dasharray="6 5"')).join('')}</g>
<g class="arm tr" style="transform-origin:${BOOM.x}px ${BOOM.y}px">
  <path class="beam tr-fast" d="M${cam[0]} ${cam[1]} L${d0[0]} ${d0[1]} L${d1[0]} ${d1[1]}Z" fill="#ff5a4a" opacity="0"/>
  ${k.img(A('shuttle-inspection-boom'), BOOM.x, BOOM.y - BOOM.h / 2, BOOM.w, BOOM.h)}</g>
<g class="scan-ind tr-fast" opacity="0" transform="translate(150 44)">
  <rect x="-126" y="-24" width="252" height="52" rx="14" fill="#07172d" fill-opacity=".92" stroke="#ff7a6b" stroke-width="1.8"/>
  <text y="-2" text-anchor="middle" font-size="18" font-weight="800" fill="#ffd9d4" font-family="${FONT}">סורק את מגן החום…</text>
  <rect x="-106" y="10" width="212" height="7" rx="3.5" fill="#172d4a"/>
  <rect class="scan-bar" x="-106" y="10" width="212" height="7" rx="3.5" fill="#ff6a5a" style="transform-origin:106px 13.5px;transform:scaleX(0)"/>
</g>
<g class="prev" transform="translate(744 376)"><rect width="240" height="146" rx="14" fill="#07172d" stroke="#ffd36b" stroke-opacity=".75" stroke-width="2"/>
  <text x="120" y="34" text-anchor="middle" font-size="22" font-weight="900" fill="#ffd36b" font-family="${FONT}">הסריקה הקודמת</text>
  ${k.img(A('shuttle-inspection-boom'), 30, 64 - pb / 2, 180, pb)}
  <text x="120" y="126" text-anchor="middle" font-size="22" font-weight="800" fill="#eaf6ff" font-family="${FONT}">תנוחה 1</text></g>`, 'boom');
}
export function boomUpdate(svg, s) {
  svg.querySelector('.arm').style.transform = `rotate(${POSE[s.pos]}deg)`;
  svg.querySelector('.beam').style.opacity = s.scanning ? .28 : 0;
  const ind = svg.querySelector('.scan-ind'), bar = svg.querySelector('.scan-bar');
  ind.style.opacity = s.scanning ? 1 : 0;
  if (s.scanning) {
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(0.05)';
    bar.getBoundingClientRect();
    bar.style.transition = 'transform 1500ms linear';
    bar.style.transform = 'scaleX(1)';
  } else {
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(0)';
  }
  // the new scan's cells, where this pose put them; after "compare", last scan's cells over them
  svg.querySelectorAll('.pc').forEach((g, i) => g.querySelectorAll('.cl').forEach((c, p) => {
    const on = p === s.pos && s.scanned.includes(i);
    c.style.opacity = on ? 1 : 0;
    const hit = on && i === CHANGED && s.compared;
    c.setAttribute('stroke', hit ? '#ff8a5c' : '#4beeff');
    c.setAttribute('fill', hit ? '#ff6a3d' : '#4beeff');
    c.setAttribute('fill-opacity', hit ? '.55' : '.22');
  }));
  svg.querySelector('.ghost').style.opacity = s.msg ? 1 : 0;
}
