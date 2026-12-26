// קן ציפורים: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/observe-nest.js.
// הסצנות והכללים הם אלה של missions/he/observe-nest.js (stages[2], [3] ו־[4]).
import { sightScene, sightUpdate, dayScene, dayUpdate, orbitScene, orbitUpdate } from '../art/observe-nest.js';

const noon = { win: 'noon', done: ['noon'], phase: 'empty', all: false };   // ten minutes were watched, no bird came

export default {
  article: 'observe-nest.html',
  hero: 'boy-01',
  image: 'images/challenges/observe/nest.png',
  // beats: one per text segment. state = the scene behind it; play = short steps shown before the segment, [state, ms]
  steps: {
    experiment1: { scene: sightScene, update: sightUpdate, beats: [
      { state: { from: 'a', phase: '' } },
      { play: [[{ from: 'a', phase: 'fly' }, 1000]], state: { from: 'a', phase: 'sit' } },
      { state: { from: 'a', phase: 'sit' } },
      { play: [[{ from: 'b', phase: 'sit' }, 800]], state: { from: 'b', phase: 'sit' } }
    ], wrong: ['1:0'] },
    experiment2: { scene: dayScene, update: dayUpdate, beats: [
      { state: noon }, { state: noon }, { state: { ...noon, phase: 'feed', all: true } }
    ], wrong: ['0:0'] },
    space: { scene: orbitScene, update: orbitUpdate, source: 'NASA, Landsat', beats: [
      { state: { cloud: true } },
      { play: [[{ cloud: false }, 1600]], state: { cloud: false } }
    ] }
  }
};
