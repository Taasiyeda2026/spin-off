// Illustrations for "איתור ציוד" (finding equipment). Semi-realistic SVG, built as markup strings that
// ship with the code. The hall, the shelf row and the station module all draw the same kind of bag,
// so the player meets one visual idea in three places: things that look the same.
// The bag, its details, the shelves, the bench and the cargo wall are painted (assets/navigation-equipment/game);
// every detail keeps the spot it had in the drawn version, so what can be seen from where is unchanged.
import * as k from './kit.js';
const A = n => k.asset('navigation-equipment', n);
const bench = (x, y, w, h) => k.img(A('sports-bench'), x, y, w, h);

/** Slots in the hall scene (bottom-centre of a bag, in viewBox units 1000×640). */
export const SHELF = { x: 240, y: -45.8, s: .487 };   // the painted shelves: bays and boards fall on the slots
export const HALL = {
  w: 1000, h: 640, bagW: 124,
  slots: {
    r0c0: [380, 150], r0c1: [537, 150], r0c2: [691, 150], r0c3: [848, 150],
    r1c0: [380, 281], r1c1: [537, 281], r1c2: [691, 281], r1c3: [848, 281],
    r2c0: [380, 398], r2c1: [537, 398], r2c2: [691, 398], r2c3: [848, 398],
    b0: [430, 470], b1: [570, 470], b2: [710, 470], b3: [880, 470],
    door: [-120, 560], door2: [-160, 600]
  },
  row2: { x: 300, y: 318, w: 628, h: 92 }
};

/** One navy team duffel, drawn at 200×110 and placed by the caller. */
export function bag(o = {}) {
  // the painted duffel fills the old 200×110 box: body from x 10 to 190, handles above, bottom at 106
  const sc = 180 / 1410;
  const tone = o.tone === 'm' ? ' style="filter:brightness(.88) saturate(1.05)"' : '';
  return `<g class="bag-art">
<ellipse cx="100" cy="109" rx="92" ry="7" fill="#000" opacity=".28"/>
<g${tone}>${k.img(A('navy-sports-bag'), 10 - 140 * sc, -6 - 25 * sc, 1690 * sc, 931 * sc)}</g>
${o.bottle ? `<g class="d-bottle">${k.img(A('green-sports-bottle'), 170, 26, 17.6, 64)}</g>` : ''}
${o.keychain ? `<g class="d-key">${k.img(A('green-keychain'), 128 - 760 * .03, 25 - 11 * .03, 1536 * .03, 1024 * .03)}</g>` : ''}
${o.ribbon === 'full' ? `<g class="d-ribbon">${k.img(A('green-ribbon'), 80 - 768 * .0232, -6 - 27 * .0232, 1536 * .0232, 1024 * .0232)}</g>` : ''}
${o.coat ? coat(o.coat, o.coatLift) : ''}
${o.ribbon === 'tip' ? tip() : ''}
</g>`;
}

// the ends of Ori's ribbon, hanging from the handle below the hem of the coat. Drawn over the coat, so that
// from below (crouching, when the hem rises) the two green tails show clearly under it.
const TAIL = 'M83 50 C 81 60, 77 70, 74 84 M91 50 C 94 60, 98 70, 103 82';
const tip = () => `<g class="d-ribbon d-tip"><path d="${TAIL}" stroke="#1f7a2b" stroke-width="7.5" stroke-linecap="round" fill="none"/><path d="${TAIL}" stroke="#3fc94e" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${TAIL}" stroke="#a8f0a4" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/></g>`;

function coat(color, lift) {
  // a painted coat dropped over the bag; seen from below (crouching) its lower edge sits higher
  const e = lift ? 16 : 0;
  return `<g class="d-coat">${k.img(A(color === 'olive' ? 'coat-olive' : 'coat-blue'), 8, -24 - e, 186, 186 * 575 / 1194)}</g>`;
}

const place = (x, y, w, extra = '') => `transform:translate(${x - w / 2}px, ${y - w * .55}px) scale(${w / 200})`;

/** The hall: shelves above a bench, a clock, the court. `bags`: [{id, slot, ...bag options, hidden}] */
export function hallScene(uid, bags) {
  const id = s => `${uid}-${s}`;
  const W = HALL.bagW;
  const planks = Array.from({ length: 9 }, (_, i) => { const y = 392 + i * i * 3.4 + i * 10; return `<path d="M0 ${y.toFixed(0)} H1000" stroke="#a8743f" stroke-width="${1 + i * .15}" opacity=".45"/>`; }).join('');
  const board = y => `<rect x="384" y="${y}" width="602" height="12" rx="2" fill="url(#${id('wood')})"/><rect x="384" y="${y + 12}" width="602" height="4" fill="#5d3c1c" opacity=".5"/>`;
  return `<svg class="hall" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="אולם כדורסל: מדפים עם תיקים כחולים וספסל">
<defs>
  <linearGradient id="${id('wall')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe8da"/><stop offset="1" stop-color="#ddd3c0"/></linearGradient>
  <linearGradient id="${id('floor')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8a263"/><stop offset="1" stop-color="#b9813f"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b77d"/><stop offset="1" stop-color="#b8844a"/></linearGradient>
  <linearGradient id="${id('metal')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c97a3"/><stop offset=".5" stop-color="#d6dde4"/><stop offset="1" stop-color="#78838f"/></linearGradient>
  <linearGradient id="${id('win')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9fb"/><stop offset="1" stop-color="#9fcbe8"/></linearGradient>
  <radialGradient id="${id('light')}" cx=".2" cy="0" r=".9"><stop offset="0" stop-color="#fff8e6" stop-opacity=".55"/><stop offset="1" stop-color="#fff8e6" stop-opacity="0"/></radialGradient>
</defs>
${k.img(A('sports-hall-background'), 0, 0, 1000, 640, { fit: 'slice' })}
<g class="clock"><circle cx="222" cy="290" r="34" fill="#fff" stroke="#2b3443" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${222 + Math.sin(a) * 26} ${290 - Math.cos(a) * 26} L${222 + Math.sin(a) * 30} ${290 - Math.cos(a) * 30}" stroke="#2b3443" stroke-width="2.4"/>`; }).join('')}<path class="clock-h" d="M222 290 L222 272" stroke="#2b3443" stroke-width="4" stroke-linecap="round"/><path class="clock-m" d="M222 290 L222 264" stroke="#d2402f" stroke-width="3" stroke-linecap="round"/><circle cx="222" cy="290" r="3.5" fill="#2b3443"/></g>
<g><ellipse cx="96" cy="600" rx="34" ry="7" fill="#000" opacity=".2"/>${k.put('shared/boy-01', 92, 604, 206)}<ellipse cx="176" cy="586" rx="30" ry="6" fill="#000" opacity=".2"/>${k.put('shared/girl-02', 172, 590, 192)}</g>
<g class="shelf"><ellipse cx="${SHELF.x + 768 * SHELF.s}" cy="442" rx="380" ry="12" fill="#000" opacity=".18"/>${k.img(A('equipment-shelves'), SHELF.x, SHELF.y, 1536 * SHELF.s, 1024 * SHELF.s)}</g>
<rect class="row2-hl" x="${HALL.row2.x}" y="${HALL.row2.y}" width="${HALL.row2.w}" height="${HALL.row2.h}" rx="12" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="14 8" opacity="0"/>
<g class="bench"><ellipse cx="660" cy="566" rx="330" ry="16" fill="#000" opacity=".18"/>${bench(330, 466, 660, 94)}</g>
<g class="ghost" opacity="0"><g style="${place(...HALL.slots.b3, W)}"><path d="M14 42 Q14 22 36 20 H164 Q186 22 186 42 V94 Q186 108 170 108 H30 Q14 108 14 94Z" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="10 6"/></g></g>
<path class="trail" d="" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round" opacity="0"/>
<g class="bags">${bags.map(b => { const [x, y] = HALL.slots[b.slot]; return `<g class="bag-g${b.hidden ? ' is-off' : ''}${b.coatOn ? ' has-coat' : ''}" data-id="${b.id}" style="${place(x, y, W)}">${bag({ ...b, uid: `${uid}-${b.id}` })}</g>`; }).join('')}</g>
<g transform="translate(${HALL.slots.b3[0]} ${HALL.slots.b3[1] - 92})"><g class="ori-tag"><path d="M0 22 l-11 -14 h22z" fill="#3fd15e"/><rect x="-92" y="-40" width="184" height="50" rx="25" fill="#0b1f12" stroke="#3fd15e" stroke-width="3"/><text x="0" y="-6" text-anchor="middle" font-size="27" font-weight="800" fill="#e9fff0" font-family="Heebo, sans-serif">התיק של אורי</text></g></g>
</svg>`;
}

export function hallPlace(slot) { const [x, y] = HALL.slots[slot]; return place(x, y, HALL.bagW).replace(/^transform:/, ''); }

/** Close-up of the bottom shelf row. Two layers: "far" (seen from the door, blurred, no small details)
 *  and "near" (seen through the lens), which has two versions: standing and crouching. */
export const ROW = { w: 1000, h: 430, xs: [150, 393, 633, 875], y: 350, bagW: 196 };
const ROWSHELF = { x: -67, y: 350 - 912 * .755, s: .755 };   // the bottom row of the painted shelves, close up
export function shelfRow(uid, bags) {
  const id = s => `${uid}-${s}`;
  const draw = mode => bags.map((b, i) => {
    const x = ROW.xs[i], w = ROW.bagW;
    const o = { ...b, uid: `${uid}-${mode}-${b.id}` };
    if (mode === 'far') { o.keychain = false; o.ribbon = false; }
    if (mode === 'stand' && b.ribbon === 'tip') o.ribbon = false;
    if (mode === 'crouch' && b.coat) o.coatLift = true;
    return `<g style="${`transform:translate(${x - w / 2}px, ${ROW.y - w * .55}px) scale(${w / 200})`}">${bag(o)}</g>`;
  }).join('');
  const back = `<rect width="1000" height="430" fill="url(#${id('back')})"/>
<rect x="0" y="${ROW.y + 20}" width="1000" height="80" fill="#3a5fae"/>
${k.img(A('equipment-shelves'), ROWSHELF.x, ROWSHELF.y, 1536 * ROWSHELF.s, 1024 * ROWSHELF.s)}`;
  return `<svg class="row" viewBox="0 0 1000 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="השורה התחתונה במדף: ארבעה תיקים כחולים">
<defs>
  <linearGradient id="${id('back')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dac6"/><stop offset="1" stop-color="#cbbfa8"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b77d"/><stop offset="1" stop-color="#b8844a"/></linearGradient>
  <linearGradient id="${id('metal')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c97a3"/><stop offset=".5" stop-color="#d6dde4"/><stop offset="1" stop-color="#78838f"/></linearGradient>
  <clipPath id="${id('lens')}"><circle class="lens-clip" cx="500" cy="200" r="120"/></clipPath>
  <filter id="${id('far')}"><feGaussianBlur stdDeviation="3.2"/></filter>
</defs>
<g class="far" filter="url(#${id('far')})">${back}${draw('far')}</g>
<g class="near" clip-path="url(#${id('lens')})" opacity="0"><g class="near-zoom"><g class="v-stand">${back}${draw('stand')}</g><g class="v-crouch"><g transform="translate(0 -26)">${back}${draw('crouch')}</g></g></g></g>
<g class="lens-ring" opacity="0"><circle cx="500" cy="200" r="120" fill="none" stroke="#e9f6ff" stroke-width="7"/><circle cx="500" cy="200" r="126" fill="none" stroke="#0b1a33" stroke-width="4" opacity=".7"/><path d="M584 284 l64 64" stroke="#2b3443" stroke-width="20" stroke-linecap="round"/><path d="M584 284 l64 64" stroke="#59616b" stroke-width="12" stroke-linecap="round"/></g>
<g class="v-crouch">${k.tag(500, 34, 'מבט מלמטה', { w: 170, size: 22, bg: '#0b1a33' })}</g>
</svg>`;
}

/** "מה חשוב?" — a bag on the bench under many eyes, or lost in a row of twins. */
export function tagScene(uid) {
  const id = s => `${uid}-${s}`;
  const twins = [120, 300, 680, 860].map(x => `<g class="twin" style="transform:translate(${x - 80}px, 250px) scale(.8)">${bag({ uid: `${uid}-t${x}` })}</g>`).join('');
  const eyes = [[110, 90], [250, 60], [760, 70], [890, 110], [180, 170], [830, 190]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="eye"><ellipse rx="26" ry="16" fill="#fff" stroke="#16223f" stroke-width="3"/><circle r="8" fill="#16223f"/><circle cx="3" cy="-3" r="2.5" fill="#fff"/></g></g>`).join('');
  return `<svg class="tagscene" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid meet" role="img" aria-label="התיק של אורי על הספסל">
<defs><linearGradient id="${id('wall')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe8da"/><stop offset="1" stop-color="#d7ccb6"/></linearGradient>
<linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b77d"/><stop offset="1" stop-color="#b8844a"/></linearGradient></defs>
${k.img(A('sports-hall-background'), 0, -110, 1000, 640, { fit: 'slice', style: 'filter:blur(2px)' })}
<ellipse cx="500" cy="420" rx="470" ry="18" fill="#000" opacity=".2"/>${bench(40, 334, 920, 131)}
<g class="twins">${twins}</g>
<g class="hero" style="transform:translate(390px, 218px) scale(1.1)">${bag({ uid: `${uid}-hero`, ribbon: 'full' })}
  <g class="bigtag"><path d="M150 34 l22 -18" stroke="#cfd6de" stroke-width="3"/><rect x="150" y="-48" width="150" height="70" rx="10" fill="#fffef6" stroke="#c7b98d" stroke-width="3"/><text x="225" y="-18" text-anchor="middle" font-size="19" font-weight="800" fill="#1d2433" font-family="Heebo, sans-serif">אורי כהן</text><text x="225" y="10" text-anchor="middle" font-size="17" fill="#1d2433" font-family="Heebo, sans-serif">050-0000000</text></g>
</g>
<g class="eyes">${eyes}</g>
<g class="qs" font-family="Heebo, sans-serif" font-weight="900" fill="#d2402f" font-size="56"><text x="190" y="230">?</text><text x="480" y="190">?</text><text x="790" y="236">?</text></g>
<g class="small-coat" opacity="0" style="transition:opacity .6s 1.1s">${k.img(A('coat-olive'), 420 + 8 * .8, 250 - 24 * .8, 186 * .8, 186 * 575 / 1194 * .8)}</g>
<g class="small-say" opacity="0" style="transition:opacity .5s 1.6s">${k.tag(500, 150, 'איפה הסרט?', { w: 190, size: 24, bg: '#c2512e' })}</g>
</svg>`;
}
/** The third option of "מה חשוב?": a small mark. The bag joins its twins, and a coat lands on it. */
export function tagUpdate(svg, e) {
  const small = e === 'small';
  svg.querySelectorAll('.twin').forEach(t => { t.style.opacity = small ? 1 : ''; });
  svg.querySelector('.hero').style.transform = small ? 'translate(420px, 250px) scale(.8)' : 'translate(390px, 218px) scale(1.1)';
  svg.querySelector('.small-coat').setAttribute('opacity', small ? 1 : 0);
  svg.querySelector('.small-say').setAttribute('opacity', small ? 1 : 0);
}

/** Space: inside a station module. Walls of white cloth cargo bags, all alike. */
export const MODULE = { cols: [238, 344, 449, 554, 660, 767], rows: [97, 197, 298], w: 98, h: 84, float: [905, 320] };   // the cells of the painted cargo wall
export function moduleScene(uid, empty) {
  const id = s => `${uid}-${s}`;
  const ctb = (x, y, key) => `<g class="ctb" data-k="${key}" transform="translate(${x - MODULE.w / 2} ${y - MODULE.h / 2})"><rect class="ctb-edge" width="${MODULE.w}" height="${MODULE.h}" rx="10" fill="none" stroke="none"/>${k.img(A('space-cargo-bag'), 0, 0, MODULE.w, MODULE.h)}</g>`;
  let n = 0;
  const grid = MODULE.rows.map(y => MODULE.cols.map(x => { const key = `${n++}`; return key === empty ? `<g class="ctb-empty" transform="translate(${x - MODULE.w / 2} ${y - MODULE.h / 2})"><rect width="${MODULE.w}" height="${MODULE.h}" rx="10" fill="#0b1426" stroke="#5f7aa3" stroke-width="2.5" stroke-dasharray="8 6"/></g>` : ctb(x, y, key); }).join('')).join('');
  return `<svg class="module" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid meet" role="img" aria-label="בתוך תחנת החלל: קיר של תיקי בד לבנים, כולם נראים אותו דבר">
<defs>
  <linearGradient id="${id('cloth')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ec"/><stop offset="1" stop-color="#ddd3bd"/></linearGradient>
  <radialGradient id="${id('tube')}" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#3a4a66"/><stop offset=".7" stop-color="#1b2638"/><stop offset="1" stop-color="#0c1422"/></radialGradient>
  <linearGradient id="${id('rail')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d1db"/><stop offset="1" stop-color="#7d8896"/></linearGradient>
</defs>
${k.img(A('space-cargo-wall'), 0, 0, 1000, 420)}
<rect class="zone" x="${MODULE.cols[3] - 58}" y="${MODULE.rows[1] - 46}" width="${MODULE.cols[5] - MODULE.cols[3] + 116}" height="92" rx="12" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="14 8" opacity="0"/>
<g class="ctbs">${grid}</g>
<g class="float" opacity="0" transform="translate(${MODULE.float[0]} ${MODULE.float[1]})"><g class="float-in"><g class="float-bob">${ctb(0, 0, 'f')}</g></g></g>
<g opacity=".5" stroke="#8fa3c4" stroke-width="2" fill="none"><path d="M880 300 q20 -30 0 -60 M120 120 q-16 24 0 48"/></g>
</svg>`;
}
