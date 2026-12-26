// נוחות בימי חום וקור: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/cool-comfort.js.
import { STATIONS, yardScene, yardUpdate, yardLive, BENCHES, shadowScene, shadowUpdate, suitScene, suitUpdate } from '../art/cool-comfort.js';

const yard = (felt, measured = 0) => ({ felt, measured });
const all = ['a', 'b', 'c'];
const soft = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
const noon = { t: 1, ghost: true };

export default {
  article: 'cool-comfort.html',
  source: 'https://ntrs.nasa.gov/citations/20160005252',
  hero: 'girl-01',
  image: 'images/challenges/cool/comfort.png',
  steps: {
    experiment1: { scene: yardScene, update: yardUpdate, live: yardLive, beats: [
      { rows: [0], tap: { at: STATIONS, all, say: { a: 1, b: 2, c: 3 }, show: done => yard(done) } },
      { rows: [4, 5], state: yard(all) },
      { rows: [6], play: [[u => yard(all, .02 + soft(u) * .97), 1400]], state: yard(all, 1) },
      { rows: [7], state: yard(all, 1) }
    ] },
    // the guess is made at 12:00 without shadows; then the same three hours pass before the eyes, from 9:00
    experiment2: { box: '125 0 855 520', scene: shadowScene, update: shadowUpdate, beats: [
      { rows: [0], tap: { at: BENCHES, right: 'wall', show: () => ({ t: 0 }) } },
      { rows: [1, 2], play: [[u => ({ t: 0, shown: 1 - u }), 450], [u => ({ t: soft(u), shown: 0 }), 900]], state: { t: 1, shown: 0 } },
      { rows: [3], quiet: true, play: [[{ t: 0, ghost: true }, 700], [u => ({ t: soft(u), ghost: true }), 5200]],
        state: noon, tap: { at: BENCHES, right: 'tree', show: () => noon } },
      { rows: [4], state: noon, time: { from: '9:00', to: '12:00', value: 100, show: u => ({ t: u, ghost: true }) } }
    ] },
    space: { scene: suitScene, update: suitUpdate, beats: [
      { rows: [0, 1, 2], state: { sun: true, work: false } },
      { rows: [3], state: { sun: true, work: true } },
      { rows: [4, 5], state: { sun: true, work: true, tubes: true } }
    ] }
  }
};
