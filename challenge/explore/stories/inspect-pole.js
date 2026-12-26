// בדיקת עמוד חשמל: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/inspect-pole.js.
import { streetScene, streetUpdate, SPOTS, sidesScene, sidesUpdate, glintScene, glintUpdate } from '../art/inspect-pole.js';

const seen = { t: 2, log: [0, 1, 2] };
const shots = { spot: 2, shots: [0, 1, 2] };
const spots = Object.keys(SPOTS);

export default {
  article: 'inspect-pole.html',
  source: 'https://science.nasa.gov/earth/earth-observatory/the-science-of-sunglint-84333/',
  hero: 'inspect-pole/maya-pointing',
  face: 'height: 330px; top: -8px; left: -18px; transform: none',
  image: 'images/challenges/inspect/pole.png',
  steps: {
    experiment1: { scene: streetScene, update: streetUpdate, beats: [
      { rows: [0, 1], state: { t: 0, log: [0] } },
      { rows: [2, 3], each: { show: (done, i) => done.length ? { t: i + 1, log: [0, ...done.map(d => d + 1)] } : { t: 0, log: [0] } } },
      { rows: [4], state: seen },
      { rows: [5, 6], state: seen },
      { rows: [7], state: seen },
      { rows: [8], state: seen }
    ] },
    // each picture is taken from its place, and only then its line appears
    experiment2: { scene: sidesScene, update: sidesUpdate, beats: [
      { rows: [0, 1], tap: { at: SPOTS, all: spots, say: { s1: 2, s2: 3, s3: 4 },
        play: (done, k) => [[{ spot: spots.indexOf(k), shots: done.slice(0, -1).map(x => spots.indexOf(x)), flash: true }, 350]],
        show: (done, k) => ({ spot: k ? spots.indexOf(k) : -1, shots: done.map(x => spots.indexOf(x)) }) } },
      { rows: [5, 6], state: shots },
      { rows: [7], state: shots }
    ] },
    space: { scene: glintScene, update: glintUpdate, beats: [
      { rows: [0, 1, 2], state: { pos: 0, shots: 1 } },
      { rows: [3, 4], play: [[{ pos: 1, shots: 1, moving: true }, 1500]], state: { pos: 1, shots: 2 } },
      { rows: [5, 6], state: { pos: 1, shots: 2, why: true } }
    ] }
  }
};
