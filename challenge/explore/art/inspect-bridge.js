// Illustrations for "בדיקת גשר" (a footbridge over a stream, closed after heavy rain).
import * as k from './kit.js';

const FONT = k.FONT;

/** The bridge seen from the side: deck, rail, three supports (left bank, mid-stream, right bank). */
function bridge(id, o = {}) {
  const sup = (x, cls) => `<g class="sup ${cls}"><rect x="${x - 16}" y="200" width="32" height="${o.tall || 150}" fill="#9a9a94"/><rect x="${x - 16}" y="200" width="10" height="${o.tall || 150}" fill="#000" opacity=".12"/></g>`;
  return `<g class="bridge-g">${sup(230, 'sup-l')}${sup(500, 'sup-m')}${sup(770, 'sup-r')}
<rect x="120" y="180" width="760" height="26" rx="4" fill="#8a8f96"/><rect x="120" y="200" width="760" height="8" fill="#6d7278"/>
<path d="M120 180 V130 H880 V180" stroke="#5a6168" stroke-width="6" fill="none"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${140 + i * 38} 130 V180" stroke="#5a6168" stroke-width="4"/>`).join('')}</g>`;
}

/** Act 1: an inspection photo from last year beside the camera now. The camera can move and wait for the light. */
export function photoScene(uid) {
  const id = s => `${uid}-${s}`;
  const frame = (cls, x) => `<g class="${cls}" transform="translate(${x} 70)"><rect width="440" height="300" rx="12" fill="#0b1a33"/><svg x="10" y="10" width="420" height="280" viewBox="0 0 420 280"><g class="pic">
<rect width="420" height="280" fill="#cfe2ea"/><rect y="150" width="420" height="130" fill="url(#${id('water')})"/>
<g class="pan tr"><rect x="-200" y="60" width="900" height="22" fill="#8a8f96"/><rect x="150" y="82" width="40" height="120" fill="#9a9a94"/><rect x="150" y="82" width="12" height="120" fill="#000" opacity=".12"/>
<path class="erode" d="M120 200 Q170 230 220 200 L220 280 L120 280Z" fill="#7a5a3a"/>
<g class="spot tr"><ellipse cx="172" cy="120" rx="20" ry="14" fill="#1a1a1a" opacity=".55"/></g>
<g class="gap tr" opacity="0"><path d="M140 200 Q170 186 200 200 L200 214 Q170 230 140 214Z" fill="#2a1a0a"/></g></g>
<rect class="shade tr" width="420" height="280" fill="#0b1a33" opacity="0"/></g></svg>
<text x="220" y="-14" text-anchor="middle" font-size="30" font-weight="900" fill="#0b1a33" font-family="${FONT}" class="cap">${cls === 'old' ? 'בדיקה קודמת · בוקר' : 'המצלמה עכשיו'}</text>
<g class="ok tr" opacity="0"><circle cx="410" cy="30" r="22" fill="#2a8a5c"/><path d="M398 30 l8 8 l14 -16" stroke="#fff" stroke-width="5" fill="none"/></g></g>`;
  return k.svg('0 0 1000 420', 'שתי תמונות של הגשר: מבדיקה קודמת ומהמצלמה עכשיו', `${k.defs(id)}
<rect width="1000" height="420" fill="#e9eef1"/>
${frame('old', 530)}${frame('now', 30)}
<g class="mark tr" opacity="0"><circle cx="0" cy="0" r="36" fill="none" stroke="#ffb400" stroke-width="6"/></g>`, 'photo');
}
export function photoUpdate(svg, s) {
  const shift = [-120, -50, 0][s.view];
  svg.querySelector('.now .pan').style.transform = `translateX(${-shift}px)`;
  svg.querySelector('.old .pan').style.transform = 'translateX(120px)';
  svg.querySelector('.old .spot').style.opacity = 0;
  svg.querySelector('.now .spot').style.opacity = s.noon ? 1 : 0;
  svg.querySelector('.now .shade').style.opacity = s.noon ? 0 : 0;
  svg.querySelector('.now .gap').style.opacity = s.found ? 1 : .9;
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
<path d="M0 220 Q100 230 180 300 L260 360 H740 L820 300 Q900 230 1000 220 V440 H0Z" fill="#7a6248"/>
<path d="M0 230 Q100 240 170 300 L40 440 H0Z M1000 230 Q900 240 830 300 L960 440 H1000Z" fill="url(#${id('grass')})"/>
<path d="M250 350 Q500 330 750 350 V440 H250Z" fill="url(#${id('water')})"/><path d="M280 360 Q500 345 720 360" stroke="#cfe6f2" stroke-width="3" fill="none" opacity=".6"/>
<g class="murky"><path d="M420 340 Q500 334 580 340 V440 H420Z" fill="#6b5a3a" opacity=".7"/></g>
${bridge(id)}
<g class="seen seen-l tr" opacity="0"><rect x="200" y="200" width="60" height="150" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="seen seen-r tr" opacity="0"><rect x="740" y="200" width="60" height="150" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="seen seen-top tr" opacity="0"><rect x="116" y="124" width="768" height="88" fill="none" stroke="#5ee3a1" stroke-width="6" rx="6"/></g>
<g class="q-m tr" opacity="0">${k.tag(500, 300, '?', { w: 54, bg: '#c2512e', size: 30 })}</g>
<g class="cone tr" opacity="0"><path class="cone-p" d="" fill="#ffd36b" opacity=".28"/></g>
<g class="barrier"><rect x="80" y="196" width="70" height="14" fill="#e2503c"/><rect x="80" y="196" width="14" height="14" fill="#fff"/><rect x="108" y="196" width="14" height="14" fill="#fff"/><path d="M88 210 v20 M142 210 v20" stroke="#555" stroke-width="5"/></g>
${pt('p1', 100, 350)}${pt('p2', 240, 375)}${pt('p3', 780, 375)}${pt('p4', 910, 350)}`, 'bank');
}
const CONE = { p1: 'M100 350 L230 140 L280 360Z', p2: 'M240 375 L180 200 L330 340Z', p3: 'M780 375 L670 340 L820 200Z', p4: 'M910 350 L720 360 L770 140Z' };
export const SHOWS = { p1: ['top', 'l'], p2: ['l'], p3: ['r'], p4: ['top', 'r'] };
export function bankUpdate(svg, s) {
  const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
  for (const part of ['l', 'r', 'top']) svg.querySelector(`.seen-${part}`).style.opacity = seen.has(part) ? 1 : 0;
  svg.querySelector('.q-m').style.opacity = s.tried.length >= 2 ? 1 : 0;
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
<path d="M0 260 H1000 V420 H0Z" fill="url(#${id('grass')})"/><path d="M250 330 Q500 310 750 330 V420 H250Z" fill="url(#${id('water')})"/>
<g transform="translate(0 60) scale(1 .8)">${bridge(id, { tall: 120 })}</g>
<g class="tape tr"><path d="M100 240 L200 250" stroke="#e2503c" stroke-width="10" stroke-dasharray="20 14"/></g>
<g class="detour tr" opacity="0"><path d="M150 380 Q500 440 870 380" stroke="#ffd36b" stroke-width="8" stroke-dasharray="16 12" fill="none"/>${k.tag(500, 395, 'שביל ארוך יותר', { w: 190 })}</g>
<g class="walkers tr">${k.adult(130, 330, .55, { shirt: '#3aa57a' })}${k.kid(170, 330, .45, { shirt: '#e2503c' })}</g>
<g class="unknown tr" opacity="0">${k.tag(500, 120, 'מה מתחת לגשר?', { w: 220, bg: '#c2512e' })}</g>`, 'gate');
}
export function gateUpdate(svg, e) {
  svg.querySelector('.detour').style.opacity = e === 'wait' ? 1 : 0;
  svg.querySelector('.walkers').style.transform = e === 'wait' ? 'translate(700px, 40px)' : e === 'open' ? 'translate(340px, -110px)' : '';
  svg.querySelector('.unknown').style.opacity = e === 'open' ? 1 : 0;
  svg.querySelector('.tape').style.opacity = e === 'open' ? 0 : 1;
}

/** Space console: a shuttle in orbit, the boom with a laser and camera at its end, scanning the heat shield. */
export const TILES = 8;
export function boomScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'מעבורת חלל במסלול. זרוע ארוכה סורקת את מגן החום', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 23)}
${k.earthLimb(id, 500, 1600, 1300)}
<g transform="translate(140 120)">
  <path d="M0 80 Q20 20 120 16 H560 Q640 20 680 80 Q640 140 560 144 H120 Q20 140 0 80Z" fill="#eef1f4"/>
  <path d="M220 144 L420 250 H600 L560 144Z" fill="#eef1f4"/>
  <g class="tiles">${Array.from({ length: TILES }, (_, i) => `<rect class="tile tile-${i} tr" x="${240 + i * 42}" y="${150 + (i % 2) * 4}" width="38" height="${86 - i * 4}" fill="#1a1a1a" stroke="#333"/>`).join('')}</g>
  <rect x="140" y="40" width="300" height="60" fill="#d9dfe3" stroke="#b5bec6"/>
  <g class="arm tr" style="transform-origin:160px 40px"><path d="M160 40 L330 -40 L620 -10" stroke="#f2f4f6" stroke-width="12" fill="none" stroke-linecap="round"/><g transform="translate(620 -10)"><rect x="-16" y="-14" width="40" height="28" rx="5" fill="#ffd36b"/><g class="beam tr" opacity="0"><path d="M20 0 L-200 250 L-60 250Z" fill="#ff5a4a" opacity=".3"/></g></g></g>
</g>
<g class="cmp tr" opacity="0" transform="translate(60 330)"><rect width="300" height="70" rx="12" fill="#07172d" stroke="#4beeff" stroke-opacity=".5"/><text class="cmp-t" x="285" y="44" text-anchor="start" font-size="22" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g>`, 'boom');
}
export function boomUpdate(svg, s) {
  const ang = [0, -8, -16][s.pos];
  svg.querySelector('.arm').style.transform = `rotate(${ang}deg)`;
  svg.querySelector('.beam').style.opacity = s.scanning ? 1 : 0;
  svg.querySelectorAll('.tile').forEach((t, i) => { t.style.fill = s.scanned.includes(i) ? (i === 5 && s.compared ? '#c2512e' : '#2a4a3a') : '#1a1a1a'; });
  const c = svg.querySelector('.cmp');
  c.style.opacity = s.msg ? 1 : 0;
  c.querySelector('.cmp-t').textContent = s.msg || '';
}
