// Illustrations for "קשר בין קבוצות בשטח" (two groups in a nature park, no signal between them).
import * as k from './kit.js';

const A = n => k.asset('message-field', n);
const wide = (text, size = 22) => ({ w: Math.max(64, text.length * size * .5 + 44), size });
/** A place on a way made of straight pieces: u 0 → 1. */
function along(way, u) {
  const len = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1]));
  let d = Math.min(1, Math.max(0, u)) * len.reduce((a, b) => a + b, 0), i = 0;
  while (i < len.length - 1 && d > len[i]) d -= len[i++];
  const f = d / len[i], [a, b] = [way[i], way[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

/** Act 1: the park map. Each group knows only its own half.
 *  s: { sees: 'a' | 'b' | 'both' | '', open: the notes that were read, a, b: how far each group walked (0 → 1),
 *       meet: group B walks on to the parking, picked: { a, b } a note was chosen, sent: the notes on their way (0 → 1) } */
const WAY_A = [[672, 226], [611, 290], [733, 384], [868, 486]];
const TO_REST = [[80, 240], [98, 274], [152, 308], [287, 350], [449, 350], [600, 296], [650, 226]];
const TO_PARK = [...TO_REST.slice(0, 5), [600, 310], [733, 384], [788, 440]];
export const NOTES = { a: [752, 96, 116, 116], b: [186, 128, 116, 116] };
const paper = fill => `<g transform="rotate(-7)"><path d="M-27 -33 H15 L27 -21 V33 H-27Z" fill="${fill}" stroke="#5a4210" stroke-width="3"/><path d="M15 -33 V-21 H27" fill="#e8dcb4" stroke="#5a4210" stroke-width="3"/><path d="M-16 -10 H15 M-16 3 H15 M-16 16 H6" stroke="#8a7a5a" stroke-width="4"/></g>`;
const badge = (c, text) => `<g transform="translate(0 -104)"><circle r="21" fill="${c}" stroke="#fff" stroke-width="3"/><text y="8" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">${text}</text></g>`;
export function mapScene(uid, t) {
  const id = s => `${uid}-${s}`;
  const grad = (n, a, b) => `<linearGradient id="${id(n)}"><stop offset=".45" stop-color="#0a1a30" stop-opacity="${a}"/><stop offset=".55" stop-color="#0a1a30" stop-opacity="${b}"/></linearGradient>`;
  const note = (key, fill) => { const [x, y, w, h] = NOTES[key]; return `<g class="note-${key} tr" transform="translate(${x + w / 2} ${y + h / 2})">${paper(fill)}</g>`; };
  return k.svg('0 0 1000 608', t.alt.map, `<defs>${grad('fl', .86, 0)}${grad('fr', 0, .86)}</defs>
${k.img(A('nature-park-map'), -198, 0, 1322, 608, { fit: 'slice' })}
${k.tag(660, 78, t.labels.rest, wide(t.labels.rest))}${k.tag(868, 566, t.labels.parking, wide(t.labels.parking))}${k.tag(152, 372, t.labels.bridge, wide(t.labels.bridge))}
<g class="grp-b">${k.put('shared/boy-03', -26, 0, 70)}${k.put('shared/girl-03', 24, 0, 68)}${k.put('shared/guide-standing', 0, 4, 84)}${badge('#a8401f', t.labels.b)}</g>
<g class="grp-a">${k.put('shared/girl-01', -26, 0, 70)}${k.put('shared/boy-01', 26, 0, 68)}${k.put('shared/guide-male', 0, 4, 84)}${badge('#1f5fb8', t.labels.a)}</g>
<rect class="fog-l tr" width="1000" height="608" fill="url(#${id('fl')})"/><rect class="fog-r tr" width="1000" height="608" fill="url(#${id('fr')})"/>
${note('a', '#dff1ff')}${note('b', '#ffe9d6')}
<g class="go-a" opacity="0">${paper('#dff1ff')}</g><g class="go-b" opacity="0">${paper('#ffe9d6')}</g>
<g class="met tr" opacity="0" transform="translate(828 338)"><circle r="32" fill="#1d7a4f" stroke="#fff" stroke-width="4"/><path d="M-14 1 l10 11 l19 -23" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`, 'fieldmap');
}
export function mapUpdate(svg, s) {
  const $ = c => svg.querySelector(c), o = (c, on) => { $(c).style.opacity = on ? 1 : 0; };
  const a = along(WAY_A, s.a || 0), b = along(s.meet ? TO_PARK : TO_REST, s.b || 0);
  $('.grp-a').setAttribute('transform', `translate(${a})`);
  $('.grp-b').setAttribute('transform', `translate(${b})`);
  o('.fog-l', s.sees !== 'both' && s.sees !== 'b');   // the left half is the one group B sees
  o('.fog-r', s.sees !== 'both' && s.sees !== 'a');
  for (const key of ['a', 'b']) o(`.note-${key}`, s.open && !s.open.includes(key));
  // a chosen note waits beside its group, then goes to the other one
  const at = { a: [a[0] + 86, a[1] - 60], b: [b[0] + 86, b[1] - 60] }, u = s.sent || 0;
  for (const [key, to] of [['a', 'b'], ['b', 'a']]) {
    const [p, q] = [at[key], at[to]], lift = Math.sin(u * Math.PI) * (key === 'a' ? -70 : 50);
    $(`.go-${key}`).setAttribute('transform', `translate(${p[0] + (q[0] - p[0]) * u} ${p[1] + (q[1] - p[1]) * u + lift})`);
    o(`.go-${key}`, s.picked?.[key]);
  }
  o('.met', s.met);
}

/** Act 2: the guide climbs the path until there is signal; the children stay in the shade, always in sight.
 *  s: { h: 0 | 1 | 2 how high, msg: '' | 'try' | 'sent' | 'reply' } */
const STEPS = [[270, 532, 1, 0], [440, 450, .82, 0], [600, 364, .66, 3]];   // x, y, size, bars of signal
const envelope = `<rect x="-30" y="-21" width="60" height="42" rx="6" fill="#fff" stroke="#14213D" stroke-width="4"/><path d="M-28 -18 L0 6 L28 -18" fill="none" stroke="#14213D" stroke-width="4" stroke-linejoin="round"/>`;
const mark = (cls, c, d) => `<g class="${cls} tr" opacity="0" transform="translate(30 20)"><circle r="16" fill="${c}" stroke="#fff" stroke-width="3"/><path d="${d}" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export function hillScene(uid, t) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 608', t.alt.hill, `${k.img(A('hill-trail-background'), 0, 0, 1000, 608, { fit: 'slice' })}
${k.put('shared/boy-01', 52, 588, 150)}${k.put('shared/girl-01', 116, 594, 146)}${k.put('shared/boy-03', 180, 590, 152)}
<g class="guide tr-slow"><ellipse cy="2" rx="40" ry="7" fill="#000" opacity=".28"/>${k.put('message-field/guide-phone-raised', 0, 4, 220)}</g>
<g class="sig tr-slow"><rect x="-44" y="-32" width="88" height="62" rx="16" fill="#0b1a33"/><g class="bars"></g></g>
<g class="other tr" opacity="0"><clipPath id="${id('o')}"><circle cx="860" cy="130" r="88"/></clipPath><circle cx="860" cy="130" r="88" fill="#C9EEFF"/><g clip-path="url(#${id('o')})">${k.put('shared/guide-standing', 850, 470, 420)}</g><circle cx="860" cy="130" r="88" fill="none" stroke="#fff" stroke-width="6"/></g>
<g class="mail tr-slow" opacity="0">${envelope}${mark('no', '#b3391b', 'M-6 -6 L6 6 M6 -6 L-6 6')}${mark('yes', '#1d7a4f', 'M-7 0 l5 6 l9 -11')}</g>`, 'hill');
}
export function hillUpdate(svg, s) {
  const $ = c => svg.querySelector(c), [x, y, size, n] = STEPS[s.h], o = (c, on) => { $(c).style.opacity = on ? 1 : 0; };
  const top = y - 220 * size;
  $('.guide').style.transform = `translate(${x}px, ${y}px) scale(${size})`;
  $('.sig').style.transform = `translate(${x + 40}px, ${top - 44}px)`;
  $('.bars').innerHTML = [0, 1, 2].map(b => `<rect x="${-24 + b * 17}" y="${9 - b * 11}" width="13" height="${11 + b * 11}" rx="2" fill="${b < n ? '#5ee3a1' : '#4a6078'}"/>`).join('') + (n ? '' : '<path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#ff8a7a" stroke-width="6" stroke-linecap="round"/>');
  // "sent" leaves the phone, and nobody knows more than that; the answer comes from the other guide
  const at = s.msg === 'sent' ? [x + 170, top - 60] : s.msg === 'reply' ? [740, 190] : [x + 126, top + 12];
  $('.mail').style.transform = `translate(${at[0]}px, ${at[1]}px)`;
  o('.mail', s.msg);
  o('.no', s.msg === 'try');
  o('.yes', s.msg === 'sent' || s.msg === 'reply');
  o('.other', s.msg === 'reply');
}

/** Space: the rover drives to the rock, and goes on driving for as long as the command is on its way.
 *  s: { d: how far it drove (0 → 1), fly: how far the command got (0 → 1), sent, got: it arrived } */
const EARTH = [130, 100], RW = 170, GROUND = 540, FROM = 200, TO = 662;
export function roverScene(uid, t) {
  const id = s => `${uid}-${s}`, rh = RW / k.R['message-field/mars-rover'], th = 1000 / k.R['message-field/mars-terrain'];
  return k.svg('0 0 1000 608', t.alt.rover, `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 608, 9)}
<circle cx="${EARTH[0]}" cy="${EARTH[1]}" r="40" fill="#5fc4ff" opacity=".28" filter="url(#${id('glow')})"/><circle cx="${EARTH[0]}" cy="${EARTH[1]}" r="20" fill="url(#${id('earth')})" stroke="#bfe6ff" stroke-width="2"/>${k.tag(EARTH[0], EARTH[1] + 58, t.labels.earth, wide(t.labels.earth))}
<rect y="${GROUND}" width="1000" height="68" fill="#a8361a"/>${k.box('message-field/mars-terrain', 0, 608 - th, 1000)}
${k.tag(826, 440, t.labels.rock, wide(t.labels.rock))}
<path class="beam" stroke="#ffd36b" stroke-width="4" stroke-dasharray="8 9" fill="none"/>
<g class="rover">${k.box('message-field/mars-rover', -RW / 2, -rh, RW)}<g class="stop tr" opacity="0" transform="translate(-14 ${-rh - 40})"><path d="M-12 -29 H12 L29 -12 V12 L12 29 H-12 L-29 12 V-12Z" fill="#b3261b" stroke="#fff" stroke-width="4"/><rect x="-15" y="-5" width="30" height="10" rx="3" fill="#fff"/></g></g>
<circle class="cmd" r="13" fill="#ffd36b" stroke="#0b1a33" stroke-width="3"/>
<g class="min tr" opacity="0">${k.tag(480, 150, t.labels.min, wide(t.labels.min, 26))}</g>
<g class="fast tr" opacity="0">${k.tag(760, 50, t.labels.fast, wide(t.labels.fast, 20))}</g>`, 'rover');
}
export function roverUpdate(svg, s) {
  const $ = c => svg.querySelector(c), o = (c, on) => { $(c).style.opacity = on ? 1 : 0; };
  const top = GROUND - RW / k.R['message-field/mars-rover'], fly = s.fly || 0;
  const x = EARTH[0] + (TO - 14 - EARTH[0]) * fly, y = EARTH[1] + (top - EARTH[1]) * fly;
  $('.rover').setAttribute('transform', `translate(${FROM + (TO - FROM) * s.d} ${GROUND})`);
  $('.cmd').setAttribute('cx', x);
  $('.cmd').setAttribute('cy', y);
  $('.beam').setAttribute('d', `M${EARTH} L${x} ${y}`);
  o('.cmd', s.sent && !s.got);
  o('.beam', s.sent && !s.got);
  o('.min', s.sent && !s.got);   // once it arrived, the card says how long it took
  o('.fast', s.sent);
  o('.stop', s.got);
}
