// נוחות בימי חום וקור: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/cool-comfort.js.
import { STATIONS, yardScene, yardUpdate, BENCHES, shadowScene, shadowUpdate, suitScene, suitUpdate } from '../art/cool-comfort.js';

const yard = (felt, measured = false, why = false) => ({ felt, measured, sel: null, look: why ? ['a', 'c'] : [] });
const all = ['a', 'b', 'c'];
const shade = (t, picked, shown = true) => ({ t, shown, picked });

export default {
  article: 'cool-comfort.html',
  hero: 'girl-01',
  image: 'images/challenges/cool/comfort.png',
  steps: {
    experiment1: { scene: yardScene, update: yardUpdate, beats: [
      { rows: [0], tap: { at: STATIONS, all, say: { a: 1, b: 2, c: 3 }, show: done => yard(done) } },
      { rows: [4, 5], state: yard(all) },
      { rows: [6], state: yard(all, true) },
      { rows: [7], state: yard(all, true, true) }
    ] },
    experiment2: { box: '125 0 855 520', scene: shadowScene, update: shadowUpdate, beats: [
      { rows: [0], tap: { at: BENCHES, right: 'wall', show: d => shade(0, [d.length > 0]) } },
      { rows: [1, 2], play: [[shade(0, [true]), 900]], state: shade(1, [], false) },
      { rows: [3], tap: { at: BENCHES, right: 'tree', show: d => shade(1, [false, d.length > 0]) } },
      { rows: [4], state: shade(1, [false, true]) }
    ] },
    space: { scene: suitScene, update: suitUpdate, beats: [
      { rows: [0, 1, 2], state: { sun: true, work: false } },
      { rows: [3], state: { sun: true, work: true } },
      { rows: [4, 5], state: { sun: true, work: true, tubes: true } }
    ] }
  }
};
