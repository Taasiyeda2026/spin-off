// Illustrations for "בדיקת עמוד חשמל" (a tall pole seen from the sidewalk, from a safe distance).
import * as k from './kit.js';

const FONT = k.FONT;

/** The top of the pole: a cross-arm with three parts, one of them in question (cls .q-part). */
function poleTop(id, x, y, s = 1, o = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-14" y="0" width="28" height="600" fill="#7d6a52"/><rect x="-14" y="0" width="8" height="600" fill="#000" opacity=".15"/>
<rect x="-170" y="30" width="340" height="20" rx="4" fill="#6d7278"/>
${[-130, 0, 130].map((dx, i) => `<g class="part part-${i} ${i === 2 ? 'q-part' : ''}" transform="translate(${dx} 30)"><rect x="-16" y="-70" width="32" height="70" rx="8" fill="${o.fill || '#5a6b7a'}" class="pbody tr"/>${[-56, -40, -24].map(yy => `<ellipse cx="0" cy="${yy}" rx="24" ry="7" fill="#7f9ab0" class="pdisc tr"/>`).join('')}<g class="glint tr" opacity="0"><circle cx="8" cy="-40" r="22" fill="#fff" opacity=".85"/><path d="M8 -80 V0 M-32 -40 H48" stroke="#fff" stroke-width="4" opacity=".8"/></g></g>`).join('')}
<path d="M-400 -40 Q-260 10 -130 -40 M-130 -40 Q0 10 130 -40 M130 -40 Q300 10 420 -30" stroke="#222" stroke-width="3" fill="none"/></g>`;
}

/** Act 1: the street at three times of day. The same part looks dark, then bright. */
export const PARTS = { p2: [570, 60, 120, 130], p0: [310, 60, 120, 130], p1: [440, 60, 120, 130] };
export function streetScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'רחוב עם עמוד חשמל גבוה. מאיה ואבא על המדרכה, במרחק בטוח', `${k.defs(id)}
<rect class="skyr" width="1000" height="520" fill="url(#${id('sky')})"/>
<rect class="dusk tr-slow" width="1000" height="520" fill="#f0a050" opacity="0"/>
<g class="sun-g tr-slow">${k.sun(id, 0, 0, 50)}</g>
${k.building(id, 20, 260, 200, 200, { roof: '#7d8890' })}${k.building(id, 800, 240, 200, 220, { roof: '#7d8890' })}
${poleTop(id, 500, 130)}
<rect y="440" width="1000" height="80" fill="url(#${id('pave')})"/><rect y="470" width="1000" height="50" fill="#5d6166"/>
${k.tree(870, 450, 1.25)}
${k.kid(150, 452, .7, { shirt: '#e2503c', arm: 'point', hair: '#2a1a10' })}${k.adult(210, 452, .62, { shirt: '#3a5a7a' })}
<g class="clock" transform="translate(70 60)"><circle r="40" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="clock-t" y="9" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">8:00</text></g>
<g class="look tr" opacity="0">${k.tag(630, 46, '—', { w: 170, tcls: 'look-t' })}</g>`, 'street');
}
const SUNPOS = [[120, 120], [500, 40], [900, 130]];
export function streetUpdate(svg, s) {
  const [x, y] = SUNPOS[s.t];
  svg.querySelector('.sun-g').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.dusk').style.opacity = s.t === 2 ? .25 : 0;
  svg.querySelector('.clock-t').textContent = ['8:00', '12:00', '17:00'][s.t];
  const q = svg.querySelector('.q-part');
  q.querySelector('.pbody').style.fill = s.t === 0 ? '#1e2630' : s.t === 1 ? '#5a6b7a' : '#9fb4c4';
  q.querySelectorAll('.pdisc').forEach(d => { d.style.fill = s.t === 0 ? '#2c3a48' : s.t === 1 ? '#7f9ab0' : '#d9e8f2'; });
  svg.querySelectorAll('.glint').forEach((g, i) => { g.style.opacity = s.t === 2 && (i === 2 || s.others) ? 1 : 0; });
  const l = svg.querySelector('.look');
  l.style.opacity = s.said ? 1 : 0;
  l.querySelector('.look-t').textContent = s.said || '';
}

/** Act 2: three safe spots on the sidewalk; a camera, and the gallery of what each picture shows. */
export function sidesScene(uid) {
  const id = s => `${uid}-${s}`;
  const thumb = (i) => `<g class="th th-${i} tr" opacity="0" transform="translate(${80 + i * 300} 430)"><rect width="250" height="78" rx="10" fill="#07172d" stroke="#4beeff" stroke-opacity=".5"/><circle cx="222" cy="39" r="20" fill="#ffd36b"/><text x="222" y="49" text-anchor="middle" font-size="26" font-weight="900" fill="#2a1a00" font-family="${FONT}">${i + 1}</text><text class="th-t" x="192" y="48" text-anchor="start" font-size="25" font-weight="800" fill="#fff" font-family="${FONT}">—</text></g>`;
  return k.svg('0 0 1000 520', 'העמוד מלמעלה וממבט צד, ושלוש נקודות על המדרכה', `${k.defs(id)}
${k.sky(id, 1000, 420)}
<g class="view tr">${poleTop(id, 500, 120, .95)}</g>
<g class="branch"><g class="bpos tr">${k.tree(860, 420, 1.35)}</g></g>
<rect y="380" width="1000" height="40" fill="url(#${id('pave')})"/>
${[0, 1, 2].map(i => `<g transform="translate(${200 + i * 300} 400)"><ellipse rx="40" ry="12" fill="#0b1a33" opacity=".6"/><text y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">${i + 1}</text></g>`).join('')}
<g class="me tr">${k.kid(0, 392, .45, { shirt: '#e2503c' })}</g>
<g class="flash tr" opacity="0"><rect width="1000" height="420" fill="#fff"/></g>
<rect y="420" width="1000" height="100" fill="#0b1a33"/>
${[0, 1, 2].map(thumb).join('')}`, 'sides');
}
export const SIDES = ['ענף מסתיר. רואים חזית, אבל לא את החיבור.', 'מהצד. רואים את החיבור, לא את הרכיב.', 'מסנוור. רואים רק צללית.'];
export function sidesUpdate(svg, s) {
  svg.querySelector('.me').style.transform = `translateX(${200 + s.spot * 300}px)`;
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
${k.sky(id, 1000, 420)}<rect y="330" width="1000" height="90" fill="url(#${id('pave')})"/>
${poleTop(id, 760, 90, .7)}
${k.kid(200, 350, .6, { shirt: '#e2503c' })}${k.adult(270, 350, .55, { shirt: '#3a5a7a', arm: 'up' })}
<g class="b-vague tr" opacity="0">${k.tag(420, 110, '״משהו מוזר למעלה״', { w: 260 })}${k.tag(620, 200, 'איזה עמוד? איזה צד?', { w: 250, bg: '#c2512e' })}</g>
<g class="b-full tr" opacity="0">${k.tag(420, 80, 'רחוב הדקל, ליד המתנ״ס', { w: 290 })}${k.tag(420, 130, 'צד המדרכה, 8:00', { w: 220 })}${k.tag(420, 180, 'רכיב ימני, נראה כהה', { w: 240 })}</g>`, 'call');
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
<path d="M0 300 Q500 240 1000 300 V440 H0Z" fill="#4a7a3a"/><path d="M0 300 Q500 240 1000 300" stroke="#5fc4ff" stroke-width="10" opacity=".4"/>
<ellipse class="lake tr" cx="500" cy="330" rx="170" ry="36" fill="#0b2a4a"/>
<path d="M500 0 L500 0" />
<circle cx="500" cy="-80" r="0"/>
<g class="sunray" stroke="#ffd36b" stroke-width="6" stroke-dasharray="14 10" opacity=".8"><path d="M60 60 L500 320"/></g>
<circle cx="60" cy="60" r="30" fill="#fffbe6"/>
<g class="sat tr">${k.satellite(id, 0, 0, .8, { dish: true })}</g>
<path class="los tr" d="" stroke="#4beeff" stroke-width="4" stroke-dasharray="8 8"/>
<g class="frame tr" opacity="0" transform="translate(760 40)"><rect width="200" height="120" rx="10" fill="#07172d" stroke="#4beeff"/><ellipse class="f-lake tr" cx="100" cy="62" rx="70" ry="30" fill="#0b2a4a"/><text x="100" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="${FONT}" class="f-t">—</text></g>`, 'glint');
}
const SATPOS = [[200, 120], [500, 90], [880, 130]];
export function glintUpdate(svg, s) {
  const [x, y] = SATPOS[s.pos];
  svg.querySelector('.sat').style.transform = `translate(${x}px, ${y}px)`;
  svg.querySelector('.los').setAttribute('d', `M${x} ${y + 20} L500 325`);
  const bright = s.pos === 2;
  const shown = s.seen.includes(s.pos);
  svg.querySelector('.f-lake').style.fill = bright ? '#eaf6ff' : '#0b2a4a';
  svg.querySelector('.frame').style.opacity = shown ? 1 : 0;
  svg.querySelector('.f-t').textContent = bright ? 'האגם בוהק' : 'האגם כהה';
}
