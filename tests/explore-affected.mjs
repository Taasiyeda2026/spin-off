// Which exploration games a change touches, so CI plays only those.
//   git diff --name-only BASE HEAD | node tests/explore-affected.mjs [--shards N]
// Prints JSON: { "missions": [...], "all": bool, "shards": ["a,b,c", "d,e", ...] }.
// A file that belongs to one game (its mission, its art, its play script, its own pictures) selects
// that game. A shared picture selects the games whose art uses it. Anything else that the games
// load (kit, engine, mechanics, space console, styles, the page, the test runner) selects every game.
// Documents and asset-correction screenshots select nothing. A change to the CI wiring alone plays one game.
// A game's own page (challenge/<game>.html) selects that game. Pages and files outside the exploration
// games select nothing. With DIFF_BASE set (a git revision, or "A...B"), a page whose changed lines differ only
// in the cache-busting "?v=..." stamp selects nothing either: the stamp alone changes no game.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ex = join(root, 'challenge/explore');
const ALL = readdirSync(join(ex, 'missions/he')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const art = Object.fromEntries(ALL.map(id => { try { return [id, readFileSync(join(ex, 'art', `${id}.js`), 'utf8')]; } catch { return [id, '']; } }));

const SMOKE = 'inspect-pole';
// true when every changed line of the file differs from a removed line only in its ?v= stamp
const stampOnly = f => {
  if (!process.env.DIFF_BASE || !f.endsWith('.html')) return false;
  let d;
  try { d = execFileSync('git', ['diff', '-U0', process.env.DIFF_BASE, '--', f], { cwd: root, encoding: 'utf8' }); } catch { return false; }
  const strip = l => l.slice(1).replace(/([?&]v=)[\w.-]+/g, '$1');
  const lines = d.split('\n').filter(l => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l));
  const add = lines.filter(l => l[0] === '+').map(strip).sort(), del = lines.filter(l => l[0] === '-').map(strip).sort();
  return add.length > 0 && add.join('\n') === del.join('\n');
};
const files = readFileSync(0, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const picked = new Set();
let all = false;
for (const f of files) {
  if (f.endsWith('.md') || f.startsWith('challenge/explore/asset-corrections/')) continue;
  let m;
  if ((m = f.match(/^challenge\/explore\/(?:art|missions\/he|stories|content\/(?:he|ar))\/([a-z0-9-]+)\.js$/)) && ALL.includes(m[1])) { picked.add(m[1]); continue; }
  if ((m = f.match(/^tests\/explore\/([a-z0-9-]+)\.js$/)) && ALL.includes(m[1])) { picked.add(m[1]); continue; }
  if ((m = f.match(/^challenge\/explore\/assets\/([a-z0-9-]+)\/(?:game\/)?([^/]+)\.webp$/))) {
    const [, g, n] = m;
    if (ALL.includes(g)) { picked.add(g); continue; }
    // a shared picture: every game whose art names it
    const users = ALL.filter(id => art[id].includes(`'${g}/${n}'`) || art[id].includes(`asset('${g}', '${n}')`));
    users.forEach(id => picked.add(id));
    continue;
  }
  if (f.startsWith('challenge/explore/assets/')) continue;   // other files next to the pictures (previews, notes)
  // the CI wiring itself (workflow, this picker, the picture check) changes no game: one game on every screen size proves the run works
  if (f === '.github/workflows/explore-checks.yml' || f === 'tests/explore-affected.mjs' || f === 'tests/explore-assets.check.py') { picked.add(SMOKE); continue; }
  // checks with a step of their own, run on every pull request here; the playthrough never loads them
  if (/^challenge\/explore\/explainers?\//.test(f)) continue;   // the interactive illustrations: their own check, never the games
  if (f === 'tests/explore-explainers.browser.js' || f === 'tests/explore-budget.mjs') continue;
  if ((m = f.match(/^challenge\/(?:ar\/)?([a-z0-9-]+)\.html$/)) && ALL.includes(m[1])) { if (!stampOnly(f)) picked.add(m[1]); continue; }
  if (stampOnly(f)) continue;
  if (f.startsWith('challenge/explore/') || f === 'challenge/explore.html' || f === 'challenge/ar/explore.html' || f.startsWith('tests/explore')) { all = true; continue; }
}
const missions = all ? ALL : ALL.filter(id => picked.has(id));
const i = process.argv.indexOf('--shards');
const n = Math.max(1, Math.min(missions.length || 1, i > 0 ? +process.argv[i + 1] : 4));
const shards = Array.from({ length: n }, (_, s) => missions.filter((_, j) => j % n === s).join(',')).filter(Boolean);
console.log(JSON.stringify({ missions, all, shards }));
