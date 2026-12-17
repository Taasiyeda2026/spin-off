// Illustrations for "בדיקת גשר" (a footbridge over a stream, closed after heavy rain).
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('inspect-bridge', n);

/** The painted bridge from the side (bridge-full, 1656×270): three piers at 8%, 50% and 94% of its width. */
const BR = { x: 120, w: 760, y: 212 };
const BR_H = BR.w / k.R['inspect-bridge/bridge-full'];
export const PIERS = [.08, .5, .94].map(f => BR.x + BR.w * f);
function bridge() { return `<g class="bridge-g">${k.img(A('bridge-full'), BR.x, BR.y, BR.w, BR_H)}</g>`; }

/** Act 1: an inspection photo from last year beside the camera now. The camera can move and wait for the light. */
export function photoScene(uid) {
  const id = s => `${uid}-${s}`;
  const frame = (cls, x) => `<g class="${cls}" transform="translate(${x} 70)"><rect width="440" height="300" rx="12" fill="#0b1a33"/><svg x="10" y="10" width="420" height="280" viewBox="0 0 420 280"><g class="pic">
${k.img(A('river-bank-background'), 0, 0, 420, 280, { fit: 'slice', align: 'xMidYMax' })}
<g class="pan tr">${k.img(A('bridge-full'), 170 - .5 * 1400, -14, 1400, 1400 / k.R['inspect-bridge/bridge-full'])}
<g class="spot tr"><path d="M137 58 H197 V90 L188 99 L178 92 L166 108 L153 99 L137 105Z" fill="#141414" opacity=".6"/></g>
<g class="gap tr" opacity="0">${k.img(A('bridge-erosion-gap'), 118, 196, 104, 104 / k.R['inspect-bridge/bridge-erosion-gap'])}</g></g>
<rect class="shade tr" width="420" height="280" fill="#ffc77a" opacity="0"/></g></svg>
<g class="sunarc" transform="translate(24 -22)"><path d="M-24 10 A24 24 0 0 1 24 10" stroke="#0b1a33" stroke-width="3" fill="none" opacity=".45"/><circle class="sundot tr" r="8" fill="#ffb400" stroke="#b36b00" stroke-width="2"/></g>
<text x="220" y="-14" text-anchor="middle" font-size="30" font-weight="900" fill="#0b1a33" font-family="${FONT}" class="cap">${cls === 'old' ? 'בדיקה קודמת · בוקר' : 'המצלמה עכשיו'}</text>
<g class="ok tr" opacity="0"><circle cx="410" cy="30" r="22" fill="#2a8a5c"/><path d="M398 30 l8 8 l14 -16" stroke="#fff" stroke-width="5" fill="none"/></g></g>`;
  return k.svg('0 0 1000 420', 'שתי תמונות של הגשר: מבדיקה קודמת ומהמצלמה עכשיו', `${k.defs(id)}
<rect width="1000" height="420" fill="#e9eef1"/>
${frame('old', 530)}${frame('now', 30)}
<g class="mark tr" opacity="0"><circle cx="0" cy="0" r="36" fill="none" stroke="#ffb400" stroke-width="6"/></g>`, 'photo');
}
// the sun on the little arc above each photo: low on the side in the morning, high at noon
const SUNDOT = { morning: 'translate(-21px, 2px)', noon: 'translate(0px, -16px)' };
export function photoUpdate(svg, s) {
  const shift = [-120, -50, 0][s.view];
  svg.querySelector('.now .pan').style.transform = `translateX(${-shift}px)`;
  svg.querySelector('.old .pan').style.transform = 'translateX(120px)';
  svg.querySelector('.old .spot').style.opacity = 0;
  svg.querySelector('.now .spot').style.opacity = s.noon ? 1 : 0;
  // at noon the deck shades the top of the pier (the dark mark); a low morning sun lights it, as in last year's photo
  svg.querySelector('.now .shade').style.opacity = s.noon ? 0 : .14;
  svg.querySelector('.old .shade').style.opacity = .14;
  svg.querySelector('.now .sundot').style.transform = s.noon ? SUNDOT.noon : SUNDOT.morning;
  svg.querySelector('.old .sundot').style.transform = SUNDOT.morning;
  // the washed-out soil is hard to tell apart in the hard noon light; in the same light as last year it stands out
  svg.querySelector('.now .gap').style.opacity = s.found ? 1 : s.noon ? .25 : .9;
  svg.querySelector('.old .gap').style.opacity = 0;
  svg.querySelector('.now .cap').textContent = `המצלמה עכשיו · ${s.noon ? 'צהריים' : 'בוקר'}`;
  svg.querySelector('.now .ok').style.opacity = s.view === 0 ? 1 : 0;
  const m = svg.querySelector('.mark');
  m.style.opacity = s.found ? 1 : 0;
  m.setAttribute('transform', 'translate(330 290)');
}
export const BASE_HIT = [170, 240, 150, 120];

/** Act 2: the stream bank, safe viewpoints, and the parts of the bridge each one shows. */
export const POINTS = { p1: [40, 300, 120, 110], p2: [180, 330, 120, 100], p3: [720, 330, 120, 100], p4: [850, 300, 120, 110] };
export function bankScene(uid) {
  const id = s => `${uid}-${s}`;
  const pt = (key, x, y) => `<g class="pt pt-${key}" transform="translate(${x} ${y})"><circle r="30" fill="#0b1a33" stroke="#4beeff" stroke-width="4"/><path d="M-14 -6 h28 v16 h-28z M-6 -12 h12 v6 h-12z" fill="#fff"/><circle cx="0" cy="2" r="5" fill="#0b1a33"/></g>`;
  return k.svg('0 0 1000 440', 'הגשר מעל הנחל מהצד, ונקודות תצפית בטוחות על הגדה', `${k.defs(id)}
${k.sky(id, 1000, 440)}
${k.cloud(200, 60, .7)}${k.cloud(760, 80, .6, .8)}
<path d="M250 350 Q500 330 750 350 V440 H250Z" fill="url(#${id('water')})"/><path d="M280 360 Q500 345 720 360" stroke="#cfe6f2" stroke-width="3" fill="none" opacity=".6"/>
<g class="murky"><path d="M420 340 Q500 334 580 340 V440 H420Z" fill="#6b5a3a" opacity=".7"/></g>
${bridge()}
<path d="M0 220 Q100 230 180 300 L262 360 H0Z M1000 220 Q900 230 820 300 L738 360 H1000Z" fill="#7a6248"/>
<path d="M0 360 H262 L250 440 H0Z M1000 360 H738 L750 440 H1000Z" fill="#7a6248"/>
<path d="M0 230 Q100 240 170 300 L40 440 H0Z M1000 230 Q900 240 830 300 L960 440 H1000Z" fill="url(#${id('grass')})"/>
<g class="seen seen-l tr" opacity="0"><rect x="${PIERS[0] - 30}" y="${BR.y + 30}" width="60" height="${BR_H - 26}" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="seen seen-r tr" opacity="0"><rect x="${PIERS[2] - 30}" y="${BR.y + 30}" width="60" height="${BR_H - 26}" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="seen seen-m tr" opacity="0"><rect x="${PIERS[1] - 30}" y="${BR.y + 30}" width="60" height="${BR_H - 26}" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="seen seen-top tr" opacity="0"><rect x="${BR.x - 6}" y="${BR.y - 8}" width="${BR.w + 12}" height="52" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="q-m tr" opacity="0"><rect x="${PIERS[1] - 22}" y="${BR.y + BR_H}" width="44" height="78" rx="6" fill="none" stroke="#ffd36b" stroke-width="4" stroke-dasharray="10 8"/>${k.tag(500, 392, '?', { w: 54, bg: '#c2512e', size: 30 })}</g>
<g class="cone tr" opacity="0"><path class="cone-p" d="" fill="#ffd36b" opacity=".28"/></g>
<g class="barrier">${k.img(A('bridge-barrier'), 126, 248 - 70 / k.R['inspect-bridge/bridge-barrier'], 70, 70 / k.R['inspect-bridge/bridge-barrier'])}</g>
${pt('p1', 100, 350)}${pt('p2', 240, 375)}${pt('p3', 780, 375)}${pt('p4', 910, 350)}`, 'bank');
}
// on screen: p1, p2 on the left bank, p3, p4 on the right; 'l' is the pier on the left of the picture
const CONE = { p1: 'M100 350 L140 196 L250 330Z', p2: 'M240 375 L150 240 L530 250 L520 336Z', p3: 'M780 375 L470 250 L480 336Z M780 375 L850 240 L870 336Z', p4: 'M910 350 L750 330 L860 196Z' };
export const SHOWS = { p1: ['top', 'l'], p2: ['l', 'm'], p3: ['m', 'r'], p4: ['top', 'r'] };
/** every part of the bridge; the base of the middle pier, under the murky water, is never in SHOWS */
export const PARTS_N = 5;
export function bankUpdate(svg, s) {
  const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
  for (const part of ['l', 'm', 'r', 'top']) svg.querySelector(`.seen-${part}`).style.opacity = seen.has(part) ? 1 : 0;
  svg.querySelector('.q-m').style.opacity = s.found ? 1 : 0;
  const c = svg.querySelector('.cone');
  c.style.opacity = s.last ? 1 : 0;
  if (s.last) c.querySelector('.cone-p').setAttribute('d', CONE[s.last]);
  for (const p of Object.keys(POINTS)) svg.querySelector(`.pt-${p} circle`).style.stroke = s.tried.includes(p) ? '#5ee3a1' : '#4beeff';
}

/** What matters: open the bridge sooner, or wait for a full check. */
export function gateScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'הגשר הסגור, ומשפחה בשביל החלופי', `${k.defs(id)}
${k.sky(id, 1000, 420)}
<path d="M0 260 H1000 V420 H0Z" fill="url(#${id('grass')})"/><path d="M250 302 Q500 288 750 302 V420 H250Z" fill="url(#${id('water')})"/>
${k.img(A('bridge-full'), 120, 196, 760, 760 / k.R['inspect-bridge/bridge-full'])}
<g class="tape tr">${k.img(A('bridge-barrier'), 118, 262 - 84 / k.R['inspect-bridge/bridge-barrier'], 84, 84 / k.R['inspect-bridge/bridge-barrier'])}</g>
<g class="detour tr" opacity="0"><path d="M200 345 Q150 390 10 400" stroke="#ffd36b" stroke-width="8" stroke-dasharray="16 12" fill="none"/><path d="M26 388 L6 400 L28 410" stroke="#ffd36b" stroke-width="7" fill="none"/>${k.tag(120, 300, 'שביל עוקף ארוך', { w: 190 })}</g>
<g class="walkers tr" style="transform-origin:150px 332px"><ellipse cx="150" cy="332" rx="46" ry="6" fill="#000" opacity=".25"/>${k.put('shared/guide-male', 130, 332, 118)}${k.put('shared/girl-01', 172, 332, 84)}</g>
<g class="unknown tr" opacity="0">${k.tag(500, 60, 'מה מתחת לגשר?', { w: 220, bg: '#c2512e' })}</g>`, 'gate');
}
export function gateUpdate(svg, e) {
  svg.querySelector('.detour').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.walkers').style.transform = e === 'wait' ? 'translate(-60px, 50px)' : e === 'open' ? 'translate(260px, -108px) scale(.32)' : '';
  svg.querySelector('.unknown').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.tape').style.opacity = e === 'open' ? 0 : 1;
}

/** Space console: a shuttle in orbit, the boom with a laser and camera at its end, scanning the heat shield. */
export const TILES = 8;
// the painted shuttle, seen from below; its heat-shield belly runs from the nose (top left) to the engines
const SH = { x: 60, y: 30, w: 470 };
const BELLY = [[SH.x + 82, SH.y + 78], [SH.x + 238, SH.y + 292]];   // tuned against the picture
const BELLY_DEG = Math.atan2(BELLY[1][1] - BELLY[0][1], BELLY[1][0] - BELLY[0][0]) * 180 / Math.PI;
const TILE_AT = Array.from({ length: TILES }, (_, i) => { const t = i / (TILES - 1); return [BELLY[0][0] + (BELLY[1][0] - BELLY[0][0]) * t, BELLY[0][1] + (BELLY[1][1] - BELLY[0][1]) * t]; });
// the inspection boom reaches out from the shuttle's side; its camera end looks back at the belly
const BOOM = { x: 318, y: 214, w: 540 };
const BOOM_H = BOOM.w / k.R['inspect-bridge/shuttle-inspection-boom'];
export function boomScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'מעבורת חלל במסלול. זרוע ארוכה סורקת את מגן החום', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 23)}
${k.earthLimb(id, 500, 1600, 1300)}
${k.img(A('space-shuttle-underside'), SH.x, SH.y, SH.w, SH.w / k.R['inspect-bridge/space-shuttle-underside'])}
<g class="tiles">${TILE_AT.map(([x, y], i) => `<rect class="tile tile-${i} tr" x="${(x - 11).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="22" height="22" rx="3" fill="#1a1a1a" fill-opacity=".8" stroke="#9fe9ff" stroke-opacity=".35" stroke-width="1.5" transform="rotate(${BELLY_DEG} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join('')}</g>
<g class="arm tr" style="transform-origin:${BOOM.x}px ${BOOM.y}px"><g class="beam tr" opacity="0"><path d="M${BOOM.x + BOOM.w - 10} ${BOOM.y} L${TILE_AT[1][0]} ${TILE_AT[1][1]} L${TILE_AT[6][0]} ${TILE_AT[6][1]}Z" fill="#ff5a4a" opacity=".2"/></g>
  ${k.img(A('shuttle-inspection-boom'), BOOM.x, BOOM.y - BOOM_H / 2, BOOM.w, BOOM_H)}</g>
<g class="prev" transform="translate(740 282)"><rect width="240" height="120" rx="12" fill="#07172d" stroke="#ffd36b" stroke-opacity=".7"/><path d="M28 50 H212" stroke="#ffffff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="6 6"/><circle cx="30" cy="50" r="7" fill="#9fe9ff"/>${k.img(A('shuttle-inspection-boom'), 30, 50 - 180 / k.R['inspect-bridge/shuttle-inspection-boom'] / 2, 180, 180 / k.R['inspect-bridge/shuttle-inspection-boom'])}<text x="120" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#ffd36b" font-family="${FONT}">הסריקה הקודמת</text></g>
<g class="cmp tr" opacity="0" transform="translate(40 340)"><rect width="580" height="64" rx="12" fill="#07172d" stroke="#4beeff" stroke-opacity=".5"/><text class="cmp-t" x="565" y="41" text-anchor="start" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g>`, 'boom');
}
export const POSE = [0, -10, -20];
export function boomUpdate(svg, s) {
  const ang = POSE[s.pos];
  svg.querySelector('.arm').style.transform = `rotate(${ang}deg)`;
  svg.querySelector('.beam').style.opacity = s.scanning ? 1 : 0;
  svg.querySelectorAll('.tile').forEach((t, i) => { t.style.fill = s.scanned.includes(i) ? (i === 5 && s.compared ? '#c2512e' : '#2a4a3a') : '#1a1a1a'; });
  const c = svg.querySelector('.cmp');
  c.style.opacity = s.msg ? 1 : 0;
  c.querySelector('.cmp-t').textContent = s.msg || '';
}
