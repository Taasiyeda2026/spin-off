// Focused checks of the wrong tries (Node + Playwright). The main playthrough plays the shortest full game; the
// wrong tries are checked here, each on its own, so they keep full coverage without making the main play longer.
// A step declares them in its config:   paths: [{ name, demo: [ ...the same items as a demo... ] }]
//   demo items: { k } in-scene target · { c, v } option · { c } button · { tap: 'css' } any element (in the step)
//               { toast: /re/ } the feedback must say this · { see: 'css' } must appear · { gone: 'css' } must not be there
//               { wait: ms } · { shot: 'name' }
// Each path opens the mission straight at its stage (#id/N), so earlier stages are not replayed.
// Serve the repo root (python3 -m http.server 8123), then:  node tests/explore.paths.js   (MISSIONS=a,b to limit)
// Checks: every expected message appears, nothing hangs, no console or page errors. Exits non-zero on any failure.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const BASE = process.env.BASE || 'http://localhost:8123';
const OUT = process.env.OUT || '';
const MISSIONS_DIR = path.join(__dirname, '..', 'challenge', 'explore', 'missions', 'he');
const { isStory } = require('./explore/story-play.js');   // on the new screen every answer goes on; its own play checks both
const ALL = fs.readdirSync(MISSIONS_DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).filter(id => !isStory(id)).sort();
const ONLY = (process.env.MISSIONS || '').split(',').filter(Boolean);
const problems = [];
let count = 0;

async function runPath(b, id, stage, scope, p0) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 657 } });
  await ctx.addInitScript(() => { try { sessionStorage.clear(); } catch {} });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  const tag = `${id} · stage ${stage} · ${p0.name}`;
  const fail = msg => { problems.push(`${tag}: ${msg}`); console.log(`  ✗ ${tag}: ${msg}`); };
  const toast = () => p.locator('.toast').last().innerText({ timeout: 300 }).catch(() => '');
  try {
    await p.goto(`${BASE}/challenge/explore.html#${id}/${stage}`);
    await p.locator('.stage .step').first().waitFor({ timeout: 10000 });
    // a guess before the experiment: take the first one (the guess itself is not what is checked here)
    const guess = p.locator('.predict-opt');
    if (await guess.count() && !(p0.demo || []).some(d => d.c === 'predict')) { await guess.first().click(); await p.waitForTimeout(400); }
    const sc = p.locator(scope);
    for (const d of p0.demo) {
      await sc.locator('.sim-view:not([data-busy])').first().waitFor({ timeout: 15000 }).catch(() => {});
      if (d.wait) await p.waitForTimeout(d.wait);
      else if (d.shot) { if (OUT) await p.screenshot({ path: `${OUT}/paths-${id}-${stage}-${d.shot}.png` }); }
      else if (d.toast) {
        let seen = '';
        for (let t = 0; t < 12 && !d.toast.test(seen); t++) { seen = await toast(); if (!d.toast.test(seen)) await p.waitForTimeout(200); }
        if (!d.toast.test(seen)) fail(`expected ${d.toast} but the feedback says "${seen.replace(/\s+/g, ' ').slice(0, 80)}"`);
      } else if (d.see) await sc.locator(d.see).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => fail(`${d.see} should appear`));
      else if (d.gone) { if (await sc.locator(d.gone).count()) fail(`${d.gone} should not be there`); }
      else {
        const loc = d.tap ? sc.locator(d.tap).first()
          : d.k ? sc.locator(`.sim-hit[data-k="${d.k}"]`)
          : d.c && d.v !== undefined ? sc.locator(`.sim-opt[data-c="${d.c}"][data-v="${d.v}"]`)
          : sc.locator(`button[data-c="${d.c}"]`);
        await loc.click({ timeout: 8000 });
        await p.waitForTimeout(d.pause ?? 400);
      }
    }
    if (errs.length) fail(`console: ${errs.slice(0, 3).join(' | ')}`);
    else console.log(`  ✓ ${tag}`);
  } catch (e) { fail(e.message.split('\n')[0]); }
  count++;
  await ctx.close();
}

(async () => {
  const b = await chromium.launch();
  for (const id of ALL.filter(m => !ONLY.length || ONLY.includes(m))) {
    const mission = (await import(pathToFileURL(path.join(MISSIONS_DIR, `${id}.js`)))).default;
    const jobs = [];
    mission.stages.forEach((st, si) => st.steps.forEach(step => {
      const c = step.config || {};
      const scope = step.mechanic === 'transmission' ? '.tx' : '.stage';
      for (const p0 of c.paths || c.console?.paths || []) jobs.push([si, scope, p0]);
    }));
    if (!jobs.length) continue;
    console.log(`— ${id} (${jobs.length})`);
    for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(([si, sc, p0]) => runPath(b, id, si, sc, p0)));
  }
  await b.close();
  console.log(problems.length ? `FAILED (${problems.length} of ${count})\n${problems.join('\n')}` : `PASSED (${count} wrong-try paths)`);
  process.exit(problems.length ? 1 : 0);
})();
