// ההסבר ״השתילים בחופשה״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/plants-vacation.js, באותו סדר.
const A = n => `assets/plants-vacation/game/${n}.webp`, G = n => `assets/plants-greenhouse/game/${n}.webp`;
const BEFORE = { src: A('vacation-plants-before') }, AFTER = { src: A('vacation-plants-after') };
export default {
  image: A('vacation-classroom'),
  points: [
    { id: 'start', at: [22, 39], arrow: 'down', area: [10, 28, 27, 36], shots: [BEFORE] },
    { id: 'time', at: [48, 17], arrow: 'down', area: [4, 5, 47, 48], fx: 'time', tabs: [{ shot: BEFORE }, { shot: AFTER }] },
    { id: 'change', at: [91, 39], arrow: 'down', area: [77, 28, 21, 39], tabs: [
      { shot: { ...AFTER, lens: { pos: '18% 55%', zoom: 2.0 } } },
      { shot: { ...AFTER, lens: { pos: '50% 62%', zoom: 2.3 } } },
      { shot: { ...AFTER, lens: { pos: '84% 55%', zoom: 2.0 } } }
    ] },
    { id: 'remote', at: [76, 73], arrow: 'up', area: [66, 48, 31, 42], fx: 'remote',
      layers: [{ src: G('plant-monitoring-sensor'), x: 80, y: 50, w: 11 }],
      tabs: [{ shot: { src: G('plant-monitoring-sensor') } }, { shot: { src: G('space-plant-growth-chamber') } }] }
  ]
};
