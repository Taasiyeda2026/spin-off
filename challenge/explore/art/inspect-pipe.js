// Illustrations for "צילום בתוך צינור" (a drain pipe by the school yard; a puddle that stays).
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('inspect-pipe', n);
const R = n => ({'drain-ground-cutaway':2400/1248,'drain-pipe-cutaway':1612/527,'pipe-leaf-blockage':1000/800,'station-inspection-module':1518/478,'station-camera-light-arm':1624/453,'station-solar-array-edge':1600/500,'inspection-flashlight':2,'pipe-mouth-bend-view':1,'pipe-interior-rings':1}[n] ?? k.R['inspect-pipe/' + n]);
// the painted L-pipe: tube 70 thick, its open end at x 150, the bend coming down at about x 780
const LP = { x: 150, y: 265, w: 806 };

/** Act 1: the ground cut open. The pipe runs from the opening, straight, then bends away. */
export const PIPE = { leaves: [84, 150, 124, 100],   // the painted leaf pile on the grass by the opening (x 104-188, y 186-236)
  bend: [382, 166, 236, 188], open: [120, 250, 130, 140] };
export function cutScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 520', 'חתך של האדמה: צינור ניקוז ישר, ואחריו פנייה', `${k.defs(id)}
<g class="cutaway-view" opacity="0">
${k.img(A('drain-ground-cutaway'), 0, 0, 1000, 520)}
<path d="M60 230 Q160 212 300 228 L300 240 Q160 226 60 244Z" fill="url(#${id('water')})" opacity=".85"/>
<g class="pipe">${k.img(A('drain-pipe-cutaway'), LP.x, LP.y, LP.w, LP.w / R('drain-pipe-cutaway'))}</g>
<path class="beam tr" d="M160 316 L520 292 L520 340Z" fill="#fff3bf" opacity="0"/>
<linearGradient id="${id('dk')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05070a" stop-opacity="0"/><stop offset=".22" stop-color="#05070a" stop-opacity=".9"/></linearGradient>
<g class="dark tr"><path d="M680 274 H806 Q946 274 946 412 V520 H866 V414 Q866 354 806 354 H680Z" fill="url(#${id('dk')})"/>${k.tag(906, 446, '?', { w: 56, bg: '#c2512e', size: 32 })}</g>
<g class="block tr" opacity="0">${k.img(A('pipe-leaf-blockage'), 874, 470, 64, 64 / R('pipe-leaf-blockage'))}</g>
${k.img(A('pipe-leaf-blockage'), 104, 236 - 84 / R('pipe-leaf-blockage'), 84, 84 / R('pipe-leaf-blockage'))}
<ellipse cx="390" cy="232" rx="26" ry="5" fill="#000" opacity=".25"/>${k.put('shared/boy-02', 390, 232, 118)}<ellipse cx="530" cy="232" rx="34" ry="6" fill="#000" opacity=".25"/>${k.put('shared/maintenance-worker', 530, 232, 160)}
<g class="lamp tr" opacity="0" transform="translate(150 316)"><circle r="16" fill="#ffd36b"/></g></g>
<g class="mouth-view">
<rect width="1000" height="520" fill="#152330"/>
<defs><radialGradient id="${id('mouth-light')}"><stop stop-color="#e9ddbd"/><stop offset=".65" stop-color="#b7ad95"/><stop offset="1" stop-color="#151c21"/></radialGradient><clipPath id="${id('mouth-clip')}"><rect x="202" y="12" width="596" height="496" rx="22"/></clipPath></defs>
<g clip-path="url(#${id('mouth-clip')})">${k.img(A('pipe-mouth-bend-view'),202,-38,596,596)}
<rect class="mouth-shade" x="202" y="12" width="596" height="496" fill="#03070b" opacity=".92"/>
<ellipse class="mouth-beam" cx="500" cy="250" rx="90" ry="74" fill="url(#${id('mouth-light')})" opacity="0" style="mix-blend-mode:screen"/>
</g>${k.tag(500,45,'מבט מהפתח',{w:200})}
<g class="entry-leaves">${k.img(A('pipe-leaf-blockage'),82,180,120,120/R('pipe-leaf-blockage'))}</g>
<g class="flashlight">${k.img(A('inspection-flashlight'),22,365,180,90)}</g></g>`, 'cut');
}
export function cutUpdate(svg, s) {
  svg.querySelector('.cutaway-view').style.opacity=s.bend?1:0;
  svg.querySelector('.mouth-view').style.opacity=s.bend?0:1;
  const shade=svg.querySelector('.mouth-shade'), beam=svg.querySelector('.mouth-beam');
  shade.style.opacity=[.95,.68,.22][s.light];
  beam.style.opacity=[0,.14,.32][s.light];
  beam.setAttribute('rx',s.light===2?'280':'120');beam.setAttribute('ry',s.light===2?'230':'95');
  const b = svg.querySelector('.beam');
  b.style.opacity = [0, .35, .8][s.light];
  b.setAttribute('d', s.light === 2 ? 'M160 316 L705 282 L705 350Z' : 'M160 316 L520 292 L520 340Z');   // kept inside the tube (inner wall y 274-354)
  svg.querySelector('.lamp').style.opacity = s.light ? 1 : 0;
}

/** Act 2: the picture from a small camera on a cable, moving forward in the pipe. */
export function camScene(uid) {
  const id = s => uid+'-'+s;
  return k.svg('0 0 1000 520', 'מצלמת צינור: טבעות חיבור וערמת עלים', `${k.defs(id)}
<defs><clipPath id="${id('view')}"><rect x="100" y="12" width="800" height="496" rx="28"/></clipPath>
<radialGradient id="${id('tube')}"><stop stop-color="#0c1116"/><stop offset=".45" stop-color="#41474a"/><stop offset="1" stop-color="#969b97"/></radialGradient></defs>
<rect width="1000" height="520" fill="#101d2b"/>
<g clip-path="url(#${id('view')})">
<rect x="100" y="12" width="800" height="496" fill="url(#${id('tube')})"/>
<g class="tunnel"><g class="tunnel-image">${k.img(A('pipe-interior-rings'),100,-150,800,800)}</g>
<g class="obj"><g class="obj-in">${k.img(A('pipe-leaf-blockage'),-66,0,132,132/R('pipe-leaf-blockage'))}</g></g>
</g></g>
<rect x="100" y="12" width="800" height="496" rx="28" fill="none" stroke="#50647a" stroke-width="4"/>
${k.tag(200,48,'מצלמה',{w:150})}
<g>${k.tag(800,48,'0 מ׳',{w:140,tcls:'depth-t'})}</g>
<g class="distance-track">${[0,1,2,3,4,5].map(i=>`<g><circle class="meter-${i}" cx="${350+i*60}" cy="470" r="14" fill="#23384d" stroke="#d4e3ed" stroke-width="2"/><text x="${350+i*60}" y="476" text-anchor="middle" font-size="16" fill="#fff" font-family="${FONT}">${i}</text></g>`).join('')}</g>`, 'cam');
}
export function camUpdate(svg,s) {
  const depth=s.step;
  // Zoom the painted tunnel with the camera movement, keeping its vanishing point fixed.
  const scale=1+depth*.24;
  svg.querySelector('.tunnel-image').setAttribute('transform','translate(500 250) scale('+scale+') translate(-500 -250)');
  const z=5-depth;
  svg.querySelector('.obj').setAttribute('transform','translate(500 '+(250+120/z)+') scale('+(2.4/z)+')');
  svg.querySelector('.depth-t').textContent=depth+' מ׳';
  for(let i=0;i<=5;i++)svg.querySelector('.meter-'+i).setAttribute('fill',i<=depth?'#23775a':'#23384d');
}
/** What matters: guess from the leaves, or check first. */
export function fixScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'איש התחזוקה ליד פתח הצינור', `${k.defs(id)}
${k.img(A('drain-ground-cutaway'), 0, 0, 1000, 420, { fit: 'slice', align: 'xMidYMin' })}
${k.img(A('drain-pipe-cutaway'), 110, 250, 780, 780 / R('drain-pipe-cutaway'))}
<g class="rake tr" opacity="0">${k.img(A('pipe-leaf-blockage'), 150, 232 - 90 / R('pipe-leaf-blockage'), 90, 90 / R('pipe-leaf-blockage'))}${k.tag(300, 96, 'עדיין שלולית', { w: 190, bg: '#c2512e' })}</g>
<g class="far tr" opacity="0">${k.img(A('pipe-leaf-blockage'), 660, 300 - 30, 80, 80 / R('pipe-leaf-blockage'))}${k.tag(700, 140, 'מיקום לבדיקה', { w: 170, bg: '#2a8a5c' })}<path d="M300 300 H660" stroke="#ffd36b" stroke-width="6" stroke-dasharray="12 10"/>${k.tag(480, 380, 'לוקח זמן', { w: 140 })}</g>
<ellipse cx="60" cy="232" rx="34" ry="6" fill="#000" opacity=".25"/>${k.put('shared/maintenance-worker', 60, 232, 170)}`, 'fix');
}
export function fixUpdate(svg, e) {
  svg.querySelector('.rake').style.opacity = e === 'guess' ? 1 : 0;
  svg.querySelector('.far').style.opacity = e === 'check' ? 1 : 0;
}

/** Space console: a camera arm by the station. In space the shade is black: there is no air to spread light. */
const MOD = { x: 110, y: 120, w: 720 };
const PANEL = { x: MOD.x + MOD.w * .15, y: MOD.y + 64, w: MOD.w * .24, h: 96 };   // the painted service panel on the module
const ARM = { x: 860, y: 96, w: 430 };    // base on the module's far end; the camera and lamp reach back to the left
const CAM = { x: ARM.x - ARM.w + 30, y: ARM.y + 20 };
export function darkScene(uid) {
  const id = s => `${uid}-${s}`;
  return k.svg('0 0 1000 420', 'מצלמה על זרוע ליד תחנת החלל. חלק מהתחנה בצל', `${k.spaceDefs(id)}
${k.spaceBg(id, 1000, 420, 31)}
<circle cx="100" cy="50" r="28" fill="#fffbe6"/><circle cx="100" cy="50" r="80" fill="#fff6c9" opacity=".2" filter="url(#${id('glow')})"/>
${k.img(A('station-inspection-module'), MOD.x, MOD.y, MOD.w, MOD.w / R('station-inspection-module'))}
<g class="panel"><g class="crack tr" opacity="0"><path d="M${PANEL.x + 120} ${PANEL.y + 14} l-18 26 l12 6 l-16 28" stroke="#1a1a1a" stroke-width="4" fill="none"/></g></g>
<filter id="${id('wh')}"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
<linearGradient id="${id('sh')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="${id('mm')}"><g filter="url(#${id('wh')})">${k.img(A('station-inspection-module'), MOD.x, MOD.y, MOD.w, MOD.w / R('station-inspection-module'))}</g></mask>
<mask id="${id('sm')}"><rect x="${PANEL.x - 70}" y="0" width="${PANEL.w + 140}" height="420" fill="url(#${id('sh')})"/></mask>
<g aria-label="לוח סולרי חוסם חלק מאור השמש" transform="rotate(12 280 111)">${k.img(A('station-solar-array-edge'),135,64,290,290/R('station-solar-array-edge'))}</g>
<g class="shadow tr" opacity=".96" mask="url(#${id('sm')})"><rect x="${MOD.x}" y="${MOD.y}" width="${MOD.w}" height="${MOD.w / R('station-inspection-module')}" fill="#000" mask="url(#${id('mm')})"/></g>
<path class="lamp-beam tr" d="M${CAM.x} ${CAM.y} L${PANEL.x - 10} ${PANEL.y + 10} L${PANEL.x + PANEL.w} ${PANEL.y + PANEL.h + 20}Z" fill="#fff3bf" opacity="0"/>
<g transform="translate(${ARM.x} ${ARM.y}) scale(-1 1)">${k.img(A('station-camera-light-arm'), 0, -ARM.w / R('station-camera-light-arm') / 2, ARM.w, ARM.w / R('station-camera-light-arm'))}</g>
`, 'dark');
}
export function darkUpdate(svg, s) {
  svg.querySelector('.shadow').style.opacity = s.lamp ? .25 : .96;
  svg.querySelector('.lamp-beam').style.opacity = s.lamp ? .5 : 0;
  svg.querySelector('.crack').style.opacity = s.lamp ? 1 : 0;
}
