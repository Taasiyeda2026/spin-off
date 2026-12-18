// Illustrations for "בדיקת עמוד חשמל" (a tall pole seen from the sidewalk, from a safe distance).
// Painted assets only (challenge/explore/assets/inspect-pole/game/ + shared trees and satellite); SVG is used for
// honest overlays: light, a camera frame, a map of the spots, an observation log, a report card, rays.
import * as k from './kit.js';

const FONT = k.FONT;

const A = n => k.asset('inspect-pole', n);

// Scoped layout for this mission only (the same 75% scene / 25% rail proportions as the master game, inspect-pipe):
// on desktop the space console takes the wide column and the satellite card the narrow one.
const THEME_ID = 'inspect-pole-theme';
const THEME_CSS = `
@media (min-width: 961px) {
  .app.mission-inspect-pole .tx { grid-template-columns: minmax(0, 3fr) minmax(250px, 1fr); justify-content: stretch; align-items: start; gap: 8px 16px; width: 100%; }
  .app.mission-inspect-pole .tx > .tx-view { aspect-ratio: 800 / 300; }
  .app.mission-inspect-pole .tx-console { padding: 10px; }
  .app.mission-inspect-pole .tx-console .sim-view { aspect-ratio: 1000 / 440; max-height: calc(100dvh - 300px); }
  .app.mission-inspect-pole .tx-console .sim-view > svg { width: 100%; height: 100%; display: block; }
}`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-inspect-pole');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

const STREET = (w, h) => k.img(A('street-background'), 0, 0, w, h, { fit: 'slice' });
const txt = (x, y, s, size = 20, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${size}" font-weight="${o.weight || 800}" fill="${o.fill || '#fff'}" font-family="${FONT}" class="${o.cls || ''}">${s}</text>`;

/** Light gradients used on top of the painted parts: the sun and a soft shine on glazed porcelain. */
const lightDefs = id => `<defs>
<radialGradient id="${id('shine')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff8d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient>
<radialGradient id="${id('glare')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffdf0"/><stop offset=".25" stop-color="#fff2b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
</defs>`;

/** The painted pole with three painted insulators on its cross-arm; the right one is in question (.q-part).
 *  x is the pole's centre and y the top of its cross-arm; w is the pole image's width.
 *  o.squeeze < 1 turns the cross-arm away from the viewer (seen along the arm), o.spread places the insulators,
 *  o.shine adds the (hidden) shine layers used by the light act. */
function poleTop(id, x, y, w, o = {}) {
  const sq = o.squeeze ?? 1, spread = (o.spread ?? .33) * sq;
  const armTop = w * 60 / 681;           // the cross-arm starts 60px down in the 681px-wide image
  const h = w * .25, iw = h * k.R['inspect-pole/power-insulator'];
  const xs = [-spread, 0, spread].map(f => f * w);
  const order = sq < 1 ? [2, 1, 0] : [0, 1, 2];   // seen along the arm, the far (right) one is behind its neighbours
  const scale = i => sq < 1 ? [1, .92, .84][2 - i] : 1;
  const wire = sq < 1 ? '' : `<path d="M${x - 520} ${y - h - 30} Q${x + xs[0] - 120} ${y - h * .5} ${x + xs[0]} ${y - h * .86} M${x + xs[0]} ${y - h * .86} Q${x + xs[0] / 2} ${y - h * .6} ${x} ${y - h * .86} M${x} ${y - h * .86} Q${x + xs[2] / 2} ${y - h * .6} ${x + xs[2]} ${y - h * .86} M${x + xs[2]} ${y - h * .86} Q${x + xs[2] + 140} ${y - h * .5} ${x + 540} ${y - h - 20}" stroke="#1d1f22" stroke-width="${Math.max(2, w / 140)}" fill="none"/>`;
  const part = i => {
    const dx = xs[i], s = scale(i), ph = h * s, pw = iw * s;
    return `<g class="part part-${i} ${i === 2 ? 'q-part' : ''}">${k.img(A('power-insulator'), x + dx - pw / 2, y + h * .1 - ph, pw, ph, { cls: 'pbody tr' })}${o.shine ? `<ellipse class="glint tr" opacity="0" cx="${x + dx - pw * .08}" cy="${y - ph * .58}" rx="${pw * .42}" ry="${ph * .4}" fill="url(#${id('shine')})"/>` : ''}</g>`;
  };
  return `<g class="pole"><g transform="translate(${x} 0) scale(${sq} 1) translate(${-x} 0)">${k.img(A('power-pole'), x - w / 2, y - armTop, w, w / k.R['inspect-pole/power-pole'])}</g>
${wire}${order.map(part).join('')}</g>`;
}

/** How the parts look at each time of day. Morning: the sun is low behind the pole, all three are a little dim and
 *  the right one is clearly darker than its neighbours (the real question). Noon: all alike. Evening: the low sun
 *  from the other side makes all three shine at once. */
const LOOK = ['brightness(.32) saturate(.7)', 'none', 'brightness(1.4) saturate(.6)'];
const LOOK_OTHERS = ['brightness(.78)', 'none', 'brightness(1.4) saturate(.6)'];
export const TIMES = ['8:00', '12:00', '17:00'];

/** Act 1: the street at three times of day, and Maya's observation log for the right part. */
export const PARTS = { p2: [570, 60, 120, 130], p0: [310, 60, 120, 130], p1: [440, 60, 120, 130] };
export function streetScene(uid) {
  const id = s => `${uid}-${s}`;
  const row = i => `<g class="lg lg-${i}" transform="translate(0 ${i * 40})"><rect x="-252" y="-27" width="252" height="36" rx="8" fill="#fff" opacity=".07" class="lg-bg"/>${txt(-12, 0, TIMES[i], 23, { anchor: 'start', fill: '#9fdcff' })}${txt(-96, 0, '—', 23, { anchor: 'start', cls: 'lg-t' })}</g>`;
  return k.svg('0 0 1000 520', 'רחוב עם עמוד חשמל גבוה. מאיה ואבא על המדרכה, במרחק בטוח', `${k.defs(id)}${lightDefs(id)}
${STREET(1000, 520)}
<rect class="dusk tr-slow" width="1000" height="520" fill="#f0a050" opacity="0"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 50)}</g>
${k.put('inspect-pole/maya-pointing', 130, 478, 150)}${k.put('inspect-pole/father-standing', 215, 480, 196)}
${poleTop(id, 500, 178, 400, { shine: true })}
<g class="clock" transform="translate(70 60)"><circle r="40" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">8:00</text></g>
<g class="look tr" opacity="0">${k.tag(630, 46, '—', { w: 170, tcls: 'look-t' })}</g>
<g class="log" transform="translate(984 350)"><rect x="-268" y="-40" width="278" height="168" rx="14" fill="#07172d" opacity=".9" stroke="#4beeff" stroke-opacity=".45"/>${txt(-14, -10, 'יומן: הרכיב הימני', 22, { anchor: 'start', fill: '#ffd36b' })}<g transform="translate(-4 30)">${[0, 1, 2].map(row).join('')}</g></g>`, 'street');
}
const SUNPOS = [[330, 170], [560, 40], [790, 120]];
export function streetUpdate(svg, s) {
  const [x, y] = SUNPOS[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.dusk').style.opacity = s.t === 2 ? .25 : 0;
  svg.querySelector('.clock-t').textContent = TIMES[s.t];
  svg.querySelectorAll('.part').forEach(p => { const i = +p.className.baseVal.match(/part-(\d)/)[1]; p.querySelector('.pbody').style.filter = (i === 2 ? LOOK : LOOK_OTHERS)[s.t]; });
  svg.querySelectorAll('.glint').forEach(g => { g.style.opacity = s.t === 2 ? 1 : 0; });
  const l = svg.querySelector('.look');
  l.style.opacity = s.said ? 1 : 0;
  l.querySelector('.look-t').textContent = s.said || '';
  for (let i = 0; i < 3; i++) {
    const r = svg.querySelector(`.lg-${i}`);
    r.querySelector('.lg-t').textContent = s.log[i] || '—';
    r.querySelector('.lg-bg').setAttribute('opacity', i === s.t ? .2 : .07);
  }
}

/** The painted pole seen from the side (90°): the cross-arm end-on, so the three insulators stand one behind the
 *  other and only the nearest shows. Same height and the same arm line as the front view drawn by poleTop(). */
function poleSide(x, y, w) {
  const H = w / k.R['inspect-pole/power-pole'], ws = H * k.R['inspect-pole/power-pole-side'];
  return `<g class="pole pole-side">${k.img(A('power-pole-side'), x - ws / 2, y - w * 60 / 681, ws, H)}</g>`;
}

/** Act 2: what Maya's camera sees from three safe spots, a small map of the spots, and the photos taken.
 *  Spot 1: a branch of the street tree in front of the right part. Spot 2: far along the street, the pole is seen
 *  from the side (power-pole-side): the cross-arm end-on, the right part hidden behind its neighbours. Spot 3: the sun behind the pole, only a silhouette. */
function view(id, i) {
  const bg = k.img(A('street-background'), -420, -150, 1840, 1840 / k.R['inspect-pole/street-background']);
  if (i === 0) return `${bg}${poleTop(id, 500, 190, 500)}<g style="filter:blur(1.5px)">${k.box('shared/tree-01', 560, -250, 760)}</g>`;
  if (i === 1) return `${bg}${poleSide(500, 190, 500)}`;
  return `${bg}<circle cx="640" cy="70" r="230" fill="url(#${id('glare')})"/><g style="filter:brightness(.16) saturate(.3)">${poleTop(id, 500, 190, 500)}</g><rect width="1000" height="400" fill="#fff6c9" opacity=".28"/><circle cx="640" cy="70" r="46" fill="#fffdf0" opacity=".95"/>`;
}
// the map: the pole on the far sidewalk, its cross-arm along the street; spot 1 (right) behind the street tree,
// spot 2 far along the street, spot 3 with the sun behind the pole
const MAPXY = [[196, 74], [30, 28], [92, 74]];
function map() {
  const dot = (i) => `<g class="mp mp-${i}" transform="translate(${MAPXY[i][0]} ${MAPXY[i][1]})"><circle r="12" fill="#0b1a33" stroke="#9fdcff" stroke-width="2" class="mp-c"/>${txt(0, 6, i + 1, 15, { cls: 'mp-t' })}</g>`;
  return `<g class="map" transform="translate(18 218) scale(1.65)"><rect width="230" height="100" rx="12" fill="#07172d" opacity=".88" stroke="#4beeff" stroke-opacity=".45"/>
<rect x="8" y="20" width="214" height="18" fill="#b8b1a2" opacity=".55"/><rect x="8" y="64" width="214" height="25" fill="#b8b1a2" opacity=".55"/><rect x="8" y="40" width="214" height="22" fill="#3a4250"/><path d="M8 51 H222" stroke="#e8e2c8" stroke-width="2" stroke-dasharray="8 8"/>
<path d="M104 28 H136" stroke="#c9a77a" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="28" r="7" fill="#c9a77a" stroke="#4a3220" stroke-width="2"/>${txt(120, 16, 'עמוד', 13, { fill: '#e8e2c8' })}
<circle cx="168" cy="72" r="12" fill="#4f8a3a" opacity=".95"/>${txt(168, 95, 'עץ', 11, {fill:'#fff'})}${txt(120, 56, 'כביש', 12, {fill:'#fff'})}${txt(120, 87, 'מדרכה', 11, {fill:'#fff'})}
<circle cx="150" cy="8" r="9" fill="#ffd36b"/>${[0, 1, 2].map(dot).join('')}</g>`;
}
export function sidesScene(uid) {
  const id = s => `${uid}-${s}`;
  const corners = `<g stroke="#4beeff" stroke-width="4" fill="none" opacity=".8"><path d="M20 50 V20 H50"/><path d="M950 20 H980 V50"/><path d="M20 350 V380 H50"/><path d="M950 380 H980 V350"/></g>`;
  const slot = i => {
    const x = 690 - i * 335;
    return `<g class="th th-${i}" transform="translate(${x} 414)"><rect x="-6" y="-6" width="312" height="136" rx="12" fill="#0b1a33" stroke="#4beeff" stroke-opacity=".35" stroke-dasharray="8 6" class="th-frame"/>
${txt(150, 70, `נקודה ${i + 1}`, 22, { fill: '#9fdcff', cls: 'th-empty' })}
<g class="th-photo tr" opacity="0"><svg x="0" y="0" width="300" height="124" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice"><g>${view(id, i)}</g></svg><rect width="300" height="124" rx="6" fill="none" stroke="#fff" stroke-width="3"/></g>
<g transform="translate(278 22)"><circle r="17" fill="#ffd36b"/>${txt(0, 7, i + 1, 19, { fill: '#2a1a00', weight: 900 })}</g></g>`;
  };
  return k.svg('0 0 1000 560', 'מה רואה המצלמה של מאיה מכל נקודה על המדרכה, ומפה של שלוש הנקודות', `${k.defs(id)}${lightDefs(id)}
<svg x="0" y="0" width="1000" height="400" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice">
${[0, 1, 2].map(i => `<g class="vf vf-${i} tr-fast" opacity="${i ? 0 : 1}">${view(id, i)}</g>`).join('')}
</svg>
${corners}${map()}
<g class="spot-l">${k.tag(120, 52, 'נקודה 1', { w: 150, tcls: 'spot-t' })}</g>
<rect class="flash tr-fast" width="1000" height="400" fill="#fff" opacity="0"/>
<rect y="400" width="1000" height="160" fill="#06142a"/>
${[0, 1, 2].map(slot).join('')}`, 'sides');
}
export const SIDES = ['ענף מסתיר את הרכיב.', 'מהצד הם מסתתרים זה מאחורי זה.', 'נגד השמש: רק צללית.'];
export function sidesUpdate(svg, s) {
  svg.querySelectorAll('.vf').forEach((g, i) => { g.style.opacity = i === s.spot ? 1 : 0; });
  svg.querySelector('.spot-t').textContent = `נקודה ${s.spot + 1}`;
  svg.querySelectorAll('.mp').forEach((g, i) => {
    g.querySelector('.mp-c').setAttribute('fill', i === s.spot ? '#ffd36b' : '#0b1a33');
    g.querySelector('.mp-t').setAttribute('fill', i === s.spot ? '#2a1a00' : '#fff');
  });
  svg.querySelector('.flash').style.opacity = s.flash ? .8 : 0;
  for (let i = 0; i < 3; i++) {
    const t = svg.querySelector(`.th-${i}`), got = s.shots.includes(i);
    t.querySelector('.th-photo').style.opacity = got ? 1 : 0;
    t.querySelector('.th-empty').style.opacity = got ? 0 : 1;
    t.querySelector('.th-frame').setAttribute('stroke-opacity', i === s.spot ? 1 : .35);
  }
}

/** What matters: report something vague now, or describe where, when and from where. */
export function callScene(uid) {
  const id = s => `${uid}-${s}`;
  const bubble = (x, y, w, text, bg, tail) => `<g transform="translate(${x} ${y})"><path d="M${tail} 22 l-14 22 l30 -22z" fill="${bg}"/><rect x="0" y="-26" width="${w}" height="50" rx="22" fill="${bg}"/>${txt(w / 2, 8, text, 23)}</g>`;
  const line = (i, s) => txt(690, 85 + i * 42, s, 29, { anchor: 'start', weight: 700, fill: '#0b1a33' });
  return k.svg('0 0 1000 420', 'מאיה ואבא מדווחים למוקד בטלפון', `${k.defs(id)}
${STREET(1000, 420)}
${poleTop(id, 780, 130, 280)}
${k.put('inspect-pole/maya-pointing', 150, 404, 150)}${k.put('inspect-pole/father-phone', 250, 406, 196)}
<g class="b-vague tr" opacity="0">${bubble(300, 150, 260, '״משהו מוזר למעלה״', '#0b1a33', 20)}${bubble(560, 250, 250, 'איזה עמוד? איזה צד?', '#c2512e', 30)}</g>
<g class="b-full tr" opacity="0"><rect x="292" y="35" width="420" height="205" rx="16" fill="#fffaf0" opacity=".96" stroke="#4beeff" stroke-width="3"/><path d="M292 190 l-50 40 l60 -16z" fill="#fffaf0"/>
${line(0, 'רחוב הדקל, ליד המתנ״ס')}${line(1, 'הרכיב הימני, מצד המדרכה')}${line(2, '8:00: כהה מהשכנים')}${line(3, '17:00: מבריק כמוהם')}
<path d="M712 120 L830 100" stroke="#ffd36b" stroke-width="3" stroke-dasharray="7 6"/><circle cx="872" cy="98" r="46" fill="none" stroke="#ffd36b" stroke-width="5"/></g>`, 'call');
}
export function callUpdate(svg, e) {
  svg.querySelector('.b-vague').style.opacity = e === 'vague' ? 1 : 0;
  svg.querySelector('.b-full').style.opacity = e === 'full' ? 1 : 0;
}

/** Space console: a satellite photographs a lake from three places. The sun's light leaves the water like a mirror;
 *  only a camera inside that reflected light sees the lake shine (sunglint). */
const SUN = [90, 70], LAKE = [500, 330];
const SATPOS = [[270, 96], [500, 96], [800, 140]];   // [800,140] lies on the mirror line of the sun's ray
export function glintScene(uid) {
  const id = s => `${uid}-${s}`;
  const mirror = [2 * LAKE[0] - SUN[0], SUN[1]];
  return k.svg('0 0 1000 440', 'לוויין מצלם אגם מזוויות שונות. אור השמש חוזר מהמים כמו ממראה', `${k.spaceDefs(id)}${lightDefs(id)}
${k.spaceBg(id, 1000, 440, 11)}
${k.box('inspect-pole/lake-terrain', -20, 252, 1040)}
${k.box('inspect-pole/lake-surface', 320, 272, 360)}
<ellipse class="lake-glint tr" opacity="0" cx="${LAKE[0]}" cy="${LAKE[1]}" rx="70" ry="22" fill="url(#${id('shine')})"/>
<circle cx="${SUN[0]}" cy="${SUN[1]}" r="90" fill="url(#${id('glare')})"/><circle cx="${SUN[0]}" cy="${SUN[1]}" r="26" fill="#fffdf0"/>
<path d="M${SUN[0]} ${SUN[1]} L${LAKE[0]} ${LAKE[1]}" stroke="#ffd36b" stroke-width="6" stroke-dasharray="14 10" opacity=".85"/>
<path class="refl tr" opacity="0" d="M${LAKE[0]} ${LAKE[1]} L${mirror[0]} ${mirror[1]}" stroke="#ffd36b" stroke-width="5" stroke-dasharray="14 10"/>
<path class="los tr" d="" stroke="#4beeff" stroke-width="4" stroke-dasharray="8 8"/>
<g class="sat tr">${k.box('shared/satellite', -80, -80 / k.R['shared/satellite'], 160)}</g>
<g class="frame tr" opacity="0" transform="translate(24 286)"><rect width="210" height="138" rx="12" fill="#07172d" stroke="#4beeff" stroke-width="2"/>
<svg x="10" y="10" width="190" height="88" viewBox="380 280 240 100" preserveAspectRatio="xMidYMid slice">${k.box('inspect-pole/lake-surface', 320, 272, 360, { cls: 'f-lake tr' })}<ellipse class="f-glint tr" cx="${LAKE[0]}" cy="${LAKE[1]}" rx="80" ry="30" fill="url(#${id('shine')})"/></svg>
${txt(105, 126, '—', 19, { cls: 'f-t' })}</g>`, 'glint');
}
export function glintUpdate(svg, s) {
  const [x, y] = SATPOS[s.pos];
  svg.querySelector('.sat').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.los').setAttribute('d', `M${x} ${y + 24} L${LAKE[0]} ${LAKE[1]}`);
  const bright = s.pos === 2, shown = s.seen.includes(s.pos);
  svg.querySelector('.refl').style.opacity = s.seen.length ? .8 : 0;
  svg.querySelector('.lake-glint').style.opacity = bright && shown ? 1 : 0;
  svg.querySelector('.f-lake').style.filter = bright ? 'brightness(1.5) saturate(.5)' : 'brightness(.5)';
  svg.querySelector('.f-glint').style.opacity = bright ? 1 : 0;
  svg.querySelector('.frame').style.opacity = shown ? 1 : 0;
  svg.querySelector('.f-t').textContent = bright ? 'תמונה: האגם בוהק' : 'תמונה: האגם כהה';
}
