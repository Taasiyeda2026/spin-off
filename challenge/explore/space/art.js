import { img, asset, box, R } from '../art/kit.js';
// Shared space illustrations for every exploration space. Trusted SVG built in code.

/** A space station in orbit above the Earth. Classes: .st-body (floats), .st-glow (alarm), .st-q (where?). */
export function stationScene(uid) {
  const id = s => `${uid}-${s}`;
  const q = (x, y, d) => `<g class="st-q" style="animation-delay:${d}s" transform="translate(${x} ${y})"><circle r="15" fill="#ffb400"/><text y="6" text-anchor="middle" font-family="Heebo, Arial" font-size="19" font-weight="900" fill="#2a1a00">?</text></g>`;
  return `<svg class="station" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="תחנת חלל מעל כדור הארץ">
<defs>
  <radialGradient id="${id('space')}" cx=".7" cy=".2" r="1"><stop offset="0" stop-color="#0c1d3f"/><stop offset="1" stop-color="#01040c"/></radialGradient>
  <radialGradient id="${id('earth')}" cx=".62" cy=".18" r=".8"><stop offset="0" stop-color="#4aa3e0"/><stop offset=".45" stop-color="#1d63a8"/><stop offset="1" stop-color="#05203f"/></radialGradient>
  <linearGradient id="${id('sol')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a5ea8"/><stop offset=".5" stop-color="#173c78"/><stop offset="1" stop-color="#2c6bbd"/></linearGradient>
  <linearGradient id="${id('mod')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9ca6"/><stop offset=".3" stop-color="#f1f4f6"/><stop offset=".65" stop-color="#b8c2c9"/><stop offset="1" stop-color="#5c6871"/></linearGradient>
  <linearGradient id="${id('truss')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dfe3"/><stop offset="1" stop-color="#7d8890"/></linearGradient>
  <filter id="${id('glow')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="${id('soft')}"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
${img(asset('shared', 'space-earth-horizon'), 0, 0, 800, 340, { fit: 'slice', align: 'xMidYMax' })}
<g class="st-body">
  <g transform="translate(460 138) rotate(-4)">
    ${img(asset('shared', 'space-station'), -215, -125, 430, 256)}
    <g class="st-glow" filter="url(#${id('glow')})"><rect x="-130" y="-95" width="260" height="190" rx="40" fill="#ff4d3d"/></g>
    ${q(-95, -2, 0)}${q(0, -62, .3)}${q(95, 0, .6)}${q(0, 58, .9)}
  </g>
</g>
<g class="st-astro" transform="translate(120 60) rotate(-12)">${img(asset('shared', 'astronaut'), 0, 0, 70, 122)}</g>
</svg>`;
}

/** The real craft of the story (key from the kit, e.g. 'leak-door/voyager-1') over the Earth's horizon, so the
 *  space part shows the very craft it tells about, not a generic station. Same classes as stationScene.
 *  opts: label (aria), w (craft width, default 360), x/y (centre), rot, q ([[x,y]...] question marks relative to
 *  the centre), astro (show the astronaut), horizon (false: deep space, for a probe far from the Earth). */
export function craftScene(uid, key, opts = {}) {
  const id = s => `${uid}-${s}`;
  const w = opts.w || 360, hh = w / R[key], cx = opts.x ?? 470, cy = opts.y ?? 150;
  const q = (x, y, d) => `<g class="st-q" style="animation-delay:${d}s" transform="translate(${x} ${y})"><circle r="15" fill="#ffb400"/><text y="6" text-anchor="middle" font-family="Heebo, Arial" font-size="19" font-weight="900" fill="#2a1a00">?</text></g>`;
  const marks = (opts.q || [[-w * .25, 0], [w * .25, 0], [0, -hh * .3]]).map(([x, y], i) => q(x, y, i * .3)).join('');
  const bg = opts.horizon === false
    ? `<rect width="800" height="340" fill="url(#${id('space')})"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 137) % 800}" cy="${(i * 71) % 340}" r="${i % 5 ? 1 : 1.8}" fill="#fff" opacity="${.35 + (i % 4) * .15}"/>`).join('')}`
    : img(asset('shared', 'space-earth-horizon'), 0, 0, 800, 340, { fit: 'slice', align: 'xMidYMax' });
  return `<svg class="station" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${opts.label || ''}">
<defs>
  <radialGradient id="${id('space')}" cx=".7" cy=".2" r="1"><stop offset="0" stop-color="#0c1d3f"/><stop offset="1" stop-color="#01040c"/></radialGradient>
  <filter id="${id('glow')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
${bg}
<g class="st-body">
  <g transform="translate(${cx} ${cy}) rotate(${opts.rot || 0})">
    ${box(key, -w / 2, -hh / 2, w)}
    <g class="st-glow" filter="url(#${id('glow')})"><rect x="${-w * .32}" y="${-hh * .38}" width="${w * .64}" height="${hh * .76}" rx="40" fill="#ff4d3d"/></g>
    ${marks}
  </g>
</g>
${opts.astro ? `<g class="st-astro" transform="translate(120 60) rotate(-12)">${img(asset('shared', 'astronaut'), 0, 0, 70, 122)}</g>` : ''}
</svg>`;
}
