// Illustrations for "שידורי טלוויזיה" (a school play streamed live; at grandma's the picture freezes).
import * as k from './kit.js';

const FONT = k.FONT;
const NOA = [-150, -50, 50];  // where Noa stands on the stage, three moments of the scene

const A = n => k.asset('message-broadcast', n);
// The stage, in local units (-200..200, -120..110). The same layer is shown in the hall and inside every TV,
// so what the TV shows stays live. Noa is the painted performer; the floor line is y 84.
function stage(cls) {
  return `<g class="${cls}">${k.img(A('school-stage-background'), -200, -120, 400, 230, { fit: 'slice' })}
<ellipse cx="150" cy="86" rx="22" ry="5" fill="#000" opacity=".35"/>${k.put('shared/boy-02', 150, 88, 118)}
<g class="noa tr"><ellipse cy="86" rx="24" ry="5" fill="#000" opacity=".4"/>${k.put('message-broadcast/stage-performer', 0, 88, 128)}</g></g>`;
}
// The painted TV frame; its screen is x 2.0%-98.0%, y 3.1%-87.0% of the image. Origin = screen centre.
const TVR = { sx: .0197, sw: .9606, sy: .031, sh: .8394 };
function tv(W, inner, extra = '') {
  const H = W / k.R['message-broadcast/television-frame'], sw = W * TVR.sw, sh = H * TVR.sh, top = -(H * TVR.sy + sh / 2);
  return `<rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" fill="#000"/>
<svg x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" viewBox="-200 -120 400 230" preserveAspectRatio="xMidYMid slice">${inner}</svg>
${extra}${k.img(A('television-frame'), -W / 2, top, W, H)}`;
}
const tvBase = W => { const H = W / k.R['message-broadcast/television-frame']; return H - (H * TVR.sy + H * TVR.sh / 2); };  // from screen centre down to the foot of the stand

/** Act 1: the hall (left) and grandma's living room (right), side by side. */
export function splitScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'מימין: הסלון של סבא וסבתא והטלוויזיה. משמאל: האולם והבמה', `${k.defs(id)}
${k.img(A('grandparents-living-room'), 495, 0, 520, 520)}
<rect width="510" height="520" fill="#1a1426"/>
<g transform="translate(260 214) scale(1.2)">${stage('hall')}</g>${k.tag(260, 52, 'באולם', { w: 120, bg: '#5a3b8a' })}
<g transform="translate(96 446)"><ellipse cy="40" rx="50" ry="7" fill="#000" opacity=".4"/>${k.img(A('broadcast-camera'), -55, -34, 110, 80)}<g transform="translate(62 -24)"><rect x="-22" y="-22" width="44" height="34" rx="6" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text class="mon" y="4" text-anchor="middle" font-size="22" font-weight="900" fill="#5ee3a1" font-family="${FONT}">✓</text></g><text x="20" y="66" text-anchor="middle" font-size="16" fill="#cfe0f0" font-family="${FONT}">עמדת השידור</text></g>
<g transform="translate(768 ${255 - tvBase(300)})">${tv(300, '<g class="tvpic">' + stage('home') + '</g>', '<g class="frozen tr" opacity="0"><circle cx="0" cy="0" r="30" fill="#000" opacity=".55"/><circle cx="0" cy="0" r="21" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="100 32" class="spin"/></g>')}</g>
${k.tag(768, 28, 'אצל סבא וסבתא', { w: 200, bg: '#c2512e' })}
<ellipse cx="556" cy="506" rx="34" ry="7" fill="#2a1a10" opacity=".35"/>${k.put('message-broadcast/grandfather', 556, 510, 214)}
<ellipse cx="954" cy="506" rx="36" ry="7" fill="#2a1a10" opacity=".35"/>${k.put('message-broadcast/grandmother', 954, 510, 206)}
<g class="lag tr" opacity="0">${k.tag(768, 300, '', { w: 230, bg: '#0b1a33', tcls: 'lagt' })}</g>
<g class="phones tr" opacity="0">${[220, 270, 420, 470, 320, 370].map((x, i) => `<g transform="translate(${x} ${450 - (i % 2) * 16})"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#2a3138"/><rect x="-7" y="-14" width="14" height="24" fill="#4beeff" opacity=".7"/></g>`).join('')}</g>`, 'broadcast');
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
${key === 'cam' ? k.img(A('broadcast-camera'), -36, -26, 72, 52) : key === 'wifi' ? k.img(A('wifi-router'), -36, -32, 72, 60) : key === 'net' ? '<circle r="24" fill="none" stroke="#cfd6dc" stroke-width="4"/><path d="M-24 0 H24 M0 -24 Q14 0 0 24 Q-14 0 0 -24" stroke="#cfd6dc" stroke-width="3" fill="none"/>' : `<rect class="scr" x="-31" y="-23" width="62" height="36" fill="#3a6ea5"/>${k.img(A('television-frame'), -32, -24.5, 64, 42.5)}`}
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
${k.img(A('grandparents-living-room'), -56, -124, 1060, 1060)}<rect width="1000" height="420" fill="#1a1006" opacity=".18"/>
<g transform="translate(500 ${395 - tvBase(520)})">${tv(520, `<defs><filter id="${id('blur')}"><feGaussianBlur stdDeviation="5"/></filter></defs><g class="pic">${stage('tvst')}</g>`, '<g class="fz tr" opacity="0"><circle r="40" fill="#000" opacity=".55"/><circle r="28" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="130 50"/></g>')}</g>
<g class="lbl tr" opacity="0">${k.tag(500, 380, '', { w: 300, tcls: 'lt' })}</g>`, 'tv');
}
export function tvUpdate(svg, e) {
  svg.querySelector('.pic').setAttribute('filter', e === 'blur' ? `url(#${svg.querySelector('filter').id})` : '');
  svg.querySelector('.fz').style.opacity = e === 'sharp' ? 1 : 0;
  svg.querySelector('.lbl').style.opacity = e ? 1 : 0;
  svg.querySelector('.lt').textContent = e === 'sharp' ? 'חד, אבל נתקע' : e === 'blur' ? 'מטושטש, אבל ממשיך' : '';
}

/** Space console: a satellite TV channel (not the school's internet stream). The Earth is round, so a studio's
 *  signal cannot reach a far city in a straight line; a high satellite relays it. */
export function relayScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 440', 'כדור הארץ, לוויין תקשורת גבוה מעליו, ושתי ערים רחוקות', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 440, 31)}
${k.earthLimb(id, 500, 760, 460)}
<g transform="translate(500 80)">${k.box('shared/satellite', -75, -75 / k.R['shared/satellite'], 150)}${k.tag(0, -50, 'לוויין תקשורת', { w: 170, size: 20 })}</g>
<g transform="translate(250 360)"><circle r="12" fill="#ffd36b"/>${k.tag(0, 40, 'אולפן', { w: 100, size: 20 })}</g>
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
