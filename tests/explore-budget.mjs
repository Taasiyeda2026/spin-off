// Uniformity budget for the exploration spaces: reading load, required actions and an
// estimated play time per mission, compared side by side. No browser needed.
//   node tests/explore-budget.mjs            → table, exit 1 if a mission is out of budget
//   node tests/explore-budget.mjs --json     → the same numbers as JSON
// The time is an ESTIMATE for a grade 4–5 child, not a measurement: a classroom trial decides.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const missionsDir = join(root, 'challenge/explore/missions/he');
const playsDir = join(root, 'tests/explore');

// assumptions, kept in one place so they can be tuned after a classroom trial
// reading speed is the weakest assumption (no published Hebrew grade 4 norm was found), so the
// estimate is a range: a cautious reader and a typical one
const WPM = { slow: 70, typical: 100 }; // words per minute, silent reading of short lines
const SEC_PER_ACTION = 6; // look, decide, act (reading the prompt is counted separately)
const SEC_PER_STAGE = 12; // orientation on each new screen
const BUDGET = { min: 5, max: 8, slowMax: 10 }; // minutes: typical within the target, cautious under 10
const SPREAD = 0.2;                        // words and minutes within ±20% of the mean

const OPTIONAL = new Set(['hints', 'hint', 'think']);   // shown only when a child asks
const SPOKEN = new Set(['bagLabel', 'floatLabel', 'labels', 'paths']); // screen reader labels, not on screen; test-only paths
const MISTAKE = new Set(['miss', 'wrong', 'msgs', 'outMsg', 'notHereMsg', 'earlyMsg', 'normalMsg', 'wrongPlace',
  'nomatch', 'matchAgain', 'none', 'tooMany', 'breakMsg', 'plainMsg',
  'decoys', 'match']); // only after a wrong try (or one of match/miss after a guess): half weight
const HEB = /[֐-׿]/;
const words = s => s.split(/\s+/).filter(w => HEB.test(w)).length;

function collect(node, key, acc) {
  if (SPOKEN.has(key)) return acc;
  if (typeof node === 'string') {
    if (!node.includes('<') && HEB.test(node)) {
      if (OPTIONAL.has(key)) acc.hint += words(node);
      else if (words(node) <= 3) acc.label += words(node);   // a heading or button, taken in at a glance
      else acc.main += words(node) * (MISTAKE.has(key) ? 0.5 : 1);
    }
  } else if (Array.isArray(node)) node.forEach(n => collect(n, key, acc));
  else if (node && typeof node === 'object')
    for (const [k, v] of Object.entries(node)) {
      // a choice that does not fit ({ label, why } without ok): its reason shows only after that wrong pick
      const wrongWhy = k === 'why' && 'label' in node && !node.ok;
      collect(v, OPTIONAL.has(key) || MISTAKE.has(key) ? key : wrongWhy ? 'miss' : k, acc);
    }
  return acc;
}

// the shortest full play is the per-mission test script: count its actions and its waits
function play(id, m) {
  if (!existsSync(join(playsDir, `${id}.js`))) return demoPlay(m);
  const src = readFileSync(join(playsDir, `${id}.js`), 'utf8');
  const loops = [...src.matchAll(/for \(let i = 0; i < (\d+);[^{]*\{([^}]*)\}/g)];
  let body = src, actions = 0, waitMs = 0;
  for (const [all, n, inner] of loops) {
    actions += n * (inner.match(/\btap(At|XY)?\(/g) || []).length;
    waitMs += n * [...inner.matchAll(/wait\((\d+)\)/g)].reduce((a, m) => a + +m[1], 0);
    body = body.replace(all, '');
  }
  actions += (body.match(/\b(tap|tapAt|tapXY|drag)\(|\.fill\(/g) || []).length;
  actions += (body.match(/\bnext\(/g) || []).length;          // the "continue" at each stage end
  waitMs += [...body.matchAll(/wait\((\d+)\)/g)].reduce((a, m) => a + +m[1], 0);
  return { actions: actions + 2, waitSec: Math.round(waitMs / 1000) }; // + briefing start, + summary
}

// a mission on the shared scene engine: its config carries the shortest play as data (demo lists)
function demoPlay(m) {
  let actions = 0, waitMs = 0;
  const count = list => (list || []).forEach(d => { if (d.k || d.c) { actions++; waitMs += d.pause ?? 350; } if (d.wait) waitMs += d.wait; });
  for (const st of m.stages.flatMap(s => s.steps)) {
    const c = st.config || {};
    if (st.mechanic === 'sim') count(c.demo);
    if (st.mechanic === 'tradeoff') { actions += c.options.length; waitMs += 2200 * c.options.length; }
    if (st.mechanic === 'transmission') { count(c.console.demo); actions += c.pairs.length; waitMs += 700 * c.pairs.length; }
  }
  actions += m.stages.length - 2;                              // the "continue" at each stage end
  return { actions: actions + 2, waitSec: Math.round(waitMs / 1000) };
}

// Games on the new screen: five scenes, the same rows in both languages, and one scene state for every segment.
const { segmentsOf, pagesOf, sentences } = await import(pathToFileURL(join(root, 'challenge/explore/engine/story.js')));
const storiesDir = join(root, 'challenge/explore/stories');
const stories = readdirSync(storiesDir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const storyProblems = [];
for (const id of stories) {
  const story = (await import(pathToFileURL(join(storiesDir, `${id}.js`)))).default;
  const [he, ar] = await Promise.all(['he', 'ar'].map(async l => (await import(pathToFileURL(join(root, `challenge/explore/content/${l}/${id}.js`)))).default));
  const names = Object.keys(he.scenes);
  const bad = m => storyProblems.push(`${id}: ${m}`);
  if (names.join() !== 'opening,experiment1,experiment2,space,ending') bad(`scenes are ${names}`);
  for (const n of names) {
    const shape = c => (c.scenes[n] || []).map(r => r.choices ? `${r.mode}${r.choices.length}${r.mode === 'quiz' ? `=${r.correct}` : ''}` : 't').join(' ');
    if (shape(he) !== shape(ar)) bad(`${n}: Hebrew (${shape(he)}) and Arabic (${shape(ar)}) differ in structure`);
    for (const r of he.scenes[n]) if (r.choices && (!['action', 'predict', 'quiz', 'all', 'pick'].includes(r.mode) || (r.mode === 'quiz' && !(r.correct in r.choices)))) bad(`${n}: buttons without a valid mode`);
    if (!story.steps[n]) continue;
    const rows = he.scenes[n], beats = story.steps[n].beats;
    // the same screens in both languages
    const screens = c => segmentsOf(c.scenes[n], beats, '>').map(s => s.lines.length ? pagesOf(s).length : 1).join();
    if (screens(he) !== screens(ar)) bad(`${n}: screens in Hebrew ${screens(he)}, in Arabic ${screens(ar)}`);
    if (beats[0].rows) {   // every approved row is shown, once; a row may be shared out by its sentences
      for (const c of [he, ar]) {
        const all = c.scenes[n], units = i => all[i].text ? sentences(all[i].text).map((_, j) => `${i}.${j}`) : [`${i}.0`];
        const refs = beats.flatMap(b => [...b.rows, ...Object.values(b.tap?.say || {}), ...[b.tap?.go, b.tap?.names, b.build?.long, b.pair?.bad].filter(x => x !== undefined),
          ...(b.each?.say ? all[b.rows.find(i => all[i]?.choices)].choices.map((_, i) => b.each.say(i, i + 1)).filter(x => x !== undefined) : [])]);
        const used = refs.flatMap(r => Array.isArray(r) ? units(r[0]).slice(r[1], r[2]) : units(r)).sort((a, b) => a - b).join(' '), want = [...all.keys()].flatMap(units).sort((a, b) => a - b).join(' ');
        if (used !== want) bad(`${n}: shown ${used}, of ${want}`);
      }
      for (const c of [he, ar]) for (const k of beats.flatMap(b => b.tap && b.tap.names === undefined ? Object.keys(b.tap.at) : [])) if (!c.names?.[k]) bad(`${n}: no name for the place "${k}"`);
    } else {
      const segs = rows.filter(r => r.choices).length + (rows.at(-1).choices ? 0 : 1);
      if (beats.length !== segs) bad(`${n}: ${segs} segments, ${beats.length} scene states`);
    }
  }
}

const rows = [];
for (const f of readdirSync(missionsDir).filter(f => f.endsWith('.js')).sort()) {
  const id = f.replace(/\.js$/, '');
  if (stories.includes(id)) continue;
  const m = (await import(pathToFileURL(join(missionsDir, f)))).default;
  const text = collect(m.stages, '', { main: 0, hint: 0, label: 0 });
  text.main = Math.round(text.main);
  // a sim act is named by its own experiment (config.play), not by the shared engine
  const mech = m.stages.flatMap(s => s.steps.map(st => st.mechanic === 'sim' ? `sim:${st.config.play}` : st.mechanic));
  const space = m.stages.flatMap(s => s.steps).find(st => st.mechanic === 'transmission');
  const { actions, waitSec } = play(id, m);
  const rest = actions * SEC_PER_ACTION + waitSec + m.stages.length * SEC_PER_STAGE;
  const min = wpm => +((text.main / wpm * 60 + rest) / 60).toFixed(1);
  rows.push({ id, title: m.title, stages: m.stages.length, mechanics: mech.join(' · '),
    console: space?.config?.console?.play || space?.config?.console?.kind || '-', words: text.main, labelWords: text.label, hintWords: text.hint,
    actions, animSec: waitSec, minutes: min(WPM.typical), slowMinutes: min(WPM.slow),
    discoveries: JSON.stringify(m.stages).match(/"discovery":/g)?.length || 0 });
}

if (process.argv.includes('--json')) { console.log(JSON.stringify(rows, null, 2)); process.exit(0); }

const mean = k => rows.reduce((a, r) => a + r[k], 0) / rows.length;
const problems = [...storyProblems];
for (const r of rows) {
  if (r.discoveries !== 4) problems.push(`${r.id}: ${r.discoveries} discoveries (the standard is 4)`);
  if (r.stages !== 6) problems.push(`${r.id}: ${r.stages} stages (the standard is 6)`);
  if (r.minutes < BUDGET.min || r.minutes > BUDGET.max) problems.push(`${r.id}: ~${r.minutes} min for a typical reader, outside ${BUDGET.min}–${BUDGET.max}`);
  if (r.slowMinutes > BUDGET.slowMax) problems.push(`${r.id}: ~${r.slowMinutes} min for a slow reader, over ${BUDGET.slowMax}`);
  for (const k of ['words', 'minutes']) if (rows.length > 1 && Math.abs(r[k] - mean(k)) > SPREAD * mean(k))
    problems.push(`${r.id}: ${k} ${r[k]} is more than ${SPREAD * 100}% from the mean ${mean(k).toFixed(0)}`);
  const unique = r.mechanics.split(' · ').slice(1, 3).join(' · ');
  for (const o of rows) if (o !== r && o.mechanics.split(' · ').slice(1, 3).join(' · ') === unique)
    problems.push(`${r.id}: the same experiments as ${o.id} (${unique}); each mission needs its own acts`);
  if (rows.filter(o => o.console === r.console).length > 1) problems.push(`${r.id}: space console "${r.console}" is shared`);
}

console.log('mission                 stages words(+hints) labels actions anim  ~min (slow)  experiments / console');
for (const r of rows) console.log(`${r.id.padEnd(23)} ${String(r.stages).padEnd(6)} ${`${r.words}(+${r.hintWords})`.padEnd(13)} ${String(r.labelWords).padEnd(6)} ${String(r.actions).padEnd(7)} ${`${r.animSec}s`.padEnd(5)} ${`${r.minutes} (${r.slowMinutes})`.padEnd(11)} ${r.mechanics.split(' · ').slice(1, 3).join(' + ')} / ${r.console}`);
console.log(`(estimate: sentences at ${WPM.typical} words/min (slow reader ${WPM.slow}), labels within the action time, ${SEC_PER_ACTION}s per action, ${SEC_PER_STAGE}s per screen, plus animations)`);
if (problems.length) { console.log('\nOUT OF BUDGET:\n  ' + [...new Set(problems)].join('\n  ')); process.exit(1); }
console.log(`budget OK (${rows.length} games on the earlier screen); structure OK: ${stories.join(', ')} (Hebrew and Arabic)`);
