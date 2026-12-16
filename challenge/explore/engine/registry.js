// Every mechanic the engine can run. A mission names them by key; new spaces add keys here.
// See ../README.md for the shared standard every space follows.
import * as briefing from '../mechanics/briefing.js';
import * as hotspots from '../mechanics/hotspots.js';
import * as compare from '../mechanics/compare.js';
import * as flow from '../mechanics/flow-section.js';
import * as mornings from '../mechanics/mornings.js';
import * as tradeoff from '../mechanics/tradeoff.js';
import * as transmission from '../space/transmission.js';
import * as summary from '../mechanics/summary.js';

export const MECHANICS = { briefing, hotspots, compare, flow, mornings, tradeoff, transmission, summary };
