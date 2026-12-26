// ההסבר ״אירוע ספורט״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/observe-sport.js, באותו סדר.
// שלוש התמונות אינן מאותו רגע בדיוק: הן מוצגות כדוגמאות לזוויות שונות, ולא נקבע מי ניצח.
const A = n => `assets/observe-sport/game/${n}.webp`;
export default {
  image: A('race-finish-overview'),
  points: [
    { id: 'crowd', at: [12, 12], arrow: 'down', area: [0, 18, 40, 64], shots: [{ src: A('race-finish-overview'), lens: { pos: '20% 52%', zoom: 2.1 } }] },
    { id: 'angle', at: [88, 30], arrow: 'down', area: [36, 6, 52, 82], tabs: [{ shot: { src: A('race-finish-oblique-view') } }, { shot: { src: A('race-finish-side-view') } }] },
    { id: 'line', at: [20, 90], arrow: 'up', area: [0, 44, 100, 46], shots: [{ src: A('race-finish-overview'), lens: { pos: '64% 56%', zoom: 2.0 } }] },
    { id: 'space', at: [70, 6], arrow: 'down', area: [0, 0, 100, 100], fx: 'space', shots: [{ src: 'assets/shared/game/satellite.webp' }] }
  ]
};
