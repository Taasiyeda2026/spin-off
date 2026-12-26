// ההסבר ״שינויים בטבע״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/observe-nature.js, באותו סדר.
const A = n => `assets/observe-nature/game/${n}.webp`;
const BEFORE = { src: A('river-trail-before') }, AFTER = { src: A('river-trail-after') };
const both = lens => [{ ...BEFORE, lens }, { ...AFTER, lens }];
export default {
  image: AFTER.src,
  points: [
    { id: 'swap', at: [40, 62], arrow: 'down', area: [0, 64, 72, 36], tabs: [{ shot: BEFORE }, { shot: AFTER }] },
    { id: 'water', at: [13, 72], arrow: 'down', area: [0, 74, 54, 26], shots: both({ pos: '28% 82%', zoom: 2.2 }) },
    { id: 'compare', at: [74, 10], arrow: 'down', area: [52, 0, 48, 82], shots: both({ pos: '82% 48%', zoom: 2.0 }) },
    { id: 'aerial', at: [28, 12], arrow: 'down', area: [0, 0, 100, 100], fx: 'space', shots: [{ src: A('river-trail-aerial') }] }
  ]
};
