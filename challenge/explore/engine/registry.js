// Every mechanic the engine can run. A mission names them by key; new spaces add keys here.
// Shared frame (every space): briefing, tradeoff ("מה חשוב?"), transmission (space shell), summary.
// Game acts (each space its own): the rest. See ../README.md for the shared standard.
import * as briefing from '../mechanics/briefing.js';
import * as compare from '../mechanics/compare.js';
import * as flow from '../mechanics/flow-section.js';
import * as shuffle from '../mechanics/shuffle.js';
import * as lens from '../mechanics/lens.js';
import * as touch from '../mechanics/touch.js';
import * as fairtest from '../mechanics/fairtest.js';
import * as sim from '../mechanics/sim.js';
import * as tradeoff from '../mechanics/tradeoff.js';
import * as transmission from '../space/transmission.js';
import * as summary from '../mechanics/summary.js';

export const MECHANICS = { briefing, compare, flow, shuffle, lens, touch, fairtest, sim, tradeoff, transmission, summary };
