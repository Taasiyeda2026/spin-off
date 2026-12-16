// Space console built on the shared scene engine (../../mechanics/sim.js). Each mission brings its own
// scene, rule and texts (cfg.play names it); the console calls found() when the player meets the same
// difficulty in space that they met on Earth.
import { runSim } from '../../mechanics/sim.js';

export function mount(host, cfg, api, found) {
  return runSim(host, cfg, api, () => found());
}
