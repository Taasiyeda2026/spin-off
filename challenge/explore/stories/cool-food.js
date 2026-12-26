// אוכל בדרכים: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/cool-food.js.
import { tripScene, tripUpdate, boxScene, boxUpdate, BOXES, stowScene, stowUpdate, STAGES } from '../art/cool-food.js';

const trip = (seg, log = false, opened = false) => ({ seg, log, opened });
const boxes = (opens, lidOpen = false, reveal = false) => ({ lidOpen, reveal, ta: 5 + 2 * opens });
const legs = ['station', 'capsule', 'land'];

export default {
  article: 'cool-food.html',
  source: 'https://www.nasa.gov/wp-content/uploads/2015/07/coldstowage-ec7.pdf',
  hero: 'girl-02',
  image: 'images/challenges/cool/food.png',
  steps: {
    experiment1: { scene: tripScene, update: tripUpdate, beats: [
      { rows: [0, 1], state: trip(0) },
      { rows: [2, 3], play: [[trip(1), 1300], [trip(2), 1300]], state: trip(3, false, true) },
      { rows: [4, 5], state: trip(3, false, true) },
      { rows: [6], play: [[trip(0, true), 900], [trip(1, true), 1300], [trip(2, true), 1300]], state: trip(3, true) },
      { rows: [7], state: trip(3, true) }
    ] },
    experiment2: { box: '142 0 800 480', scene: boxScene, update: boxUpdate, beats: [
      { rows: [0], tap: { at: BOXES, order: ['a', 'a'], show: d => boxes(d.length, d.length > 0), rest: d => boxes(d.length) } },
      { rows: [1, 2], state: boxes(2) },
      { rows: [3], state: boxes(2) },
      { rows: [4], state: boxes(2, false, true) },
      { rows: [5], state: boxes(2, false, true) }
    ] },
    space: { scene: stowScene, update: stowUpdate, beats: [
      { rows: [0, 1, 2], state: { seen: [] } },
      { rows: [3], tap: { at: STAGES, order: legs, show: done => ({ seen: done }) } },
      { rows: [4, 5], state: { seen: legs } }
    ] }
  }
};
