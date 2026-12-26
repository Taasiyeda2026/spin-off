// החממה: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/plants-greenhouse.js.
import { POT_AREA, depthScene, depthUpdate, weekScene, weekUpdate, GROW, growScene, growUpdate } from '../art/plants-greenhouse.js';

const pots = ['a', 'b'], parts = ['led', 'water', 'cam'];

export default {
  article: 'plants-greenhouse.html',
  source: 'https://www.nasa.gov/exploration-research-and-technology/growing-plants-in-space/',
  hero: 'girl-01',
  image: 'images/challenges/plants/greenhouse.png',
  steps: {
    // the sensor goes down first; the inside of the pot and its line come only then
    experiment1: { scene: depthScene, update: depthUpdate, beats: [
      { rows: [0, 1], cut: ['0,2'], state: { done: [] } },
      { rows: [2], tap: { at: POT_AREA, all: pots, say: { a: [3, 0, 1], b: [3, 1, 2] },
        play: (done, k) => [[u => ({ done: done.filter(x => x !== k), going: k, u }), 1500]], show: done => ({ done }) } },
      { rows: [4], state: { done: pots, words: true } }
    ] },
    experiment2: { box: '120 0 790 480', scene: weekScene, update: weekUpdate, beats: [
      { rows: [0, 1], cut: ['0,2'], state: { u: 0 } },
      { rows: [2], state: { u: 0, words: true } },
      { rows: [3, 4], play: [[u => ({ u, words: true }), 5200]], state: { u: 1, words: true } }
    ] },
    space: { scene: growScene, update: growUpdate, beats: [
      { rows: [0, 1], cut: ['1,2', '1,3'], tap: { at: GROW, all: parts, say: { led: 2, water: 3, cam: 4 }, show: done => ({ seen: done }) } },
      { rows: [5, 6], state: { seen: parts } }
    ] }
  }
};
