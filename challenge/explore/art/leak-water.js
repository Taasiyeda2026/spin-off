// Illustrations for "מוצאים נזילה". Trusted SVG markup built in code (no user data).
// Semi-realistic: one light direction, gradients for material, soft shadows, layered depth.

const LEAF = (x, y, r, c1, c2, rot = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" transform="rotate(${rot} ${x} ${y})" fill="${c1}"/><path d="M${x - r * 0.8} ${y} Q ${x} ${y - r * 0.12} ${x + r * 0.8} ${y}" transform="rotate(${rot} ${x} ${y})" stroke="${c2}" stroke-width="1.2" fill="none" opacity=".7"/>`;

function plants(x0, y0, w, seed, scale = 1) {
  let out = '';
  let r = seed;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 0; i < 22; i++) {
    const x = x0 + rnd() * w, y = y0 - rnd() * 34 * scale, s = (8 + rnd() * 9) * scale;
    const g = rnd() > 0.5 ? '#3f8a3a' : '#4f9e3f';
    out += LEAF(x, y, s, g, '#2a5d27', -40 + rnd() * 80);
  }
  for (let i = 0; i < 5; i++) {
    const x = x0 + 10 + rnd() * (w - 20), y = y0 - 18 * scale - rnd() * 18 * scale;
    out += `<circle cx="${x}" cy="${y}" r="${4.2 * scale}" fill="${rnd() > 0.5 ? '#e0452f' : '#f2a227'}"/><circle cx="${x - 1.3}" cy="${y - 1.3}" r="${1.4 * scale}" fill="#fff" opacity=".45"/>`;
  }
  return out;
}

/** The school path seen from the same spot as the article photo, at two times of day. */
export function pathScene(time, uid) {
  const noon = time === 'noon';
  const id = s => `${uid}-${s}`;
  const pathPoly = '40,450 210,330 360,230 470,150 520,110 590,110 610,150 640,230 690,330 760,450';
  // dappled tree shade: morning falls on the grass at the left; at noon it lies across the path
  const shadeMorning = [[70, 330, 46, 20], [120, 372, 52, 22], [40, 400, 40, 18], [150, 300, 30, 13], [95, 420, 36, 15], [700, 160, 40, 14], [735, 190, 30, 12]];
  const shadeNoon = [[264, 333, 58, 24], [300, 360, 42, 18], [225, 350, 34, 14], [332, 312, 30, 14], [616, 216, 44, 18], [640, 236, 30, 13], [590, 200, 26, 11], [250, 300, 22, 10]];
  const shade = (noon ? shadeNoon : shadeMorning)
    .map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${-28 + (i % 3) * 8} ${x} ${y})"/>`).join('');
  const joints = [168, 205, 245, 290, 340, 395].map((y, i) => {
    const t = (450 - y) / 340, xl = 40 + (480 - 40) * t * 1.02, xr = 760 - (760 - 600) * t;
    return `<path d="M${xl.toFixed(0)} ${y} L${xr.toFixed(0)} ${y + 6 - i}" />`;
  }).join('');
  const wet = 'M330 292 C 300 270 340 246 380 252 C 410 240 452 232 470 248 C 500 236 520 214 548 196 C 560 186 574 170 566 160 C 580 166 586 186 574 206 C 560 230 532 248 506 266 C 496 290 470 318 430 322 C 396 330 352 318 330 292 Z';
  const tint = noon ? 'rgba(255,250,235,.06)' : 'rgba(255,190,120,.10)';
  return `<svg class="scene" viewBox="0 0 800 450" role="img" aria-label="${noon ? 'השביל בצהריים' : 'השביל בבוקר'}" preserveAspectRatio="xMidYMid slice">
<defs>
  <linearGradient id="${id('grass')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8f43"/><stop offset="1" stop-color="#3f7232"/></linearGradient>
  <linearGradient id="${id('mulch')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#6b4325"/></linearGradient>
  <linearGradient id="${id('pave')}" x1="0" y1="1" x2=".4" y2="0"><stop offset="0" stop-color="${noon ? '#d9d3c7' : '#cfc4b2'}"/><stop offset="1" stop-color="${noon ? '#c9c2b4' : '#bfb3a0'}"/></linearGradient>
  <radialGradient id="${id('wet')}" cx=".45" cy=".55" r=".7"><stop offset="0" stop-color="#5a5547"/><stop offset=".75" stop-color="#6d665a"/><stop offset="1" stop-color="#857d70"/></radialGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a2754c"/><stop offset="1" stop-color="#6f4b2c"/></linearGradient>
  <linearGradient id="${id('wall')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a65a44"/><stop offset="1" stop-color="#8c4836"/></linearGradient>
  <filter id="${id('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
  <clipPath id="${id('pathclip')}"><polygon points="${pathPoly}"/></clipPath>
</defs>
<rect width="800" height="450" fill="url(#${id('grass')})"/>
<rect x="0" y="0" width="800" height="120" fill="url(#${id('wall')})"/>
<g stroke="#7a3e2f" stroke-width="1" opacity=".55">${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${20 * i + 10} H800"/>`).join('')}</g>
<rect x="420" y="10" width="300" height="70" rx="3" fill="#a9c4d3" stroke="#e8eef2" stroke-width="5"/>
<path d="M520 10v70M620 10v70" stroke="#e8eef2" stroke-width="4"/>
<rect x="0" y="108" width="800" height="40" fill="#3d6d31"/>
${plants(10, 150, 400, 7, 1.1)}${plants(600, 150, 200, 21, 1)}
<path d="M0 160 L800 160 L800 450 L0 450 Z" fill="url(#${id('mulch')})" opacity=".9"/>
<g opacity=".35" fill="#4d2f18">${Array.from({ length: 70 }, (_, i) => `<rect x="${(i * 97) % 800}" y="${165 + ((i * 53) % 280)}" width="7" height="2.4" rx="1" transform="rotate(${(i * 37) % 180} ${(i * 97) % 800} ${165 + ((i * 53) % 280)})"/>`).join('')}</g>
<g>
  <path d="M30 212 L330 186 L330 236 L30 268 Z" fill="url(#${id('wood')})"/>
  <path d="M30 212 L330 186 L352 192 L54 220 Z" fill="#b98a5d"/>
  <path d="M54 220 L352 192 L352 200 L54 230Z" fill="#4b3020"/>
  <path d="M30 240 L330 211" stroke="#5c3d24" stroke-width="2" opacity=".6"/>
  ${plants(60, 212, 270, 3, 1.15)}
</g>
<polygon points="${pathPoly}" fill="url(#${id('pave')})"/>
<g clip-path="url(#${id('pathclip')})" stroke="#9d9384" stroke-width="2" opacity=".55">${joints}</g>
<g clip-path="url(#${id('pathclip')})">
  <path d="${wet}" fill="url(#${id('wet')})" opacity=".92"/>
  <path d="${wet}" fill="none" stroke="#4a463b" stroke-width="3" opacity=".45"/>
  <g fill="#e9f3fb" opacity="${noon ? 0.55 : 0.4}">
    <ellipse cx="402" cy="282" rx="26" ry="3.5" transform="rotate(-14 402 282)"/>
    <ellipse cx="456" cy="262" rx="16" ry="2.5" transform="rotate(-20 456 262)"/>
    <ellipse cx="520" cy="230" rx="12" ry="2" transform="rotate(-35 520 230)"/>
    <ellipse cx="372" cy="300" rx="10" ry="2" transform="rotate(-10 372 300)"/>
  </g>
  <g fill="#1d2416" opacity="${noon ? 0.42 : 0.3}" filter="url(#${id('soft')})">${noon ? shade : ''}</g>
</g>
<g fill="#1d2416" opacity=".33" filter="url(#${id('soft')})">${noon ? '' : shade}</g>
<rect width="800" height="450" fill="${tint}"/>
</svg>`;
}

/** Cross-section of the garden: raised bed and pipe up the slope, the path below. Coordinates in a 1000×520 box. */
export const SOIL = {
  W: 1000, H: 520,
  surface: x => (x <= 280 ? 200 : x <= 600 ? 200 + (x - 280) * (100 / 320) : x <= 900 ? 300 + (x - 600) * 0.035 : 310.5 + (x - 900) * 0.02),
  clayDepth: 62,
  spot: { x0: 640, x1: 760 },
  pipeY: 236,
  tapX: 470,
  emerge(x) { return x < 600 ? 688 + (x / 600) * 24 : Math.min(x + 165, 960); }
};

export function soilScene(uid) {
  const id = s => `${uid}-${s}`;
  const pts = [];
  for (let x = 0; x <= 1000; x += 20) pts.push([x, SOIL.surface(x)]);
  const surf = pts.map(([x, y]) => `${x},${y.toFixed(1)}`).join(' ');
  const clay = pts.map(([x, y]) => `${x},${(y + SOIL.clayDepth).toFixed(1)}`).join(' ');
  const deep = pts.map(([x, y]) => `${x},${(y + SOIL.clayDepth + 70).toFixed(1)}`).join(' ');
  const sx = SOIL.spot;
  return `<svg class="soil" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="חתך של הגינה: ערוגה גבוהה, מדרון ושביל">
<defs>
  <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a4a"/><stop offset="1" stop-color="#1f4f6e"/></linearGradient>
  <linearGradient id="${id('top')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5232"/><stop offset="1" stop-color="#5e3d24"/></linearGradient>
  <linearGradient id="${id('clay')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b4a32"/><stop offset="1" stop-color="#6d3624"/></linearGradient>
  <linearGradient id="${id('deep')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e2a1c"/><stop offset="1" stop-color="#24180f"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08356"/><stop offset="1" stop-color="#7b5534"/></linearGradient>
  <linearGradient id="${id('pave')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6cfc2"/><stop offset="1" stop-color="#a9a092"/></linearGradient>
  <pattern id="${id('grain')}" width="22" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1.3" fill="#000" opacity=".18"/><circle cx="15" cy="12" r="1" fill="#fff" opacity=".08"/><circle cx="11" cy="3" r=".8" fill="#000" opacity=".15"/></pattern>
</defs>
<rect width="1000" height="520" fill="url(#${id('sky')})"/>
<g fill="#fff" opacity=".5"><circle cx="120" cy="40" r="1.2"/><circle cx="420" cy="70" r="1"/><circle cx="760" cy="34" r="1.4"/><circle cx="900" cy="90" r="1"/></g>
<polygon points="0,520 ${surf} 1000,520" fill="url(#${id('top')})"/>
<polygon points="0,520 ${clay} 1000,520" fill="url(#${id('clay')})"/>
<polygon points="0,520 ${deep} 1000,520" fill="url(#${id('deep')})"/>
<polygon points="0,520 ${surf} 1000,520" fill="url(#${id('grain')})"/>
<polyline class="clay-line" points="${clay}" fill="none" stroke="#c98a5e" stroke-width="2" stroke-dasharray="3 6" opacity=".55"/>
<g class="bed">
  <rect x="60" y="138" width="210" height="62" fill="url(#${id('wood')})"/>
  <rect x="60" y="132" width="210" height="10" fill="#c99d6e"/>
  <path d="M60 160h210M60 180h210" stroke="#6a4729" stroke-width="2" opacity=".5"/>
  ${plants(72, 134, 186, 5, 1.25)}
</g>
<g class="pipe-line">
  <path d="M30 ${SOIL.pipeY} H 420" stroke="#30363d" stroke-width="13" stroke-linecap="round"/>
  <path d="M30 ${SOIL.pipeY - 3} H 420" stroke="#5d6b77" stroke-width="4" stroke-linecap="round"/>
</g>
<g class="faucet" transform="translate(${SOIL.tapX} ${SOIL.surface(SOIL.tapX)})">
  <rect x="-7" y="-64" width="14" height="64" rx="3" fill="#8f9aa3"/><rect x="-7" y="-64" width="5" height="64" fill="#b9c3ca"/>
  <path d="M0 -60 h22 v10" stroke="#8f9aa3" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle cx="0" cy="-66" r="7" fill="#c03a2b"/>
</g>
<g class="path-slabs">
  ${Array.from({ length: 6 }, (_, i) => { const x = 600 + i * 50; return `<polygon points="${x + 2},${SOIL.surface(x) - 8} ${x + 48},${SOIL.surface(x + 50) - 8} ${x + 48},${SOIL.surface(x + 50) + 4} ${x + 2},${SOIL.surface(x) + 4}" fill="url(#${id('pave')})"/>`; }).join('')}
  <polygon points="600,${SOIL.surface(600) + 4} 900,${SOIL.surface(900) + 4} 900,${SOIL.surface(900) + 20} 600,${SOIL.surface(600) + 20}" fill="#8c8578" opacity=".8"/>
</g>
<g class="mulch">${Array.from({ length: 18 }, (_, i) => `<rect x="${905 + (i * 31) % 90}" y="${SOIL.surface(905 + (i * 31) % 90) - 4 + (i % 3)}" width="8" height="3" rx="1" fill="#8b5a33" transform="rotate(${(i * 41) % 90} ${905 + (i * 31) % 90} ${SOIL.surface(905) - 3})"/>`).join('')}</g>
<g class="observed">
  <path d="M${sx.x0} ${SOIL.surface(sx.x0) - 12} H ${sx.x1}" stroke="#ffd36b" stroke-width="3" stroke-dasharray="8 7"/>
  <path d="M${sx.x0} ${SOIL.surface(sx.x0) - 20} v16 M${sx.x1} ${SOIL.surface(sx.x1) - 20} v16" stroke="#ffd36b" stroke-width="3"/>
</g>
<g class="labels" font-family="Heebo, Arial" font-size="20" font-weight="700" text-anchor="middle">
  <text x="165" y="182" fill="#fff4e0" stroke="#5a3b22" stroke-width="4" paint-order="stroke">ערוגה</text>
  <text x="225" y="${SOIL.pipeY + 32}" fill="#e6edf2" font-size="17">צינור השקיה</text>
  <text x="${SOIL.tapX}" y="${SOIL.surface(SOIL.tapX) - 80}" fill="#dff6ff" font-size="17">ברזייה</text>
  <text x="750" y="250" fill="#dff6ff">שביל</text>
  <text x="${(sx.x0 + sx.x1) / 2}" y="${SOIL.surface(sx.x0) - 30}" fill="#ffd36b" font-size="17">הכתם שראינו</text>
  <text x="430" y="500" fill="#c9b49c" font-size="15" font-weight="500">שכבת אדמה קשה — המים זורמים מעליה</text>
</g>
<g class="wet-layer"></g>
<g class="water-layer"></g>
<g class="marks-layer"></g>
</svg>`;
}

/** Tiny top-down path for a day card of the suspects board. */
export function dayPath(wet) {
  const blob = { dry: '', mid: '<path d="M44 46c-8-8 4-16 16-12 12-6 24 2 18 12-4 9-26 10-34 0Z" fill="#5d574a" opacity=".85"/>', big: '<path d="M26 50c-10-14 8-26 26-20 14-12 40-6 40 8 8 6 2 20-14 22-16 8-42 4-52-10Z" fill="#5d574a" opacity=".85"/><path d="M90 36c6-8 14-16 20-22" stroke="#5d574a" stroke-width="7" stroke-linecap="round" opacity=".75"/>' }[wet];
  return `<svg viewBox="0 0 120 80" aria-hidden="true" class="daypath"><rect width="120" height="80" fill="#4b7a3a"/><path d="M0 60 C40 52 70 30 120 8 L120 40 C80 52 50 76 0 80Z" fill="#c9c0b0"/><g clip-path="none">${blob}</g><rect x="4" y="4" width="34" height="18" rx="2" fill="#86603d"/><circle cx="14" cy="10" r="5" fill="#3f8a3a"/><circle cx="26" cy="9" r="5" fill="#4f9e3f"/></svg>`;
}

/** Garden state for the "what if Avi decides now?" tradeoff. */
export function tradeScene(uid) {
  const id = s => `${uid}-${s}`;
  return `<svg class="trade-scene" viewBox="0 0 600 300" role="img" aria-label="ערוגות, ברז ראשי ומד מים">
<defs><linearGradient id="${id('bg')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14385a"/><stop offset="1" stop-color="#0b2140"/></linearGradient>
<linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08356"/><stop offset="1" stop-color="#7b5534"/></linearGradient></defs>
<rect width="600" height="300" fill="url(#${id('bg')})" rx="18"/>
<rect x="0" y="230" width="600" height="70" fill="#5e3d24"/>
${[40, 200].map((x, i) => `<g class="bed bed-${i}"><rect x="${x}" y="190" width="140" height="44" fill="url(#${id('wood')})"/><rect x="${x}" y="186" width="140" height="8" fill="#c99d6e"/><g class="crop">${plants(x + 10, 188, 120, 11 + i * 7, 1.1)}</g></g>`).join('')}
<path d="M20 252 H 470" stroke="#30363d" stroke-width="10" stroke-linecap="round"/>
<g class="valve" transform="translate(410 252)"><rect x="-16" y="-18" width="32" height="36" rx="6" fill="#59656f"/><g class="valve-wheel"><circle r="22" cy="-40" fill="none" stroke="#c03a2b" stroke-width="7"/><path d="M-22 -40h44M0 -62v44" stroke="#c03a2b" stroke-width="5"/></g></g>
<g class="leak" transform="translate(330 252)"><circle class="drip d1" r="4" fill="#6cc8ff"/><circle class="drip d2" r="3" fill="#6cc8ff"/><circle class="drip d3" r="3.5" fill="#6cc8ff"/></g>
<g class="meter" transform="translate(510 60)"><rect x="-44" y="0" width="88" height="150" rx="12" fill="#081a30" stroke="#4beeff" stroke-opacity=".5" stroke-width="2"/><rect class="meter-fill" x="-34" y="12" width="68" height="128" rx="6" fill="#3fb6ff"/><text x="0" y="-10" text-anchor="middle" fill="#cfe9f7" font-family="Heebo, Arial" font-size="17" font-weight="700">מים שהתבזבזו</text></g>
</svg>`;
}
