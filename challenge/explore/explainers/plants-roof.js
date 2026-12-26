// ההסבר ״גינת הגג״: התמונה, הסימנים, התקריבים והאפקטים. הטקסטים ב־explainers/<lang>/plants-roof.js, באותו סדר.
const A = n => `assets/plants-roof/game/${n}.webp`;
export default {
  image: 'assets/plants-roof/game/rooftop-aerial-map.svg',
  points: [
    { id: 'sun', at: [18, 24], arrow: 'down', area: [5, 8, 46, 78], fx: 'sun', tabs: [
      { shot: { src: A('rooftop-garden-overview'), lens: { pos: '26% 72%', zoom: 1.9 } } },
      { shot: { src: A('rooftop-garden-overview'), lens: { pos: '84% 66%', zoom: 1.9 } } }
    ] },
    { id: 'wind', icon: 'wind', at: [25, 66], arrow: 'down', area: [5, 30, 48, 58], fx: 'wind', tabs: [
      { shot: { src: A('rooftop-exposed-planter'), lens: { pos: '50% 24%', zoom: 1.55 } } },
      { shot: { src: A('rooftop-sheltered-planter'), lens: { pos: '50% 24%', zoom: 1.55 } } }
    ] },
    { id: 'water', at: [77, 72], arrow: 'up', area: [53, 42, 42, 47], fx: 'water', tabs: [
      { shot: { src: A('rooftop-exposed-planter'), lens: { pos: '62% 58%', zoom: 2.35 } } },
      { shot: { src: A('rooftop-sheltered-planter'), lens: { pos: '52% 58%', zoom: 2.35 } } }
    ] },
    { id: 'space', at: [83, 18], arrow: 'down', area: [3, 3, 94, 94], fx: 'space', shots: [{ src: 'assets/shared/game/satellite.webp' }] }
  ]
};
