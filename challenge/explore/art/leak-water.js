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
  // morning: the sun is low, so the shade is long and falls across the near path, away from the stain
  const long = (x0, y0, n, seed) => { let r = seed; const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    return Array.from({ length: n }, (_, i) => { const x = x0 + i * 26 + rnd() * 12, y = y0 + rnd() * 40, rx = 50 + rnd() * 40; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(1)}" ry="${(4 + rnd() * 4).toFixed(1)}" transform="rotate(${(-14 + rnd() * 6).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }).join(''); };
  const shade = noon ? dapple(300, 330, 150, 70, 60, 3) + dapple(290, 196, 110, 22, 22, 9)
    : dapple(20, 300, 150, 120, 50, 5) + long(190, 396, 7, 7);
  return `<svg class="scene" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
<defs>
  <radialGradient id="${id('wet')}" cx=".45" cy=".55" r=".7"><stop offset="0" stop-color="#4a4236"/><stop offset=".75" stop-color="#5f5649"/><stop offset="1" stop-color="#7a7062"/></radialGradient>
  <filter id="${id('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>
  <filter id="${id('edge')}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter>
</defs>
${k.img(A(noon ? 'garden-path-noon' : 'garden-path-morning'), 0, 0, 800, 450, { fit: 'slice' })}
<g class="stain"><path d="${wet}" fill="url(#${id('wet')})" opacity=".78" filter="url(#${id('edge')})" style="mix-blend-mode:multiply"/><path d="${wet}" fill="none" stroke="#3e372d" stroke-width="2.5" opacity=".35" filter="url(#${id('edge')})"/>
  <g fill="#eef6fb" opacity="${noon ? .28 : .22}" filter="url(#${id('soft')})"><ellipse cx="${cx - 18}" cy="${cy - 2}" rx="30" ry="2.2" transform="rotate(-6 ${cx - 18} ${cy - 2})"/><ellipse cx="${cx + 30}" cy="${cy - 8}" rx="16" ry="1.6"/></g></g>
<g fill="#2a2a1c" opacity="${noon ? .55 : .4}" filter="url(#${id('soft')})" style="mix-blend-mode:multiply">${shade}</g>
<rect width="800" height="450" fill="${noon ? 'rgba(255,250,235,.05)' : 'rgba(255,190,120,.08)'}"/>
<path class="stain-line" d="${wet}" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-dasharray="9 6" stroke-linejoin="round" style="opacity:0;transition:opacity .5s"/>
</svg>`;
}

/** Act 1: the two pictures of the path in one place, with a line to drag between them. The older one is on the right. */
export const DARK = { wet: [384, 272, 176, 64], shade: [292, 340, 156, 78] };
export function compareScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const mark = (key, x, y, body) => `<g class="mk mk-${key} tr" opacity="0" transform="translate(${x} ${y})"><circle r="25" fill="#fff" stroke="#14213D" stroke-width="3"/>${body}</g>`;
  const inner = (time, u) => pathScene(time, id(u)).replace('<svg class="scene"', '<svg class="scene" x="0" y="0" width="800" height="450"');
  return `<svg viewBox="30 0 740 450" role="img" aria-label="${t.alt.compare || ''}">
<g>${inner('noon', 'n')}</g>
<clipPath id="${id('old')}"><rect class="cut" x="400" y="0" width="800" height="450"/></clipPath>
<g clip-path="url(#${id('old')})">${inner('morning', 'm')}<g class="tag-a">${k.tag(676, 34, t.labels.old, { w: 152, size: 20 })}</g></g>
<g class="tag-b">${k.tag(124, 34, t.labels.now, { w: 152, size: 20 })}</g>
${mark('wet', 472, 304, '<path d="M0 -16 Q13 2 10 8 A10.5 10.5 0 0 1 -10 8 Q-13 2 0 -16Z" fill="#2f86c8"/>')}
${mark('shade', 370, 378, '<g fill="#4f7a3c"><circle cx="0" cy="-8" r="9"/><circle cx="-8" cy="-2" r="7"/><circle cx="8" cy="-2" r="7"/></g><path d="M-2 0 h4 v15 h-4z" fill="#6a4b31"/>')}
</svg>`;
}
/** s: { x: where the line is (null = only today's picture), done: areas checked, outline: only the wet stain counts } */
export function compareUpdate(svg, s) {
  svg.querySelector('.cut').setAttribute('x', s.x ?? 900);
  svg.querySelector('.tag-a').style.opacity = (s.x ?? 900) < 640 ? 1 : 0;
  svg.querySelector('.tag-b').style.opacity = s.x == null || s.x > 160 ? 1 : 0;
  for (const key of ['wet', 'shade']) svg.querySelector(`.mk-${key}`).style.opacity = s.done?.includes(key) ? 1 : 0;
  svg.querySelectorAll('.stain-line').forEach(e => { e.style.opacity = s.outline ? 1 : 0; });
}

/** Cross-section of the garden: raised bed and pipe up the slope, the path below. Coordinates in a 1000×520 box. */
const GROUND = [[0, 252], [400, 253], [450, 268], [500, 285], [550, 302], [600, 320], [650, 336], [700, 347], [750, 355], [800, 360], [815, 342], [1000, 344]];
const lerp = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
export const SOIL = {
  W: 1000, H: 520,
  // the front edge of the painted cutaway (garden-soil-cutaway, drawn 1000 wide): bed, slope, then the path's kerb
  surface: x => lerp(GROUND, x),
  clayDepth: 105,
  spot: { x0: 820, x1: 940 },
  pipeY: 326,
  tapX: 470,
  // the hard layer is lowest at the foot of the slope (x 800): water that reaches it, from anywhere, runs along it
  // to there, collects, and the wet soil rises until it wets the path from below (pool: where it collects)
  pool: { x0: 772, x1: 958, low: 800 },
  emerge() { return 880; }
};

const lbl = (x, y, text, w, fg = '#0b1b2c', bg = '#fff') => text ? `<g><rect x="${x - w / 2}" y="${y - 18}" width="${w}" height="36" rx="18" fill="${bg}" opacity=".93"/><text x="${x}" y="${y + 7}" fill="${fg}" font-size="21" font-weight="700" text-anchor="middle">${text}</text></g>` : '';
/** The painted pipe kit (pipe-straight, pipe-elbow, pipe-riser, pipe-joint-leak) joined at one scale: every tube is
 *  62 px thick in its picture, so sc = t / 62 keeps the joins continuous. Nothing is stretched or cut. */
const TUBE = 62;
const PK = {
  straight: { w: 1600, h: 80, cy: 39 },
  elbow: { w: 240, h: 240, cy: 183, cx: 186 },   // inlet on the left (centre y), outlet at the top (centre x)
  riser: { w: 120, h: 400, cx: 59, top: 12, bottom: 395 },
  joint: { w: 240, h: 120, cy: 59.5, crack: 130 }
};
/** Straight lengths laid end to end from x0 to x1 (the last one ends at x1; the first may start off the picture). */
function pipeRun(x0, x1, cy, t) {
  const sc = t / TUBE, L = PK.straight.w * sc, out = [];
  for (let x = x1 - L; x + L > x0; x -= L * .995) out.push(k.img(A('pipe-straight'), x, cy - PK.straight.cy * sc, L, PK.straight.h * sc));
  return out.reverse().join('');
}
/** A riser standing on a horizontal pipe at (x, cy); returns the picture and the y of its threaded top. */
function riserAt(x, bottomY, t) {
  const sc = t / TUBE, y = bottomY - PK.riser.bottom * sc;
  return { svg: k.img(A('pipe-riser'), x - PK.riser.cx * sc, y, PK.riser.w * sc, PK.riser.h * sc), top: y + PK.riser.top * sc };
}

/** Where a leak can be placed in the pipe-lab, and the way its water goes: down to the hard layer, along it to the low
 *  place at the foot of the slope, and up into the path. From both places it ends in the same stain. */
export const LEAKS = { near: [846, 384, 76, 76], far: [180, 288, 76, 76] };
export function soilScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const S = SOIL, clay = x => S.surface(x) + S.clayDepth - 5;
  const pts = [];
  for (let x = 0; x <= 1000; x += 10) pts.push([x, S.surface(x)]);
  const wave = (dy, amp, seed) => pts.map(([x, y]) => `${x},${(y + dy + Math.sin(x / 37 + seed) * amp + Math.sin(x / 13 + seed * 2) * amp * .4).toFixed(1)}`).join(' ');
  const PT = 20, psc = PT / TUBE, elbowX = S.tapX - PK.elbow.cx * psc;
  const riser = riserAt(S.tapX, S.pipeY - PK.elbow.cy * psc + 8, PT), spoutY = S.surface(S.tapX) - 62;
  const mid = key => [LEAKS[key][0] + 38, LEAKS[key][1] + 38];
  const [nx, ny] = mid('near'), [fx, fy] = mid('far');
  const along = Array.from({ length: 27 }, (_, i) => fx + (850 - fx) * i / 26).map(x => `L${x.toFixed(0)} ${clay(x).toFixed(0)}`).join(' ');
  const drop = `<circle r="24" fill="#fff" stroke="#14213D" stroke-width="3"/><path d="M0 -16 Q13 2 10 8 A10.5 10.5 0 0 1 -10 8 Q-13 2 0 -16Z" fill="#2f86c8"/>`;
  const way = (key, d) => `<path class="way way-${key}" pathLength="100" d="${d}" stroke="#4aa8e0" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-dasharray="100 200" stroke-dashoffset="100"/>`;
  const top = x => S.surface(x) + 2;
  return `<svg viewBox="104 0 870 529" role="img" aria-label="${t.alt.soil || ''}">
<defs><linearGradient id="${id('metal')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa7b1"/><stop offset=".35" stop-color="#e3e9ed"/><stop offset=".6" stop-color="#7c8892"/><stop offset="1" stop-color="#47525b"/></linearGradient>
<filter id="${id('soft')}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>
${k.img(A('garden-soil-cutaway'), 0, 0, 1000, 534)}
<polyline points="${wave(S.clayDepth, 3, 1)}" fill="none" stroke="#ffd2b3" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" opacity=".9"/>
<g>${pipeRun(-10, elbowX + 6, S.pipeY, PT)}${riser.svg}${k.img(A('pipe-elbow'), elbowX, S.pipeY - PK.elbow.cy * psc, PK.elbow.w * psc, PK.elbow.h * psc)}
  <rect x="${S.tapX - 7}" y="${(riser.top - 2).toFixed(1)}" width="14" height="22" rx="3" fill="url(#${id('metal')})"/>
  <path d="M${S.tapX} ${spoutY.toFixed(1)} h24 v12" stroke="#9aa7b1" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${S.tapX}" cy="${(riser.top - 7).toFixed(1)}" r="9" fill="#c8402f"/></g>
<g class="flow flow-near">${way('near', `M${nx} ${ny} L866 ${clay(866).toFixed(0)}`)}</g>
<g class="flow flow-far">${way('far', `M${fx} ${fy} L${fx + 6} ${clay(fx).toFixed(0)} ${along}`)}</g>
<g class="pool" opacity="0"><path d="M800 ${clay(800).toFixed(0)} Q800 400 838 ${top(838)} H930 Q952 400 940 ${clay(940).toFixed(0)}Z" fill="#2f7fb5" opacity=".62" filter="url(#${id('soft')})"/>
<path d="M834 ${top(834)} Q884 ${top(884) - 9} 934 ${top(934)} Q884 ${top(884) + 9} 834 ${top(834)}Z" fill="#3d3a33" opacity=".85"/><path d="M856 ${top(860) - 1} H900" stroke="#cfeaf7" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>
<path d="M822 ${S.surface(830) - 16} H912 M822 ${S.surface(830) - 26} v20 M912 ${S.surface(830) - 26} v20" transform="translate(16 0)" stroke="#ffb400" stroke-width="5" fill="none"/>
${[['near', nx, ny], ['far', fx, fy]].map(([key, x, y]) => `<g class="leak leak-${key} tr" opacity="0" transform="translate(${x} ${y})">${drop}</g>`).join('')}
${lbl(186, 214, t.labels.bed, t.labels.bed.length > 6 ? 144 : 92)}${lbl(376, S.pipeY + 44, t.labels.pipe, 142)}${lbl(846, S.surface(830) - 48, t.labels.stain, 96, '#3a2600', '#ffcf4d')}
<g class="hard tr" opacity="0">${lbl(560, 474, t.labels.hard, 136, '#fff', '#5a2a18')}</g>
</svg>`;
}
/** s: { leaks: places marked, flow: the one whose water runs, wet: the path is wet, hard: the hard layer has its name } */
export function soilUpdate(svg, s) {
  for (const key of ['near', 'far']) {
    svg.querySelector(`.leak-${key}`).style.opacity = s.leaks.includes(key) ? 1 : 0;
    const w = svg.querySelector(`.way-${key}`);
    w.style.transition = s.flow === key ? `stroke-dashoffset ${key === 'far' ? 2 : .7}s linear` : 'none';
    w.style.strokeDashoffset = s.flow === key ? 0 : 100;
  }
  const p = svg.querySelector('.pool');
  p.style.transition = s.wet ? 'opacity 1s' : 'none';
  p.style.opacity = s.wet ? 1 : 0;
  svg.querySelector('.hard').style.opacity = s.hard ? 1 : 0;
}

/** Space: the station, and three gauges in the control room. Under each gauge is what it showed in the last hours: two go
 *  up and down and come back, the air pressure only goes down. Nothing says where the air leaks. */
export const DIALS = { heat: [36, 300, 296, 276], power: [352, 300, 296, 276], air: [668, 300, 296, 276] };
export function dialsScene(uid, t) {
  const id = s => `${uid}-${s}`, names = t.scenes.space.find(r => r.mode === 'quiz').choices;
  const ang = f => (-120 + f * 240) * Math.PI / 180, on = (f, q) => `${(Math.sin(ang(f)) * q).toFixed(1)} ${(-Math.cos(ang(f)) * q).toFixed(1)}`;
  const arc = (a, b, q) => `M${on(a, q)} A${q} ${q} 0 ${b - a > .75 ? 1 : 0} 1 ${on(b, q)}`;
  const past = { heat: x => Math.sin(x * 9) * 11, power: x => Math.sin(x * 14 + 1) * 9, air: x => -14 + x * 34 };
  const turn = { heat: '-14;10;-6;12;-14', power: '8;-12;4;-9;8', air: '6;-62' };
  const dial = (key, i) => { const [x, y, w] = DIALS[key];
    return `<g class="dial dial-${key}" transform="translate(${x} ${y})"><rect width="${w}" height="276" rx="24" fill="#07172d" stroke="#4beeff" stroke-opacity=".5" stroke-width="3" class="fr"/>
<text x="${w / 2}" y="42" text-anchor="middle" font-size="27" font-weight="700" fill="#eaf6ff">${names[i]}</text>
<g transform="translate(${w / 2} 142)"><path d="${arc(0, 1, 78)}" stroke="#2c4a70" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${arc(.34, .68, 78)}" stroke="#4FE0C0" stroke-width="13" fill="none"/>
<g><animateTransform attributeName="transform" type="rotate" values="${turn[key]}" dur="${key === 'air' ? '4s' : `${7 + i}s`}" ${key === 'air' ? 'fill="freeze"' : 'repeatCount="indefinite"'}/><path d="M-6 6 L0 -66 L6 6Z" fill="#fff"/></g><circle r="10" fill="#fff"/></g>
<path d="${Array.from({ length: 41 }, (_, j) => `${j ? 'L' : 'M'}${28 + j * 6} ${(236 + past[key](j / 40)).toFixed(1)}`).join(' ')}" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
  return k.svg('0 0 1000 608', t.alt.dials || '', `${k.spaceDefs(id)}
${k.img(k.asset('shared', 'space-earth-horizon'), 0, 0, 1000, 608, { fit: 'slice', align: 'xMidYMax' })}
${k.img(k.asset('shared', 'space-station'), 270, 12, 460, 274)}
${['heat', 'power', 'air'].map(dial).join('')}`, 'dials');
}
export function dialsUpdate(svg, s) {
  svg.querySelector('.dial-air .fr').setAttribute('stroke', s.found ? '#FFC45C' : '#4beeff');
  svg.querySelector('.dial-air .fr').setAttribute('stroke-width', s.found ? 8 : 3);
  svg.querySelector('.dial-air .fr').setAttribute('stroke-opacity', s.found ? 1 : .5);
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
  <radialGradient id="${id('sun')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id('pud')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7cc6ee"/><stop offset="1" stop-color="#3b84b8" stop-opacity=".6"/></radialGradient>
</defs>
${k.img(A('garden-path-background'), 0, -40, 600, 338, { fit: 'slice', align: 'xMidYMin', style: 'filter:blur(1.6px) saturate(.85) brightness(1.05)' })}
<g class="day-sun">${k.sun(id, 90, 46, 26)}</g>
<g class="night"><rect width="600" height="300" fill="url(#${id('night')})" opacity=".88"/><circle cx="90" cy="50" r="18" fill="#f4f1dc"/><circle cx="98" cy="44" r="16" fill="#0b1d3a"/><g fill="#fff">${[[200, 30], [260, 70], [330, 24], [400, 60], [470, 26], [540, 80], [150, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g></g>
<clipPath id="${id('gr')}"><rect y="184" width="600" height="116"/></clipPath>
<g class="ground" clip-path="url(#${id('gr')})">${k.img(A('garden-soil-cutaway'), -20, -196, 1000, 534)}<rect y="184" width="600" height="116" fill="#000" opacity=".12"/></g>
<g class="cracks" stroke="#2e1d10" stroke-width="2" fill="none"><path d="M40 250l20 8 10-6 18 10M120 262l14-10 22 6M230 248l16 10 14-4 12 10M300 270l18-8"/></g>
<g class="feeds">${[100, 260].map(x => riserAt(x, 248, 12).svg).join('')}</g>
${[30, 190].map((x, i) => `<g class="bed bed-${i}"><rect x="${x}" y="172" width="140" height="50" fill="url(#${id('wood')})"/><path d="M${x} 190h140M${x} 206h140" stroke="#6a4729" stroke-width="1.5" opacity=".5"/><rect x="${x - 4}" y="166" width="148" height="9" rx="2" fill="#d2a776"/><g class="crop crop-img">${[[x + 26, 58], [x + 70, 66], [x + 114, 56]].map(([px, ph]) => `<g class="pl-ok">${k.img(A('plant-healthy'), px - ph * .375, 170 - ph, ph * .75, ph)}</g><g class="pl-wilt">${k.img(A('plant-wilted'), px - ph * .375, 172 - ph, ph * .75, ph)}</g>`).join('')}</g></g>`).join('')}
<g class="pipe-line">${pipeRun(-10, 392, 246, 12)}${k.img(A('pipe-joint-leak'), 330 - PK.joint.crack * 12 / TUBE, 246 - PK.joint.cy * 12 / TUBE, PK.joint.w * 12 / TUBE, PK.joint.h * 12 / TUBE)}</g>
<ellipse class="puddle" cx="330" cy="268" rx="46" ry="10" fill="url(#${id('pud')})"/>
<g class="leak" transform="translate(330 252)"><circle class="drip d1" r="4" fill="#6cc8ff"/><circle class="drip d2" r="3" fill="#6cc8ff"/><circle class="drip d3" r="3.5" fill="#6cc8ff"/></g>
<g class="valve" transform="translate(410 246)">${k.img(A('garden-valve'), -627 * 0.075, -860 * 0.075, 1254 * 0.075, 1254 * 0.075)}<g class="valve-wheel"><path d="M-30 ${-470 * 0.075} a30 14 0 1 1 8 10" fill="none" stroke="#ffd36b" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M-26 ${-470 * 0.075 + 14} l-6 -2 l3 -6" fill="none" stroke="#ffd36b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<path class="meter-link" d="M515 ${120 + 96} V232 Q515 246 500 246 H432" stroke="#4beeff" stroke-width="2" stroke-dasharray="4 5" fill="none" opacity=".55"/>
<g class="meter" transform="translate(515 120)"><rect x="-62" y="-70" width="124" height="166" rx="16" fill="#0b1d30" stroke="#4beeff" stroke-opacity=".55" stroke-width="2"/>
  <text x="0" y="-48" text-anchor="middle" fill="#cfe9f7" font-family="Heebo, Arial" font-size="15" font-weight="700">מונה המים</text>
  <g transform="translate(0 6)"><circle r="50" fill="url(#${id('dial')})" stroke="url(#${id('metal')})" stroke-width="5"/>${ticks}
  <g class="meter-needle"><path d="M-3 0 L0 -42 L3 0Z" fill="#ff8a5c"/><circle r="5" fill="#e3e9ed"/></g></g>
  <text class="meter-lbl" x="0" y="82" text-anchor="middle" fill="#9fe9ff" font-family="Heebo, Arial" font-size="14" font-weight="700">מים שהתבזבזו</text></g>
</svg>`;
}
