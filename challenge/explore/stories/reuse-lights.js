// תאורה חסכונית: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/reuse-lights.js.
import { PLACES, meterScene, meterUpdate, judge, lampScene, lampUpdate, ledScene, ledUpdate } from '../art/reuse-lights.js';

const spots = ['win', 'mid', 'corner'];
const lamp = i => i === null ? 2 : 2 - i;   // strong, weak, off; until something is chosen the lamps are on

export default {
  article: 'reuse-lights.html',
  source: 'https://www.nasa.gov/humans-in-space/seven-ways-astronauts-improve-sleep/',
  hero: 'boy-02',
  image: 'images/challenges/reuse/lights.png',
  steps: {
    experiment1: { scene: meterScene, update: meterUpdate, beats: [
      { rows: [0, 1], state: { seen: [] } },
      { rows: [2], tap: { at: PLACES, all: spots, say: { win: [3, 0, 1], mid: [3, 1, 2], corner: [3, 2, 3] }, show: done => ({ seen: done }) } },
      { rows: [4], state: { seen: spots, words: true } }
    ] },
    // the cloud comes over the lamps as the child left them
    experiment2: { scene: lampScene, update: lampUpdate, beats: [
      { rows: [0, 1, 2], cut: ['0,1'], state: {}, pair: { rows: [1, 2], bad: 3, hint: [1, 0], judge: on => judge(...on.map(lamp)), show: on => ({ win: lamp(on[0]), side: lamp(on[1]) }) } },
      { rows: [4], state: null },
      { rows: [5, 6], play: [[u => ({ cloud: u }), 3400]], state: { cloud: 1 } }
    ] },
    space: { scene: ledScene, update: ledUpdate, beats: [
      { rows: [0, 1, 2], cut: ['1', '1,2'], state: { mode: 'plain' }, press: { 0: { mode: 'white' } } },
      { rows: [3, 4, 5], cut: ['1'], state: { mode: 'warm' } }
    ] }
  }
};
