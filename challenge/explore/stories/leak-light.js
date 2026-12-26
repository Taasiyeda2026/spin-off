// האור בכיתה: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/leak-light.js.
import { EVENTS, dayScene, dayUpdate, minuteScene, minuteUpdate, gyroScene, gyroUpdate } from '../art/leak-light.js';

const none = { visit: -1, visits: [] }, RULE = [1, 5], SPAN = ['hour', 'week'];
// the whole day, written down: the hours pass and the corner goes dark five times
const day = EVENTS.flatMap(at => [[{ visit: -1, visits: [], log: true, at: at - .01 }, 300], [{ visit: -1, visits: [], log: true, at, flick: true }, 380]]);
const whole = { visit: -1, visits: [], log: true };

export default {
  article: 'leak-light.html',
  source: 'https://science.nasa.gov/missions/hubble/nasas-hubble-pauses-science-due-to-gyro-issue/',
  hero: 'girl-02',
  image: 'images/challenges/leak/light.png',
  steps: {
    experiment1: { scene: dayScene, update: dayUpdate, beats: [
      // two visits at two hours; the light is on at both
      { rows: [0, 1], each: { need: 2, show: (done, i) => done.length ? { visit: i, visits: done } : none, say: (i, n) => n === 1 ? 2 : undefined } },
      { rows: [3, 4], state: null },
      { rows: [5, 6], state: null },
      { rows: [7], play: day, state: whole },
      { rows: [8], state: whole }
    ] },
    // each rule shows its own count: the first or the second sentence of the line
    experiment2: { scene: minuteScene, update: minuteUpdate, beats: [
      { rows: [0, 1], state: {} },
      { rows: [2, 3], cut: [[0, 1]], each: { show: (done, i) => ({ min: RULE[i] }), say: i => [4, i, i + 1] } },
      { rows: [5], state: {} },
      { rows: [6], state: {} }
    ] },
    space: { scene: gyroScene, update: gyroUpdate, beats: [
      { rows: [0, 1, 2], each: { show: (done, i) => ({ span: SPAN[i] }), say: i => [3, i, i + 1] } },
      { rows: [4, 5], state: { span: 'week' } }
    ] }
  }
};
