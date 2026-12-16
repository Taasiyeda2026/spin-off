// Illustrations for "שידורי טלוויזיה" (a school play streamed live; at grandma's the picture freezes).
import * as k from './kit.js';

const FONT = k.FONT;
const NOA = [-150, -50, 50];  // where Noa stands on the stage, three moments of the scene

function stage(cls, s) {
  return `<g class="${cls}"><rect x="-200" y="-120" width="400" height="230" fill="#2a1a3a"/><path d="M-200 -120 H200 V-96 Q0 -70 -200 -96Z" fill="#a8323c"/><rect x="-200" y="80" width="400" height="30" fill="#7a5638"/>
<path d="M-60 -120 L-140 80 H140 L60 -120Z" fill="#fff6c4" opacity=".14"/>
<g class="noa tr">${k.kid(0, 82, s, { shirt: '#f2c94c', hair: '#5a3a1e' })}</g>${k.kid(150, 82, s * .95, { shirt: '#3aa57a' })}</g>`;
}

/** Act 1: the hall (left) and grandma's living room (right), side by side. */
export function splitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'מימין: הסלון של סבא וסבתא והטלוויזיה. משמאל: האולם והבמה', `${k.defs(id)}
<rect width="1000" height="520" fill="#1a1426"/>
<g transform="translate(260 230)">${stage('hall', .62)}<g transform="translate(-170 190)"><rect x="-40" y="-40" width="80" height="50" rx="6" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="mon" y="-6" text-anchor="middle" font-size="26" font-weight="900" fill="#5ee3a1" font-family="${FONT}">✓</text><text y="34" text-anchor="middle" font-size="16" fill="#cfe0f0" font-family="${FONT}">עמדת השידור</text></g>${k.tag(0, -160, 'באולם', { w: 120, bg: '#5a3b8a' })}</g>
<rect x="510" y="0" width="490" height="520" fill="#efe1c8"/><rect x="510" y="400" width="490" height="120" fill="#b88a5a"/>
<g transform="translate(755 210)"><rect x="-190" y="-130" width="380" height="250" rx="12" fill="#14161a"/><rect x="-176" y="-116" width="352" height="210" fill="#000"/>
<svg x="-176" y="-116" width="352" height="210" viewBox="-200 -120 400 230" preserveAspectRatio="xMidYMid slice"><g class="tvpic">${stage('home', .62)}</g></svg>
<g class="frozen tr" opacity="0"><circle cx="0" cy="-12" r="34" fill="#000" opacity=".55"/><circle cx="0" cy="-12" r="24" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="110 40" class="spin"/></g>
<rect x="-30" y="120" width="60" height="30" fill="#14161a"/>${k.tag(0, -165, 'אצל סבא וסבתא', { w: 200, bg: '#c2512e' })}</g>
<g transform="translate(700 470)">${k.adult(0, 0, .55, { shirt: '#6a7fa0', hair: '#d0d0d0' })}</g><g transform="translate(820 470)">${k.adult(0, 0, .52, { shirt: '#b05a7a', hair: '#e0e0e0' })}</g>
<g class="lag tr" opacity="0">${k.tag(755, 380, '', { w: 230, bg: '#0b1a33', tcls: 'lagt' })}</g>
<g class="phones tr" opacity="0">${[60, 110, 400, 450, 160, 350].map((x, i) => `<g transform="translate(${x} ${470 - (i % 2) * 16})"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#2a3138"/><rect x="-7" y="-14" width="14" height="24" fill="#4beeff" opacity=".7"/></g>`).join('')}</g>`, 'broadcast');
}
export function splitUpdate(svg, s) {
  svg.querySelector('.hall .noa').style.transform = `translateX(${NOA[s.hallT]}px)`;
  svg.querySelector('.home .noa').style.transform = `translateX(${NOA[s.homeT]}px)`;
  svg.querySelector('.frozen').style.opacity = s.frozen ? 1 : 0;
  svg.querySelector('.phones').style.opacity = s.load ? 1 : 0;
  svg.querySelector('.lag').style.opacity = s.lagText ? 1 : 0;
  svg.querySelector('.lagt').textContent = s.lagText || '';
}

/** Act 2: the path from the hall to two homes. Each point can be checked. */
export const NODES = {
  cam: [130, 220, 'מצלמה'], wifi: [330, 220, 'רשת בית הספר'], net: [530, 220, 'אינטרנט'],
  gran: [820, 110, 'סבא וסבתא'], aunt: [820, 330, 'הדודה']
};
export function pathScene(uid) {
  const id = s => `${uid}-${s}`;
  const n = (key, [x, y, name]) => `<g class="node node-${key}" transform="translate(${x} ${y})"><circle r="52" fill="#0b2140" stroke="#4beeff" stroke-width="3" stroke-opacity=".5"/>
${key === 'cam' ? '<rect x="-24" y="-16" width="36" height="32" rx="6" fill="#cfd6dc"/><path d="M12 -8 L28 -16 V16 L12 8Z" fill="#cfd6dc"/>' : key === 'wifi' ? '<path d="M-26 -4 Q0 -28 26 -4 M-16 6 Q0 -8 16 6" stroke="#cfd6dc" stroke-width="6" fill="none" stroke-linecap="round"/><circle cy="16" r="5" fill="#cfd6dc"/>' : key === 'net' ? '<circle r="24" fill="none" stroke="#cfd6dc" stroke-width="4"/><path d="M-24 0 H24 M0 -24 Q14 0 0 24 Q-14 0 0 -24" stroke="#cfd6dc" stroke-width="3" fill="none"/>' : '<rect x="-30" y="-20" width="60" height="38" rx="4" fill="#14161a" stroke="#cfd6dc" stroke-width="3"/><rect class="scr" x="-24" y="-14" width="48" height="26" fill="#3a6ea5"/>'}
<text y="88" text-anchor="middle" font-size="30" font-weight="800" fill="#dfeefc" font-family="${FONT}">${name}</text>
<g class="res tr" opacity="0" transform="translate(44 -44)"><circle r="28" fill="#0b1a33" stroke="#fff" stroke-width="2"/><text class="rt" y="12" text-anchor="middle" font-size="36" font-weight="900" font-family="${FONT}"></text></g></g>`;
  return k.svg('0 0 1000 460', 'הדרך של השידור: מצלמה, רשת בית הספר, אינטרנט, ושני בתים', `<rect width="1000" height="460" rx="18" fill="#07172d"/>
<path d="M130 220 H530 M530 220 L820 110 M530 220 L820 330" stroke="#4beeff" stroke-width="6" stroke-dasharray="14 12" opacity=".5" class="flowline"/>
${Object.entries(NODES).map(([key, v]) => n(key, v)).join('')}`, 'path');
}
export function pathUpdate(svg, s) {
  for (const key of Object.keys(NODES)) {
    const r = s.checked[key];
    const g = svg.querySelector(`.node-${key}`);
    g.querySelector('.res').style.opacity = r ? 1 : 0;
    const t = g.querySelector('.rt');
    t.textContent = r === 'ok' ? '✓' : r === 'bad' ? '✗' : r === 'busy' ? '!' : '';
    t.style.fill = r === 'ok' ? '#5ee3a1' : r === 'bad' ? '#ff8a7a' : '#ffd36b';
    if (key === 'gran') g.querySelector('.scr').style.fill = r ? '#6a6a6a' : '#3a6ea5';
  }
}

/** What matters: a sharp picture that may freeze, or a blurry one that keeps going. */
export function tvScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'טלוויזיה בסלון', `${k.defs(id)}
<rect width="1000" height="420" fill="#efe1c8"/><rect y="340" width="1000" height="80" fill="#b88a5a"/>
<g transform="translate(500 180)"><rect x="-260" y="-150" width="520" height="300" rx="12" fill="#14161a"/>
<svg x="-246" y="-136" width="492" height="272" viewBox="-200 -120 400 230" preserveAspectRatio="xMidYMid slice"><defs><filter id="${id('blur')}"><feGaussianBlur stdDeviation="5"/></filter></defs><g class="pic">${stage('tvst', .62)}</g></svg>
<g class="fz tr" opacity="0"><circle r="40" fill="#000" opacity=".55"/><circle r="28" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="130 50"/></g></g>
<g class="lbl tr" opacity="0">${k.tag(500, 380, '', { w: 300, tcls: 'lt' })}</g>`, 'tv');
}
export function tvUpdate(svg, e) {
  svg.querySelector('.pic').setAttribute('filter', e === 'blur' ? `url(#${svg.querySelector('filter').id})` : '');
  svg.querySelector('.fz').style.opacity = e === 'sharp' ? 1 : 0;
  svg.querySelector('.lbl').style.opacity = e ? 1 : 0;
  svg.querySelector('.lt').textContent = e === 'sharp' ? 'חד, אבל נתקע' : e === 'blur' ? 'מטושטש, אבל ממשיך' : '';
}

/** Space console: the Earth is round. A signal from the hall cannot reach a far city in a straight line. */
export function relayScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'כדור הארץ, לוויין תקשורת גבוה מעליו, ושתי ערים רחוקות', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 440, 31)}
${k.earthLimb(id, 500, 760, 460)}
<g transform="translate(500 80)">${k.satellite(id, 0, 0, .9, { dish: true })}${k.tag(0, -50, 'לוויין תקשורת', { w: 170, size: 20 })}</g>
<g transform="translate(250 360)"><circle r="12" fill="#ffd36b"/>${k.tag(0, 40, 'אולם', { w: 90, size: 20 })}</g>
<g transform="translate(760 370)"><circle r="12" fill="#ffd36b"/>${k.tag(0, 40, 'בית', { w: 90, size: 20 })}</g>
<path class="ground tr" d="M262 350 L520 300" stroke="#ff8a7a" stroke-width="6" stroke-dasharray="12 10" opacity="0"/>
<g class="block tr" opacity="0">${k.tag(560, 270, 'כדור הארץ מסתיר', { w: 210, bg: '#c2512e', size: 20 })}</g>
<path class="up tr" d="M250 360 L500 100 L760 370" fill="none" stroke="#4beeff" stroke-width="6" stroke-dasharray="14 10" opacity="0"/>
<g class="dist tr" opacity="0">${k.tag(820, 180, 'כ־36,000 ק״מ למעלה', { w: 250, bg: '#0b1a33', size: 20 })}</g>`, 'relay');
}
export function relayUpdate(svg, s) {
  svg.querySelector('.ground').style.opacity = s.route === 'ground' ? 1 : 0;
  svg.querySelector('.block').style.opacity = s.route === 'ground' ? 1 : 0;
  svg.querySelector('.up').style.opacity = s.route === 'sat' ? 1 : 0;
  svg.querySelector('.dist').style.opacity = s.route === 'sat' ? 1 : 0;
}
