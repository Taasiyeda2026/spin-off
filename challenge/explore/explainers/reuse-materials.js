// ההסבר ״שימוש חוזר במשאבים״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/reuse-materials.js, באותו סדר.
// כל נקודה מניחה את החומרים על שולחן הסדנה או מסמנת אזור; לא מוצעת שיטת מיון מוכנה.
const A = n => `assets/reuse-materials/game/${n}.webp`;
const ROOM = A('makers-workshop-background'), GOOD = A('reusable-materials'), BAD = A('unusable-materials');
const q = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#ffb400" stroke="#2a1a00" stroke-width=".3"/><text x="${x}" y="${y + 1.5}" font-size="4.2" font-weight="900" text-anchor="middle" fill="#2a1a00">?</text>`;
export default {
  image: ROOM,
  points: [
    { id: 'left', at: [50, 58], arrow: 'down', area: [8, 58, 84, 34],
      layers: [{ src: GOOD, x: 14, y: 50, w: 32 }, { src: BAD, x: 56, y: 52, w: 30 }],
      tabs: [{ shot: { src: GOOD } }, { shot: { src: BAD } }] },
    { id: 'test', at: [24, 62], arrow: 'down', area: [10, 50, 40, 40],
      layers: [{ src: GOOD, x: 14, y: 50, w: 32 }],
      tabs: [
        { shot: { src: GOOD, lens: { pos: '35% 25%', zoom: 1.9 } } },
        { shot: { src: GOOD, lens: { pos: '25% 75%', zoom: 1.9 } } },
        { shot: { src: GOOD, lens: { pos: '82% 70%', zoom: 1.9 } } }
      ] },
    { id: 'box', at: [50, 8], arrow: 'down', area: [30, 0, 62, 30],
      fxSvg: () => `${q(41, 10)}${q(61, 10)}${q(83, 10)}`,
      shots: [{ src: ROOM, lens: { pos: '62% 8%', zoom: 2 } }] },
    { id: 'safe', at: [76, 62], arrow: 'down', area: [54, 50, 36, 40],
      layers: [{ src: BAD, x: 56, y: 52, w: 30 }],
      fxSvg: () => '<rect x="55" y="52" width="33" height="36" rx="2" fill="none" stroke="#ff8a7a" stroke-width=".8" stroke-dasharray="2 1.5"/>',
      shots: [{ src: BAD, lens: { pos: '60% 60%', zoom: 1.7 } }] }
  ]
};
