// Illustrations for "בדיקת עמוד חשמל" (a tall pole seen from the sidewalk, from a safe distance).
import * as k from './kit.js';

const FONT = k.FONT;

const A = n => k.asset('inspect-pole', n);
const STREET = (w, h) => k.img(A('street-background'), 0, 0, w, h, { fit: 'slice' });

/** The painted pole with three painted insulators on its cross-arm; the right one is in question (.q-part).
 *  x is the pole's centre and y the top of its cross-arm; w is the pole image's width. */
function poleTop(x, y, w) {
  const armTop = w * 60 / 681;           // the cross-arm starts 60px down in the 681px-wide image
  const h = w * .25, iw = h * k.R['inspect-pole/power-insulator'];
  const xs = [-.33, 0, .33].map(f => f * w);
  return `<g class="pole">${k.img(A('power-pole'), x - w / 2, y - armTop, w, w / k.R['inspect-pole/power-pole'])}
<path d="M${x - 520} ${y - h - 30} Q${x + xs[0] - 120} ${y - h * .5} ${x + xs[0]} ${y - h * .86} M${x + xs[0]} ${y - h * .86} Q${x + xs[0] / 2} ${y - h * .6} ${x} ${y - h * .86} M${x} ${y - h * .86} Q${x + xs[2] / 2} ${y - h * .6} ${x + xs[2]} ${y - h * .86} M${x + xs[2]} ${y - h * .86} Q${x + xs[2] + 140} ${y - h * .5} ${x + 540} ${y - h - 20}" stroke="#1d1f22" stroke-width="${Math.max(2, w / 140)}" fill="none"/>
${xs.map((dx, i) => `<g class="part part-${i} ${i === 2 ? 'q-part' : ''}">${k.img(A('power-insulator'), x + dx - iw / 2, y + h * .1 - h, iw, h, { cls: 'pbody tr' })}<g class="glint tr" opacity="0"><circle cx="${x + dx + iw * .15}" cy="${y - h * .55}" r="${h * .2}" fill="#fff" opacity=".85"/><path d="M${x + dx + iw * .15} ${y - h * .95} V${y - h * .15} M${x + dx - iw * .45} ${y - h * .55} H${x + dx + iw * .75}" stroke="#fff" stroke-width="4" opacity=".8"/></g></g>`).join('')}</g>`;
}
/** How the parts look at each time of day. Morning: the sun is low behind the pole, all three are a little dim and
 *  the right one is clearly darker than its neighbours (the real question). Noon: all alike. Evening: the low sun
 *  from the other side makes all three shine at once. */
const LOOK = ['brightness(.32) saturate(.7)', 'none', 'brightness(1.55) saturate(.55)'];
const LOOK_OTHERS = ['brightness(.78)', 'none', 'brightness(1.4) saturate(.6)'];

/** Act 1: the street at three times of day. The same part looks dark, then bright. */
export const PARTS = { p2: [570, 60, 120, 130], p0: [310, 60, 120, 130], p1: [440, 60, 120, 130] };
export function streetScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'רחוב עם עמוד חשמל גבוה. מאיה ואבא על המדרכה, במרחק בטוח', `${k.defs(id)}
${STREET(1000, 520)}
<rect class="dusk tr-slow" width="1000" height="520" fill="#f0a050" opacity="0"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 50)}</g>
${k.put('inspect-pole/maya-pointing', 130, 478, 150)}${k.put('inspect-pole/father-standing', 215, 480, 196)}
${poleTop(500, 178, 400)}
<g class="clock" transform="translate(70 60)"><circle r="40" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">8:00</text></g>
<g class="look tr" opacity="0">${k.tag(630, 46, '—', { w: 170, tcls: 'look-t' })}</g>`, 'street');
}
const SUNPOS = [[330, 170], [560, 40], [790, 120]];
export function streetUpdate(svg, s) {
  const [x, y] = SUNPOS[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.dusk').style.opacity = s.t === 2 ? .25 : 0;
  svg.querySelector('.clock-t').textContent = ['8:00', '12:00', '17:00'][s.t];
  svg.querySelectorAll('.part').forEach((p, i) => { p.querySelector('.pbody').style.filter = (i === 2 ? LOOK : LOOK_OTHERS)[s.t]; });
  svg.querySelectorAll('.glint').forEach(g => { g.style.opacity = s.t === 2 ? 1 : 0; });
  const l = svg.querySelector('.look');
  l.style.opacity = s.said ? 1 : 0;
  l.querySelector('.look-t').textContent = s.said || '';
}

/** Act 2: three safe spots on the sidewalk, all far from the pole's foot (x 500); a camera, and the gallery. */
const SPOTX = [150, 300, 860];
export function sidesScene(uid) {
  const id = s => `${uid}-${s}`;
  const thumb = (i) => `<g class="th th-${i} tr" opacity="0" transform="translate(${80 + i * 300} 430)"><rect width="250" height="78" rx="10" fill="#07172d" stroke="#4beeff" stroke-opacity=".5"/><circle cx="222" cy="39" r="20" fill="#ffd36b"/><text x="222" y="49" text-anchor="middle" font-size="26" font-weight="900" fill="#2a1a00" font-family="${FONT}">${i + 1}</text><text class="th-t" x="192" y="48" text-anchor="start" font-size="25" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g>`;
  return k.svg('0 0 1000 520', 'העמוד מלמעלה וממבט צד, ושלוש נקודות על המדרכה', `${k.defs(id)}
${STREET(1000, 420)}
<g class="glare tr" opacity="0">${k.sun(id, 640, 96, 60)}</g>
<g class="view tr">${poleTop(500, 150, 380)}</g>
<rect class="glare tr" width="1000" height="420" fill="#fff6c9" opacity="0" style="mix-blend-mode:screen"/>
<g class="branch"><g class="bpos tr">${k.put('shared/tree-01', 860, 420, 360)}</g></g>
${SPOTX.map((x, i) => `<g transform="translate(${x} 400)"><ellipse rx="40" ry="12" fill="#0b1a33" opacity=".6"/><text y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">${i + 1}</text></g>`).join('')}
<g class="me tr">${k.put('inspect-pole/maya-pointing', 0, 404, 104)}</g>
<g class="flash tr" opacity="0"><rect width="1000" height="420" fill="#fff"/></g>
<rect y="420" width="1000" height="100" fill="#0b1a33"/>
${[0, 1, 2].map(thumb).join('')}`, 'sides');
}
export const SIDES = ['ענף מסתיר את החיבור.', 'בזווית. הרכיבים צפופים.', 'מסנוור. רואים רק צללית.'];
export function sidesUpdate(svg, s) {
  svg.querySelector('.me').style.transform = `translateX(${SPOTX[s.spot]}px)`;
  svg.querySelectorAll('.glare').forEach((g, i) => { g.style.opacity = s.spot === 2 ? (i ? .35 : 1) : 0; });
  svg.querySelector('.view').style.filter = s.spot === 2 ? 'brightness(.3) saturate(.4)' : 'none';
  svg.querySelector('.view').style.transform = `translateX(${(1 - s.spot) * 60}px) scaleX(${s.spot === 1 ? .75 : 1})`;
  svg.querySelector('.view').style.transformOrigin = '500px 300px';
  svg.querySelector('.bpos').style.transform = s.spot === 0 ? 'translate(-300px, -40px)' : s.spot === 1 ? 'translate(60px, 0)' : 'translate(160px, 0)';
  svg.querySelector('.flash').style.opacity = s.flash ? .8 : 0;
  for (let i = 0; i < 3; i++) {
    const t = svg.querySelector(`.th-${i}`);
    t.style.opacity = s.shots.includes(i) ? 1 : 0;
    t.querySelector('.th-t').textContent = SIDES[i].split('.')[0];
  }
}

/** What matters: report something vague now, or describe where, when and from where. */
export function callScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'מאיה ואבא מדווחים למוקד בטלפון', `${k.defs(id)}
${STREET(1000, 420)}
${poleTop(780, 130, 280)}
${k.put('inspect-pole/maya-pointing', 150, 404, 150)}${k.put('inspect-pole/father-phone', 250, 406, 196)}
<g class="b-vague tr" opacity="0">${k.tag(420, 110, '״משהו מוזר למעלה״', { w: 260 })}${k.tag(620, 200, 'איזה עמוד? איזה צד?', { w: 250, bg: '#c2512e' })}</g>
<g class="b-full tr" opacity="0">${k.tag(420, 80, 'רחוב הדקל, ליד המתנ״ס', { w: 290 })}${k.tag(420, 130, 'הרכיב הימני, מצד המדרכה', { w: 300 })}${k.tag(420, 180, 'ב־8:00 כהה מהאחרים', { w: 250 })}${k.tag(420, 230, 'ב־17:00 מבריק כמוהם', { w: 250 })}</g>`, 'call');
}
export function callUpdate(svg, e) {
  svg.querySelector('.b-vague').style.opacity = e === 'vague' ? 1 : 0;
  svg.querySelector('.b-full').style.opacity = e === 'full' ? 1 : 0;
}

/** Space console: a satellite photographs a lake from different angles. The same water looks dark or bright. */
export function glintScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'לוויין מצלם אגם מזוויות שונות', `${k.spaceDefs(id)}
<rect width="1000" height="440" fill="url(#${id('space')})"/>
${k.box('inspect-pole/lake-terrain', -20, 252, 1040)}
${k.box('inspect-pole/lake-surface', 320, 272, 360, { cls: 'lake' })}
<g class="sunray" stroke="#ffd36b" stroke-width="6" stroke-dasharray="14 10" opacity=".8"><path d="M60 60 L500 320"/></g>
<circle cx="60" cy="60" r="30" fill="#fffbe6"/>
<g class="sat tr">${k.box('shared/satellite', -80, -80 / k.R['shared/satellite'], 160)}</g>
<path class="los tr" d="" stroke="#4beeff" stroke-width="4" stroke-dasharray="8 8"/>
<g class="frame tr" opacity="0" transform="translate(760 40)"><rect width="200" height="120" rx="10" fill="#07172d" stroke="#4beeff"/>${k.box('inspect-pole/lake-surface', 24, 20, 152, { cls: 'f-lake tr' })}<text x="100" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="${FONT}" class="f-t">—</text></g>`, 'glint');
}
const SATPOS = [[200, 120], [500, 90], [690, 170]];
export function glintUpdate(svg, s) {
  const [x, y] = SATPOS[s.pos];
  svg.querySelector('.sat').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.los').setAttribute('d', `M${x} ${y + 20} L500 325`);
  const bright = s.pos === 2;
  const shown = s.seen.includes(s.pos);
  svg.querySelector('.f-lake').style.filter = bright ? 'brightness(2.4) saturate(.25)' : 'brightness(.55)';
  svg.querySelector('.frame').style.opacity = shown ? 1 : 0;
  svg.querySelector('.f-t').textContent = bright ? 'האגם בוהק' : 'האגם כהה';
}
