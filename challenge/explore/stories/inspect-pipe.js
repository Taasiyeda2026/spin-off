// צילום בתוך צינור: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/inspect-pipe.js.
import { cutScene, cutUpdate, PIPE, camScene, camUpdate, darkScene, darkUpdate } from '../art/inspect-pipe.js';

export default {
  article: 'inspect-pipe.html',
  source: 'https://technology.nasa.gov/patent/GSC-TOPS-360',
  hero: 'boy-02',
  image: 'images/challenges/inspect/pipe.png',
  steps: {
    experiment1: { scene: cutScene, update: cutUpdate, beats: [
      { rows: [0, 1], state: { light: 0 }, stay: { 0: { light: 1 } } },   // the weak torch lights only the start
      { rows: [2, 3], state: { light: 2 } },
      { rows: [4], tap: { at: { bend: PIPE.bend, leaves: PIPE.leaves }, right: 'bend', show: d => ({ light: 2, bend: d.length > 0 }) } },
      { rows: [5], state: { light: 2, bend: true } },
      { rows: [6], state: { light: 2, bend: true } }
    ] },
    experiment2: { scene: camScene, update: camUpdate, beats: [
      { rows: [0, 1], state: { step: 0 } },
      { rows: [2, 3], state: { step: 0 }, repeat: [{ step: 1 }, { step: 2 }, { step: 3 }] },   // three metres, one press each
      { rows: [4], state: { step: 3 } },
      { rows: [5], state: { step: 3 } }
    ] },
    space: { box: '0 -64 1000 608', scene: darkScene, update: darkUpdate, beats: [
      { rows: [0, 1, 2], state: { lamp: false } },
      { rows: [3], state: { lamp: true } },
      { rows: [4, 5], state: { lamp: true } }
    ] }
  }
};
