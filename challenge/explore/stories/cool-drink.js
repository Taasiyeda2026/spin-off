// שתייה בטיול: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/cool-drink.js.
import { TOUCH, restScene, restUpdate, FACTORS, fairScene, fairUpdate, SIDES, sidesScene, sidesUpdate, sidesLive } from '../art/cool-drink.js';

const { a, b, rock } = TOUCH;

export default {
  article: 'cool-drink.html',
  source: 'https://spinoff.nasa.gov/Spinoff2011/cg_6.html',
  hero: 'boy-01',
  image: 'images/challenges/cool/drink.png',
  steps: {
    experiment1: { box: '110 0 855 520', scene: restScene, update: restUpdate, beats: [
      { rows: [0], tap: { at: { a, b }, all: ['a', 'b'], show: done => ({ felt: done }) } },
      { rows: [1, 2], tap: { at: { a, b, rock }, order: ['rock', 'a'], show: d => d.length === 2 ? { hot: true, again: true } : { felt: ['a', 'b'], hot: d.length > 0 } } },
      { rows: [3], state: { hot: true, again: true } },
      { rows: [4, 5], state: { measured: true } }
    ] },
    // one thing is chosen, an hour of walking, and only then its result
    experiment2: { scene: fairScene, update: fairUpdate, beats: [
      { rows: [0, 1, 2], cut: [1], state: { factor: '', walked: true } },
      { rows: [3], tap: { at: FACTORS, all: ['place', 'color', 'water'], say: { place: 5, color: 6, water: 7 }, go: 4, run: 2800,
        show: (done, k, hour = false, sel) => ({ picks: true, done, factor: sel || k || '', walked: !!k && hour === false, hour }) } },
      { rows: [8], state: { factor: 'place', walked: true } }
    ] },
    space: { scene: sidesScene, update: sidesUpdate, live: sidesLive, beats: [
      { rows: [0, 1], tap: { at: SIDES, all: ['sun', 'shade'], say: { sun: 2, shade: 3 }, show: done => ({ seen: done }) } },
      { rows: [4, 5], state: { seen: ['sun', 'shade'] } }
    ] }
  }
};
