// איתור ציוד: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/navigation-equipment.js.
import { BENCH_BAGS, LOW_BAGS, courtScene, courtUpdate, CLOSE, closeScene, closeUpdate, CELLS, FLOATS, cargoScene, cargoUpdate } from '../art/navigation-equipment.js';

const soft = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
const after = { moved: true };

export default {
  article: 'navigation-equipment.html',
  source: 'https://www.nasa.gov/missions/station/from-tools-to-trash-marshalls-payload-stowage-team-tracks-it/',
  hero: 'boy-01',
  image: 'images/challenges/navigation/equipment.png',
  steps: {
    // the look turns to the court for a moment; when it is back, the bags are in other places
    experiment1: { scene: courtScene, update: courtUpdate, beats: [
      { rows: [0, 1], state: { mine: true } },
      { rows: [2], play: [[{ away: true }, 600], [u => ({ away: true, moved: true, run: u }), 2800]], tap: { at: BENCH_BAGS, right: 'b3', show: () => after } },
      { rows: [3, 4], tap: { at: LOW_BAGS, right: 'r2c2', show: d => ({ ...after, mine: d.length > 0 }) } },
      { rows: [5, 6], state: { ...after, mine: true } }
    ] },
    // each bag has its own line; the question about the coat waits for the buttons
    experiment2: { scene: closeScene, update: closeUpdate, beats: [
      { rows: [0], tap: { at: CLOSE, all: ['key', 'bottle', 'coat'], say: { key: 1, bottle: 2, coat: [3, 0, 1] }, show: done => ({ seen: done }) } },
      { rows: [[3, 1, 2], 4], state: { seen: ['coat'] } },
      { rows: [5, 6], play: [[u => ({ low: soft(u) }), 2000]], state: { low: 1 } }
    ] },
    space: { scene: cargoScene, update: cargoUpdate, beats: [
      { rows: [0, 1], cut: ['1'], tap: { at: CELLS, right: 'mid', show: d => ({ open: d.length > 0 }) } },
      { rows: [2], tap: { at: FLOATS, right: 'float', show: () => ({ open: true, out: true }) } },
      { rows: [3, 4, 5], cut: ['1', '1,2'], state: { open: true, out: true, found: true } }
    ] }
  }
};
