// Illustrations for "מוצאים נזילה". Trusted SVG markup built in code (no user data).
// Semi-realistic: one light direction, gradients for material, soft shadows, layered depth.
// Painted layers (paths, soil, pipe, valve, plants) come from assets/leak-water/game; water, wetness and
// shadows stay live here so they can change.
import * as k from './kit.js';
const A = n => k.asset('leak-water', n);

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

/** The school path at two times of day (painted backgrounds). The wet stain is the same in both; at noon the
 *  tree's shade lies right beside it, so it looks bigger. Coordinates in an 800×450 box. */
export const STAIN = { x: 472, y: 304 };
export function pathScene(time, uid) {
  const noon = time === 'noon';
  const id = s => `${uid}-${s}`;
  const { x: cx, y: cy } = STAIN;
  const wet = `M${cx - 78} ${cy + 6} C${cx - 92} ${cy - 10} ${cx - 54} ${cy - 22} ${cx - 22} ${cy - 18} C${cx + 4} ${cy - 30} ${cx + 44} ${cy - 26} ${cx + 58} ${cy - 12} C${cx + 82} ${cy - 10} ${cx + 88} ${cy + 8} ${cx + 66} ${cy + 18} C${cx + 44} ${cy + 30} ${cx + 2} ${cy + 26} ${cx - 24} ${cy + 24} C${cx - 52} ${cy + 28} ${cx - 72} ${cy + 20} ${cx - 78} ${cy + 6}Z`;
  // dappled shade of the tree: in the morning it falls on the bed at the left; at noon on the path, beside the stain
  const dapple = (x0, y0, w, hh, n, seed) => { let r = seed; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    return Array.from({ length: n }, () => { const x = x0 + rnd() * w, y = y0 + rnd() * hh, rx = 6 + rnd() * 16; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(1)}" ry="${(rx * (.3 + rnd() * .2)).toFixed(1)}" transform="rotate(${(-20 + rnd() * 30).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join(''); };
  const shade = noon ? dapple(300, 330, 150, 70, 60, 3) + dapple(290, 196, 110, 22, 22, 9)
    : dapple(20, 300, 150, 120, 50, 5);
  return `<svg class="scene" viewBox="0 0 800 450" role="img" aria-label="${noon ? 'השביל בצהריים' : 'השביל בבוקר'}" preserveAspectRatio="xMidYMid slice">
<defs>
  <radialGradient id="${id('wet')}" cx=".45" cy=".55" r=".7"><stop offset="0" stop-color="#4a4236"/><stop offset=".75" stop-color="#5f5649"/><stop offset="1" stop-color="#7a7062"/></radialGradient>
  <filter id="${id('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>
  <filter id="${id('edge')}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter>
</defs>
${k.img(A(noon ? 'garden-path-noon' : 'garden-path-morning'), 0, 0, 800, 450, { fit: 'slice' })}
<g class="stain"><path d="${wet}" fill="url(#${id('wet')})" opacity=".78" filter="url(#${id('edge')})" style="mix-blend-mode:multiply"/><path d="${wet}" fill="none" stroke="#3e372d" stroke-width="2.5" opacity=".35" filter="url(#${id('edge')})"/>
  <g fill="#eef6fb" opacity="${noon ? .6 : .45}"><ellipse cx="${cx - 18}" cy="${cy - 4}" rx="26" ry="3" transform="rotate(-6 ${cx - 18} ${cy - 4})"/><ellipse cx="${cx + 30}" cy="${cy - 12}" rx="15" ry="2.2"/><ellipse cx="${cx - 50}" cy="${cy + 10}" rx="10" ry="1.8"/></g></g>
<g fill="#2a2a1c" opacity="${noon ? .55 : .4}" filter="url(#${id('soft')})" style="mix-blend-mode:multiply">${shade}</g>
<rect width="800" height="450" fill="${noon ? 'rgba(255,250,235,.05)' : 'rgba(255,190,120,.08)'}"/>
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

const lbl = (x, y, text, cls = '', fg = '#0b1b2c', bg = 'rgba(255,255,255,.92)') => {
  const w = text.length * 10.5 + 22;
  return `<g class="lbl ${cls}"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="28" rx="14" fill="${bg}"/><text x="${x}" y="${y + 5}" fill="${fg}" text-anchor="middle">${text}</text></g>`;
};
function tufts(seed, from, to, surface) {
  let r = seed, out = '';
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let x = from; x < to; x += 7 + rnd() * 9) {
    const y = surface(x), h = 6 + rnd() * 12, lean = -4 + rnd() * 8, c = rnd() > .5 ? '#4f8a35' : '#6aa244';
    out += `<path d="M${x.toFixed(1)} ${(y + 1).toFixed(1)} q ${lean / 2} ${-h / 2} ${lean} ${-h}" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }
  return out;
}
function stones(seed, n, x0, x1, top, depth) {
  let r = seed, out = '';
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = top(x) + 14 + rnd() * depth, rx = 4 + rnd() * 9, ry = rx * (.5 + rnd() * .3);
    out += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#STONE)" transform="rotate(${(rnd() * 40 - 20).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
  }
  return out;
}

/** The painted irrigation pipe as a chain: plain lengths (coupling to coupling) then the end piece whose elbow
 *  rises at x = riserX. Nothing is stretched; t is the pipe's thickness, rot a small tilt about the elbow. */
const PIPE = { seg0: 100, seg1: 800, end: 1254, tube: 738, thick: 136, riser: 1180 };
function pipeChain(uid, riserX, y, t, rot = 0, n = 6) {
  const sc = t / PIPE.thick, segW = (PIPE.seg1 - PIPE.seg0) * sc, endX = riserX - (PIPE.riser - PIPE.seg1) * sc;
  const cid = `${uid}-pseg`, eid = `${uid}-pend`;
  const piece = (x0src, x1src, at, clip) => `<g clip-path="url(#${clip})" transform="translate(${(at - x0src * sc).toFixed(1)} 0)">${k.img(A('garden-water-pipe'), 0, y - PIPE.tube * sc, 1254 * sc, 1254 * sc)}</g>`;
  return `<defs><clipPath id="${cid}" clipPathUnits="userSpaceOnUse"><rect x="${(PIPE.seg0 * sc).toFixed(1)}" y="${y - t * 2}" width="${segW.toFixed(1)}" height="${t * 4}"/></clipPath>
<clipPath id="${eid}" clipPathUnits="userSpaceOnUse"><rect x="${(PIPE.seg1 * sc).toFixed(1)}" y="${y - t * 5}" width="${((PIPE.end - PIPE.seg1) * sc).toFixed(1)}" height="${t * 7}"/></clipPath></defs>
<g transform="rotate(${rot} ${riserX} ${y})">${Array.from({ length: n }, (_, i) => piece(PIPE.seg0, PIPE.seg1, endX - segW * (n - i), cid)).join('')}${piece(PIPE.seg1, PIPE.end, endX, eid)}</g>`;
}

export function soilScene(uid) {
  const id = s => `${uid}-${s}`;
  const S = SOIL;
  const pts = [];
  for (let x = 0; x <= 1000; x += 10) pts.push([x, S.surface(x)]);
  const line = dy => pts.map(([x, y]) => `${x},${(y + dy).toFixed(1)}`).join(' ');
  const wave = (dy, amp, seed) => pts.map(([x, y]) => `${x},${(y + dy + Math.sin(x / 37 + seed) * amp + Math.sin(x / 13 + seed * 2) * amp * .4).toFixed(1)}`).join(' ');
  const sx = S.spot;
  const roots = [[110, 200], [150, 200], [200, 200], [240, 200]].map(([x, y], i) =>
    `<path d="M${x} ${y} c ${-6 + i * 3} 14 ${4 - i * 2} 26 ${-3 + i} 40 m ${3 - i} -22 c 8 6 12 12 18 22 m -22 -8 c -8 4 -12 10 -16 18" stroke="#d8c08f" stroke-width="1.6" fill="none" opacity=".55"/>`).join('');
  const slabs = Array.from({ length: 6 }, (_, i) => {
    const x = 600 + i * 50, y0 = S.surface(x) - 9, y1 = S.surface(x + 50) - 9;
    return `<polygon points="${x + 2},${y0} ${x + 48},${y1} ${x + 48},${y1 + 12} ${x + 2},${y0 + 12}" fill="url(#${id('pave')})"/><path d="M${x + 2} ${y0} L${x + 48} ${y1}" stroke="#f2ede4" stroke-width="2"/>`;
  }).join('');
  return `<svg class="soil" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="חתך של הגינה: ערוגה גבוהה, מדרון ושביל">
<defs>
  <linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb7dc"/><stop offset=".65" stop-color="#cfe3e6"/><stop offset="1" stop-color="#f1e2c2"/></linearGradient>
  <radialGradient id="${id('sun')}" cx=".86" cy=".08" r=".45"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe6a8" stop-opacity=".45"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id('top')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a2c"/><stop offset="1" stop-color="#553720"/></linearGradient>
  <linearGradient id="${id('clay')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5536"/><stop offset="1" stop-color="#7a3f27"/></linearGradient>
  <linearGradient id="${id('deep')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3322"/><stop offset="1" stop-color="#2a1c12"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98a5b"/><stop offset=".5" stop-color="#9c6e43"/><stop offset="1" stop-color="#7a522f"/></linearGradient>
  <linearGradient id="${id('pave')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2dccf"/><stop offset="1" stop-color="#a89f90"/></linearGradient>
  <linearGradient id="${id('metal')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa7b1"/><stop offset=".35" stop-color="#e3e9ed"/><stop offset=".6" stop-color="#7c8892"/><stop offset="1" stop-color="#47525b"/></linearGradient>
  <linearGradient id="${id('pipe')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3138"/><stop offset=".3" stop-color="#6b7884"/><stop offset=".55" stop-color="#363d45"/><stop offset="1" stop-color="#1b2026"/></linearGradient>
  <radialGradient id="STONE" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b9ad9b"/><stop offset="1" stop-color="#6b6052"/></radialGradient>
  <filter id="${id('grain')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="${id('blur')}"><feGaussianBlur stdDeviation="2.5"/></filter>
  <clipPath id="${id('ground')}"><polygon points="0,520 ${line(0)} 1000,520"/></clipPath>
</defs>
<rect width="1000" height="520" fill="url(#${id('sky')})"/>
<rect width="1000" height="520" fill="url(#${id('sun')})"/>
${k.img(A('garden-path-background'), 0, -20, 1000, 562, { fit: 'slice', align: 'xMidYMin', style: 'filter:blur(1.2px) saturate(.9)', op: .9 })}
<g clip-path="url(#${id('ground')})">
  <polygon points="0,520 ${line(0)} 1000,520" fill="url(#${id('top')})"/>
  ${k.img(A('garden-soil-cutaway'), -140, 40, 1280, 640)}
  <polygon points="0,520 ${wave(S.clayDepth, 3, 1)} 1000,520" fill="url(#${id('clay')})"/>
  <g stroke="#b56a44" stroke-width="1.4" fill="none" opacity=".5"><polyline points="${wave(S.clayDepth + 18, 2, 2)}"/><polyline points="${wave(S.clayDepth + 38, 2.5, 3)}"/><polyline points="${wave(S.clayDepth + 56, 2, 4)}"/></g>
  <polygon points="0,520 ${wave(S.clayDepth + 72, 4, 5)} 1000,520" fill="url(#${id('deep')})"/>
  <rect width="1000" height="520" fill="#000" filter="url(#${id('grain')})" opacity=".35"/>
  ${stones(29, 14, 20, 990, x => S.surface(x) + S.clayDepth + 70, 60)}
  <polygon points="600,${S.surface(600) + 3} 900,${S.surface(900) + 3} 900,${S.surface(900) + 22} 600,${S.surface(600) + 22}" fill="#8c8273"/>
  <g fill="#b3aa9b">${Array.from({ length: 30 }, (_, i) => { const x = 604 + i * 10; return `<circle cx="${x}" cy="${(S.surface(x) + 10 + (i % 3) * 3).toFixed(1)}" r="${1.6 + (i % 2)}"/>`; }).join('')}</g>
</g>
<polyline class="clay-line" points="${wave(S.clayDepth, 3, 1)}" fill="none" stroke="#e3a27a" stroke-width="2" stroke-dasharray="2 7" opacity=".7"/>
<polyline points="${line(0)}" fill="none" stroke="#3d2a1a" stroke-width="2"/>
<g>${tufts(3, 0, 58, S.surface)}${tufts(7, 280, 600, S.surface)}${tufts(13, 905, 1000, S.surface)}</g>
<g class="bed">
  <rect x="62" y="140" width="206" height="62" fill="url(#${id('wood')})"/>
  <path d="M62 160h206M62 181h206" stroke="#6a4729" stroke-width="2" opacity=".55"/>
  <g stroke="#5e3d22" stroke-width="1" opacity=".35" fill="none"><path d="M80 146c20 3 40-2 60 1s50 3 70 0"/><path d="M90 168c25 2 45-3 70 0s40 2 70-1"/><path d="M76 190c30 3 50-2 80 1s50 2 80-1"/></g>
  <rect x="58" y="132" width="214" height="11" rx="2" fill="#d2a776"/><rect x="58" y="132" width="214" height="3" fill="#ecc89b"/>
  <rect x="62" y="200" width="206" height="4" fill="#3d2816" opacity=".5"/>
  ${[[96, 74], [165, 84], [234, 70]].map(([x, hh]) => k.img(A('plant-healthy'), x - hh * .375, 136 - hh, hh * .75, hh)).join('')}
</g>
<g class="pipe-line">${pipeChain(uid, S.tapX, 262, 18, 3)}</g>
<g class="faucet" transform="translate(${S.tapX} ${S.surface(S.tapX)})">
  <rect x="-6" y="-66" width="12" height="36" rx="3" fill="url(#${id('metal')})"/>
  <path d="M0 -60 h24 v12" stroke="#9aa7b1" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 -62 h22" stroke="#e3e9ed" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="0" cy="-70" r="9" fill="#c8402f"/><circle cx="-3" cy="-73" r="3" fill="#f08a78"/>
</g>
<g class="path-slabs">${slabs}</g>
<g class="mulch">${Array.from({ length: 22 }, (_, i) => { const x = 905 + (i * 31) % 92; const y = S.surface(x) - 3 + (i % 3); return `<rect x="${x}" y="${y.toFixed(1)}" width="9" height="3.4" rx="1" fill="${i % 2 ? '#8b5a33' : '#a06a3c'}" transform="rotate(${(i * 41) % 90} ${x} ${y.toFixed(1)})"/>`; }).join('')}</g>
<g class="observed">
  <path d="M${sx.x0} ${S.surface(sx.x0) - 16} H ${sx.x1}" stroke="#ffb400" stroke-width="3.5" stroke-dasharray="9 7"/>
  <path d="M${sx.x0} ${S.surface(sx.x0) - 24} v16 M${sx.x1} ${S.surface(sx.x1) - 24} v16" stroke="#ffb400" stroke-width="3.5"/>
</g>
<g class="labels" font-family="Heebo, Arial" font-size="17" font-weight="700">
  ${lbl(165, 112, 'ערוגה')}
  ${lbl(225, S.pipeY + 34, 'צינור השקיה', '', '#fff', 'rgba(20,28,36,.82)')}
  ${lbl(S.tapX + 6, S.surface(S.tapX) - 100, 'ברזייה')}
  ${lbl(850, S.surface(850) - 46, 'שביל')}
  ${lbl((sx.x0 + sx.x1) / 2, S.surface(sx.x0) - 48, 'הכתם שראינו', 'lbl-spot', '#3a2600', '#ffcf4d')}
  ${lbl(560, 492, 'שכבת אדמה קשה: המים לא עוברים דרכה', '', '#ffe9da', 'rgba(60,24,12,.75)')}
</g>
<g class="wet-layer"></g>
<g class="water-layer"></g>
<g class="marks-layer"></g>
</svg>`;
}

/** Morning card: the path seen from above at the same spot, with a stain of a given size. */
export function dayPath(wet, uid = 'd') {
  const id = s => `${uid}-${s}`;
  const stain = {
    dry: `<path d="M120 84c-6-5 4-10 12-8 8-3 16 2 12 7-4 5-18 6-24 1Z" fill="#8f8776" opacity=".35"/>`,
    mid: `<path d="M92 92c-12-12 6-24 24-19 16-9 38-3 34 10 10 8-2 19-20 19-14 6-30 3-38-10Z" fill="url(#${id('wet')})"/><ellipse cx="116" cy="88" rx="14" ry="2" fill="#eef6fb" opacity=".55" transform="rotate(-18 116 88)"/>`,
    big: `<path d="M64 104c-16-20 10-38 40-30 20-16 58-10 58 10 14 8 6 28-18 30-22 12-64 8-80-10Z" fill="url(#${id('wet')})"/><path d="M150 76c10-10 26-24 44-36" stroke="url(#${id('wet')})" stroke-width="13" stroke-linecap="round"/><ellipse cx="104" cy="92" rx="22" ry="2.6" fill="#eef6fb" opacity=".55" transform="rotate(-16 104 92)"/><ellipse cx="172" cy="56" rx="9" ry="1.6" fill="#eef6fb" opacity=".5" transform="rotate(-38 172 56)"/>`
  }[wet];
  const joints = [50, 90, 130, 170, 210].map(x => `<path d="M${x - 40} 150 L${x + 50} 0" stroke="#a79d8c" stroke-width="1.4" opacity=".7"/>`).join('');
  return `<svg viewBox="0 0 240 150" aria-hidden="true" class="daypath">
<defs><radialGradient id="${id('wet')}" cx=".45" cy=".5" r=".7"><stop offset="0" stop-color="#4f4a3f"/><stop offset=".8" stop-color="#655e51"/><stop offset="1" stop-color="#7c7466"/></radialGradient>
<linearGradient id="${id('pv')}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#d7cfbf"/><stop offset="1" stop-color="#c3baa9"/></linearGradient>
<clipPath id="${id('pc')}"><path d="M0 128 C70 112 130 70 240 6 L240 74 C170 104 110 146 0 150Z"/></clipPath></defs>
<rect width="240" height="150" fill="#7a5130"/>
<g opacity=".5">${Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 61) % 240}" y="${(i * 37) % 150}" width="7" height="2.4" rx="1" fill="${i % 2 ? '#5a3a20' : '#9a6a40'}" transform="rotate(${(i * 47) % 180} ${(i * 61) % 240} ${(i * 37) % 150})"/>`).join('')}</g>
<path d="M0 128 C70 112 130 70 240 6 L240 74 C170 104 110 146 0 150Z" fill="url(#${id('pv')})"/>
<g clip-path="url(#${id('pc')})">${joints}${stain}</g>
<g><rect x="6" y="6" width="74" height="40" rx="3" fill="#8e6239"/><rect x="10" y="10" width="66" height="32" fill="#4a3220"/>${plants(12, 40, 62, 9, .9)}</g>
<path d="M0 0 L240 0 L240 150 L0 150Z" fill="url(#${id('pv')})" opacity="0"/>
</svg>`;
}

/** The garden for "what if Avi decides now?": beds, main valve, a hidden leak, a water meter dial. */
export function tradeScene(uid) {
  const id = s => `${uid}-${s}`;
  const ticks = Array.from({ length: 11 }, (_, i) => { const a = (-120 + i * 24) * Math.PI / 180; return `<path d="M${(Math.sin(a) * 40).toFixed(1)} ${(-Math.cos(a) * 40).toFixed(1)} L${(Math.sin(a) * 47).toFixed(1)} ${(-Math.cos(a) * 47).toFixed(1)}" stroke="#cfe7f3" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }).join('');
  return `<svg class="trade-scene" viewBox="0 0 600 300" role="img" aria-label="ערוגות, ברז ראשי ומונה מים">
<defs>
  <linearGradient id="${id('day')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc3e6"/><stop offset="1" stop-color="#e9efe0"/></linearGradient>
  <linearGradient id="${id('night')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061633"/><stop offset="1" stop-color="#1d3557"/></linearGradient>
  <linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bf8f5f"/><stop offset=".55" stop-color="#9c6d42"/><stop offset="1" stop-color="#6f4b2b"/></linearGradient>
  <linearGradient id="${id('soil')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a2e"/><stop offset="1" stop-color="#4a321e"/></linearGradient>
  <linearGradient id="${id('metal')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa7b1"/><stop offset=".35" stop-color="#e3e9ed"/><stop offset=".6" stop-color="#7c8892"/><stop offset="1" stop-color="#47525b"/></linearGradient>
  <radialGradient id="${id('dial')}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#16314d"/><stop offset="1" stop-color="#06121f"/></radialGradient>
  <radialGradient id="${id('pud')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7cc6ee"/><stop offset="1" stop-color="#3b84b8" stop-opacity=".6"/></radialGradient>
</defs>
${k.img(A('garden-path-background'), 0, -40, 600, 338, { fit: 'slice', align: 'xMidYMin', style: 'filter:blur(1.6px) saturate(.85) brightness(1.05)' })}
<g class="night"><rect width="600" height="300" fill="url(#${id('night')})" opacity=".88"/><circle cx="90" cy="50" r="18" fill="#f4f1dc"/><circle cx="98" cy="44" r="16" fill="#0b1d3a"/><g fill="#fff">${[[200, 30], [260, 70], [330, 24], [400, 60], [470, 26], [540, 80], [150, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g></g>
<clipPath id="${id('gr')}"><rect y="184" width="600" height="116"/></clipPath>
<g class="ground" clip-path="url(#${id('gr')})">${k.img(A('garden-soil-cutaway'), 0, 160, 600, 300)}<rect y="184" width="600" height="116" fill="#000" opacity=".12"/></g>
<g class="cracks" stroke="#2e1d10" stroke-width="2" fill="none"><path d="M40 250l20 8 10-6 18 10M120 262l14-10 22 6M230 248l16 10 14-4 12 10M300 270l18-8"/></g>
${[30, 190].map((x, i) => `<g class="bed bed-${i}"><rect x="${x}" y="172" width="140" height="50" fill="url(#${id('wood')})"/><path d="M${x} 190h140M${x} 206h140" stroke="#6a4729" stroke-width="1.5" opacity=".5"/><rect x="${x - 4}" y="166" width="148" height="9" rx="2" fill="#d2a776"/><g class="crop crop-img">${[[x + 26, 58], [x + 70, 66], [x + 114, 56]].map(([px, ph]) => `<g class="pl-ok">${k.img(A('plant-healthy'), px - ph * .375, 170 - ph, ph * .75, ph)}</g><g class="pl-wilt">${k.img(A('plant-wilted'), px - ph * .375, 172 - ph, ph * .75, ph)}</g>`).join('')}</g></g>`).join('')}
${[100, 260].map(x => `<path d="M${x} 244 V 222" stroke="#1d3a78" stroke-width="7"/><path d="M${x - 1.5} 244 V 222" stroke="#5f86c8" stroke-width="2" opacity=".7"/>`).join('')}
<defs><clipPath id="${uid}-pcut"><rect x="0" y="200" width="384" height="80"/></clipPath></defs>
<g clip-path="url(#${uid}-pcut)">${pipeChain(uid, 400, 246, 12, 0, 7)}</g>
<ellipse class="puddle" cx="330" cy="268" rx="46" ry="10" fill="url(#${id('pud')})"/>
<g class="leak" transform="translate(330 252)"><circle class="drip d1" r="4" fill="#6cc8ff"/><circle class="drip d2" r="3" fill="#6cc8ff"/><circle class="drip d3" r="3.5" fill="#6cc8ff"/></g>
<g class="valve" transform="translate(410 246)">${k.img(A('garden-valve'), -627 * 0.075, -860 * 0.075, 1254 * 0.075, 1254 * 0.075)}<g class="valve-wheel"><path d="M-30 ${-470 * 0.075} a30 14 0 1 1 8 10" fill="none" stroke="#ffd36b" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M-26 ${-470 * 0.075 + 14} l-6 -2 l3 -6" fill="none" stroke="#ffd36b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<g class="meter" transform="translate(515 120)"><rect x="-62" y="-70" width="124" height="166" rx="16" fill="#0b1d30" stroke="#4beeff" stroke-opacity=".55" stroke-width="2"/>
  <text x="0" y="-48" text-anchor="middle" fill="#cfe9f7" font-family="Heebo, Arial" font-size="15" font-weight="700">מונה המים</text>
  <g transform="translate(0 6)"><circle r="50" fill="url(#${id('dial')})" stroke="url(#${id('metal')})" stroke-width="5"/>${ticks}
  <g class="meter-needle"><path d="M-3 0 L0 -42 L3 0Z" fill="#ff8a5c"/><circle r="5" fill="#e3e9ed"/></g></g>
  <text class="meter-lbl" x="0" y="82" text-anchor="middle" fill="#9fe9ff" font-family="Heebo, Arial" font-size="14" font-weight="700">מים שהתבזבזו</text></g>
</svg>`;
}
