// שיחות בנסיעה: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/message-calls.js.
import { rideScene, rideUpdate, noteScene, noteUpdate, moonScene, moonUpdate } from '../art/message-calls.js';

const drive = (from, to) => u => ({ x: from + (to - from) * u, call: true });
const orbit = (from, to, o) => u => ({ turn: from + (to - from) * u, ...o });

export default {
  article: 'message-calls.html',
  source: 'https://www.nasa.gov/history/50-years-ago-apollo-8-in-lunar-orbit/',
  hero: 'message-calls/boy-phone',
  image: 'images/challenges/message/calls.png',
  steps: {
    // the signal over the bus follows the place, and the call lasts only as long as there is signal
    experiment1: { scene: rideScene, update: rideUpdate, beats: [
      { rows: [0, 1], state: { x: 890 } },
      { rows: [2, 3, 4], play: [[drive(890, 560), 3600]], state: { x: 560, call: true } },
      { rows: [5, 6], play: [[drive(560, 205), 4200]], state: { x: 205, call: true, map: true } }
    ] },
    experiment2: { scene: noteScene, update: noteUpdate, beats: [
      { rows: [0, 1], cut: ['0,2'], build: { max: 7, need: [3, 4], long: 2, show: (parts, ok) => ({ parts, ok }) } },
      { rows: [3, 4], play: [[null, 1200]], state: null }
    ] },
    space: { scene: moonScene, update: moonUpdate, beats: [
      { rows: [0, 1, 2], play: [[{ turn: 0 }, 100], [orbit(0, .2), 2200]], state: { turn: .2 } },
      { rows: [3, 4], play: [[orbit(.2, .5), 3200]], state: { turn: .5 } },
      { rows: [5], state: { turn: .5, why: true } },
      { rows: [6, 7], play: [[orbit(.5, .9, { why: true }), 3600]], state: { turn: .9, why: true } }
    ] }
  }
};
