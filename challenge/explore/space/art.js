// Shared space illustrations for every exploration space. Trusted SVG built in code.

/** A space station in orbit above the Earth. Classes: .st-body (floats), .st-glow (alarm), .st-q (where?). */
export function stationScene(uid) {
  const id = s => `${uid}-${s}`;
  let r = 17;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  const stars = Array.from({ length: 90 }, () => `<circle cx="${(rnd() * 800).toFixed(0)}" cy="${(rnd() * 340).toFixed(0)}" r="${(0.4 + rnd() * 1.2).toFixed(1)}" opacity="${(0.3 + rnd() * 0.7).toFixed(2)}"/>`).join('');
  const panel = (x, y, w, hgt) => `<g><rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="url(#${id('sol')})" stroke="#8a6a2a" stroke-width="1.2"/>${Array.from({ length: Math.floor(w / 12) }, (_, i) => `<path d="M${x + 12 * (i + 1)} ${y}v${hgt}" stroke="#0b1f3d" stroke-width="1" opacity=".7"/>`).join('')}<path d="M${x} ${y + hgt / 2}h${w}" stroke="#c9a14a" stroke-width="1.4"/></g>`;
  const module = (x, y, w, hgt) => `<g><rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="${hgt / 2.2}" fill="url(#${id('mod')})"/><path d="M${x + w * .25} ${y}v${hgt}M${x + w * .5} ${y}v${hgt}M${x + w * .75} ${y}v${hgt}" stroke="#9aa6ae" stroke-width="1.2" opacity=".7"/></g>`;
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
<rect width="800" height="340" fill="url(#${id('space')})"/>
<g fill="#fff">${stars}</g>
<circle cx="150" cy="640" r="430" fill="none" stroke="#5fc4ff" stroke-width="24" opacity=".35" filter="url(#${id('glow')})"/>
<circle cx="150" cy="640" r="420" fill="url(#${id('earth')})"/>
<g fill="#fff" opacity=".55" filter="url(#${id('soft')})"><ellipse cx="300" cy="262" rx="90" ry="10" transform="rotate(-14 300 262)"/><ellipse cx="440" cy="318" rx="70" ry="9" transform="rotate(-24 440 318)"/><ellipse cx="140" cy="236" rx="60" ry="8"/></g>
<g class="st-body">
  <g transform="translate(470 150) rotate(-8)">
    ${panel(-300, -70, 110, 50)}${panel(-300, 20, 110, 50)}${panel(-175, -70, 110, 50)}${panel(-175, 20, 110, 50)}
    ${panel(65, -70, 110, 50)}${panel(65, 20, 110, 50)}${panel(190, -70, 110, 50)}${panel(190, 20, 110, 50)}
    <rect x="-310" y="-6" width="620" height="12" fill="url(#${id('truss')})"/>
    <path d="${Array.from({ length: 31 }, (_, i) => `M${-310 + i * 20} -6 l10 12 l10 -12`).join('')}" stroke="#6d7880" stroke-width="1.2" fill="none"/>
    <g fill="#eef2f4" stroke="#aab4bb"><rect x="-40" y="-98" width="22" height="64" rx="2"/><rect x="18" y="34" width="22" height="64" rx="2"/></g>
    <g class="st-modules">${module(-60, -22, 120, 44)}${module(-22, -95, 44, 80)}${module(-22, 15, 44, 80)}${module(60, -16, 70, 32)}${module(-130, -16, 70, 32)}</g>
    <g class="st-glow" filter="url(#${id('glow')})"><rect x="-130" y="-95" width="260" height="190" rx="40" fill="#ff4d3d"/></g>
    ${q(-95, -2, 0)}${q(0, -62, .3)}${q(95, 0, .6)}${q(0, 58, .9)}
  </g>
</g>
</svg>`;
}
