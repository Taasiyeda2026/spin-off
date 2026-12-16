// Illustrations for "צילום בתוך צינור" (a drain pipe by the school yard; a puddle that stays).
import * as k from './kit.js';

const FONT = k.FONT;

/** Act 1: the ground cut open. The pipe runs from the opening, straight, then bends away. */
export const PIPE = { leaves: [60, 250, 160, 120], bend: [640, 300, 200, 160], open: [120, 250, 130, 140] };
export function cutScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'חתך של האדמה: צינור ניקוז ישר, ואחריו פנייה', `${k.defs(id)}
${k.sky(id, 1000, 220)}
<rect y="220" width="1000" height="300" fill="url(#${id('soil')})"/>
<g opacity=".25" fill="#3a2614">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 1000}" cy="${240 + (i * 53) % 270}" r="${3 + i % 5}"/>`).join('')}</g>
<rect y="210" width="1000" height="18" fill="url(#${id('grass')})"/>
<path d="M60 230 Q160 212 300 228 L300 240 Q160 226 60 244Z" fill="url(#${id('water')})" opacity=".85"/>
<g class="pipe"><path d="M150 300 H700 Q760 300 760 360 V520" stroke="#5c6670" stroke-width="96" fill="none"/>
  <path d="M150 300 H700 Q760 300 760 360 V520" stroke="#2a3138" stroke-width="80" fill="none"/>
  ${[260, 380, 500, 620].map(x => `<rect x="${x - 4}" y="252" width="8" height="96" fill="#7a848e"/>`).join('')}
  <ellipse cx="150" cy="300" rx="22" ry="48" fill="#1a1e22" stroke="#7a848e" stroke-width="8"/></g>
<path class="beam tr" d="M160 300 L700 262 L700 338Z" fill="#fff3bf" opacity="0"/>
<g class="dark tr"><path d="M700 252 Q808 252 808 360 V520 H712 V360 Q712 348 700 348Z" fill="#05070a"/>${k.tag(760, 420, '?', { w: 56, bg: '#c2512e', size: 32 })}</g>
<g class="block tr" opacity="0"><ellipse cx="760" cy="470" rx="34" ry="22" fill="#6b8a3a"/><ellipse cx="748" cy="460" rx="18" ry="10" fill="#8aa84a"/></g>
<g fill="#8a6a2a">${[[110, 228], [130, 236], [170, 232], [200, 238]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="6" transform="rotate(20 ${x} ${y})"/>`).join('')}</g>
${k.kid(380, 212, .7, { shirt: '#f08a3c', arm: 'point', flip: true })}
${k.adult(520, 212, .62, { shirt: '#4a6b8a' })}
<g class="lamp tr" opacity="0" transform="translate(150 300)"><circle r="16" fill="#ffd36b"/></g>`, 'cut');
}
export function cutUpdate(svg, s) {
  const b = svg.querySelector('.beam');
  b.style.opacity = [0, .35, .8][s.light];
  b.setAttribute('d', s.light === 2 ? 'M160 300 L705 256 L705 344Z' : 'M160 300 L520 274 L520 326Z');
  svg.querySelector('.lamp').style.opacity = s.light ? 1 : 0;
}

/** Act 2: the picture from a small camera on a cable, moving forward in the pipe. */
export function camScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 500', 'תמונה ממצלמה קטנה בתוך הצינור', `${k.defs(id)}
<defs><radialGradient id="${id('tun')}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#1d2329"/><stop offset="1" stop-color="#5c6670"/></radialGradient></defs>
<rect width="1000" height="500" fill="#0b1a33"/>
<g transform="translate(500 250)">
  <circle r="240" fill="url(#${id('tun')})"/>
  ${[1, .72, .5, .34, .22].map((r, i) => `<circle class="ring ring-${i}" r="${(240 * r).toFixed(0)}" fill="none" stroke="#8a949c" stroke-width="${8 * r}" opacity="${.9 - i * .12}"/>`).join('')}
  <ellipse cx="0" cy="${200}" rx="190" ry="24" fill="#3a6f8f" opacity=".5"/>
  <g class="obj tr"><g class="obj-in"><ellipse cx="0" cy="40" rx="60" ry="40" fill="#6b8a3a"/><ellipse cx="-16" cy="30" rx="30" ry="16" fill="#8aa84a"/><path d="M-40 40 L-70 60 M40 44 L74 66" stroke="#5a4a2a" stroke-width="6"/></g></g>
  <g class="nums tr" opacity="0">${[1, .72, .5, .34].map((r, i) => `<g transform="translate(${(240 * r * .7).toFixed(0)} ${(-240 * r * .7).toFixed(0)})"><circle r="20" fill="#ffd36b"/><text y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#2a1a00" font-family="${FONT}">${i + 1}</text></g>`).join('')}</g>
</g>
<rect x="16" y="16" width="150" height="40" rx="8" fill="#e2503c"/><text x="91" y="44" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="${FONT}">REC</text>
<g class="guess tr" opacity="0">${k.tag(820, 60, '—', { w: 230, bg: '#c2512e', tcls: 'guess-t' })}</g>`, 'cam');
}
export const DEPTH = [{ s: .38, y: 0, label: 'קטן?' }, { s: .7, y: 20, label: 'בינוני?' }, { s: 1.5, y: 60, label: 'ענק?!' }];
export function camUpdate(svg, s) {
  const d = DEPTH[s.step];
  svg.querySelector('.obj').style.transform = `translateY(${d.y}px)`;
  svg.querySelector('.obj-in').style.transform = `scale(${d.s})`;
  svg.querySelector('.obj-in').style.transition = 'transform .9s';
  svg.querySelector('.obj').setAttribute('transform', '');
  const g = svg.querySelector('.guess');
  g.style.opacity = s.looked ? 1 : 0;
  g.querySelector('.guess-t').textContent = d.label;
  svg.querySelector('.nums').style.opacity = s.counted ? 1 : 0;
}

/** What matters: guess from the leaves, or check first. */
export function fixScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'איש התחזוקה ליד פתח הצינור', `${k.defs(id)}
${k.sky(id, 1000, 220)}<rect y="220" width="1000" height="200" fill="url(#${id('soil')})"/><rect y="210" width="1000" height="18" fill="url(#${id('grass')})"/>
<path d="M120 300 H880" stroke="#2a3138" stroke-width="80"/><ellipse cx="120" cy="300" rx="20" ry="44" fill="#1a1e22" stroke="#7a848e" stroke-width="8"/>
<g class="rake tr" opacity="0"><g fill="#8a6a2a">${[150, 190, 230].map(x => `<ellipse cx="${x}" cy="208" rx="16" ry="7"/>`).join('')}</g>${k.tag(260, 140, 'עדיין שלולית', { w: 190, bg: '#c2512e' })}</g>
<g class="far tr" opacity="0"><circle cx="700" cy="300" r="34" fill="#6b8a3a"/>${k.tag(700, 140, 'החסימה כאן', { w: 170, bg: '#2a8a5c' })}<path d="M300 300 H660" stroke="#ffd36b" stroke-width="6" stroke-dasharray="12 10"/>${k.tag(480, 380, 'לוקח זמן', { w: 140 })}</g>
${k.adult(60, 212, .62, { shirt: '#4a6b8a' })}`, 'fix');
}
export function fixUpdate(svg, e) {
  svg.querySelector('.rake').style.opacity = e === 'guess' ? 1 : 0;
  svg.querySelector('.far').style.opacity = e === 'check' ? 1 : 0;
}

/** Space console: a camera arm by the station. In space the shade is black: there is no air to spread light. */
export function darkScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'מצלמה על זרוע ליד תחנת החלל. חלק מהתחנה בצל', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 31)}
<circle cx="940" cy="50" r="28" fill="#fffbe6"/><circle cx="940" cy="50" r="80" fill="#fff6c9" opacity=".2" filter="url(#${id('glow')})"/>
<g transform="translate(120 120)"><rect width="700" height="180" rx="80" fill="url(#${id('metal')})"/>
  <g class="panel" transform="translate(120 40)"><rect width="200" height="100" rx="10" fill="#cfd6dc" stroke="#8a949c" stroke-width="3"/><circle cx="40" cy="50" r="14" fill="#e2503c"/><rect x="80" y="30" width="90" height="12" rx="6" fill="#5c6871"/><rect x="80" y="58" width="60" height="12" rx="6" fill="#5c6871"/><g class="crack tr" opacity="0"><path d="M150 20 l-20 30 l14 6 l-18 30" stroke="#1a1a1a" stroke-width="4" fill="none"/></g></g>
  <rect class="shadow tr" x="80" y="0" width="300" height="180" fill="#000" opacity=".96"/>
  <path class="lamp-beam tr" d="M640 -40 L200 50 L280 160Z" fill="#fff3bf" opacity="0"/>
  <g transform="translate(560 -10)"><rect x="-10" y="-60" width="20" height="70" fill="#d9dfe3"/><rect x="40" y="-60" width="40" height="28" rx="6" fill="#ffd36b"/><path d="M0 -60 L60 -46" stroke="#d9dfe3" stroke-width="12"/></g>
</g>`, 'dark');
}
export function darkUpdate(svg, s) {
  svg.querySelector('.shadow').style.opacity = s.lamp ? .25 : .96;
  svg.querySelector('.lamp-beam').style.opacity = s.lamp ? .5 : 0;
  svg.querySelector('.crack').style.opacity = s.lamp ? 1 : 0;
}
