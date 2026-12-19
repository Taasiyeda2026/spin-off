// Illustrations for "שידורי טלוויזיה" (a school play streamed live; at grandma's the picture freezes).
// One causal model for the whole game: many phones load the school network, so the stream leaves slower;
// a home with a strong connection keeps playing, a home with a weak one freezes; the hall sees only its side.
import * as k from './kit.js';

const FONT = k.FONT;
const NOA = [-150, -50, 50];  // where Noa stands on the stage, three moments of the scene

const A = n => k.asset('message-broadcast', n);
// The stage, in local units (-200..200, -120..110). The same layer is shown in the hall and inside every TV,
// so what the TV shows stays live. Noa is the painted performer; the floor line is y 84.
function stage(cls, live = false) {
  return `<g class="${cls}">${k.img(A('school-stage-background'), -200, -120, 400, 230, { fit: 'slice' })}
<ellipse cx="150" cy="86" rx="22" ry="5" fill="#000" opacity=".35"/>${k.put('shared/boy-02', 150, 88, 118)}
<g class="noa tr"><g class="${live ? 'sway' : ''}"><ellipse cy="86" rx="24" ry="5" fill="#000" opacity=".4"/>${k.put('message-broadcast/stage-performer', 0, 88, 128)}</g></g></g>`;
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
// a "loading" wheel that turns (SVG animation, no script)
const spinner = r => `<circle r="${r * 1.45}" fill="#000" opacity=".55"/><g><circle r="${r}" fill="none" stroke="#fff" stroke-width="${r / 4}" stroke-dasharray="${r * 4.6} ${r * 1.7}" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite"/></g>`;
// a digital clock with seconds; the two clocks (hall and home) are identical and always show the same time
const clock = (x, y, cls) => `<g transform="translate(${x} ${y})"><rect x="-66" y="-24" width="132" height="48" rx="12" fill="#06101f" stroke="#4beeff" stroke-width="2.5" opacity=".95"/>
<g transform="translate(-40 0)" stroke="#9fe9ff" stroke-width="3" fill="none"><circle r="12"/><path d="M0 -7 V0 H6" stroke-linecap="round"/></g>
<text class="${cls}" x="16" y="10" text-anchor="middle" direction="ltr" font-size="28" font-weight="800" fill="#fff" font-family="${FONT}">0:00</text></g>`;
// wifi arcs above a router: calm green, loaded orange and blinking
const arcs = (cls, c) => `<g class="${cls}" stroke="${c}" fill="none" stroke-width="5" stroke-linecap="round">${[16, 30, 44].map(r => `<path d="M${-r * .8} ${-r * .6} A${r} ${r} 0 0 1 ${r * .8} ${-r * .6}"/>`).join('')}</g>`;

/** Act 1: the hall (left) and grandma's living room (right), side by side, each with the same clock. */
export function splitScene(uid) {
  const heads = [188, 243, 298, 353, 408];
  const audience = heads.map((x, i) => `<g transform="translate(${x} ${438 + (i % 2) * 8})"><path d="M-34 102 Q-32 34 0 30 Q32 34 34 102Z" fill="#251d33"/><circle cy="6" r="22" fill="#251d33"/><path d="M-17 -10 Q0 -22 17 -10" stroke="#c99a6a" stroke-width="2.5" fill="none" opacity=".55"/><path d="M-30 46 Q0 34 30 46" stroke="#c99a6a" stroke-width="2" fill="none" opacity=".35"/></g>`).join('');
  const phones = heads.map((x, i) => i === 2 ? '' : `<g transform="translate(${x + (i % 2 ? 14 : -14)} ${396 + (i % 2) * 8})"><path d="M${i % 2 ? -10 : 10} 60 L0 18" stroke="#251d33" stroke-width="11" stroke-linecap="round"/><rect x="-12" y="-15" width="24" height="36" rx="4" fill="#1a1424"/><circle cy="2" r="22" fill="#bdefff" opacity=".18"/><rect x="-8" y="-10" width="16" height="25" rx="2" fill="#bdefff"/><rect x="-8" y="-10" width="16" height="25" rx="2" fill="#bdefff" opacity=".5" class="ping"/></g>`).join('');
  return k.svg('0 0 1000 540', 'משמאל: האולם, הבמה, הקהל ועמדת השידור. מימין: הסלון של סבא וסבתא והטלוויזיה. מעל כל צד שעון', `
${k.img(A('grandparents-living-room'), 500, 0, 540, 540, { fit: 'slice' })}
<rect width="510" height="540" fill="#140f1f"/>
<g transform="translate(258 210) scale(1.2)">${stage('hall')}</g>
${k.tag(118, 34, 'באולם', { w: 110, bg: '#5a3b8a' })}${clock(410, 34, 'ck-hall')}
${audience}<g class="phones tr" opacity="0">${phones}</g>
<g transform="translate(78 470)"><ellipse cy="44" rx="58" ry="8" fill="#000" opacity=".45"/>${k.box('message-broadcast/broadcast-camera', -62, -40, 124)}
<g transform="translate(-2 -66)"><rect x="-26" y="-22" width="52" height="40" rx="7" fill="#0b1a33" stroke="#4beeff" stroke-width="3"/><text y="9" text-anchor="middle" font-size="26" font-weight="900" fill="#5ee3a1" font-family="${FONT}">✓</text></g></g>
<g transform="translate(470 500)">${k.box('message-broadcast/wifi-router', -34, -28, 68)}<g transform="translate(0 -40)">${arcs('wifi-ok', '#5ee3a1')}${arcs('wifi-busy blink', '#ff9a5a')}</g></g>
<text x="78" y="532" text-anchor="middle" font-size="17" fill="#cfe0f0" font-family="${FONT}">עמדת השידור</text>
<rect x="508" width="4" height="540" fill="#0b0914"/>
<g transform="translate(762 ${280 - tvBase(320)})">${tv(320, '<g class="tvpic">' + stage('home') + '</g>', `<g class="frozen tr" opacity="0">${spinner(20)}</g>`)}</g>
${clock(600, 34, 'ck-home')}${k.tag(782, 34, 'אצל סבא וסבתא', { w: 176, bg: '#c2512e', size: 20 })}
<ellipse cx="572" cy="526" rx="34" ry="7" fill="#2a1a10" opacity=".35"/>${k.put('message-broadcast/grandfather', 572, 530, 220)}
<ellipse cx="948" cy="526" rx="36" ry="7" fill="#2a1a10" opacity=".35"/>${k.put('message-broadcast/grandmother', 948, 530, 212)}`, 'broadcast');
}
export function splitUpdate(svg, s) {
  svg.querySelector('.hall .noa').style.transform = `translateX(${NOA[s.hallStep]}px)`;
  svg.querySelector('.home .noa').style.transform = `translateX(${NOA[s.homeStep]}px)`;
  svg.querySelector('.frozen').style.opacity = s.frozen ? 1 : 0;
  svg.querySelector('.phones').style.opacity = s.load ? 1 : 0;
  svg.querySelector('.wifi-ok').style.display = s.load ? 'none' : '';
  svg.querySelector('.wifi-busy').style.display = s.load ? '' : 'none';
  const t = `0:0${s.t}`;
  svg.querySelector('.ck-hall').textContent = t;
  svg.querySelector('.ck-home').textContent = t;
}

/** Act 2: the way of the broadcast. Left, what the broadcast desk sees (camera, school network); right, the
 *  homes, hidden from the hall: the child calls each home to find out. */
export const NODES = {
  cam: [120, 372, 'מצלמה'], wifi: [318, 372, 'רשת בית הספר'],
  gran: [800, 158, 'סבא וסבתא'], aunt: [800, 400, 'הדודה']
};
export const HOME = { gran: [616, 52, 370, 214], aunt: [616, 294, 370, 214] };   // the home cards (and their hit areas)
export function pathScene(uid) {
  const node = (key, [x, y, name]) => `<g class="node node-${key}" transform="translate(${x} ${y})"><circle r="64" fill="#0b2140" stroke="#4beeff" stroke-width="3" stroke-opacity=".55"/>
${key === 'cam' ? k.box('message-broadcast/broadcast-camera', -46, -34, 92) : k.box('message-broadcast/wifi-router', -44, -40, 88)}
<text y="98" text-anchor="middle" font-size="26" font-weight="800" fill="#dfeefc" font-family="${FONT}">${name}</text>
<g class="res tr" opacity="0" transform="translate(50 -50)"><circle r="26" fill="#0b1a33" stroke="#fff" stroke-width="2"/><text class="rt" y="12" text-anchor="middle" font-size="34" font-weight="900" font-family="${FONT}"></text></g></g>`;
  const bars = n => [0, 1, 2, 3].map(i => `<rect x="${i * 13}" y="${-12 - i * 9}" width="9" height="${12 + i * 9}" rx="2" fill="${i < n ? (n > 2 ? '#5ee3a1' : '#ff8a7a') : '#3a4a5e'}"/>`).join('');
  const home = (key, [x, y, w, hh], person, sig, sigText) => {
    const cx = x + 140, cy = y + 84;
    return `<g class="home home-${key}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="18" fill="#2a1d14"/>
${k.img(A('grandparents-living-room'), x, y, w, hh, { fit: 'slice', op: .55, style: key === 'aunt' ? `transform:scaleX(-1);transform-origin:${x + w / 2}px 0;transform-box:view-box` : '' })}
<g transform="translate(${cx} ${cy})">${tv(200, stage(`hp-${key}`, key === 'aunt'), key === 'gran' ? spinner(16) : '')}</g>
${person}
<g transform="translate(${x + 26} ${y + hh - 22})">${bars(sig)}<text x="66" y="-4" font-size="20" font-weight="800" fill="#fff" font-family="${FONT}" text-anchor="end">${sigText}</text></g>
<g class="cover tr"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="18" fill="#0a1426" stroke="#4beeff" stroke-opacity=".35" stroke-width="2"/>
<g opacity=".5" stroke="#2c4566" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${x + 14} ${y + 22 + i * 22} H${x + w - 14}"/>`).join('')}</g>
<text x="${x + w / 2}" y="${y + 66}" text-anchor="middle" font-size="28" font-weight="800" fill="#dfeefc" font-family="${FONT}">${NODES[key][2]}</text>
<text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-size="21" fill="#9fb6cf" font-family="${FONT}">מהאולם לא רואים</text>
<g transform="translate(${x + w / 2} ${y + 156})"><circle r="30" fill="#1f8a5b"/><path d="M-12 -14 q-4 0 -4 5 q2 16 20 24 q5 1 6 -3 l1 -5 q0 -3 -3 -4 l-6 -2 q-3 0 -4 2 q-7 -3 -10 -10 q2 -1 2 -4 l-2 -6 q-1 -3 -4 -3z" fill="#fff"/></g></g></g>`;
  };
  return k.svg('0 0 1000 540', 'הדרך של השידור: מצלמה ורשת בית הספר שהעמדה רואה, ושני בתים שמהאולם לא רואים', `<rect width="1000" height="540" fill="#07172d"/>
<rect x="14" y="52" width="420" height="474" rx="18" fill="#0a2038" stroke="#4beeff" stroke-opacity=".25"/>
${k.tag(224, 30, 'מה העמדה רואה', { w: 210, bg: '#14456e', size: 21 })}${k.tag(800, 30, 'בבתים', { w: 120, bg: '#5a3b2a', size: 21 })}
${k.box('shared/school-building', 30, 74, 390)}
<path class="flow" d="M120 372 H318 M318 372 C430 372 470 300 520 300 M520 300 C560 300 580 160 616 160 M520 300 C560 300 580 400 616 400" stroke="#4beeff" stroke-width="6" stroke-dasharray="14 12" fill="none" opacity=".55"><animate attributeName="stroke-dashoffset" from="0" to="-52" dur="1.6s" repeatCount="indefinite"/></path>
<g transform="translate(520 300)"><circle r="30" fill="#0b2140" stroke="#cfd6dc" stroke-width="2"/><circle r="17" fill="none" stroke="#cfd6dc" stroke-width="3"/><path d="M-17 0 H17 M0 -17 Q10 0 0 17 Q-10 0 0 -17" stroke="#cfd6dc" stroke-width="2.5" fill="none"/><text y="56" text-anchor="middle" font-size="20" fill="#9fb6cf" font-family="${FONT}">אינטרנט</text></g>
${node('cam', NODES.cam)}${node('wifi', NODES.wifi)}
${home('gran', HOME.gran, `${k.put('message-broadcast/grandfather', 900, 258, 164)}${k.put('message-broadcast/grandmother', 950, 258, 156)}`, 1, 'חיבור חלש')}
${home('aunt', HOME.aunt, `${k.put('shared/girl-01', 940, 504, 178)}`, 4, 'חיבור חזק')}`, 'path');
}
export function pathUpdate(svg, s) {
  for (const key of ['cam', 'wifi']) {
    const r = s.checked[key], g = svg.querySelector(`.node-${key}`);
    g.querySelector('.res').style.opacity = r ? 1 : 0;
    const t = g.querySelector('.rt');
    t.textContent = r === 'busy' ? '!' : r ? '✓' : '';
    t.style.fill = r === 'busy' ? '#ffd36b' : '#5ee3a1';
  }
  for (const key of ['gran', 'aunt']) svg.querySelector(`.home-${key} .cover`).style.opacity = s.checked[key] ? 0 : 1;
  svg.querySelector('.hp-gran .noa').style.transform = `translateX(${NOA[0]}px)`;
  svg.querySelector('.hp-aunt .noa').style.transform = `translateX(${NOA[1]}px)`;
}

/** What matters: a sharp picture that may freeze, or a blurry one that keeps going. */
export function tvScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'טלוויזיה בסלון', `${k.defs(id)}
${k.img(A('grandparents-living-room'), -56, -124, 1060, 1060)}<rect width="1000" height="420" fill="#1a1006" opacity=".18"/>
<g transform="translate(500 ${395 - tvBase(520)})">${tv(520, `<defs><filter id="${id('blur')}"><feGaussianBlur stdDeviation="5"/></filter></defs><g class="pic">${stage('tvst')}</g>`, `<g class="fz tr" opacity="0">${spinner(28)}</g>`)}</g>
<g class="lbl tr" opacity="0">${k.tag(500, 380, '', { w: 300, tcls: 'lt' })}</g>`, 'tv');
}
export function tvUpdate(svg, e) {
  svg.querySelector('.pic').setAttribute('filter', e === 'blur' ? `url(#${svg.querySelector('filter').id})` : '');
  svg.querySelector('.fz').style.opacity = e === 'sharp' ? 1 : 0;
  svg.querySelector('.lbl').style.opacity = e ? 1 : 0;
  svg.querySelector('.lt').textContent = e === 'sharp' ? 'חד, אבל נתקע' : e === 'blur' ? 'מטושטש, אבל ממשיך' : '';
}

/** Space console: the live video from the space station. It comes down through relay satellites; where no relay
 *  sees the station, the viewers' screen shows "no signal". A map (not to scale): the Earth, the station's orbit,
 *  two relays and the part of the orbit each one covers; beside it, the viewers' screen. */
const EC = [300, 262], ORB = 178;                        // Earth centre and orbit radius on the map
const ang = d => [EC[0] + ORB * Math.cos(d * Math.PI / 180), EC[1] + ORB * Math.sin(d * Math.PI / 180)];
const POS = [270, 0, 90, 180];                           // the station's four places: top, right, bottom, left
export const SPOTS = POS.map(d => { const [x, y] = ang(d); return [x - 44, y - 44, 88, 88]; });
export const COVER = [[1, 0, 3], [2, 1, 0]];             // which places relay A and relay B can see (place 2: none)
const arc = (a0, a1) => { const [x0, y0] = ang(a0), [x1, y1] = ang(a1); return `M${x0} ${y0} A${ORB} ${ORB} 0 ${(a1 - a0) % 360 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
const SAT = [[70, 92, 'ממסר א׳'], [530, 92, 'ממסר ב׳']], SAT_A = SAT[0], SAT_B = SAT[1];
// the part of the orbit a relay sees, as a faint fan from the relay
const beam = ([x, y], a0, a1) => { const [x0, y0] = ang(a0), [x1, y1] = ang(a1); return `<path d="M${x} ${y} L${x0} ${y0} A${ORB} ${ORB} 0 0 1 ${x1} ${y1}Z" fill="#4beeff" opacity=".1"/>`; };
// the Earth seen from above the pole (not to scale): ocean, a few land masses, ice, the glow of the air
const globe = id => `<defs><clipPath id="${id('gl')}"><circle r="118"/></clipPath></defs>
<circle cx="${EC[0]}" cy="${EC[1]}" r="128" fill="none" stroke="#5fc4ff" stroke-width="18" opacity=".28" filter="url(#${id('glow')})"/>
<circle cx="${EC[0]}" cy="${EC[1]}" r="118" fill="url(#${id('earth')})"/>
<g clip-path="url(#${id('gl')})" transform="translate(${EC[0]} ${EC[1]})"><g fill="#5f8a4a" opacity=".85"><path d="M-96 -40 Q-70 -78 -30 -70 Q-8 -52 -26 -24 Q-46 -2 -40 28 Q-60 40 -78 18 Q-102 -6 -96 -40Z"/><path d="M14 -96 Q52 -96 70 -70 Q60 -46 30 -50 Q6 -60 14 -96Z"/><path d="M34 6 Q70 -8 92 20 Q96 56 66 70 Q40 64 36 40 Q24 22 34 6Z"/><path d="M-30 64 Q-4 54 8 76 Q-2 100 -30 96Z"/></g>
<g fill="#c9a76a" opacity=".55"><path d="M-70 -44 Q-50 -60 -36 -48 Q-44 -30 -62 -30Z"/><path d="M52 24 Q70 20 78 36 Q66 50 54 40Z"/></g>
<circle r="24" fill="#f4f8fb" opacity=".85"/><g fill="#fff" opacity=".35"><ellipse cx="-20" cy="40" rx="40" ry="8" transform="rotate(-20)"/><ellipse cx="60" cy="-20" rx="34" ry="7" transform="rotate(30)"/></g>
<circle r="118" fill="none" stroke="#000" stroke-width="40" opacity=".18"/></g>`;
export function relayScene(uid) {
  const id = s => `${uid}-${s}`;
  const link = (p, si) => { const [x, y] = ang(POS[p]); return `<path class="lk lk-${p} tr" d="M${x} ${y} L${SAT[si][0]} ${SAT[si][1]}" stroke="#7ff0ff" stroke-width="4" stroke-dasharray="10 8" opacity="0"><animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1s" repeatCount="indefinite"/></path>`; };
  const ISS = 96, issH = ISS / k.R['shared/space-station'];
  const W = 330, sw = W * TVR.sw, sh = (W / k.R['message-broadcast/television-frame']) * TVR.sh;
  return k.svg('0 0 1000 520', 'מפה: כדור הארץ, מסלול תחנת החלל, שני לווייני ממסר והאזור שכל אחד רואה. לידה מסך הצופים', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 520, 31)}
${beam(SAT_A, 160, 285)}${beam(SAT_B, 255, 380)}
<path d="${arc(160, 285)}" stroke="#4beeff" stroke-width="22" stroke-linecap="round" fill="none" opacity=".28"/>
<path d="${arc(255, 380)}" stroke="#4beeff" stroke-width="22" stroke-linecap="round" fill="none" opacity=".28"/>
<circle cx="${EC[0]}" cy="${EC[1]}" r="${ORB}" fill="none" stroke="#cfe6ff" stroke-width="2" stroke-dasharray="4 8" opacity=".6"/>
${globe(id)}
<g class="gap tr" opacity="0"><path d="${arc(30, 150)}" stroke="#ff8a7a" stroke-width="22" stroke-linecap="round" fill="none" opacity=".45"/>${k.tag(EC[0] + 178, EC[1] + 170, 'אין ממסר', { w: 130, bg: '#8a2e1e', size: 19 })}</g>
${link(0, 0)}${link(3, 0)}${link(1, 1)}
${SAT.map(([x, y, n]) => `<g transform="translate(${x} ${y})">${k.box('shared/satellite', -62, -62 / k.R['shared/satellite'], 124)}${k.tag(0, 50, n, { w: 104, size: 18 })}</g>`).join('')}
<g class="pin tr" opacity="0" transform="translate(${ang(90)[0]} ${ang(90)[1]})"><circle r="34" fill="none" stroke="#ffd36b" stroke-width="4" stroke-dasharray="8 6"/></g>
<g class="iss tr-slow" style="transform-origin:${EC[0]}px ${EC[1]}px"><g transform="translate(${EC[0]} ${EC[1] - ORB})">${k.box('shared/space-station', -ISS / 2, -issH / 2, ISS)}</g></g>
<g transform="translate(800 236)">${k.tag(0, -170, 'מסך הצופים', { w: 170, bg: '#14456e', size: 20 })}${tv(W, `${k.img(k.asset('shared', 'space-earth-horizon'), -200, -120, 400, 230, { fit: 'slice' })}`,
  `<g class="nosig tr" opacity="0"><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" fill="#6f747b"/><text y="12" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" font-family="${FONT}">אין אות</text></g>`)}</g>`, 'relay');
}
export function relayUpdate(svg, s) {
  const p = ((s.turns % 4) + 4) % 4;
  svg.querySelector('.iss').style.transform = `rotate(${s.turns * 90}deg)`;
  svg.querySelectorAll('.lk').forEach(l => { l.style.opacity = l.classList.contains(`lk-${p}`) ? 1 : 0; });
  svg.querySelector('.nosig').style.opacity = p === 2 ? 1 : 0;
  svg.querySelector('.gap').style.opacity = s.lost ? 1 : 0;
  svg.querySelector('.pin').style.opacity = s.where ? 1 : 0;
}
