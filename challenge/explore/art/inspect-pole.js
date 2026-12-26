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

/** Act 1: the street at three times of day. The log keeps how the right part looked each time, as a small picture. */
export function streetScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const row = i => `<g class="lg lg-${i}" transform="translate(0 ${i * 58})"><rect x="14" y="0" width="232" height="52" rx="12" fill="#fff" opacity=".08" class="lg-bg"/><text x="226" y="34" text-anchor="start" font-size="24" font-weight="700" fill="#eaf6ff">${TIMES[i]}</text>
<g class="lg-p tr" opacity="0"><rect x="34" y="4" width="64" height="44" rx="8" fill="#cfe3f1"/><svg x="34" y="4" width="64" height="44" viewBox="0 0 64 44">${k.img(A('power-insulator'), 12, -6, 40, 60, { style: `filter:${LOOK[i]}` })}${i === 2 ? `<ellipse cx="29" cy="20" rx="16" ry="18" fill="url(#${id('shine')})"/>` : ''}</svg></g></g>`;
  return k.svg('0 0 1000 608', t.alt.street || '', `${k.defs(id)}${lightDefs(id)}
${STREET(1000, 608)}
<rect class="dusk tr-slow" width="1000" height="608" fill="#f0a050" opacity="0"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 50)}</g>
${k.put('inspect-pole/maya-pointing', 130, 566, 170)}${k.put('inspect-pole/father-standing', 226, 570, 224)}
${poleTop(id, 470, 226, 440, { shine: true })}
<g class="clock" transform="translate(76 76)"><circle r="46" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="25" font-weight="700" fill="#fff">8:00</text></g>
<g class="log" transform="translate(716 340)"><rect width="260" height="236" rx="18" fill="#07172d" opacity=".93" stroke="#4beeff" stroke-opacity=".45"/><text x="130" y="38" text-anchor="middle" font-size="24" font-weight="700" fill="#ffd36b">${t.labels.part}</text><g transform="translate(0 54)">${[0, 1, 2].map(row).join('')}</g></g>`, 'street');
}
const SUNPOS = [[330, 170], [560, 46], [830, 130]];
export function streetUpdate(svg, s) {
  const [x, y] = SUNPOS[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.dusk').style.opacity = s.t === 2 ? .25 : 0;
  svg.querySelector('.clock-t').textContent = TIMES[s.t];
  svg.querySelectorAll('.part').forEach(p => { const i = +p.className.baseVal.match(/part-(\d)/)[1]; p.querySelector('.pbody').style.filter = (i === 2 ? LOOK : LOOK_OTHERS)[s.t]; });
  svg.querySelectorAll('.glint').forEach(g => { g.style.opacity = s.t === 2 ? 1 : 0; });
  for (let i = 0; i < 3; i++) {
    svg.querySelector(`.lg-${i} .lg-p`).style.opacity = s.log.includes(i) ? 1 : 0;
    svg.querySelector(`.lg-${i} .lg-bg`).setAttribute('opacity', i === s.t ? .24 : .08);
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
  // before the first picture: the whole street from the safe sidewalk, too far to see the parts
  if (i < 0) return `${k.img(A('street-background'), 0, -110, 1000, 1000 / k.R['inspect-pole/street-background'])}${poleTop(id, 610, 90, 118)}${k.put('inspect-pole/father-standing', 880, 432, 210)}${k.put('inspect-pole/maya-pointing', 800, 430, 160)}`;
  if (i === 0) return `${bg}${poleTop(id, 500, 190, 500)}<g style="filter:blur(1.5px)">${k.box('shared/tree-01', 560, -250, 760)}</g>`;
  if (i === 1) return `${bg}${poleSide(500, 190, 500)}`;
  return `${bg}<circle cx="640" cy="70" r="230" fill="url(#${id('glare')})"/><g style="filter:brightness(.16) saturate(.3)">${poleTop(id, 500, 190, 500)}</g><rect width="1000" height="400" fill="#fff6c9" opacity=".28"/><circle cx="640" cy="70" r="46" fill="#fffdf0" opacity=".95"/>`;
}
// the map: the pole on the far sidewalk, its cross-arm along the street; spot 1 (right) behind the street tree,
// spot 2 far along the street, spot 3 with the sun behind the pole. Symbols only: pole, tree, road, sun
const MAPXY = [[196, 76], [30, 28], [92, 76]], MAP = { x: 18, y: 246, s: 1.75 };
/** the three places to stand, as they lie on the map (scene units) */
export const SPOTS = Object.fromEntries(MAPXY.map(([x, y], i) => [`s${i + 1}`, [MAP.x + x * MAP.s - 32, MAP.y + y * MAP.s - 32, 64, 64]]));
function map() {
  const dot = (i) => `<g class="mp mp-${i}" transform="translate(${MAPXY[i][0]} ${MAPXY[i][1]})"><circle r="13" fill="#0b1a33" stroke="#9fdcff" stroke-width="2" class="mp-c"/><text class="mp-t" y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${i + 1}</text></g>`;
  return `<g class="map" transform="translate(${MAP.x} ${MAP.y}) scale(${MAP.s})"><rect width="230" height="104" rx="12" fill="#07172d" opacity=".92" stroke="#4beeff" stroke-opacity=".45"/>
<rect x="8" y="19" width="214" height="19" fill="#b8b1a2" opacity=".6"/><rect x="8" y="64" width="214" height="27" fill="#b8b1a2" opacity=".6"/><rect x="8" y="40" width="214" height="22" fill="#3a4250"/><path d="M8 51 H222" stroke="#e8e2c8" stroke-width="2" stroke-dasharray="8 8"/>
<path d="M104 28 H136" stroke="#7a4f2a" stroke-width="5" stroke-linecap="round"/><g fill="#f4f7fa" stroke="#4a3220" stroke-width="1.5"><circle cx="108" cy="28" r="4"/><circle cx="120" cy="28" r="4"/><circle cx="132" cy="28" r="4"/></g>
<g fill="#4f8a3a"><circle cx="166" cy="70" r="9"/><circle cx="174" cy="64" r="8"/><circle cx="176" cy="74" r="8"/></g>
<g stroke="#ffd36b" stroke-width="2.4" stroke-linecap="round"><circle cx="146" cy="9" r="5" fill="#ffd36b"/></g>${[0, 1, 2].map(dot).join('')}</g>`;
}
export function sidesScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const H = 440;   // the camera's picture above, the photos taken below it
  const corners = `<g class="corners tr" stroke="#fff" stroke-width="5" fill="none" opacity="0"><path d="M24 58 V24 H58"/><path d="M942 24 H976 V58"/><path d="M942 ${H - 24} H976 V${H - 58}"/></g>`;
  const slot = i => `<g class="th th-${i}" transform="translate(${686 - i * 330} 458)"><rect width="292" height="124" rx="12" fill="#0b1a33" stroke="#4beeff" stroke-width="2" stroke-dasharray="8 6" class="th-frame"/>
<g class="th-photo tr" opacity="0"><svg width="292" height="124" viewBox="0 0 1000 ${H}" preserveAspectRatio="xMidYMid slice"><g>${view(id, i)}</g></svg><rect width="292" height="124" rx="4" fill="none" stroke="#fff" stroke-width="5"/></g>
<g transform="translate(262 28)"><circle r="19" fill="#ffd36b"/><text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#2a1a00">${i + 1}</text></g></g>`;
  return k.svg('0 0 1000 608', t.alt.sides || '', `${k.defs(id)}${lightDefs(id)}
<rect width="1000" height="608" fill="#06142a"/>
<svg x="0" y="0" width="1000" height="${H}" viewBox="0 0 1000 ${H}" preserveAspectRatio="xMidYMid slice">
${[-1, 0, 1, 2].map(i => `<g class="vf vf-${i + 1} tr-fast" opacity="${i < 0 ? 1 : 0}">${view(id, i)}</g>`).join('')}
</svg>
${corners}${map()}
<rect class="flash tr-fast" width="1000" height="${H}" fill="#fff" opacity="0"/>
${[0, 1, 2].map(slot).join('')}`, 'sides');
}
export function sidesUpdate(svg, s) {
  svg.querySelectorAll('.vf').forEach((g, i) => { g.style.opacity = i - 1 === s.spot ? 1 : 0; });
  svg.querySelector('.corners').style.opacity = s.spot < 0 ? 0 : .9;
  svg.querySelectorAll('.mp').forEach((g, i) => {
    g.querySelector('.mp-c').setAttribute('fill', i === s.spot ? '#ffd36b' : '#0b1a33');
    g.querySelector('.mp-t').setAttribute('fill', i === s.spot ? '#2a1a00' : '#fff');
  });
  svg.querySelector('.flash').style.opacity = s.flash ? .8 : 0;
  for (let i = 0; i < 3; i++) svg.querySelector(`.th-${i} .th-photo`).style.opacity = s.shots.includes(i) ? 1 : 0;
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

/** Space: a satellite photographs a lake from two places. The sun's light leaves the water like a mirror; only a camera
 *  inside that reflected light sees the lake shine (sunglint). The water itself is the same in both pictures. */
const SUN = [90, 84], LAKE = [500, 466], K = .7;
const MIRROR = [LAKE[0] + (LAKE[0] - SUN[0]) * K, LAKE[1] - (LAKE[1] - SUN[1]) * K];   // on the way the light goes back up
const SATPOS = [[330, 120], MIRROR];
export function glintScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const lake = k.box('inspect-pole/lake-surface', 320, 408, 360);
  const photo = (i, x) => `<g class="ph ph-${i} tr" opacity="0" transform="translate(${x} 412)"><rect width="246" height="168" rx="10" fill="#fff"/><svg x="8" y="8" width="230" height="152" viewBox="345 386 310 205" preserveAspectRatio="xMidYMid slice"><rect x="300" y="380" width="400" height="220" fill="#0a1530"/>${k.box('inspect-pole/lake-terrain', -20, 388, 1040)}<g style="filter:${i ? 'brightness(1.5) saturate(.5)' : 'brightness(.5)'}">${lake}</g>${i ? `<ellipse cx="${LAKE[0]}" cy="${LAKE[1]}" rx="110" ry="40" fill="url(#${id('shine')})"/>` : ''}</svg>
<g transform="translate(216 30)"><circle r="19" fill="#ffd36b"/><text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#2a1a00">${i + 1}</text></g></g>`;
  const ray = (a, b) => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#ffd36b" stroke-width="7" stroke-dasharray="16 10"/>`;
  return k.svg('0 0 1000 608', t.alt.glint || '', `${k.spaceDefs(id)}${lightDefs(id)}
${k.spaceBg(id, 1000, 608, 11)}
${k.box('inspect-pole/lake-terrain', -20, 388, 1040)}
<g class="lake">${lake}</g>
<ellipse class="lake-glint tr" opacity="0" cx="${LAKE[0]}" cy="${LAKE[1]}" rx="100" ry="30" fill="url(#${id('shine')})"/>
<circle cx="${SUN[0]}" cy="${SUN[1]}" r="100" fill="url(#${id('glare')})"/><circle cx="${SUN[0]}" cy="${SUN[1]}" r="30" fill="#fffdf0"/>
<g class="rays tr" opacity="0">${ray(SUN, LAKE)}${ray(LAKE, MIRROR)}</g>
<path class="los tr" d="" stroke="#4beeff" stroke-width="4" stroke-dasharray="4 9"/>
<g class="sat tr-slow">${k.box('shared/satellite', -92, -92 / k.R['shared/satellite'], 184)}</g>
${photo(0, 26)}${photo(1, 728)}`, 'glint');
}
export function glintUpdate(svg, s) {
  const [x, y] = SATPOS[s.pos];
  svg.querySelector('.sat').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.los').setAttribute('d', `M${x} ${y + 40} L${LAKE[0]} ${LAKE[1]}`);
  svg.querySelector('.los').style.opacity = s.why || s.moving ? 0 : .9;
  svg.querySelector('.rays').style.opacity = s.why ? 1 : 0;       // the light's way is the explanation, so it comes after the answer
  svg.querySelector('.lake').style.filter = s.pos ? 'brightness(1.25) saturate(.7)' : 'brightness(.55)';
  svg.querySelector('.lake-glint').style.opacity = s.pos && !s.moving ? 1 : 0;
  for (const i of [0, 1]) svg.querySelector(`.ph-${i}`).style.opacity = s.shots > i ? 1 : 0;
}
