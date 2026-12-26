// Shared drawing kit for the exploration spaces: semi-realistic SVG parts (light from the top right,
// soft shadows, gradients) that every mission's art module composes into its own scenes.
// Everything returns trusted markup built in code. Ids are scoped by the caller's uid.

export const FONT = 'Heebo, Rubik, Arial, sans-serif';
export const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
export const svg = (vb, label, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}">${body}</svg>`;

/** Common gradients and filters. Use: kit.defs(id) once per scene, then fill="url(#${id('sky')})". */
export function defs(id, tone = 'day') {
  const sky = { day: ['#7fbfe9', '#d9eef8'], warm: ['#f2b56f', '#fde5c0'], dusk: ['#2e3f74', '#e48d6b'], grey: ['#9fb0bf', '#dfe5ea'], night: ['#0b1838', '#24406e'] }[tone];
  return `<defs>
<linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
<linearGradient id="${id('grass')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cbf6b"/><stop offset="1" stop-color="#6c9147"/></linearGradient>
<linearGradient id="${id('grass2')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6cf8a"/><stop offset="1" stop-color="#8fb066"/></linearGradient>
<linearGradient id="${id('soil')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6544"/><stop offset="1" stop-color="#5a3f29"/></linearGradient>
<linearGradient id="${id('pave')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d2c4"/><stop offset="1" stop-color="#b9b0a0"/></linearGradient>
<linearGradient id="${id('metal')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8890"/><stop offset=".35" stop-color="#e9eef1"/><stop offset=".7" stop-color="#aab4bb"/><stop offset="1" stop-color="#6d7880"/></linearGradient>
<linearGradient id="${id('glass')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfeaf7" stop-opacity=".9"/><stop offset=".5" stop-color="#7fb5d6" stop-opacity=".7"/><stop offset="1" stop-color="#b9def0" stop-opacity=".9"/></linearGradient>
<linearGradient id="${id('wall')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe6d6"/><stop offset="1" stop-color="#d6c9b2"/></linearGradient>
<linearGradient id="${id('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a4a"/><stop offset="1" stop-color="#7d5230"/></linearGradient>
<linearGradient id="${id('water')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb2e0"/><stop offset="1" stop-color="#2a6f9e"/></linearGradient>
<radialGradient id="${id('sun')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>
<radialGradient id="${id('shadow')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#132414" stop-opacity=".45"/><stop offset="1" stop-color="#132414" stop-opacity="0"/></radialGradient>
<radialGradient id="${id('vig')}" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<filter id="${id('blur')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="${id('soft')}"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="${id('drop')}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".3"/></filter>
</defs>`;
}

export const sky = (id, w, h) => `<rect width="${w}" height="${h}" fill="url(#${id('sky')})"/>`;
export const sun = (id, x, y, r = 70, cls = '') => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#${id('sun')})"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#fff6c9"/></g>`;
export const cloud = (x, y, s = 1, op = .95, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><g fill="#fff"><ellipse cx="0" cy="0" rx="60" ry="26"/><circle cx="-28" cy="-14" r="26"/><circle cx="12" cy="-24" r="32"/><circle cx="44" cy="-8" r="22"/></g><ellipse cx="4" cy="12" rx="62" ry="10" fill="#c7d6e3" opacity=".6"/></g>`;
export const hills = (id, w, y, far = '#b9c8a3', near = null) => `<path d="M0 ${y} Q${w * .16} ${y - 70} ${w * .33} ${y - 25} T${w * .7} ${y - 50} T${w} ${y - 20} V${y + 400} H0Z" fill="${far}" opacity=".75"/>
<path d="M0 ${y + 50} Q${w * .2} ${y - 10} ${w * .42} ${y + 35} T${w * .82} ${y + 20} T${w} ${y + 40} V${y + 400} H0Z" fill="${near || `url(#${id('grass')})`}"/>`;

/** A leafy tree. s=1 is about 200 units tall from (x,y) = foot of the trunk. */
export function tree(x, y, s = 1, kind = 'round', cls = '') {
  const t = `<path d="M-10 0 Q-6 -60 -4 -100 H6 Q8 -60 12 0Z" fill="#6a4b31"/><path d="M0 -70 Q20 -90 34 -92" stroke="#6a4b31" stroke-width="7" fill="none"/>`;
  const crown = kind === 'pine'
    ? `<path d="M0 -230 L48 -120 H22 L60 -40 H-60 L-22 -120 H-48Z" fill="#3e6b3a"/><path d="M0 -230 L48 -120 H22 L60 -40 H0Z" fill="#335c31"/>`
    : `<g fill="#4f7a3c"><circle cx="0" cy="-140" r="70"/><circle cx="-55" cy="-110" r="48"/><circle cx="55" cy="-112" r="50"/><circle cx="20" cy="-180" r="44"/></g><g fill="#6b9a4f" opacity=".85"><circle cx="22" cy="-165" r="34"/><circle cx="58" cy="-125" r="26"/><circle cx="-20" cy="-150" r="28"/></g><g fill="#3c6330" opacity=".5"><circle cx="-50" cy="-92" r="26"/><circle cx="-10" cy="-96" r="30"/></g>`;
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="10" cy="2" rx="80" ry="12" fill="#1c3018" opacity=".25"/>${t}${crown}</g>`;
}
export const bush = (x, y, s = 1, c = '#5d8a45') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="46" ry="8" fill="#1c3018" opacity=".25"/><g fill="${c}"><circle cx="-22" cy="-18" r="22"/><circle cx="4" cy="-28" r="28"/><circle cx="28" cy="-16" r="20"/></g><circle cx="10" cy="-36" r="14" fill="#7aa85a" opacity=".8"/></g>`;
export const grass = (x, y, n = 6, c = '#5f8a3e') => `<g stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none">${Array.from({ length: n }, (_, i) => `<path d="M${x + i * 7} ${y} q${(i % 2 ? 4 : -4)} -10 ${(i % 3) - 1} -${14 + (i * 5) % 9}"/>`).join('')}</g>`;
export const rock = (x, y, s = 1, c = '#a79f90') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="2" rx="62" ry="10" fill="#000" opacity=".2"/><path d="M-56 0 Q-50 -40 -10 -46 Q40 -50 58 0Z" fill="${c}"/><path d="M-30 -30 Q0 -40 30 -34" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/></g>`;

/** A child, front view, about 150 units tall, feet at (x,y). o: {shirt, pants, hair, skin, cap, arm: 'down'|'up'|'point', bag} */
export function kid(x, y, s = 1, o = {}, cls = '') {
  const skin = o.skin || '#e8b48c', shirt = o.shirt || '#2f83ff', pants = o.pants || '#2c3e57', hair = o.hair || '#3a2a1e';
  const armR = o.arm === 'up' ? 'M22 -96 Q40 -120 44 -146' : o.arm === 'point' ? 'M22 -96 Q48 -100 70 -108' : 'M22 -96 Q32 -70 30 -50';
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">
<ellipse cx="0" cy="2" rx="34" ry="7" fill="#000" opacity=".22"/>
<path d="M-15 -52 L-17 -4 H-5 L-1 -48 L3 -48 L7 -4 H19 L15 -52Z" fill="${pants}"/>
<ellipse cx="-11" cy="-2" rx="10" ry="5" fill="#2a2a2a"/><ellipse cx="13" cy="-2" rx="10" ry="5" fill="#2a2a2a"/>
${o.bag ? `<rect x="-30" y="-104" width="60" height="50" rx="12" fill="${o.bag}"/>` : ''}
<path d="M-22 -104 Q0 -112 22 -104 L24 -50 H-24Z" fill="${shirt}"/><path d="M-22 -104 Q-6 -108 0 -106 L-2 -50 H-24Z" fill="#000" opacity=".12"/>
<path d="M-22 -96 Q-32 -70 -30 -50" stroke="${shirt}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="-30" cy="-48" r="6" fill="${skin}"/>
<path d="${armR}" stroke="${shirt}" stroke-width="11" stroke-linecap="round" fill="none"/>
<circle cx="${o.arm === 'up' ? 44 : o.arm === 'point' ? 72 : 30}" cy="${o.arm === 'up' ? -150 : o.arm === 'point' ? -109 : -48}" r="6" fill="${skin}"/>
<rect x="-5" y="-114" width="10" height="10" fill="${skin}"/>
<ellipse cx="0" cy="-130" rx="19" ry="21" fill="${skin}"/>
<path d="M-20 -132 Q-20 -156 0 -156 Q20 -156 20 -132 Q12 -146 -2 -144 Q-14 -144 -20 -132Z" fill="${hair}"/>
${o.cap ? `<path d="M-20 -140 Q0 -164 20 -140Z" fill="${o.cap}"/><path d="M14 -142 h18 v4 h-18z" fill="${o.cap}"/>` : ''}
<circle cx="-7" cy="-130" r="2.2" fill="#2a1a10"/><circle cx="7" cy="-130" r="2.2" fill="#2a1a10"/><path d="M-6 -120 Q0 -116 6 -120" stroke="#8a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
</g>`;
}

/** An adult (instructor, inspector, worker), about 185 units tall. */
export function adult(x, y, s = 1, o = {}, cls = '') {
  return kid(x, y, s * 1.22, { shirt: '#4a6b8a', pants: '#2b3440', hair: '#2a1d14', skin: '#d9a07a', ...o }, cls);
}

export const bench = (id, x, y, s = 1, cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="110" ry="12" fill="#000" opacity=".22"/>
<rect x="-96" y="-40" width="10" height="40" fill="#4b4f55"/><rect x="86" y="-40" width="10" height="40" fill="#4b4f55"/>
<rect x="-104" y="-50" width="208" height="14" rx="4" fill="url(#${id('wood')})"/><rect x="-104" y="-92" width="208" height="12" rx="4" fill="url(#${id('wood')})"/><rect x="-104" y="-74" width="208" height="12" rx="4" fill="url(#${id('wood')})"/>
<rect x="-96" y="-94" width="8" height="46" fill="#4b4f55"/><rect x="88" y="-94" width="8" height="46" fill="#4b4f55"/></g>`;

/** A school or apartment building. */
export function building(id, x, y, w, hgt, o = {}) {
  const cols = Math.max(2, Math.floor(w / 60)), rows = Math.max(1, Math.floor((hgt - 40) / 70));
  const win = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) win.push(`<rect x="${x + 18 + c * (w - 36) / cols}" y="${y + 26 + r * 70}" width="${(w - 36) / cols - 16}" height="40" rx="3" fill="url(#${id('glass')})" stroke="#8a8070" stroke-width="2"/>`);
  return `<g class="${o.cls || ''}"><rect x="${x + 10}" y="${y + 10}" width="${w}" height="${hgt}" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="${o.color || `url(#${id('wall')})`}"/><rect x="${x - 6}" y="${y - 10}" width="${w + 12}" height="14" fill="${o.roof || '#a4523a'}"/>${win.join('')}</g>`;
}

/** A thermometer whose column is <rect class="th-col"> (set y/height with thermoSet). */
export function thermo(x, y, s = 1, cls = '') {
  return `<g class="therm ${cls}" transform="translate(${x} ${y}) scale(${s})"><rect x="-11" y="-150" width="22" height="150" rx="11" fill="#f4f7fa" stroke="#8a98a6" stroke-width="2"/><circle cx="0" cy="8" r="18" fill="#f4f7fa" stroke="#8a98a6" stroke-width="2"/><rect class="th-col tr" x="-5" y="-60" width="10" height="66" rx="5" fill="#e2503c"/><circle cx="0" cy="8" r="12" fill="#e2503c"/><g stroke="#8a98a6" stroke-width="2">${Array.from({ length: 7 }, (_, i) => `<path d="M11 ${-130 + i * 20} h-6"/>`).join('')}</g></g>`;
}
/** Fill a kit thermometer: f from 0 (cold) to 1 (hot). */
export function thermoSet(g, f) {
  const col = g?.querySelector('.th-col');
  if (!col) return;
  const top = -140 * Math.max(0, Math.min(1, f));
  col.setAttribute('y', String(top.toFixed(0))); col.setAttribute('height', String((6 - top).toFixed(0)));
  col.style.fill = f > .62 ? '#e2503c' : f > .4 ? '#f0a03c' : '#3d86c0';
}

/** A tag: rounded label with text, for in-scene readings. */
export const tag = (x, y, text, o = {}) => `<g class="${o.cls || ''}" transform="translate(${x} ${y})"><rect x="${-(o.w || 90) / 2}" y="-20" width="${o.w || 90}" height="40" rx="20" fill="${o.bg || '#0b1a33'}" opacity="${o.op ?? .92}"/><text y="8" text-anchor="middle" font-size="${o.size || 22}" font-weight="800" fill="${o.fg || '#fff'}" font-family="${FONT}" class="${o.tcls || ''}">${text}</text></g>`;

export const bird = (x, y, s = 1, c = '#2a2f36', cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="16" ry="9" fill="${c}"/><circle cx="14" cy="-6" r="7" fill="${c}"/><path d="M20 -6 l8 2 l-8 2z" fill="#e3a03a"/><path d="M-4 -4 Q-14 -22 -26 -16 Q-16 -8 -4 2Z" fill="${c}" opacity=".85"/><path d="M-16 2 l-12 6 l10 0z" fill="${c}"/><circle cx="16" cy="-7" r="1.6" fill="#fff"/></g>`;

/** Space: a starfield with a fixed seed. */
export function stars(w, h, n = 80, seed = 7) {
  const r = rnd(seed);
  return `<g fill="#fff">${Array.from({ length: n }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(0.4 + r() * 1.3).toFixed(1)}" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`).join('')}</g>`;
}
export function spaceDefs(id) {
  return `<defs>
<radialGradient id="${id('space')}" cx=".7" cy=".2" r="1"><stop offset="0" stop-color="#0c1d3f"/><stop offset="1" stop-color="#01040c"/></radialGradient>
<radialGradient id="${id('earth')}" cx=".62" cy=".2" r=".8"><stop offset="0" stop-color="#4aa3e0"/><stop offset=".45" stop-color="#1d63a8"/><stop offset="1" stop-color="#05203f"/></radialGradient>
<radialGradient id="${id('mars')}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e98a5a"/><stop offset=".6" stop-color="#b4522e"/><stop offset="1" stop-color="#4a1a0c"/></radialGradient>
<radialGradient id="${id('moon')}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e6e6e2"/><stop offset=".6" stop-color="#a9a9a4"/><stop offset="1" stop-color="#4b4b48"/></radialGradient>
<linearGradient id="${id('sol')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a5ea8"/><stop offset=".5" stop-color="#173c78"/><stop offset="1" stop-color="#2c6bbd"/></linearGradient>
<linearGradient id="${id('foil')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4d27a"/><stop offset=".5" stop-color="#b98a2e"/><stop offset="1" stop-color="#f0c75e"/></linearGradient>
<linearGradient id="${id('metal')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9ca6"/><stop offset=".3" stop-color="#f1f4f6"/><stop offset=".65" stop-color="#b8c2c9"/><stop offset="1" stop-color="#5c6871"/></linearGradient>
<linearGradient id="${id('panel')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16304f"/><stop offset="1" stop-color="#0a1a30"/></linearGradient>
<filter id="${id('glow')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="${id('soft')}"><feGaussianBlur stdDeviation="2.5"/></filter>
</defs>`;
}
export const spaceBg = (id, w, h, seed = 7) => `<rect width="${w}" height="${h}" fill="url(#${id('space')})"/>${stars(w, h, Math.round(w * h / 3000), seed)}`;
/** The Earth's limb at the bottom of a space scene. */
export const earthLimb = (id, cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="none" stroke="#5fc4ff" stroke-width="22" opacity=".3" filter="url(#${id('glow')})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id('earth')})"/><g fill="#fff" opacity=".5" filter="url(#${id('soft')})"><ellipse cx="${cx + r * .3}" cy="${cy - r * .93}" rx="${r * .2}" ry="10"/><ellipse cx="${cx - r * .2}" cy="${cy - r * .97}" rx="${r * .14}" ry="7"/></g>`;
/** A small satellite body with two solar wings. */
export const satellite = (id, x, y, s = 1, o = {}) => `<g class="${o.cls || ''}" transform="translate(${x} ${y}) scale(${s}) rotate(${o.rot || 0})"><rect x="-74" y="-12" width="52" height="24" fill="url(#${id('sol')})" stroke="#8a6a2a"/><rect x="22" y="-12" width="52" height="24" fill="url(#${id('sol')})" stroke="#8a6a2a"/><path d="M-22 0 H22" stroke="#aab" stroke-width="3"/><rect x="-18" y="-20" width="36" height="40" rx="4" fill="url(#${id(o.body || 'foil')})"/>${o.dish ? `<path d="M-12 20 Q0 40 12 20Z" fill="#e8ecef" stroke="#99a"/>` : ''}</g>`;
/** Inside a station module: curved walls, handrails, a window. */
export const moduleInside = (id, w, h) => `<rect width="${w}" height="${h}" fill="#dfe4e8"/><path d="M0 0 H${w} V${h * .14} Q${w / 2} ${h * .24} 0 ${h * .14}Z" fill="#c4ccd3"/><path d="M0 ${h} H${w} V${h * .86} Q${w / 2} ${h * .76} 0 ${h * .86}Z" fill="#b5bec6"/>${Array.from({ length: Math.floor(w / 120) }, (_, i) => `<rect x="${40 + i * 120}" y="${h * .3}" width="90" height="${h * .4}" rx="8" fill="#eef1f4" stroke="#c0c8cf" stroke-width="2"/><circle cx="${85 + i * 120}" cy="${h * .5}" r="5" fill="#9aa6b0"/>`).join('')}<path d="M0 ${h * .26} H${w} M0 ${h * .74} H${w}" stroke="#f2c14e" stroke-width="5" opacity=".8"/>`;

// ---------- painted game assets (assets/<game>/game/*.webp, assets/shared/game/*.webp) ----------
/** URL of a painted asset, resolved from this module so it works from any page. */
export const asset = (game, name) => new URL(`../assets/${game}/game/${name}.webp`, import.meta.url).href;
/** A painted image placed in the scene: x,y is the top-left corner, w,h the box. The picture keeps its
 *  proportions (fit: 'meet' shows all of it, 'slice' fills and crops). */
export const img = (href, x, y, w, h, o = {}) => `<image class="${o.cls || ''}" href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${o.align || 'xMidYMid'} ${o.fit || 'meet'}"${o.op != null ? ` opacity="${o.op}"` : ''}${o.style ? ` style="${o.style}"` : ''}${o.clip ? ` clip-path="url(#${o.clip})"` : ''}/>`;
/** A figure standing with its feet at (x, y), h tall; ratio is the picture's width / height. */
export const stand = (href, x, y, h, ratio, o = {}) => img(href, x - h * ratio / 2, y - h, h * ratio, h, o);
/** Background painting covering the whole scene. */
export const backdrop = (href, w, h, o = {}) => img(href, 0, 0, w, h, { fit: 'slice', ...o });
/** Ratios (width / height) of the painted figures and objects, from the files themselves. */
export const R = {
  'cool-comfort/bench': 1.9504,
  'cool-comfort/schoolyard-background': 1.7857,
  'cool-comfort/schoolyard-wall': 2.6635,
  'cool-comfort/schoolyard-no-branch': 1.7857,
  'cool-comfort/shade-canopy': 1.6155,
  'cool-comfort/shadow-yard-background': 1.9237,
  'cool-comfort/yard-branch': 0.9826,
  'cool-drink/backpack': 0.7058,
  'cool-drink/backpack-front-layer': 0.7058,
  'cool-drink/backpack-mesh-pocket': 0.7058,
  'cool-drink/bottle-dark': 0.3055,
  'cool-drink/bottle-light': 0.3055,
  'cool-drink/earth-orbit': 1.0129,
  'cool-drink/trail-panorama': 5.0000,
  'cool-drink/trail-rest-background': 1.9231,
  'cool-food/bus-cutaway': 2.0982,
  'cool-food/bus-door': 1.6823,
  'cool-food/cooler-body': 1.5000,
  'cool-food/cooler-food-insert': 1.8733,
  'cool-food/cooler-front-layer': 1.4608,
  'cool-food/cooler-lid': 1.5000,
  'cool-food/cooler-lid-open': 1.8286,
  'cool-food/rest-area-background': 2.0982,
  'cool-food/road-background': 2.6253,
  'cool-food/traffic-car': 2.6893,
  'inspect-bridge/bridge-barrier': 2.0570,
  'inspect-bridge/bridge-erosion-gap': 2.5939,
  'inspect-bridge/bridge-full': 6.1333,
  'inspect-bridge/bridge-support-closeup': 0.9629,
  'inspect-bridge/river-bank-background': 2.2727,
  'inspect-bridge/shuttle-inspection-boom': 8.1165,
  'inspect-bridge/space-shuttle-underside': 1.3111,
  'inspect-pipe/drain-ground-cutaway': 1.9231,
  'inspect-pipe/drain-pipe-cutaway': 3.0588,
  'inspect-pipe/drain-pipe-straight': 6.1660,
  'inspect-pipe/pipe-interior-background': 1.0000,
  'inspect-pipe/pipe-mouth-bend-view': 1.0000,
  'inspect-pipe/pipe-interior-rings': 1.0000,
  'inspect-pipe/inspection-flashlight': 2.0000,
  'inspect-pipe/station-solar-array-edge': 3.2000,
  'inspect-pipe/pipe-leaf-blockage': 1.2500,
  'inspect-pipe/station-camera-light-arm': 3.5850,
  'inspect-pipe/station-inspection-module': 3.1757,
  'inspect-pole/father-phone': 0.3393,
  'inspect-pole/father-standing': 0.3358,
  'inspect-pole/lake-surface': 3.1754,
  'inspect-pole/lake-terrain': 3.4730,
  'inspect-pole/maya-pointing': 0.4521,
  'inspect-pole/power-insulator': 0.6667,
  'inspect-pole/power-pole': 0.3689,
  'inspect-pole/power-pole-side': 0.1999,
  'inspect-pole/street-background': 1.6216,
  'leak-door/door-motion-sensor': 2.4498,
  'leak-door/librarian': 0.2832,
  'leak-door/library-display-stand': 0.5143,
  'leak-door/library-entrance-background': 1.7778,
  'leak-door/library-visitor-wheelchair': 1.0870,
  'leak-door/sliding-door-panel': 0.3406,
  'leak-door/voyager-1': 1.0209,
  'leak-light/art-table': 1.3333,
  'leak-light/classroom-background': 1.7768,
  'leak-light/classroom-light-fixture': 1.3333,
  'leak-light/classroom-teacher': 0.4201,
  'leak-light/gyroscope': 0.7295,
  'leak-light/hubble-telescope': 1.5059,
  'leak-water/garden-path-background': 1.7778,
  'leak-water/garden-path-morning': 1.7768,
  'leak-water/garden-path-noon': 1.7768,
  'leak-water/garden-soil-cutaway': 1.8734,
  'leak-water/garden-valve': 1.0000,
  'leak-water/garden-water-pipe': 1.0000,
  'leak-water/pipe-elbow': 1.0000,
  'leak-water/pipe-joint-leak': 2.0000,
  'leak-water/pipe-riser': 0.3000,
  'leak-water/pipe-straight': 20.0000,
  'leak-water/plant-healthy': 0.7500,
  'leak-water/plant-wilted': 0.7500,
  'message-broadcast/broadcast-camera': 1.3690,
  'message-broadcast/grandfather': 0.3576,
  'message-broadcast/grandmother': 0.3989,
  'message-broadcast/grandparents-living-room': 1.0000,
  'message-broadcast/school-stage-background': 1.7391,
  'message-broadcast/stage-performer': 0.5495,
  'message-broadcast/television-frame': 1.5061,
  'message-broadcast/wifi-router': 1.2090,
  'message-calls/apollo-8': 2.1649,
  'message-calls/boy-phone': 0.2876,
  'message-calls/bus-interior-background': 2.3810,
  'message-calls/bus-side': 2.5000,
  'message-calls/earth-globe': 1.0000,
  'message-calls/home-interior-background': 2.1739,
  'message-calls/moon': 0.9932,
  'message-calls/mother-at-home': 0.2819,
  'message-calls/signal-road-background': 2.9412,
  'message-field/guide-phone-raised': 0.4045,
  'message-field/hill-trail-background': 2.0833,
  'message-field/mars-rover': 1.4979,
  'message-field/mars-terrain': 2.1169,
  'message-field/moon-terrain': 2.1169,
  'message-field/nature-park-map': 2.1739,
  'message-field/park-rest-parking-background': 2.3810,
  'navigation-equipment/coat-blue': 2.0765,
  'navigation-equipment/coat-olive': 2.0784,
  'navigation-equipment/equipment-shelves': 1.5000,
  'navigation-equipment/green-keychain': 1.5000,
  'navigation-equipment/green-ribbon': 1.5000,
  'navigation-equipment/green-sports-bottle': 0.2754,
  'navigation-equipment/navy-sports-bag': 1.8153,
  'navigation-equipment/space-cargo-bag': 1.1597,
  'navigation-equipment/space-cargo-wall': 2.3810,
  'navigation-equipment/sports-bench': 7.0043,
  'navigation-equipment/sports-hall-background': 1.5635,
  'plants-greenhouse/drip-irrigation-kit': 1.4000,
  'plants-greenhouse/greenhouse-experiment-background': 1.7778,
  'plants-greenhouse/greenhouse-grow-light': 2.4000,
  'plants-greenhouse/greenhouse-interior': 1.7778,
  'plants-greenhouse/greenhouse-shade-screen': 1.7143,
  'plants-greenhouse/plant-monitoring-sensor': 0.6000,
  'plants-greenhouse/seedling-healthy': 0.7500,
  'plants-greenhouse/seedling-recovered': 0.7500,
  'plants-greenhouse/seedling-tall-weak': 0.7500,
  'plants-greenhouse/seedling-wilted': 0.7500,
  'plants-greenhouse/soil-dry-cutaway': 1.0000,
  'plants-greenhouse/soil-moist-cutaway': 1.0000,
  'plants-greenhouse/space-greenhouse-interior': 1.7778,
  'plants-greenhouse/space-plant-growth-chamber': 1.2500,
  'plants-roof/rooftop-exposed-planter': 1.4000,
  'plants-roof/rooftop-garden-overview': 1.7778,
  'plants-roof/rooftop-sheltered-planter': 1.4000,
  'plants-vacation/vacation-classroom': 1.7778,
  'plants-vacation/vacation-plants-after': 1.4000,
  'plants-vacation/vacation-plants-before': 1.4000,
  'observe-nature/river-trail-aerial': 1.7778,
  'observe-nature/river-trail-after': 1.7778,
  'observe-nature/river-trail-before': 1.7778,
  'observe-nest/adult-bird-feeding': 1.0000,
  'observe-nest/adult-bird-flying': 1.3333,
  'observe-nest/adult-bird-perched': 1.0000,
  'observe-nest/earth-observation-landscape': 1.7778,
  'observe-nest/foreground-leaf-cluster': 1.3333,
  'observe-nest/nest-empty': 1.4286,
  'observe-nest/nest-with-chicks': 1.4286,
  'observe-nest/nest-with-eggs': 1.4286,
  'observe-nest/nesting-branch': 2.3333,
  'observe-nest/nesting-tree-background': 1.7778,
  'observe-nest/observation-camera-tripod': 0.7143,
  'observe-nest/orbital-observation-camera': 1.2727,
  'observe-nest/tree-canopy-background': 1.7778,
  'observe-nest/wildlife-camera': 0.7000,
  'observe-sport/race-finish-oblique-view': 1.5000,
  'observe-sport/race-finish-overview': 1.7778,
  'observe-sport/race-finish-side-view': 1.5000,
  'reuse-lights/ceiling-light-off': 2.4000,
  'reuse-lights/ceiling-light-on': 2.4000,
  'reuse-lights/corridor-corner-background': 1.7778,
  'reuse-lights/corridor-window': 0.8333,
  'reuse-lights/daylight-sensor': 1.0000,
  'reuse-lights/energy-monitor': 1.4286,
  'reuse-lights/light-meter': 0.6364,
  'reuse-lights/occupancy-sensor': 1.4000,
  'reuse-lights/orbital-solar-array': 1.5000,
  'reuse-lights/school-corridor-background': 1.7778,
  'reuse-lights/school-corridor-evening': 1.7778,
  'reuse-lights/space-station-led-panel': 2.4000,
  'reuse-lights/space-station-work-module': 1.7778,
  'reuse-lights/wall-light-switch': 0.7143,
  'reuse-materials/makers-workshop-background': 1.7778,
  'reuse-materials/reusable-materials': 1.4000,
  'reuse-materials/unusable-materials': 1.4000,
  'reuse-water/community-garden-after-rain': 1.7778,
  'reuse-water/dry-garden-bed-cutaway': 1.4000,
  'reuse-water/moist-garden-bed-cutaway': 1.4000,
  'shared/astronaut': 0.5719,
  'shared/boy-01': 0.3273,
  'shared/boy-02': 0.2907,
  'shared/boy-03': 0.2822,
  'shared/boy-sitting': 0.6667,
  'shared/deep-space': 2.3645,
  'shared/girl-01': 0.2876,
  'shared/girl-02': 0.5830,
  'shared/girl-03': 0.2681,
  'shared/girl-sitting': 0.6665,
  'shared/guide-male': 0.3885,
  'shared/guide-standing': 0.5430,
  'shared/launch-rocket': 0.2169,
  'shared/maintenance-worker': 0.3442,
  'shared/recovery-vehicle': 2.3846,
  'shared/return-capsule': 1.2005,
  'shared/satellite': 2.1518,
  'shared/school-building': 2.3308,
  'shared/space-earth-horizon': 2.3810,
  'shared/space-station': 1.6818,
  'shared/space-station-interior': 1.5000,
  'shared/tree-01': 0.9990,
  'shared/tree-02': 1.4411,
};
/** Place by asset key 'game/name' with its own ratio: feet (bottom centre) at x,y, h tall. */
/** Transparent margin under the feet, as a share of the picture's height, for figures that have one:
 *  put() lowers the picture by it so the feet, not the picture's edge, stand on y. */
export const FOOT = { 'shared/girl-02': 0.042 };
export const put = (key, x, y, h, o = {}) => { const [g, n] = key.split('/'); return stand(asset(g, n), x, y + h * (FOOT[key] || 0), h, R[key], o); };
/** Place by asset key with the box given by its width; top-left at x,y. */
export const box = (key, x, y, w, o = {}) => { const [g, n] = key.split('/'); return img(asset(g, n), x, y, w, w / R[key], o); };
