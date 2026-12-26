// הדלת שלא נסגרת: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/leak-door.js.
import { doorScene, doorUpdate, logScene, logUpdate, SCREENS, voyagerScene, voyagerUpdate } from '../art/leak-door.js';

// a visitor comes to the door, it opens, they pass, and it closes only behind them
const door = (who, walk, open, last) => ({ who, walk, open, last });
const pass = (who, ms) => [[door(who, 0, false), 700], [door(who, 0, true), 700], [door(who, 1, true), ms], [door(who, 2, true), ms]];
const COLS = ['people', 'wind', 'stand'], log = { cols: COLS, hl: true };

export default {
  article: 'leak-door.html',
  source: 'https://www.jpl.nasa.gov/news/engineers-solve-data-glitch-on-nasas-voyager-1',
  hero: 'boy-01',
  image: 'images/challenges/leak/door.png',
  steps: {
    experiment1: { scene: doorScene, update: doorUpdate, beats: [
      { rows: [0], play: pass('fast', 700), state: door('fast', 2, false, 5) },
      { rows: [1, 2], state: door('slow', 0, false) },
      { rows: [3], state: door('slow', 0, false) },
      { rows: [4], play: pass('slow', 1700), state: door('slow', 2, false, 14) },
      { rows: [5, 6], state: door('group', 0, false) },
      { rows: [7], play: pass('group', 2300), state: door('group', 2, false, 26) },
      { rows: [8], state: door('group', 2, false, 26) }
    ] },
    experiment2: { scene: logScene, update: logUpdate, beats: [
      { rows: [0, 1], each: { show: done => ({ cols: done.map(i => COLS[i]) }) } },
      { rows: [2], state: log },
      { rows: [3, 4], state: log },
      { rows: [5], state: log },
      { rows: [6], state: log }
    ] },
    space: { scene: voyagerScene, update: voyagerUpdate, beats: [
      { rows: [0, 1], tap: { at: SCREENS, all: ['att', 'sig'], say: { att: 2, sig: 3 }, show: done => ({ seen: done }) } },
      { rows: [4, 5], state: { seen: ['att', 'sig'] } },
      { rows: [6], state: { seen: ['att', 'sig'], beam: true } },
      { rows: [7, 8], state: { seen: ['att', 'sig'], beam: true } }
    ] }
  }
};
