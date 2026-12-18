// Illustrations for "קשר בין קבוצות בשטח" (two groups in a nature park, no signal between them).
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('message-field', n);
const MY = 70;   // the park map sits under a time strip of this height

/** Each spot: [x, y, group] in scene units (the map is drawn from y = MY). */
export const SPOTS = {
  rest: [650, 175 + MY, 'א'], shade: [860, 350 + MY, 'א'], bridge: [262, 240 + MY, 'ב'], late: [140, 120 + MY, 'ב']
};

// A small scoped theme (the pattern of the master game): on wide screens the space console takes three
// quarters of the row and the story column one quarter, so the simulation stays the centre.
const THEME_ID = 'mf-theme';
const THEME_CSS = `
@media (min-width: 961px) {
  .app.mission-message-field .tx { grid-template-columns: minmax(0, 3fr) minmax(260px, 1fr); justify-content: stretch; gap: 8px 16px; }
  .app.mission-message-field .tx > .tx-view { aspect-ratio: 800 / 300; }
  .app.mission-message-field .tx-console .sim-view { width: min(100%, max(560px, calc((100dvh - 410px) * 2.083))); margin-inline: auto; }
}
.app.mission-message-field .stage-briefing .brief-mission { display: none; }
.app.mission-message-field .sim-view .mf-fog { transition: opacity .28s ease, visibility .28s ease; }
`;
export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-message-field');
  if (!document.getElementById(THEME_ID)) document.head.append(Object.assign(document.createElement('style'), { id: THEME_ID, textContent: THEME_CSS }));
}

// ---------- Act 1: the park map, half of it out of sight ----------
const TX = t => 900 - (t - 800) / 70 * 580;   // minutes since midnight → x on the time strip (13:20 right, 14:30 left)
const eyeOff = `<g fill="none" stroke="#bfe6ff" stroke-width="3.2" stroke-linecap="round"><path d="M-17 0 Q0 -14 17 0 Q0 14 -17 0Z"/><circle r="5"/><path d="M-15 13 L15 -13"/></g>`;
/** fog of war over the half a group cannot see: the map blurred and greyed, drifting cloud, a soft edge. */
function fog(id, side, label) {
  const left = side === 'left', cx = left ? 230 : 765;
  return `<g class="mf-fog fog${left ? 'A' : 'B'}" mask="url(#${id(left ? 'mL' : 'mR')})">
  ${k.img(A('nature-park-map'), 0, MY, 1000, 460, { style: `filter:url(#${id('fblur')})` })}
  <rect x="0" y="${MY}" width="1000" height="460" fill="#0a1a30" opacity=".38"/>
  <rect x="0" y="${MY}" width="1000" height="460" filter="url(#${id('cloud')})"/>
  <path d="M${left ? 486 : 474} ${MY} V${MY + 460}" stroke="#7fd8ff" stroke-width="2" stroke-dasharray="10 9" opacity=".55"/>
  <g transform="translate(${cx} ${MY + 238})"><rect x="-175" y="-30" width="350" height="60" rx="30" fill="#06142a" opacity=".88" stroke="#7fd8ff" stroke-opacity=".45"/>
    <g transform="translate(145 0)">${eyeOff}</g>
    <text x="-20" y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#e6f4ff" font-family="${FONT}">${label}</text></g>
</g>`;
}
const pin = () => `<g><circle r="24" fill="#ffb400" stroke="#2a1a00" stroke-width="3"/><text y="9" text-anchor="middle" font-size="28" font-weight="900" fill="#2a1a00" font-family="${FONT}">?</text></g>`;
const paper = (fill = '#fffbe9') => `<g transform="rotate(-7)"><path d="M-18 -22 H10 L18 -14 V22 H-18Z" fill="${fill}" stroke="#7a5a1a" stroke-width="2"/><path d="M10 -22 V-14 H18" fill="#e8dcb4" stroke="#7a5a1a" stroke-width="2"/><path d="M-11 -8 H10 M-11 0 H10 M-11 8 H4" stroke="#9a8a6a" stroke-width="2.4"/></g>`;

export function mapScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const tick = (t, lab, o = {}) => `<g transform="translate(${TX(t)} 0)"><path d="M0 22 V40" stroke="${o.c || '#9fc3e6'}" stroke-width="3"/><text y="62" text-anchor="middle" font-size="21" font-weight="${o.w || 700}" fill="${o.c || '#cfe3f4'}" font-family="${FONT}">${lab}</text></g>`;
  return k.svg(`0 0 1000 ${MY + 460}`, 'מפת הפארק: פינת המנוחה, החניון, השביל לנחל והגשר, ופס זמן מעליה', `${k.defs(id)}
<defs>
  <filter id="${id('fblur')}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="16"/><feColorMatrix type="matrix" values=".22 .34 .1 0 .16  .22 .34 .1 0 .21  .22 .34 .1 0 .29  0 0 0 1 0"/></filter>
  <filter id="${id('cloud')}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".005 .011" numOctaves="4" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 .84  0 0 0 0 .9  0 0 0 0 .97  1.9 0 0 0 -.62"/></filter>
  <linearGradient id="${id('gL')}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"><stop offset=".44" stop-color="#fff"/><stop offset=".52" stop-color="#000"/></linearGradient>
  <linearGradient id="${id('gR')}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0"><stop offset=".44" stop-color="#000"/><stop offset=".52" stop-color="#fff"/></linearGradient>
  <mask id="${id('mL')}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="${MY + 460}"><rect y="${MY}" width="1000" height="460" fill="url(#${id('gL')})"/></mask>
  <mask id="${id('mR')}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="${MY + 460}"><rect y="${MY}" width="1000" height="460" fill="url(#${id('gR')})"/></mask>
</defs>
<rect width="1000" height="${MY}" fill="#06142a"/>
<g class="strip">
  <path d="M${TX(870)} 31 H${TX(800)}" stroke="#2b4466" stroke-width="8" stroke-linecap="round"/>
  <path class="tl-run tr" d="M${TX(870)} 31 H${TX(800)}" stroke="#ffb400" stroke-width="8" stroke-linecap="round" style="transform-origin:${TX(800)}px 31px"/>
  ${tick(800, '13:20')}${tick(840, '14:00 נפגשים', { c: '#ffd36b', w: 900 })}${tick(870, '14:30')}
  <g class="tl-now tr"><circle cx="${TX(800)}" cy="31" r="11" fill="#fff" stroke="#ffb400" stroke-width="4"/></g>
  <g transform="translate(140 34)"><rect x="-118" y="-24" width="236" height="48" rx="24" fill="#0f2747" stroke="#3a5f8c"/>
    <text class="tl-clock" y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#ecf8ff" font-family="${FONT}"></text></g>
</g>
${k.img(A('nature-park-map'), 0, MY, 1000, 460)}
<g class="tagsA tr">${k.tag(870, MY + 420, 'חניון', { w: 90, size: 22 })}${k.tag(650, MY + 70, 'פינת המנוחה', { w: 160, size: 22 })}</g>
<g class="tagsB tr">${k.tag(262, MY + 335, 'גשר', { w: 80, size: 22 })}</g>
<path class="goA tr" d="M660 ${MY + 190} Q760 ${MY + 250} 850 ${MY + 340}" stroke="#2f83ff" stroke-width="9" fill="none" stroke-dasharray="18 12" opacity="0"/>
<path class="goB tr" d="M150 ${MY + 160} Q260 ${MY + 300} 450 ${MY + 270} T600 ${MY + 200}" stroke="#f08a3c" stroke-width="9" fill="none" stroke-dasharray="18 12" opacity="0"/>
<path class="goM tr" d="M610 ${MY + 210} Q720 ${MY + 260} 800 ${MY + 340}" stroke="#5ee3a1" stroke-width="9" fill="none" stroke-dasharray="18 12" opacity="0"/>
<g class="grpA tr-slow">${k.put('shared/girl-01', 640, MY + 200, 48)}${k.put('shared/boy-01', 662, MY + 200, 46)}${k.put('shared/guide-male', 690, MY + 200, 62)}</g>
<g class="grpB tr-slow">${k.put('shared/boy-03', 150, MY + 150, 48)}${k.put('shared/girl-03', 172, MY + 150, 46)}${k.put('shared/guide-standing', 122, MY + 150, 62)}</g>
${fog(id, 'left', 'מחוץ לטווח של קבוצה א׳')}
${fog(id, 'right', 'מחוץ לטווח של קבוצה ב׳')}
${Object.entries(SPOTS).map(([key, [x, y]]) => `<g transform="translate(${x} ${y - 64})"><g class="spot spot-${key} tr" opacity="0">${pin()}</g><g class="note note-${key} tr" opacity="0">${paper()}</g></g>`).join('')}
<g class="msgA tr-slow" opacity="0"><g transform="translate(700 ${MY + 150}) scale(1.3)">${paper('#dff1ff')}</g></g>
<g class="msgB tr-slow" opacity="0"><g transform="translate(150 ${MY + 100}) scale(1.3)">${paper('#ffe9d6')}</g></g>
<g class="clash tr" opacity="0">${k.tag(560, MY + 410, '14:30: פינת המנוחה ריקה', { w: 310, bg: '#c2512e' })}</g>
<g class="met tr" opacity="0">${k.tag(560, MY + 410, '14:30: נפגשים ליד החניון ✓', { w: 330, bg: '#1d7a4f' })}</g>`, 'fieldmap');
}
export function mapUpdate(svg, s) {
  const alone = s.alone, met = s.noteA && s.noteB;
  const $ = c => svg.querySelector(c);
  const showFogA = !alone && s.view === 'a', showFogB = !alone && s.view === 'b';
  $('.fogA').style.opacity = showFogA ? 1 : 0;
  $('.fogA').style.visibility = showFogA ? 'visible' : 'hidden';
  $('.fogB').style.opacity = showFogB ? 1 : 0;
  $('.fogB').style.visibility = showFogB ? 'visible' : 'hidden';
  $('.tagsA').style.opacity = alone || s.view === 'a' ? 1 : 0;
  $('.tagsB').style.opacity = alone || s.view === 'b' ? 1 : 0;
  for (const [key, [, , g]] of Object.entries(SPOTS)) {
    const mine = (g === 'א' ? 'a' : 'b') === s.view, found = s.found.includes(key);
    $(`.note-${key}`).style.opacity = !alone && mine && found ? 1 : 0;
    $(`.spot-${key}`).style.opacity = !alone && mine && !found ? 1 : 0;   // a "?" to tap; the news shows only after the tap
  }
  $('.goA').style.opacity = alone ? 1 : 0;
  $('.goB').style.opacity = alone && !met ? 1 : 0;
  $('.goM').style.opacity = met ? 1 : 0;
  $('.grpA').style.transform = alone ? 'translate(190px, 150px)' : '';
  $('.grpB').style.transform = met ? 'translate(660px, 210px)' : alone ? 'translate(460px, 52px)' : '';
  $('.msgA').style.opacity = s.noteA && !met ? 1 : 0;
  $('.msgA').style.transform = s.noteA ? 'translate(-90px, 30px)' : '';   // the note reaches group B at the rest corner
  $('.msgB').style.opacity = s.noteB && !met ? 1 : 0;
  $('.msgB').style.transform = s.noteB ? 'translate(700px, 220px)' : '';  // the note reaches group A at the parking
  $('.clash').style.opacity = alone && !met ? 1 : 0;
  $('.met').style.opacity = met ? 1 : 0;
  const t = alone ? 870 : 800;
  $('.tl-now').style.transform = `translateX(${TX(t) - TX(800)}px)`;
  $('.tl-run').style.transform = `scaleX(${alone ? 1 : 0})`;
  $('.tl-clock').textContent = alone ? 'השעה 14:30' : 'עכשיו 13:20';
}

// ---------- Act 2: the guide climbs the path to find a moment of signal ----------
export function hillScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 480', 'המדריך עולה בשביל, הילדים נשארים בצל למטה', `${k.defs(id)}
${k.img(A('hill-trail-background'), 0, 0, 1000, 480, { fit: 'slice' })}
<g class="kids">${k.put('shared/boy-01', 70, 452, 104)}${k.put('shared/girl-01', 118, 456, 100)}${k.put('shared/boy-03', 166, 452, 106)}</g>
<g class="guide tr-slow"><g class="g-in"><ellipse cy="2" rx="34" ry="6" fill="#000" opacity=".25"/>${k.put('message-field/guide-phone-raised', 0, 4, 150)}</g></g>
<g class="sight tr" opacity="0">${k.tag(200, 330, 'הילדים לא בטווח ראייה!', { w: 290, bg: '#c2512e', size: 22 })}</g>
<g class="sig tr"></g>
<g transform="translate(815 420)"><rect x="-165" y="-38" width="330" height="76" rx="14" fill="#0b1a33" opacity=".92" stroke="#3a5f8c"/>
<text class="st1" x="148" y="-6" text-anchor="start" font-size="21" font-weight="800" fill="#ecf8ff" font-family="${FONT}"></text>
<text class="st2" x="148" y="24" text-anchor="start" font-size="19" font-weight="800" fill="#5ee3a1" font-family="${FONT}"></text></g>`, 'hill');
}
const STEPS = [[262, 462, 1], [384, 380, .8], [556, 292, .6], [730, 190, .42]];   // along the painted trail; the guide gets smaller as he climbs away
export function hillUpdate(svg, s) {
  const [x, y, sc] = STEPS[s.h];
  svg.querySelector('.guide').style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
  svg.querySelector('.sight').style.opacity = s.h === 3 ? 1 : 0;
  const bars = s.h >= 2 ? (s.h === 3 ? 2 : 1) : 0;
  svg.querySelector('.sig').innerHTML = `<g transform="translate(${x + 40} ${y - 150 * sc - 30})">${[0, 1, 2].map(b => `<rect x="${b * 16}" y="${-b * 12}" width="12" height="${16 + b * 12}" rx="2" fill="${b < bars ? '#5ee3a1' : '#30455e'}"/>`).join('')}</g>`;
  // four different things: waiting for a channel, sent, delivered, answered
  svg.querySelector('.st1').textContent = s.delivered ? 'ההודעה: ✓✓ נמסרה' : s.sent ? 'ההודעה: ✓ נשלחה' : s.queued ? 'ההודעה: מחכה לקליטה…' : 'ההודעה: עוד לא';
  svg.querySelector('.st2').textContent = s.acked ? s.reply : s.delivered ? 'תשובה: עוד לא…' : '';
}

// ---------- What matters: wait at the rest corner, or move to better shade ----------
export function restScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const x = m => 960 - (m / 70) * 340;   // minutes after 13:20 → x on the time strip
  return k.svg('0 0 1000 420', 'פינת המנוחה והחניון, ופס זמן מ־13:20 עד 14:30', `${k.defs(id)}
${k.img(A('park-rest-parking-background'), 0, 0, 1000, 420, { fit: 'slice' })}
${k.tag(905, 240, 'חניון', { w: 100 })}
<g transform="translate(0 18)"><rect x="590" y="0" width="396" height="74" rx="16" fill="#0b1a33" opacity=".9" stroke="#3a5f8c"/>
  <path d="M${x(0)} 26 H${x(70)}" stroke="#2b4466" stroke-width="8" stroke-linecap="round"/>
  <path class="t-wait" d="M${x(0)} 26 H${x(70)}" stroke="#ffb400" stroke-width="8" stroke-linecap="round" opacity="0" style="transition:opacity .6s"/>
  <circle class="t-move" cx="${x(70)}" cy="26" r="10" fill="#c2512e" opacity="0" style="transition:opacity .6s"/>
  <text x="${x(0)}" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#cfe3f4" font-family="${FONT}">13:20</text>
  <text x="${x(70)}" y="60" text-anchor="middle" font-size="17" font-weight="700" fill="#cfe3f4" font-family="${FONT}">14:30</text>
  <text class="t-say" x="${x(35)}" y="62" text-anchor="middle" font-size="19" font-weight="900" fill="#ffd36b" font-family="${FONT}"></text></g>
<g class="grpB" style="transition:opacity .8s, transform 1.4s cubic-bezier(.4,.1,.2,1)" opacity="0">${k.put('shared/boy-03', 430, 362, 104)}${k.put('shared/girl-03', 474, 364, 100)}${k.put('shared/guide-standing', 528, 366, 140)}</g>
<g class="grp" style="transition:opacity .55s ease, transform 1.1s cubic-bezier(.4,.1,.2,1)">${k.put('shared/girl-01', 150, 352, 118)}${k.put('shared/boy-01', 205, 354, 116)}${k.put('shared/guide-male', 270, 356, 158)}</g>
<g class="meet" opacity="0" style="transition:opacity .6s">${k.tag(360, 150, '14:30: נפגשים ✓', { w: 220, bg: '#1d7a4f' })}</g>
<g class="lost" opacity="0" style="transition:opacity .6s">${k.tag(470, 150, 'קבוצה ב׳: איפה כולם?', { w: 280, bg: '#c2512e' })}</g>`, 'rest');
}
export function restUpdate(svg, e) {
  const $ = c => svg.querySelector(c);
  $('.grp').style.transform = e === 'move' ? 'translateX(680px) translateY(-20px)' : '';
  $('.grp').style.opacity = e === 'move' ? 0 : 1;
  $('.grpB').style.opacity = e ? 1 : 0;
  $('.grpB').style.transform = e ? '' : 'translateX(160px)';
  $('.t-wait').style.opacity = e === 'wait' ? 1 : 0;
  $('.t-move').style.opacity = e === 'move' ? 1 : 0;
  $('.t-say').textContent = e === 'wait' ? 'מחכים 70 דקות' : e === 'move' ? 'ב׳ מגיעה למקום ריק' : '';
  $('.meet').style.opacity = e === 'wait' ? 1 : 0;
  $('.lost').style.opacity = e === 'move' ? 1 : 0;
}

// ---------- Space console: a command to a rover, then waiting for its answer ----------
/** place: [delay in ms of the (sped-up) illustration, label, real one-way light time, how far the rover drives meanwhile] */
export const FAR = { moon: [500, 'הירח', 'שנייה', 25], near: [1500, 'מאדים, כשקרוב', '3 דקות', 150], far: [2600, 'מאדים, כשרחוק', '22 דקות', 262] };
const RX = 400, RY = 404, RW = 150;   // the rover's start (centre of its wheels) and width
const EARTH = [150, 96];              // the Earth as a bright point in the rover's sky
export function roverScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const rh = RW / k.R['message-field/mars-rover'];
  const rover = cls => `<g class="${cls}"><g transform="translate(${RX} ${RY})">${k.box('message-field/mars-rover', -RW / 2, -rh, RW)}</g></g>`;
  const ground = `<g class="ground-mars">${k.box('message-field/mars-terrain', 0, 480 - 1000 / k.R['message-field/mars-terrain'], 1000)}</g>
<g class="ground-moon" opacity="0">${k.box('message-field/moon-terrain', 0, 480 - 1000 / k.R['message-field/moon-terrain'], 1000)}</g>`;
  return k.svg('0 0 1000 480', 'פקודה מכדור הארץ לרובוט שנוסע אל סלע, ותשובה ממנו', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 480, 9)}
<g class="earth tr-slow"><circle cx="${EARTH[0]}" cy="${EARTH[1]}" r="30" fill="#5fc4ff" opacity=".28" filter="url(#${id('glow')})"/><circle cx="${EARTH[0]}" cy="${EARTH[1]}" r="13" fill="url(#${id('earth')})" stroke="#bfe6ff" stroke-width="2"/>${k.tag(EARTH[0], EARTH[1] + 42, 'כדור הארץ', { w: 120, size: 18 })}</g>
<g class="orb" style="transition:transform 2.4s linear, opacity .4s" opacity="0"><g transform="translate(-160 190)">${k.box('shared/satellite', -65, -30, 130)}</g>${k.tag(-160, 246, 'לוויין', { w: 80, size: 18 })}</g>
${ground}
<g class="rock-tag">${k.tag(880, 200, 'סלע', { w: 80, size: 20, bg: '#c2512e' })}</g>
${rover('rover')}
<path class="beam-cmd" d="" stroke="#ffd36b" stroke-width="3" stroke-dasharray="8 8" fill="none" opacity="0"/>
<circle class="cmd" cx="${EARTH[0]}" cy="${EARTH[1]}" r="11" fill="#ffd36b" opacity="0"/>
<path class="beam-up" d="" stroke="#5ee3a1" stroke-width="3" stroke-dasharray="8 8" fill="none" opacity="0"/>
<circle class="pic" r="10" fill="#5ee3a1" opacity="0"/>
<g class="nolink" opacity="0" style="transition:opacity .4s">${k.tag(RX + 40, 240, 'אין קשר עכשיו', { w: 190, size: 20, bg: '#c2512e' })}</g>
<g class="photo" opacity="0" style="transition:opacity .6s"><g transform="translate(36 236)"><rect x="-8" y="-8" width="296" height="196" rx="10" fill="#f4f1e8" transform="rotate(-3 140 90)"/>
  <svg x="0" y="0" width="280" height="160" viewBox="560 250 420 240" transform="rotate(-3 140 90)">${k.spaceBg(id, 1000, 480, 4)}${ground}${rover('rover2')}</svg>
  <text x="140" y="180" text-anchor="middle" font-size="17" font-weight="800" fill="#203040" font-family="${FONT}" transform="rotate(-3 140 90)">תמונה מהרובוט</text></g></g>
<g transform="translate(645 66)"><rect x="-215" y="-50" width="430" height="106" rx="14" fill="#061226" opacity=".92" stroke="#3a5f8c"/>
  <text class="b1" x="195" y="-14" text-anchor="start" font-size="21" font-weight="800" fill="#ffd36b" font-family="${FONT}"></text>
  <text class="b2" x="195" y="16" text-anchor="start" font-size="20" font-weight="800" fill="#5ee3a1" font-family="${FONT}"></text>
  <rect class="wait-track" x="-195" y="34" width="390" height="7" rx="3.5" fill="#172d4a" opacity="0"/>
  <rect class="wait-bar" x="-195" y="34" width="390" height="7" rx="3.5" fill="#ffd36b" opacity="0" style="transform-origin:195px 37.5px;transform:scaleX(0)"/>
  <text class="b3" x="195" y="46" text-anchor="start" font-size="14" font-weight="700" fill="#9fb6cc" font-family="${FONT}">בהמחשה הזמן מואץ</text></g>`, 'rover');
}
export function roverUpdate(svg, s) {
  const $ = c => svg.querySelector(c);
  const [ms, , time, drive] = FAR[s.where] || [0, '', '', 0];
  const moon = s.where === 'moon';
  const rx = RX + (s.sending || s.arrived ? drive : 0), top = RY - 70;
  // the rover keeps driving while the command is on its way, and stops when it arrives
  for (const r of [$('.rover'), $('.rover2')]) {
    r.style.transition = s.sending ? `transform ${ms}ms linear` : s.arrived ? 'none' : 'transform .5s ease';
    r.style.transform = `translateX(${rx - RX}px)`;
  }
  svg.querySelectorAll('.ground-mars').forEach(g => { g.style.opacity = moon ? 0 : 1; });
  svg.querySelectorAll('.ground-moon').forEach(g => { g.style.opacity = moon ? 1 : 0; });
  // the command: from the Earth to wherever the rover will be when it arrives
  const c = $('.cmd');
  c.style.transition = s.sending ? `transform ${ms}ms linear, opacity .2s` : 'none';
  c.style.opacity = s.sending ? 1 : 0;
  c.style.transform = s.sending ? `translate(${rx - EARTH[0]}px, ${top - EARTH[1]}px)` : '';
  $('.beam-cmd').setAttribute('d', `M${EARTH[0]} ${EARTH[1]} L${rx} ${top}`);
  $('.beam-cmd').style.opacity = s.sending ? .8 : 0;
  // the answer: the Earth sets after the morning; a path opens only with the Earth in the sky or an orbiter overhead
  const reply = s.phase === 'reply', up = !reply || s.when === 'earth', orb = s.when === 'orb';
  $('.earth').style.transform = up ? '' : 'translateY(330px)';
  $('.earth').style.opacity = up ? 1 : 0;
  $('.orb').style.opacity = orb ? 1 : 0;
  $('.orb').style.transform = orb ? `translateX(${rx + 160}px)` : '';
  $('.nolink').style.opacity = reply && s.when === 'now' ? 1 : 0;
  const via = orb ? [rx, 220] : EARTH;
  $('.beam-up').setAttribute('d', orb ? `M${rx} ${top} L${rx} 220 L0 0` : `M${rx} ${top} L${EARTH[0]} ${EARTH[1]}`);
  $('.beam-up').style.opacity = s.replying || s.photo ? .8 : 0;
  const p = $('.pic');
  p.setAttribute('cx', rx); p.setAttribute('cy', top);
  p.style.transition = s.replying ? `transform ${ms}ms linear, opacity .2s` : 'none';
  p.style.opacity = s.replying ? 1 : 0;
  p.style.transform = s.replying ? `translate(${via[0] - rx}px, ${via[1] - top}px)` : '';
  $('.photo').style.opacity = s.photo ? 1 : 0;
  $('.b1').textContent = s.sending ? 'שולח פקודה… (ממתינים)' : s.arrived ? `פקודה: ✓ הגיעה אחרי ${time}` : 'שלב 1: שליחת פקודה לרובוט';
  $('.b2').textContent = s.photo ? `תמונה: ✓ הגיעה אחרי ${time}` : s.replying ? 'מעביר תמונה… (ממתינים)' : reply ? 'שלב 2: מחכים לתמונה מהרובוט' : '';
  const busy = s.sending || s.replying;
  const bar = $('.wait-bar'), track = $('.wait-track'), sub = $('.b3');
  track.style.opacity = busy ? 1 : 0;
  sub.style.opacity = busy ? 0 : 1;
  bar.setAttribute('fill', s.replying ? '#5ee3a1' : '#ffd36b');
  if (busy) {
    bar.style.transition = 'none';
    bar.style.opacity = 1;
    bar.style.transform = 'scaleX(0.04)';
    bar.getBoundingClientRect();
    bar.style.transition = `transform ${s.replying ? ms + 900 : ms}ms linear`;
    bar.style.transform = 'scaleX(1)';
  } else {
    bar.style.transition = 'none';
    bar.style.opacity = 0;
    bar.style.transform = 'scaleX(0)';
  }
}
