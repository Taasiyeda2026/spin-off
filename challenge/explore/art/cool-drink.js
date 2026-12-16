// Illustrations for "שתייה בטיול" (a drink on a hike). Semi-realistic SVG markup that ships with the code.
// The same two bottles appear in every scene: A (darker, from the side pocket) and B (clear, from inside).

function bottle(id, o) {
  // o: { tint: 'dark'|'light', level: 0..1, x, y, s }
  const tint = o.tint === 'dark' ? ['#2c4a66', '#13263a'] : ['#e6f5fb', '#a9d0e4'];
  const top = 60 + (1 - o.level) * 150;
  return `<g class="bottle bottle-${id}" transform="translate(${o.x} ${o.y}) scale(${o.s || 1})">
<ellipse cx="45" cy="232" rx="52" ry="9" fill="#000" opacity=".25"/>
<defs><linearGradient id="${id}-pl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tint[1]}" stop-opacity=".95"/><stop offset=".45" stop-color="${tint[0]}" stop-opacity="${o.tint === 'dark' ? .8 : .5}"/><stop offset="1" stop-color="${tint[1]}" stop-opacity=".95"/></linearGradient>
<linearGradient id="${id}-w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4f9fd6" stop-opacity=".75"/><stop offset=".5" stop-color="#9fd6f5" stop-opacity=".55"/><stop offset="1" stop-color="#3d86c0" stop-opacity=".8"/></linearGradient>
<clipPath id="${id}-c"><path d="M14 64 Q14 44 30 40 H60 Q76 44 76 64 V214 Q76 230 60 230 H30 Q14 230 14 214Z"/></clipPath></defs>
<rect x="24" y="4" width="42" height="26" rx="6" fill="#2a6fd0"/><rect x="24" y="4" width="42" height="7" rx="3" fill="#5a9bf0"/><rect x="30" y="28" width="30" height="14" rx="3" fill="#1d58a8"/>
<g clip-path="url(#${id}-c)"><rect x="0" y="0" width="90" height="240" fill="url(#${id}-pl)"/><rect class="water" x="0" y="${top}" width="90" height="240" fill="url(#${id}-w)"/><path d="M0 ${top} Q22 ${top - 6} 45 ${top} T90 ${top}" stroke="#e6f6ff" stroke-width="3" fill="none" opacity=".8"/></g>
<path d="M14 64 Q14 44 30 40 H60 Q76 44 76 64 V214 Q76 230 60 230 H30 Q14 230 14 214Z" fill="none" stroke="#e8f5fb" stroke-width="2.5" opacity=".7"/>
<path d="M22 70 V200" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
<path d="M14 120 H76 M14 160 H76" stroke="#fff" stroke-width="1.5" opacity=".25"/>
${o.drops ? '<g fill="#e8f7ff" opacity=".85"><circle cx="58" cy="96" r="3"/><circle cx="66" cy="130" r="2.4"/><circle cx="52" cy="176" r="2.8"/><circle cx="38" cy="150" r="2"/></g>' : ''}
</g>`;
}

/** Act 1: the rest stop. Two bottles on a rock in the shade, a bare rock in the sun, two thermometers. */
export const TOUCH = { a: [330, 170, 120, 250], b: [520, 170, 120, 250], rock: [740, 300, 230, 130], w: 1000, h: 520 };
export function restScene(uid) {
  const id = s => `${uid}-${s}`;
  const therm = (k, x) => `<g class="therm therm-${k}" transform="translate(${x} 190)"><rect x="-13" y="0" width="26" height="190" rx="13" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><circle cx="0" cy="196" r="22" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><rect class="th-fill" x="-6" y="150" width="12" height="46" rx="6" fill="#e2503c"/><circle cx="0" cy="196" r="14" fill="#e2503c"/><g stroke="#9aa8b6" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M13 ${20 + i * 20} h-7"/>`).join('')}</g><g class="th-tag"><rect x="-42" y="-48" width="84" height="38" rx="19" fill="#0b1a33"/><text x="0" y="-22" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Heebo, sans-serif" class="th-text">—</text></g></g>`;
  return `<svg class="rest" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="עצירה בשביל: שני בקבוקים על סלע בצל, וסלע חשוף בשמש">
<defs>
  <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc5ea"/><stop offset="1" stop-color="#dff0f7"/></linearGradient>
  <linearGradient id="${id('hill')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9bb07a"/><stop offset="1" stop-color="#6f8a56"/></linearGradient>
  <linearGradient id="${id('rock')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc6b6"/><stop offset="1" stop-color="#9c9282"/></linearGradient>
  <linearGradient id="${id('hot')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfbf"/><stop offset="1" stop-color="#c9a878"/></linearGradient>
  <radialGradient id="${id('sun')}" cx=".9" cy=".05" r=".5"><stop offset="0" stop-color="#fff6cf"/><stop offset=".3" stop-color="#ffe9a3" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id('shade')}" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#16301f" stop-opacity=".45"/><stop offset="1" stop-color="#16301f" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1000" height="520" fill="url(#${id('sky')})"/>
<path d="M0 230 Q160 150 330 200 T700 170 T1000 210 V520 H0Z" fill="#b9c8a3" opacity=".7"/>
<path d="M0 290 Q200 220 420 270 T820 250 T1000 270 V520 H0Z" fill="url(#${id('hill')})"/>
<rect width="1000" height="520" fill="url(#${id('sun')})"/>
<g class="tree"><path d="M120 470 Q130 330 150 250" stroke="#5b4430" stroke-width="22" fill="none"/><path d="M150 300 Q190 270 230 270" stroke="#5b4430" stroke-width="10" fill="none"/>
  <g fill="#4f7a3c"><circle cx="150" cy="170" r="95"/><circle cx="250" cy="150" r="80"/><circle cx="70" cy="200" r="70"/><circle cx="330" cy="190" r="60"/></g>
  <g fill="#6b9a4f" opacity=".8"><circle cx="190" cy="130" r="50"/><circle cx="110" cy="150" r="40"/><circle cx="290" cy="130" r="38"/></g></g>
<path d="M0 420 Q300 395 640 420 V520 H0Z" fill="#a99f8a"/>
<rect x="0" y="300" width="680" height="220" fill="url(#${id('shade')})"/>
<path d="M200 430 Q240 360 360 372 H640 Q690 380 700 430 Z" fill="url(#${id('rock')})"/><path d="M230 410 Q420 396 690 412" stroke="#8a8172" stroke-width="3" fill="none" opacity=".6"/>
<g fill="#16301f" opacity=".18"><ellipse cx="300" cy="400" rx="60" ry="12"/><ellipse cx="560" cy="392" rx="40" ry="9"/></g>
<g class="hot-rock"><path d="M720 440 Q740 330 840 320 Q950 318 980 440 Z" fill="url(#${id('hot')})"/><path d="M760 400 Q840 380 950 404" stroke="#b08a58" stroke-width="3" fill="none" opacity=".5"/>
  <g class="heat" stroke="#ffb36b" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"><path d="M790 300 q10 -14 0 -28 t0 -28"/><path d="M850 292 q10 -14 0 -28 t0 -28"/><path d="M910 300 q10 -14 0 -28 t0 -28"/></g></g>
<g class="feel feel-a" transform="translate(${TOUCH.a[0] + 45} ${TOUCH.a[1] + 120})"><circle r="110" class="halo"/></g>
<g class="feel feel-b" transform="translate(${TOUCH.b[0] + 45} ${TOUCH.b[1] + 120})"><circle r="110" class="halo"/></g>
${bottle(id('A'), { tint: 'dark', level: .72, x: TOUCH.a[0], y: TOUCH.a[1] })}
${bottle(id('B'), { tint: 'light', level: .95, x: TOUCH.b[0], y: TOUCH.b[1], drops: true })}
<g class="bubble bubble-a" transform="translate(${TOUCH.a[0] + 45} ${TOUCH.a[1] - 40})"><rect x="-70" y="-26" width="140" height="48" rx="24"/><path d="M-10 22 L0 36 L10 22Z"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" font-family="Heebo, sans-serif">—</text></g>
<g class="bubble bubble-b" transform="translate(${TOUCH.b[0] + 45} ${TOUCH.b[1] - 40})"><rect x="-70" y="-26" width="140" height="48" rx="24"/><path d="M-10 22 L0 36 L10 22Z"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" font-family="Heebo, sans-serif">—</text></g>
<g class="hand" transform="translate(860 250)"><circle r="48" class="hand-glow"/><path d="M-14 16 V-22 a7 7 0 0 1 14 0 V-4 m0 -8 a7 7 0 0 1 14 0 V-2 m0 -6 a7 7 0 0 1 14 0 v18 a28 28 0 0 1 -28 26 a22 22 0 0 1 -20 -12 l-12 -18 a7 7 0 0 1 11 -8 l7 8" fill="#f3c9a3" stroke="#8a5a3a" stroke-width="3" stroke-linejoin="round" transform="scale(1.3)"/></g>
${therm('a', 250)}${therm('b', 690)}
</svg>`;
}

/** Act 2: the trail strip — sun and shade along the way, a backpack walking it. */
export function trailScene(uid) {
  const id = s => `${uid}-${s}`;
  const sun = [[0, 170], [330, 220], [640, 120], [860, 140]];
  return `<svg class="trail" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="השביל: קטעים בשמש וקטעים בצל">
<defs><linearGradient id="${id('g')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd59a"/><stop offset="1" stop-color="#8fae6a"/></linearGradient>
<radialGradient id="${id('s')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3bf"/><stop offset=".5" stop-color="#ffd25e"/><stop offset="1" stop-color="#ffb43b" stop-opacity="0"/></radialGradient></defs>
<rect width="1000" height="200" fill="#a9d4ef"/><rect y="90" width="1000" height="110" fill="url(#${id('g')})"/>
${sun.map(([x, w]) => `<rect x="${x}" y="90" width="${w}" height="110" fill="#ffe08a" opacity=".55"/>`).join('')}
<path d="M0 150 Q250 128 500 150 T1000 146" stroke="#d9c49a" stroke-width="26" fill="none" stroke-linecap="round"/>
<g>${[[230, 70], [270, 92], [560, 76], [600, 98], [800, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="36" fill="#4f7a3c"/><rect x="${x - 4}" y="${y + 20}" width="8" height="40" fill="#5b4430"/><ellipse cx="${x}" cy="${y + 68}" rx="44" ry="10" fill="#22351a" opacity=".3"/>`).join('')}</g>
<circle cx="960" cy="34" r="60" fill="url(#${id('s')})"/>
<g class="pack" transform="translate(40 120)"><rect x="-16" y="-24" width="32" height="40" rx="8" fill="#26416e"/><rect x="-16" y="-24" width="32" height="10" rx="5" fill="#e07a2c"/><rect x="12" y="-14" width="9" height="22" rx="3" fill="#5d7f9a"/></g>
</svg>`;
}

/** A bottle as a small card picture: tint and water level. */
export function bottleMini(uid, tint, level) {
  return `<svg class="bmini" viewBox="0 0 90 245" aria-hidden="true">${bottle(`${uid}-m`, { tint, level, x: 0, y: 0 })}</svg>`;
}

/** "מה חשוב?": the backpack on the trail. Deep inside (cool, but hard to reach) or the side pocket (easy, warm). */
export function packScene(uid) {
  const id = s => `${uid}-${s}`;
  return `<svg class="packscene" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid meet" role="img" aria-label="תרמיל על השביל, עם כיס צד ותא פנימי">
<defs><linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc5ea"/><stop offset="1" stop-color="#e6f2f6"/></linearGradient>
<linearGradient id="${id('pk')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c3260"/><stop offset=".5" stop-color="#2c4d8a"/><stop offset="1" stop-color="#1a2e58"/></linearGradient>
<radialGradient id="${id('sun')}" cx=".92" cy=".08" r=".55"><stop offset="0" stop-color="#fff6cf"/><stop offset=".35" stop-color="#ffe9a3" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
<rect width="1000" height="440" fill="url(#${id('sky')})"/><rect width="1000" height="440" fill="url(#${id('sun')})"/>
<path d="M0 300 Q300 270 600 300 T1000 290 V440 H0Z" fill="#c9b48a"/><path d="M0 360 Q400 340 1000 370 V440 H0Z" fill="#b39b6e"/>
<g class="b-deep">${bottle(id('D'), { tint: 'dark', level: .7, x: 478, y: 64, s: .42 })}</g>
<g class="pack-body">
  <ellipse cx="500" cy="392" rx="170" ry="18" fill="#000" opacity=".22"/>
  <path d="M370 140 Q370 90 430 84 H570 Q630 90 630 140 V370 Q630 392 604 392 H396 Q370 392 370 370Z" fill="url(#${id('pk')})"/>
  <path d="M370 140 Q370 90 430 84 H570 Q630 90 630 140" fill="none" stroke="#e07a2c" stroke-width="8"/>
  <path class="flap" d="M380 150 Q500 120 620 150 L612 196 Q500 176 388 196Z" fill="#23407a" stroke="#e07a2c" stroke-width="4"/>
  <path d="M420 240 H580 V340 Q580 352 568 352 H432 Q420 352 420 340Z" fill="#203a6e" stroke="#3a5d9c" stroke-width="3"/>
  <path d="M430 250 H570" stroke="#e07a2c" stroke-width="3" stroke-dasharray="4 3"/>
  <g class="mesh"><path d="M630 230 Q690 232 690 290 V360 Q690 384 660 384 H630Z" fill="#14284d" opacity=".9"/><g stroke="#3a5d9c" stroke-width="1.5" opacity=".8">${Array.from({ length: 7 }, (_, i) => `<path d="M632 ${244 + i * 20} H688"/>`).join('')}${Array.from({ length: 4 }, (_, i) => `<path d="M${640 + i * 14} 236 V382"/>`).join('')}</g></g>
</g>
<g class="b-side">${bottle(id('S'), { tint: 'dark', level: .7, x: 618, y: 150, s: .62 })}</g>
<g class="items"><rect x="250" y="330" width="90" height="40" rx="12" fill="#e8d7b9"/><rect x="232" y="300" width="80" height="34" rx="10" fill="#c44f3a"/><rect x="690" y="372" width="70" height="22" rx="8" fill="#4f7a3c"/><circle cx="300" cy="290" r="20" fill="#f2c14e"/></g>
<g class="heat" stroke="#ff9b4a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M700 150 q12 -16 0 -32 t0 -32"/><path d="M740 170 q12 -16 0 -32 t0 -32"/></g>
<g class="sign-stop" transform="translate(220 150)"><circle r="56" fill="#0b1a33" stroke="#ffd36b" stroke-width="5"/><rect x="-20" y="-24" width="14" height="48" rx="4" fill="#ffd36b"/><rect x="6" y="-24" width="14" height="48" rx="4" fill="#ffd36b"/></g>
<g class="mini-therm" transform="translate(820 140)"><rect x="-14" y="0" width="28" height="170" rx="14" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><circle cx="0" cy="176" r="22" fill="#f4f7fa" stroke="#9aa8b6" stroke-width="2"/><rect class="mt-fill" x="-7" y="110" width="14" height="66" rx="7"/><circle class="mt-bulb" cx="0" cy="176" r="14"/></g>
</svg>`;
}

/** Space console: the station's orbit around Earth, with the Sun on one side and Earth's shadow on the other. */
export const ORBIT = { cx: 380, cy: 230, rx: 250, ry: 120 };
export function orbitScene(uid) {
  const id = s => `${uid}-${s}`;
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 137.5) % 1000}" cy="${(i * 71.3) % 460}" r="${i % 7 ? .9 : 1.7}" fill="#fff" opacity="${.3 + (i % 5) * .12}"/>`).join('');
  return `<svg class="orbit" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="מסלול תחנת החלל סביב כדור הארץ: צד אחד מואר בשמש, והצד השני בצל של כדור הארץ">
<defs>
  <radialGradient id="${id('sun')}" cx="1" cy=".5" r=".6"><stop offset="0" stop-color="#fffbe6"/><stop offset=".2" stop-color="#ffe17a" stop-opacity=".9"/><stop offset=".55" stop-color="#ffb43b" stop-opacity=".25"/><stop offset="1" stop-color="#ffb43b" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id('earth')}" cx=".7" cy=".4" r=".75"><stop offset="0" stop-color="#7fc6ff"/><stop offset=".45" stop-color="#2f7fd0"/><stop offset=".85" stop-color="#0d2f66"/><stop offset="1" stop-color="#05132c"/></radialGradient>
  <linearGradient id="${id('shadow')}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
</defs>
<rect width="1000" height="460" fill="#030a18"/>${stars}
<rect width="1000" height="460" fill="url(#${id('sun')})"/>
<g stroke="#ffe17a" stroke-width="2" opacity=".35">${Array.from({ length: 7 }, (_, i) => `<path d="M1000 ${80 + i * 50} L700 ${80 + i * 50}" stroke-dasharray="8 14"/>`).join('')}</g>
<path d="M${ORBIT.cx} ${ORBIT.cy - 95} H0 V${ORBIT.cy + 95} H${ORBIT.cx}Z" fill="url(#${id('shadow')})"/>
<text x="70" y="${ORBIT.cy - 104}" font-size="20" font-weight="800" fill="#9fb4d6" font-family="Heebo, sans-serif">הצל של כדור הארץ</text>
<text x="930" y="60" text-anchor="end" font-size="20" font-weight="800" fill="#ffe7a8" font-family="Heebo, sans-serif">השמש</text>
<ellipse cx="${ORBIT.cx}" cy="${ORBIT.cy}" rx="${ORBIT.rx}" ry="${ORBIT.ry}" fill="none" stroke="#6fa8ff" stroke-width="2.5" stroke-dasharray="6 10" opacity=".7"/>
<g class="earth"><circle cx="${ORBIT.cx}" cy="${ORBIT.cy}" r="95" fill="url(#${id('earth')})"/>
  <g fill="#5fae6a" opacity=".85"><path d="M${ORBIT.cx - 30} ${ORBIT.cy - 60} q40 -10 60 20 q-10 30 -40 26 q-30 -10 -20 -46z"/><path d="M${ORBIT.cx + 20} ${ORBIT.cy + 10} q30 0 36 30 q-20 24 -44 10z"/></g>
  <g fill="#fff" opacity=".55"><path d="M${ORBIT.cx - 70} ${ORBIT.cy - 20} q40 -14 80 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${ORBIT.cx - 10} ${ORBIT.cy + 50} q40 -10 70 4" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></g>
  <circle cx="${ORBIT.cx}" cy="${ORBIT.cy}" r="95" fill="none" stroke="#8fd0ff" stroke-width="6" opacity=".35"/>
  <path d="M${ORBIT.cx} ${ORBIT.cy - 95} A95 95 0 0 0 ${ORBIT.cx} ${ORBIT.cy + 95}Z" fill="#000" opacity=".5"/></g>
<g class="orb-st"><circle r="30" class="st-halo"/><rect x="-26" y="-6" width="18" height="12" fill="#2e5aa8" stroke="#9cc0ff"/><rect x="8" y="-6" width="18" height="12" fill="#2e5aa8" stroke="#9cc0ff"/><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#dfe6ee"/><rect class="face-s" x="5" y="-9" width="4" height="18" fill="#ffb43b"/><rect class="face-d" x="-9" y="-9" width="4" height="18" fill="#6fa8ff"/></g>
</svg>`;
}
