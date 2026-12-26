// מוצאים נזילה: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/leak-water.js.
import { DARK, compareScene, compareUpdate, LEAKS, soilScene, soilUpdate, DIALS, dialsScene, dialsUpdate } from '../art/leak-water.js';

const same = { x: null, done: ['wet', 'shade'], outline: true };
const both = { leaks: ['near', 'far'], flow: 'far', wet: true };

export default {
  article: 'leak-water.html',
  source: 'https://oig.nasa.gov/wp-content/uploads/2024/02/ig-22-005.pdf',
  hero: 'boy-03',
  image: 'challenge/explore/assets/leak-water/leak-water-opening.webp',
  steps: {
    experiment1: { scene: compareScene, update: compareUpdate, beats: [
      { rows: [0, 1], state: { x: 400 }, drag: { show: x => ({ x }) } },
      // what is wet and what is only shade: each area says its own two sentences
      { rows: [2], tap: { at: DARK, all: ['wet', 'shade'], say: { wet: [3, 0, 2], shade: [3, 2, 4] }, show: done => ({ x: null, done }) } },
      { rows: [4, 5], state: { x: 400, outline: true }, drag: { show: x => ({ x, outline: true }) } },
      { rows: [6], state: same },
      { rows: [7], state: same }
    ] },
    experiment2: { scene: soilScene, update: soilUpdate, beats: [
      // the path gets wet only after the leak was placed, so that sentence waits for the press
      { rows: [0, [1, 0, 2]], tap: { at: LEAKS, right: 'near', say: { near: [1, 2, 3] },
        play: () => [[{ leaks: ['near'], flow: 'near' }, 900]], show: d => d.length ? { leaks: ['near'], flow: 'near', wet: true } : { leaks: [] } } },
      { rows: [2], tap: { at: LEAKS, right: 'far', show: d => ({ leaks: d.length ? ['near', 'far'] : ['near'] }) } },
      { rows: [3], state: { leaks: ['near', 'far'] } },
      { rows: [4], play: [[{ leaks: ['near', 'far'], flow: 'far' }, 2200]], state: both },
      { rows: [5], state: { ...both, hard: true } },
      { rows: [6], state: { ...both, hard: true } }
    ] },
    // the gauges carry the approved names of the buttons, and are pressed in the scene
    space: { scene: dialsScene, update: dialsUpdate, beats: [
      { rows: [0, 1], tap: { at: DIALS, right: 'air', names: 2, show: d => ({ found: d.length > 0 }) } },
      { rows: [3], state: { found: true } },
      { rows: [4, 5], state: { found: true } }
    ] }
  }
};
