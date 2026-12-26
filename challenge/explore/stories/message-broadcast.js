// שידורי טלוויזיה: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/message-broadcast.js.
import { splitScene, splitUpdate, PLACES, pathScene, pathUpdate, relayScene, relayUpdate } from '../art/message-broadcast.js';

// where Noa is in the hall and at home, seconds on both clocks; load = many phones in the hall
const live = (hallStep, homeStep, t, o = {}) => ({ hallStep, homeStep, t, ...o });
const stuck = (step, t, o = {}) => live(step, 0, t, { load: true, frozen: t > 1, ...o });
const all = Object.keys(PLACES);

export default {
  article: 'message-broadcast.html',
  source: 'https://www.nasa.gov/mission/tracking-and-data-relay-satellites/',
  hero: 'message-broadcast/grandmother',
  image: 'images/challenges/message/broadcast.png',
  steps: {
    experiment1: { scene: splitScene, update: splitUpdate, beats: [
      { rows: [0, 1], state: live(0, 0, 0) },
      { rows: [2], state: live(0, 0, 0) },
      { rows: [3], play: [[live(1, 0, 1), 1000], [live(2, 0, 2), 1000], [live(2, 1, 3), 1000]], state: live(2, 2, 4) },
      { rows: [4, 5], state: live(0, 0, 0, { load: true }) },
      { rows: [6, 7], play: [[stuck(1, 1), 1000], [stuck(2, 2), 1000]], state: stuck(2, 3) },
      { rows: [8], state: stuck(2, 3, { ok: true }) },
      { rows: [9], state: stuck(2, 3, { ok: true }) }
    ] },
    experiment2: { scene: pathScene, update: pathUpdate, beats: [
      { rows: [0], tap: { at: PLACES, all, say: { cam: 1, wifi: 2, gran: 3, aunt: 4 }, show: done => ({ done }) } },
      { rows: [5, 6], state: { done: all } },
      { rows: [7], state: { done: all } }
    ] },
    space: { scene: relayScene, update: relayUpdate, beats: [
      { rows: [0, 1, 2], state: { turns: 0 } },
      { rows: [3, 4], play: [[{ turns: 1 }, 1700]], state: { turns: 2 } },
      { rows: [5, 6], state: { turns: 2, lost: true } }
    ] }
  }
};
