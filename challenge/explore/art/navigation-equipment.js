// Illustrations for "איתור ציוד" (finding equipment). Semi-realistic SVG, built as markup strings that
// ship with the code. The hall, the shelf row and the station module all draw the same kind of bag,
// so the player meets one visual idea in three places: things that look the same.

/** Slots in the hall scene (bottom-centre of a bag, in viewBox units 1000×640). */
export const HALL = {
  w: 1000, h: 640, bagW: 128,
  slots: {
    r0c0: [460, 150], r0c1: [596, 150], r0c2: [732, 150], r0c3: [868, 150],
    r1c0: [460, 252], r1c1: [596, 252], r1c2: [732, 252], r1c3: [868, 252],
    r2c0: [460, 350], r2c1: [596, 350], r2c2: [732, 350], r2c3: [868, 350],
    b0: [430, 470], b1: [570, 470], b2: [710, 470], b3: [880, 470],
    door: [-120, 560], door2: [-160, 600]
  },
  row2: { x: 388, y: 272, w: 594, h: 86 }
};

/** One navy team duffel, drawn at 200×110 and placed by the caller. */
export function bag(o = {}) {
  const c = o.tone || 'n';
  const body = { n: ['#26386c', '#121c3c'], m: ['#22325f', '#10183a'] }[c] || ['#26386c', '#121c3c'];
  const id = o.uid || 'b';
  return `<g class="bag-art">
<ellipse cx="100" cy="111" rx="92" ry="7" fill="#000" opacity=".28"/>
<defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body[0]}"/><stop offset="1" stop-color="${body[1]}"/></linearGradient></defs>
<path d="M70 28 Q80 -8 97 28" fill="none" stroke="#0c1430" stroke-width="8" stroke-linecap="round"/>
<path d="M103 28 Q120 -8 130 28" fill="none" stroke="#0c1430" stroke-width="8" stroke-linecap="round"/>
<path d="M72 26 Q81 -2 95 26" fill="none" stroke="#3a4f8c" stroke-width="2" stroke-linecap="round" opacity=".8"/>
<path d="M14 42 Q14 22 36 20 H164 Q186 22 186 42 V94 Q186 108 170 108 H30 Q14 108 14 94Z" fill="url(#${id}-g)"/>
<path d="M14 42 Q14 22 36 20 Q46 62 36 108 H30 Q14 108 14 94Z" fill="#0d1532" opacity=".55"/>
<path d="M186 42 Q186 22 164 20 Q154 62 164 108 H170 Q186 108 186 94Z" fill="#0d1532" opacity=".45"/>
<path d="M36 20 H164" stroke="#dfe7f3" stroke-width="2.6"/>
<path d="M36 20 Q46 62 36 108 M164 20 Q154 62 164 108" fill="none" stroke="#dfe7f3" stroke-width="2.2" opacity=".9"/>
<path d="M48 27 H152" stroke="#0a1028" stroke-width="2.5" stroke-dasharray="3 2"/>
<path d="M52 52 Q100 46 148 52" stroke="#fff" stroke-width="5" opacity=".06" fill="none"/>
<circle cx="100" cy="68" r="13" fill="#f29b38"/><path d="M87 68 H113 M100 55 V81 M91 59 Q100 68 91 77 M109 59 Q100 68 109 77" stroke="#7a3a0c" stroke-width="1.4" fill="none"/>
${o.bottle ? `<g class="d-bottle"><rect x="170" y="34" width="20" height="56" rx="7" fill="#35b56a"/><rect x="173" y="26" width="14" height="10" rx="3" fill="#1f7a43"/><rect x="174" y="44" width="4" height="34" rx="2" fill="#fff" opacity=".35"/></g>` : ''}
${o.keychain ? `<g class="d-key"><circle cx="128" cy="30" r="4.5" fill="none" stroke="#cfd6de" stroke-width="2"/><path d="M128 34 v6" stroke="#cfd6de" stroke-width="2"/><rect x="122" y="39" width="12" height="17" rx="4" fill="#3ccf63"/><circle cx="128" cy="46" r="2.2" fill="#1d6b33"/></g>` : ''}
${o.ribbon === 'full' ? `<g class="d-ribbon"><path d="M80 9 l-11 -6 l2 12z M80 9 l11 -6 l-2 12z" fill="#3fd15e"/><circle cx="80" cy="9" r="3.2" fill="#2aa548"/><path d="M79 11 l-4 14 M81 11 l5 13" stroke="#3fd15e" stroke-width="3.2" stroke-linecap="round"/></g>` : ''}
${o.ribbon === 'tip' ? `<g class="d-ribbon d-tip"><path d="M82 31 l-3 12 M86 31 l5 11" stroke="#3fd15e" stroke-width="3.4" stroke-linecap="round"/></g>` : ''}
${o.coat ? coat(o.coat, o.coatLift) : ''}
</g>`;
}

function coat(color, lift) {
  const [a, b] = color === 'olive' ? ['#7c8a4f', '#556035'] : ['#3a64b0', '#22427e'];
  const e = lift ? 9 : 0; // seen from below, the coat's lower edge sits a little higher
  return `<g class="d-coat">
<path d="M22 ${40 - e} Q18 8 52 -6 Q92 -18 134 -6 Q172 6 184 ${36 - e} Q142 ${46 - e} 98 ${38 - e} Q60 ${30 - e} 22 ${40 - e}Z" fill="${a}"/>
<path d="M52 -6 Q62 14 56 ${32 - e} M134 -6 Q124 12 128 ${34 - e}" stroke="${b}" stroke-width="3" fill="none"/>
<path d="M92 -14 Q98 8 96 ${34 - e}" stroke="${b}" stroke-width="2" fill="none" opacity=".7"/>
<path d="M156 2 q16 4 28 20 l2 ${26 - e} q-9 3 -16 -3z" fill="${b}"/>
${color === 'blue' ? `<path d="M160 8 l18 ${30 - e}" stroke="#f1f4fa" stroke-width="2.5"/>` : ''}
<path d="M30 ${34 - e} Q60 ${24 - e} 98 ${32 - e}" stroke="#fff" stroke-width="2" opacity=".15" fill="none"/></g>`;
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
<rect width="1000" height="390" fill="url(#${id('wall')})"/>
<rect y="268" width="1000" height="122" fill="#3a5fae"/><rect y="268" width="1000" height="5" fill="#2a4688"/>
<g stroke="#cbbfa8" stroke-width="1" opacity=".55">${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${20 + i * 20} H1000"/>`).join('')}</g>
<g><rect x="20" y="24" width="300" height="96" rx="4" fill="url(#${id('win')})" stroke="#f7f4ec" stroke-width="6"/><path d="M120 24 V120 M220 24 V120" stroke="#f7f4ec" stroke-width="5"/><path d="M40 110 L90 40 M150 110 L190 50" stroke="#fff" stroke-width="10" opacity=".25"/></g>
<g class="clock"><circle cx="210" cy="190" r="34" fill="#fff" stroke="#2b3443" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${210 + Math.sin(a) * 26} ${190 - Math.cos(a) * 26} L${210 + Math.sin(a) * 30} ${190 - Math.cos(a) * 30}" stroke="#2b3443" stroke-width="2.4"/>`; }).join('')}<path class="clock-h" d="M210 190 L210 172" stroke="#2b3443" stroke-width="4" stroke-linecap="round"/><path class="clock-m" d="M210 190 L210 164" stroke="#d2402f" stroke-width="3" stroke-linecap="round"/><circle cx="210" cy="190" r="3.5" fill="#2b3443"/></g>
<g><rect x="40" y="150" width="110" height="74" rx="4" fill="#fbfbf8" stroke="#c9cdd2" stroke-width="3"/><rect x="74" y="186" width="42" height="28" fill="none" stroke="#d9462e" stroke-width="3"/><path d="M80 224 h30 l-4 28 h-22z" fill="none" stroke="#e3e7ec" stroke-width="2"/><ellipse cx="95" cy="226" rx="17" ry="4" fill="none" stroke="#e8582e" stroke-width="4"/></g>
<rect y="390" width="1000" height="250" fill="url(#${id('floor')})"/>${planks}
<path d="M-40 640 Q150 470 360 640" fill="none" stroke="#f6f1e6" stroke-width="6" opacity=".9"/>
<g opacity=".85"><ellipse cx="110" cy="560" rx="70" ry="10" fill="#000" opacity=".12"/>
  <g transform="translate(70 420)"><circle cx="22" cy="14" r="13" fill="#7a4a2b"/><path d="M6 32 q16 -8 32 0 l4 46 h-40z" fill="#f2f4f7"/><path d="M8 32 l-6 40 M36 32 l8 36" stroke="#e2b48b" stroke-width="7" stroke-linecap="round"/><path d="M8 78 h30 v18 h-30z" fill="#26386c"/><path d="M12 96 v40 M32 96 v40" stroke="#e2b48b" stroke-width="7"/><path d="M6 136 h12 M28 136 h12" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="40" y="34" width="9" height="20" rx="3" fill="#5fb0ea" transform="rotate(-30 44 44)"/></g>
  <g transform="translate(140 430) scale(.9)"><circle cx="22" cy="14" r="13" fill="#3b2a1c"/><path d="M6 32 q16 -8 32 0 l4 46 h-40z" fill="#26386c"/><path d="M8 32 l-6 40 M36 32 l8 36" stroke="#c98f62" stroke-width="7" stroke-linecap="round"/><path d="M8 78 h30 v18 h-30z" fill="#26386c"/><path d="M12 96 v40 M32 96 v40" stroke="#c98f62" stroke-width="7"/><circle cx="-12" cy="140" r="14" fill="#e3742d"/><path d="M-26 140 h28 M-12 126 v28" stroke="#7a3a0c" stroke-width="1.5"/></g></g>
<rect width="1000" height="640" fill="url(#${id('light')})"/>
<g class="shelf">
  <rect x="378" y="40" width="12" height="352" fill="url(#${id('metal')})"/><rect x="980" y="40" width="12" height="352" fill="url(#${id('metal')})"/><rect x="680" y="40" width="9" height="352" fill="url(#${id('metal')})" opacity=".9"/>
  <rect x="390" y="40" width="590" height="312" fill="#d9cfbd" opacity=".35"/>
  ${board(150)}${board(252)}${board(350)}
</g>
<rect class="row2-hl" x="${HALL.row2.x}" y="${HALL.row2.y}" width="${HALL.row2.w}" height="${HALL.row2.h}" rx="12" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="14 8" opacity="0"/>
<g class="bench"><ellipse cx="660" cy="566" rx="330" ry="16" fill="#000" opacity=".18"/>
  <rect x="330" y="470" width="660" height="20" rx="4" fill="url(#${id('wood')})"/><rect x="330" y="488" width="660" height="6" fill="#6e4720" opacity=".55"/>
  <path d="M362 494 v66 M958 494 v66 M660 494 v66" stroke="#59616b" stroke-width="12"/><path d="M362 534 H958" stroke="#59616b" stroke-width="6"/></g>
<g class="ghost" opacity="0"><g style="${place(...HALL.slots.b3, W)}"><path d="M14 42 Q14 22 36 20 H164 Q186 22 186 42 V94 Q186 108 170 108 H30 Q14 108 14 94Z" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="10 6"/></g></g>
<path class="trail" d="" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round" opacity="0"/>
<g class="bags">${bags.map(b => { const [x, y] = HALL.slots[b.slot]; return `<g class="bag-g${b.hidden ? ' is-off' : ''}${b.coatOn ? ' has-coat' : ''}" data-id="${b.id}" style="${place(x, y, W)}">${bag({ ...b, uid: `${uid}-${b.id}` })}</g>`; }).join('')}</g>
<g transform="translate(${HALL.slots.b3[0]} ${HALL.slots.b3[1] - 92})"><g class="ori-tag"><path d="M0 22 l-11 -14 h22z" fill="#3fd15e"/><rect x="-92" y="-40" width="184" height="50" rx="25" fill="#0b1f12" stroke="#3fd15e" stroke-width="3"/><text x="0" y="-6" text-anchor="middle" font-size="27" font-weight="800" fill="#e9fff0" font-family="Heebo, sans-serif">התיק של אורי</text></g></g>
</svg>`;
}

export function hallPlace(slot) { const [x, y] = HALL.slots[slot]; return place(x, y, HALL.bagW).replace(/^transform:/, ''); }

/** Close-up of the bottom shelf row. Two layers: "far" (seen from the door, blurred, no small details)
 *  and "near" (seen through the lens), which has two versions: standing and crouching. */
export const ROW = { w: 1000, h: 430, xs: [150, 390, 630, 870], y: 350, bagW: 220 };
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
<g stroke="#b8ad98" stroke-width="1" opacity=".5">${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${30 + i * 32} H1000"/>`).join('')}</g>
<rect x="0" y="0" width="22" height="430" fill="url(#${id('metal')})"/><rect x="978" y="0" width="22" height="430" fill="url(#${id('metal')})"/>
<rect x="0" y="${ROW.y}" width="1000" height="26" fill="url(#${id('wood')})"/><rect x="0" y="${ROW.y + 26}" width="1000" height="10" fill="#5d3c1c" opacity=".55"/>
<rect x="0" y="${ROW.y + 36}" width="1000" height="60" fill="#3a5fae"/>`;
  return `<svg class="row" viewBox="0 0 1000 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="השורה התחתונה במדף: ארבעה תיקים כחולים">
<defs>
  <linearGradient id="${id('back')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dac6"/><stop offset="1" stop-color="#cbbfa8"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b77d"/><stop offset="1" stop-color="#b8844a"/></linearGradient>
  <linearGradient id="${id('metal')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c97a3"/><stop offset=".5" stop-color="#d6dde4"/><stop offset="1" stop-color="#78838f"/></linearGradient>
  <clipPath id="${id('lens')}"><circle class="lens-clip" cx="500" cy="200" r="120"/></clipPath>
  <filter id="${id('far')}"><feGaussianBlur stdDeviation="3.2"/></filter>
</defs>
<g class="far" filter="url(#${id('far')})">${back}${draw('far')}</g>
<g class="near" clip-path="url(#${id('lens')})" opacity="0"><g class="near-zoom">${back}<g class="v-stand">${draw('stand')}</g><g class="v-crouch">${draw('crouch')}</g></g></g>
<g class="lens-ring" opacity="0"><circle cx="500" cy="200" r="120" fill="none" stroke="#e9f6ff" stroke-width="7"/><circle cx="500" cy="200" r="126" fill="none" stroke="#0b1a33" stroke-width="4" opacity=".7"/><path d="M584 284 l64 64" stroke="#2b3443" stroke-width="20" stroke-linecap="round"/><path d="M584 284 l64 64" stroke="#59616b" stroke-width="12" stroke-linecap="round"/></g>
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
<rect width="1000" height="420" fill="url(#${id('wall')})"/><rect y="250" width="1000" height="170" fill="#3a5fae"/>
<rect x="40" y="338" width="920" height="22" rx="4" fill="url(#${id('wood')})"/><path d="M80 360 v60 M920 360 v60" stroke="#59616b" stroke-width="12"/>
<g class="twins">${twins}</g>
<g class="hero" style="transform:translate(390px, 218px) scale(1.1)">${bag({ uid: `${uid}-hero`, ribbon: 'full' })}
  <g class="bigtag"><path d="M150 34 l22 -18" stroke="#cfd6de" stroke-width="3"/><rect x="150" y="-48" width="150" height="70" rx="10" fill="#fffef6" stroke="#c7b98d" stroke-width="3"/><text x="225" y="-18" text-anchor="middle" font-size="19" font-weight="800" fill="#1d2433" font-family="Heebo, sans-serif">אורי כהן</text><text x="225" y="10" text-anchor="middle" font-size="17" fill="#1d2433" font-family="Heebo, sans-serif">050-0000000</text></g>
</g>
<g class="eyes">${eyes}</g>
<g class="qs" font-family="Heebo, sans-serif" font-weight="900" fill="#d2402f" font-size="56"><text x="190" y="230">?</text><text x="480" y="190">?</text><text x="790" y="236">?</text></g>
</svg>`;
}

/** Space: inside a station module. Walls of white cloth cargo bags, all alike. */
export const MODULE = { cols: [214, 330, 446, 554, 670, 786], rows: [118, 216, 314], w: 100, h: 78, float: [890, 300] };
export function moduleScene(uid, empty) {
  const id = s => `${uid}-${s}`;
  const ctb = (x, y, k) => `<g class="ctb" data-k="${k}" transform="translate(${x - MODULE.w / 2} ${y - MODULE.h / 2})"><rect width="${MODULE.w}" height="${MODULE.h}" rx="10" fill="url(#${id('cloth')})" stroke="#b7ad98" stroke-width="2"/><path d="M8 26 H${MODULE.w - 8} M8 54 H${MODULE.w - 8}" stroke="#c9bfa9" stroke-width="5"/><rect x="${MODULE.w / 2 - 14}" y="${MODULE.h / 2 - 9}" width="28" height="18" rx="3" fill="#f6f1e4" stroke="#c9bfa9"/><path d="M${MODULE.w / 2 - 10} ${MODULE.h / 2 - 3} h20 M${MODULE.w / 2 - 10} ${MODULE.h / 2 + 3} h14" stroke="#b8ae99" stroke-width="2"/></g>`;
  let k = 0;
  const grid = MODULE.rows.map(y => MODULE.cols.map(x => { const key = `${k++}`; return key === empty ? `<g class="ctb-empty" transform="translate(${x - MODULE.w / 2} ${y - MODULE.h / 2})"><rect width="${MODULE.w}" height="${MODULE.h}" rx="10" fill="#0b1426" stroke="#5f7aa3" stroke-width="2.5" stroke-dasharray="8 6"/></g>` : ctb(x, y, key); }).join('')).join('');
  return `<svg class="module" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid meet" role="img" aria-label="בתוך תחנת החלל: קיר של תיקי בד לבנים, כולם נראים אותו דבר">
<defs>
  <linearGradient id="${id('cloth')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ec"/><stop offset="1" stop-color="#ddd3bd"/></linearGradient>
  <radialGradient id="${id('tube')}" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#3a4a66"/><stop offset=".7" stop-color="#1b2638"/><stop offset="1" stop-color="#0c1422"/></radialGradient>
  <linearGradient id="${id('rail')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d1db"/><stop offset="1" stop-color="#7d8896"/></linearGradient>
</defs>
<rect width="1000" height="420" fill="url(#${id('tube')})"/>
<path d="M0 0 L150 60 V370 L0 420Z" fill="#26344d"/><path d="M1000 0 L850 60 V370 L1000 420Z" fill="#22304a"/>
<path d="M0 0 L150 60 H850 L1000 0Z" fill="#2c3b57"/><path d="M0 420 L150 370 H850 L1000 420Z" fill="#1a2539"/>
<g stroke="#4a5b7a" stroke-width="2" opacity=".8">${[30, 70, 110].map(t => `<path d="M${t} ${t * .4} V${420 - t * .33}"/><path d="M${1000 - t} ${t * .4} V${420 - t * .33}"/>`).join('')}</g>
<g fill="#ffd25e" opacity=".9"><rect x="60" y="150" width="14" height="8" rx="2"/><rect x="60" y="170" width="14" height="8" rx="2" fill="#5ee3a1"/><rect x="926" y="200" width="14" height="8" rx="2" fill="#5ee3a1"/></g>
<rect x="160" y="64" width="680" height="300" rx="14" fill="#1d2a42" stroke="#53668a" stroke-width="3"/>
<path d="M160 168 H840 M160 266 H840" stroke="url(#${id('rail')})" stroke-width="6"/>
<rect class="zone" x="${MODULE.cols[3] - 58}" y="${MODULE.rows[1] - 46}" width="${MODULE.cols[5] - MODULE.cols[3] + 116}" height="92" rx="12" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-dasharray="14 8" opacity="0"/>
<g class="ctbs">${grid}</g>
<g class="float" opacity="0" transform="translate(${MODULE.float[0]} ${MODULE.float[1]})"><g class="float-in"><g class="float-bob">${ctb(0, 0, 'f')}</g></g></g>
<g opacity=".5" stroke="#8fa3c4" stroke-width="2" fill="none"><path d="M880 300 q20 -30 0 -60 M120 120 q-16 24 0 48"/></g>
</svg>`;
}
