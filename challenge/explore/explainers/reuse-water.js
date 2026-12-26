// ההסבר ״שימוש חכם במים״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/reuse-water.js, באותו סדר.
const A = n => `assets/reuse-water/game/${n}.webp`;
const MAIN = A('community-garden-after-rain');
const ripples = [[52, 70], [60, 84], [55, 94], [64, 62]].map(([x, y], i) => `<ellipse class="xp-ping" cx="${x}" cy="${y}" rx="3" ry="1.2" fill="none" stroke="#bff4ff" stroke-width=".5" style="animation-delay:${i * .4}s"/>`).join('');
const rain = Array.from({ length: 26 }, (_, i) => `<line x1="${(i * 37) % 100}" y1="${(i * 23) % 40}" x2="${(i * 37) % 100 - 1.2}" y2="${(i * 23) % 40 + 7}" stroke="#bff4ff" stroke-width=".35" opacity=".7"/>`).join('');
// the letters of the days: no approved letters in Arabic yet, so there the week is drawn without them
const DAYS = { he: ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'] };
const week = (water, hot) => lang => `<rect x="18" y="4" width="64" height="15" rx="2" fill="#081a33" opacity=".88"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${20 + i * 8.8}" y="6" width="7.4" height="11" rx="1.2" fill="${hot ? '#7a3b1e' : '#13314f'}" stroke="#4beeff" stroke-width=".2"/>${DAYS[lang] ? `<text x="${23.7 + i * 8.8}" y="10.2" font-size="2.8" text-anchor="middle" fill="#cfe6ff">${DAYS[lang][i]}</text>` : ''}${water.includes(i) ? `<circle cx="${23.7 + i * 8.8}" cy="14" r="1.5" fill="#5be4ff"/>` : ''}`).join('')}`;
export default {
  image: MAIN,
  points: [
    { id: 'rain', at: [57, 46], arrow: 'down', area: [42, 50, 30, 50],
      fxSvg: () => `${rain}${ripples}`,
      shots: [{ src: MAIN, lens: { pos: '58% 80%', zoom: 2.2 } }] },
    { id: 'depth', at: [20, 50], arrow: 'down', area: [0, 56, 44, 44],
      fxSvg: () => '<path d="M22 64 V94" stroke="#ffd36b" stroke-width=".8" stroke-dasharray="2 1.5"/><path d="M19.5 90 L22 95 L24.5 90" fill="none" stroke="#ffd36b" stroke-width=".8"/>',
      tabs: [{ shot: { src: A('moist-garden-bed-cutaway') } }, { shot: { src: A('dry-garden-bed-cutaway') } }] },
    { id: 'leaf', at: [86, 24], arrow: 'down', area: [66, 28, 34, 46],
      fxSvg: () => '<circle cx="84" cy="48" r="9" fill="none" stroke="#ffd36b" stroke-width=".7" stroke-dasharray="2 1.5"/><text x="84" y="51.5" font-size="9" font-weight="900" text-anchor="middle" fill="#ffd36b">?</text>',
      shots: [{ src: MAIN, lens: { pos: '86% 45%', zoom: 2 } }] },
    { id: 'week', at: [12, 12], arrow: 'down', area: [0, 0, 100, 100],
      tabs: [{ fxSvg: week([0, 2, 4], false) }, { fxSvg: week([0, 2, 4], true) }] }
  ]
};
