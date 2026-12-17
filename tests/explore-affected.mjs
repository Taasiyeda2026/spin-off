// Which exploration games a change touches, so CI plays only those.
//   git diff --name-only BASE HEAD | node tests/explore-affected.mjs [--shards N]
// Prints JSON: { "missions": [...], "all": bool, "shards": ["a,b,c", "d,e", ...] }.
// A file that belongs to one game (its mission, its art, its play script, its own pictures) selects
// that game. A shared picture selects the games whose art uses it. Anything else that the games
// load (kit, engine, mechanics, space console, styles, the page, the test runner) selects every game.
// Documents and asset-correction screenshots select nothing. A change to the CI wiring alone plays one game.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ex = join(root, 'challenge/explore');
const ALL = readdirSync(join(ex, 'missions/he')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const art = Object.fromEntries(ALL.map(id => { try { return [id, readFileSync(join(ex, 'art', `${id}.js`), 'utf8')]; } catch { return [id, '']; } }));

const SMOKE = 'inspect-pole';
const files = readFileSync(0, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const picked = new Set();
let all = false;
for (const f of files) {
  if (f.endsWith('.md') || f.startsWith('challenge/explore/asset-corrections/')) continue;
  let m;
  if ((m = f.match(/^challenge\/explore\/(?:art|missions\/he)\/([a-z0-9-]+)\.js$/)) && ALL.includes(m[1])) { picked.add(m[1]); continue; }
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
  if (f.startsWith('challenge/') || f.startsWith('tests/explore')) { all = true; continue; }
}
const missions = all ? ALL : ALL.filter(id => picked.has(id));
const i = process.argv.indexOf('--shards');
const n = Math.max(1, Math.min(missions.length || 1, i > 0 ? +process.argv[i + 1] : 4));
const shards = Array.from({ length: n }, (_, s) => missions.filter((_, j) => j % n === s).join(',')).filter(Boolean);
console.log(JSON.stringify({ missions, all, shards }));
