// Every mechanic the engine can run. A mission names them by key; new spaces add keys here.
import * as briefing from '../mechanics/briefing.js';
import * as hotspots from '../mechanics/hotspots.js';
import * as compare from '../mechanics/compare.js';
import * as flow from '../mechanics/flow-section.js';
import * as suspects from '../mechanics/suspects.js';
import * as sort from '../mechanics/sort.js';
import * as tradeoff from '../mechanics/tradeoff.js';
import * as telemetry from '../space/telemetry.js';
import * as match from '../mechanics/match.js';
import * as summary from '../mechanics/summary.js';

export const MECHANICS = { briefing, hotspots, compare, flow, suspects, sort, tradeoff, telemetry, match, summary };
