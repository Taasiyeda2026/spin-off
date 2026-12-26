// קשר בין קבוצות בשטח: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/message-field.js.
import { NOTES, mapScene, mapUpdate, hillScene, hillUpdate, roverScene, roverUpdate } from '../art/message-field.js';

const all = { sees: 'both' }, met = { ...all, a: 1, b: 1, meet: true, met: true };
const both = { ...all, picked: { a: true, b: true } };
const START = .2;   // the rover is already on its way when the command is sent

export default {
  article: 'message-field.html',
  source: 'https://esa.int/ESA_Multimedia/Images/2020/07/Time_delay_between_Mars_and_Earth',
  hero: 'guide-male',
  image: 'images/challenges/message/field.png',
  steps: {
    experiment1: { scene: mapScene, update: mapUpdate, beats: [
      { rows: [0], tap: { at: NOTES, all: ['a', 'b'], say: { a: 1, b: 2 }, show: (done, k) => ({ sees: k || '', open: done }) } },
      { rows: [3, 4], state: all },
      { rows: [5], play: [[u => ({ ...all, a: u * 2, b: u }), 4000]], state: { ...all, a: 1, b: 1 } },
      { rows: [6, 7, 8], play: [[u => ({ ...all, a: 1 - u, b: 1 - u }), 900]], state: all,
        pair: { rows: [7, 8], names: ['a', 'b'], show: on => ({ ...all, picked: { a: on[0] !== null, b: on[1] !== null } }) } },
      { rows: [9, 10], play: [[u => ({ ...both, sent: u }), 1500], [u => ({ ...all, a: u * 2, b: u, meet: true }), 4000]], state: met }
    ] },
    experiment2: { scene: hillScene, update: hillUpdate, beats: [
      { rows: [0, 1], state: { h: 0 } },
      { rows: [2, 3], state: { h: 0, msg: 'try' }, stay: { 0: { h: 1, msg: 'try' } } },
      { rows: [4, 5], play: [[{ h: 1, msg: 'try' }, 1300], [{ h: 2 }, 1500]], state: { h: 2, msg: 'sent' } },
      { rows: [6], state: { h: 2, msg: 'sent' } },
      { rows: [7, 8], play: [[null, 900]], state: { h: 2, msg: 'reply' } }
    ] },
    space: { scene: roverScene, update: roverUpdate, beats: [
      { rows: [0, 1, 2], play: [[{ d: 0 }, 100], [u => ({ d: START * u }), 2000]], state: { d: START } },
      { rows: [3, 4, 5], cut: ['1'], play: [[u => ({ d: START + (1 - START) * u, fly: u, sent: true }), 5000]], state: { d: 1, sent: true, got: true } }
    ] }
  }
};
