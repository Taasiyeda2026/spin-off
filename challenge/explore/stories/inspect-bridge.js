// בדיקת גשר: מה קורה בסצנה בכל קטע של הטקסט. הטקסטים עצמם ב־content/<lang>/inspect-bridge.js.
import { photoScene, photoUpdate, spotArea, baseArea, bankScene, bankUpdate, POINTS, PARTS, boomScene, boomUpdate } from '../art/inspect-bridge.js';

const cams = Object.keys(POINTS);
const scan = o => ({ pos: 0, scanned: [], scanning: false, compared: false, msg: '', ...o });
const full = [0, 1, 2, 3, 4, 5, 6, 7];

export default {
  article: 'inspect-bridge.html',
  source: 'https://www.nasa.gov/mission/sts-114/',
  hero: 'girl-01',
  image: 'images/challenges/inspect/bridge.png',
  steps: {
    experiment1: { box: '0 -40 1000 608', scene: photoScene, update: photoUpdate, beats: [
      { rows: [0, 1], state: { view: 2, noon: true } },
      { rows: [2, 3], state: { view: 2, noon: true } },
      { rows: [4], state: { view: 0, noon: false } },
      { rows: [5], tap: { at: { spot: spotArea(0), base: baseArea(0) }, right: 'base', show: d => ({ view: 0, noon: false, found: d.length > 0 }) } },
      { rows: [6], state: { view: 0, noon: false, found: true } },
      { rows: [7], state: { view: 0, noon: false, found: true } }
    ] },
    experiment2: { box: '0 -60 1000 600', scene: bankScene, update: bankUpdate, beats: [
      { rows: [0, 1], tap: { at: POINTS, all: cams, show: (done, k) => ({ tried: done, last: k }) } },
      { rows: [2, 3], state: { tried: cams } },
      { rows: [4], tap: { at: PARTS, right: 'mid', show: d => ({ tried: cams, found: d.length > 0 }) } },
      { rows: [5], state: { tried: cams, found: true } },
      { rows: [6], state: { tried: cams, found: true } }
    ] },
    space: { box: '0 -34 1000 608', scene: boomScene, update: boomUpdate, beats: [
      { rows: [0, 1, 2], state: scan({ pos: 1 }) },
      { rows: [3, 4], play: [[scan({ scanning: true }), 1600]], state: scan({ scanned: full }) },
      { rows: [5], state: scan({ scanned: full, compared: true, msg: 'x' }) },
      { rows: [6, 7], state: scan({ scanned: full, compared: true, msg: 'x' }) }
    ] }
  }
};
