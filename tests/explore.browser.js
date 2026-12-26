// Acceptance playthrough of the exploration spaces (Node + Playwright). One shared runner; each mission
// has its own play script in tests/explore/<id>.js that plays its game acts by tap/touch.
// Serve the repo root (python3 -m http.server 8123), then:
//   node tests/explore.browser.js desk 1280 800
//   node tests/explore.browser.js phone 0 0 "iPhone 13"
// Env: BASE (server URL), OUT (screenshot folder, optional), AXE=1 to audit every step with axe-core,
//      MISSIONS=leak-water,cool-drink to play only some missions (default: all).
// Checks per mission: entry from the article, every step played, wrong-path feedback, the space moment,
// (Games already on the new screen are played by tests/explore/story-play.js; the list below is the earlier screen.)
// 4 discoveries in the summary, replay empties the file, restart dialog, back to the article, RTL,
// no horizontal overflow, touch targets (controls >= 44px, in-scene targets >= 24px), axe WCAG 2 AA,
// no storage/cookie/IndexedDB writes, no console errors. Exits non-zero on any failure.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const [,, name = 'desk', W = '1280', H = '800', device = ''] = process.argv;
const BASE = process.env.BASE || 'http://localhost:8123';
const OUT = process.env.OUT || '';
const { pathToFileURL } = require('url');
const MISSIONS_DIR = path.join(__dirname, '..', 'challenge', 'explore', 'missions', 'he');
const ALL = fs.readdirSync(MISSIONS_DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const ONLY = (process.env.MISSIONS || '').split(',').filter(Boolean);
const problems = [];
let axeSource = null;
if (process.env.AXE) { try { axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { console.log('  (axe-core not installed: accessibility audit skipped)'); } }

// games on the new screen (engine/story.js) have their own play, in Hebrew and in Arabic: tests/explore/story-play.js
const { isStory, playStory } = require('./explore/story-play.js');

async function runMission(b, id) {
  if (isStory(id)) {
    for (const [lang, quizAt] of [['he'], ['ar'], ...(id === 'observe-nest' ? [['he', 'experiment2'], ['ar', 'experiment2']] : [])]) await playStory(b, { id, lang, quizAt, name: quizAt ? `${name}-quiz` : name, W: +W, H: +H, BASE, OUT, axeSource, fail: msg => { problems.push(`${id} ${lang}: ${msg}`); console.log('  ✗ ' + msg); } });
    return;
  }
  const custom = path.join(__dirname, 'explore', `${id}.js`);
  const mission = (await import(pathToFileURL(path.join(MISSIONS_DIR, `${id}.js`)))).default;
  const play = fs.existsSync(custom) ? require(custom) : autoPlay(mission);
  const fail = msg => { problems.push(`${id}: ${msg}`); console.log('  ✗ ' + msg); };
  const ok = msg => console.log('  ✓ ' + msg);
  if (id === 'inspect-bridge') {
    const art = await import(pathToFileURL(path.join(__dirname, '..', 'challenge', 'explore', 'art', 'inspect-bridge.js')));
    const { p1, p2, p3, p4 } = art.POINT_AT;
    const onBanks = p1[0] <= 120 && p1[1] <= 380 &&
      p2[0] <= 80 && p2[1] >= 390 && p2[1] <= 440 &&
      p3[0] >= 920 && p3[1] >= 390 && p3[1] <= 440 &&
      p4[0] >= 880 && p4[1] <= 380;
    const entries = Object.entries(art.POINT_AT);
    const targets = art.POINTS;
    const centresClickable = entries.every(([key, [x, y]]) =>
      entries.every(([other]) => other === key ||
        !(x >= targets[other][0] && x <= targets[other][0] + targets[other][2] &&
          y >= targets[other][1] && y <= targets[other][1] + targets[other][3])));
    if (!onBanks) fail('bridge camera locations must stay on dry ground along both banks');
    else ok('all four bridge cameras are positioned on the river banks');
    if (!centresClickable) fail('bridge camera hit targets overlap and block a neighbouring camera');
    else ok('all four bridge camera targets remain independently clickable');
  }
  const ctx = await b.newContext(device ? { ...devices[device] } : { viewport: { width: +W, height: +H } });
  await ctx.addInitScript(() => {
    window.__writes = [];
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (a, v) { window.__writes.push('storage:' + a); return orig.call(this, a, v); };
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', { get() { return d.get.call(document); }, set(v) { window.__writes.push('cookie:' + v); d.set.call(document, v); } });
    const oo = indexedDB.open.bind(indexedDB); indexedDB.open = (...a) => { window.__writes.push('idb'); return oo(...a); };
    // feedback must not cover a control: sample every 250ms, report an overlap that lasts 0.5s or more
    window.__cover = [];
    const SEL = 'button, a[href], input, select, textarea, [role=button], .scene-hit';
    let streak = 0;
    setInterval(() => {
      const fb = [...document.querySelectorAll('.toast, .discovery:not(.flying)')];
      const hits = [];
      // the visible part of the page starts under the sticky task bar: the part of a control scrolled under the bar
      // is hidden by the bar itself (with or without feedback in it), so only the part below it counts
      const bar = document.querySelector('.prompt');
      const top = bar && /sticky|fixed/.test(getComputedStyle(bar).position) ? bar.getBoundingClientRect().bottom : 0;
      for (const f of fb) {
        const a = f.getBoundingClientRect();
        for (const c of document.querySelectorAll(SEL)) {
          if (c.disabled || f.contains(c) || c.closest('[hidden], [inert], .toast-region')) continue;
          const r = c.getBoundingClientRect();
          // only the part of the control below the bar is on screen: measure the overlap there
          const vt = Math.max(r.top, top);
          if (!r.width || r.bottom - vt < 6 || r.top > innerHeight) continue;
          const w = Math.min(a.right, r.right) - Math.max(a.left, r.left), h = Math.min(a.bottom, r.bottom) - Math.max(a.top, vt);
          if (w > 6 && h > 6) hits.push(`${(f.innerText || '').replace(/\s+/g, ' ').slice(0, 24)} ⟂ ${(c.getAttribute('aria-label') || c.innerText || c.className).replace(/\s+/g, ' ').trim().slice(0, 24)}`);
        }
      }
      streak = hits.length ? streak + 1 : 0;
      if (streak >= 2 && !window.__cover.includes(hits[0])) window.__cover.push(hits[0]);
    }, 250);
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errs.push('REQFAIL ' + r.url()); });
  const touch = !!device;
  const tap = loc => touch ? loc.tap() : loc.click();
  const tapXY = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const shot = async n => { if (OUT) await p.screenshot({ path: `${OUT}/${name}-${id}-${n}.png` }); };
  const tapAt = async (sel, fx, fy) => { await p.locator(sel).scrollIntoViewIfNeeded(); const bb = await p.locator(sel).boundingBox(); await tapXY(bb.x + bb.width * fx, bb.y + bb.height * fy); };
  const toast = () => p.locator('.toast').last().innerText({ timeout: 300 }).catch(() => '');
  // feedback may follow a short animation: wait up to 2s for the expected toast
  const expectToast = async (re, what) => {
    for (let t = 0; t < 10; t++) { if (re.test(await toast())) return ok(what); await p.waitForTimeout(200); }
    fail(`${what}: feedback expected`);
  };
  const times = [];
  let tStep = Date.now();

  async function audit(step) {
    const cover = await p.evaluate(() => window.__cover.splice(0));
    if (cover.length) fail(`${step}: feedback covers a control: ${cover.join(' | ')}`);
    if (!(await p.locator('.hud-back').isVisible())) fail(`${step}: "back to the article" is not visible`);
    const small = await p.evaluate(() => [...document.querySelectorAll('#app button, #app a, #app [role=button], #app input')]
      .filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && r.height && cs.visibility !== 'hidden' && !e.closest('[hidden]') && !e.disabled; })
      .map(e => { const r = e.getBoundingClientRect(); const min = e.classList.contains('scene-hit') ? 24 : 44; return { t: (e.getAttribute('aria-label') || e.innerText || e.className).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height), min }; })
      .filter(x => x.w < x.min || x.h < x.min));
    if (small.length) fail(`${step}: small touch targets ${JSON.stringify(small)}`);
    if (axeSource) {
      await p.evaluate(axeSource);
      const res = await p.evaluate(async () => (await window.axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] })).violations.map(v => `${v.id}(${v.nodes.length}): ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')}`));
      if (res.length) fail(`${step}: axe ${res.join(' ; ')}`); else ok(`${step}: axe clean`);
    }
  }
  async function next(step) {
    const nb = p.locator('.next-btn');
    await nb.waitFor({ state: 'visible', timeout: 25000 });
    await p.waitForTimeout(2900); // let the discovery card fly into the file
    await shot(step);
    await audit(step);
    times.push([step, Math.round((Date.now() - tStep) / 1000)]);
    await tap(nb);
    await p.waitForTimeout(1500);
    tStep = Date.now();
    ok(step);
  }

  console.log(`— ${id}`);
  const t0 = Date.now();
  let bytes = 0;
  const sizes = r => r.url().includes('/explore')  && r.request().sizes().then(z => { bytes += z.responseBodySize; }).catch(() => {});
  p.on('response', sizes);
  await p.goto(`${BASE}/challenge/${id}.html`);
  await shot('00-article');
  await tap(p.locator('.explore-entry'));
  await p.waitForURL(new RegExp(`explore\\.html.*#${id}`));
  await p.waitForSelector('.brief-go:not(.pending)');
  p.off('response', sizes);
  const ready = Date.now() - t0;
  ok(`article → mission, briefing ready in ${ready} ms, ${Math.round(bytes / 1024)} KB of the space loaded`);
  if (ready > 8000) fail(`briefing took ${ready} ms (budget 8000 on the local server)`);
  if (!device) {
    const fit = await p.evaluate(() => {
      const b = document.querySelector('.brief-go').getBoundingClientRect();
      return { bottom: b.bottom, viewport: innerHeight, overflow: document.documentElement.scrollHeight - innerHeight };
    });
    if (fit.bottom > fit.viewport + 2 || fit.overflow > 2) fail('briefing requires unnecessary desktop scrolling: ' + JSON.stringify(fit));
    else ok('briefing fits desktop viewport without scrolling');
  }
  await shot('01-brief'); await audit('briefing');
  if (id === 'cool-comfort') {
    const quoteLayout = await p.evaluate(() => {
      const speech = document.querySelector('.brief-screen .brief-speech');
      return {
        attachedToScene: !!speech,
        speaker: speech?.querySelector('.brief-quote-speaker')?.textContent || '',
        quote: speech?.querySelector('.brief-quote')?.textContent || '',
        detachedQuote: !!document.querySelector('.brief-card .brief-quote')
      };
    });
    if (!quoteLayout.attachedToScene || quoteLayout.speaker !== 'לין' || quoteLayout.quote !== '״איי, זה חם!״' || quoteLayout.detachedQuote)
      fail('briefing: the child quote must appear as a speech bubble on the scene, not detached in the side card');
    else ok('briefing: the child quote is visually attached to the child in the scene');
  }
  await tap(p.locator('.brief-go')); await p.waitForTimeout(1500);
  tStep = Date.now();

  const api = { p, tap, tapXY, tapAt, toast, expectToast, next, shot, ok, fail, wait: ms => p.waitForTimeout(ms) };
  // a hand-written script plays its own experiments and hands the shared stages (decision, space) to the runner
  api.stage = (i, n) => autoPlay(mission, [i])(api, n);
  api.bridge = i => matchTwins(api, mission.stages[i].steps[0].config);
  await play(api);

  // summary
  await p.waitForTimeout(2600);
  const cards = await p.locator('.rep-card').count();
  if (cards !== 4) fail(`summary: 4 discoveries expected, got ${cards}`); else ok('summary shows the 4 discoveries');
  if (await p.locator('.case-n').innerText() !== '4') fail('investigation file should count 4');
  if (await p.locator('.rep-q').count() !== 3) fail('summary: the 3 team questions expected');
  await shot('06-summary'); await audit('summary');
  const [dir, overflow] = await p.evaluate(() => [document.documentElement.dir, document.documentElement.scrollWidth - window.innerWidth]);
  if (dir !== 'rtl') fail('page is not RTL'); if (overflow > 0) fail(`horizontal overflow ${overflow}px`);
  if (!device && +W >= 961 && id === 'inspect-pipe') {
    const fit = await p.evaluate(() => ({
      bottom: document.querySelector('.rep-actions').getBoundingClientRect().bottom,
      viewport: innerHeight,
      actions: [...document.querySelectorAll('.rep-actions button, .rep-actions a')].every(e => {
        const r = e.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight + 2;
      })
    }));
    if (fit.bottom > fit.viewport + 2 || !fit.actions) fail('summary actions are below the desktop viewport: ' + JSON.stringify(fit));
    else ok('complete summary and all its actions fit the visible viewport');
  } else {
    await p.locator('.rep-actions').scrollIntoViewIfNeeded();
    const actionSizes = await p.locator('.rep-actions button, .rep-actions a').evaluateAll(es => es.map(e => e.getBoundingClientRect().height));
    if (actionSizes.some(h => h < 44)) fail('summary action target is shorter than 44px: ' + actionSizes.join(', '));
    else ok('summary actions remain reachable with accessible target sizes');
  }
  await tap(p.locator('.hud-hint'));
  await tap(p.locator('.rep-actions .btn-primary'));
  await p.waitForSelector('.brief', { timeout: 5000 });
  if (await p.locator('.case-n').innerText() !== '0') fail('replay should empty the investigation file');
  ok('replay starts over with an empty file');
  await tap(p.locator('.brief-go')); await p.waitForTimeout(1500);
  await tap(p.locator('.hud-icon').nth(1)); await tap(p.locator('.dialog .btn-primary'));
  await p.waitForSelector('.brief'); ok('restart dialog works');
  const writes = await p.evaluate(() => window.__writes);
  if (writes.length) fail('storage writes in the mission: ' + writes.join(', ')); else ok('no storage, cookie or IndexedDB writes');
  await tap(p.locator('.hud-back'));
  await p.waitForURL(new RegExp(`${id}\\.html`)); ok('back to the article');
  if (errs.length) fail('console errors: ' + errs.slice(0, 5).join(' | ')); else ok('no console errors');
  console.log(`  ⏱ automated play, seconds per step: ${times.map(([s, n]) => `${s} ${n}`).join(' · ')}`);
  await ctx.close();
}

// Missions built on the shared scene engine carry their shortest full play as data (config.demo):
// the same runner plays them, stage by stage, with the same checks as the hand-written scripts.
// the space bridge: one decoy first if there is one (it must not link), then every Earth thing with its twin
async function matchTwins({ p, tap, wait }, cfg) {
  if (cfg.decoys?.length) { await tap(p.locator(`.tw-garden[data-id="${cfg.pairs[0].id}"]`)); await tap(p.locator('.tw-space[data-id="x0"]')); await wait(700); }
  for (const pr of cfg.pairs) { await tap(p.locator(`.tw-garden[data-id="${pr.id}"]`)); await tap(p.locator(`.tw-space[data-id="${pr.id}"]`)); await wait(700); }
}

function autoPlay(mission, only) {
  // every step of every stage (a stage may hold more than one, e.g. the briefing and a first experiment)
  const steps = mission.stages.flatMap((st, si) => st.steps.map((step, k) => ({ ...step, si, k })));
  return async ({ p, tap, expectToast, next, shot, wait, ok, fail }, label) => {
    // a coach hand may scroll the page smoothly: tap only once the page stands still
    const settle = async () => { let y = -1; for (let i = 0; i < 20; i++) { const n = await p.evaluate(() => scrollY); if (n === y) return; y = n; await wait(120); } };
    async function demo(list, scope, tagName, stepContext) {
      const isComfortStations = mission.id === 'cool-comfort' && stepContext?.si === 1;
      let comfortMeasured = false;
      for (const d of list || []) { if (process.env.DBG) console.log('   ·', JSON.stringify(d));
        const sc = p.locator(scope);
        await sc.locator('.sim-view:not([data-busy])').first().waitFor({ timeout: 15000 });
        if (isComfortStations && d === list[0]) {
          const flagAnimation = await sc.locator('.flag').evaluate(el => getComputedStyle(el).animationName);
          if (flagAnimation !== 'flagBreeze') fail('wind clue: the flag must flutter continuously before the answer is chosen');
          else ok('wind clue: the flag visibly flutters from the start');
        }
        if (d.wait) await wait(d.wait);
        else if (d.shot) await shot(d.shot);
        else if (d.toast) await expectToast(d.toast, `${tagName}: ${d.what || d.toast}`);
        else if (d.see) await sc.locator(d.see).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => fail(`${tagName}: ${d.see} should appear`));
        else if (d.k || d.c) await settle();
        if (d.k) await tap(sc.locator(`.sim-hit[data-k="${d.k}"]`));
        else if (d.c && d.v !== undefined && await sc.locator(`input[data-c="${d.c}"]`).count()) await sc.locator(`input[data-c="${d.c}"]`).fill(String(d.v));
        else if (d.c && d.v !== undefined) await tap(sc.locator(`.sim-opt[data-c="${d.c}"][data-v="${d.v}"]`));
        else if (d.c) await tap(sc.locator(`button[data-c="${d.c}"]`));
        if (d.k || d.c) await wait(d.pause ?? 350);
        if (isComfortStations && d.c === 'measure') comfortMeasured = true;
        if (isComfortStations && comfortMeasured && d.k === 'c') {
          // The wind group fades in over 500ms; wait for the visual transition, not just the click.
          await p.waitForFunction(() => {
            const el = document.querySelector('.wind-c');
            return el && Number(getComputedStyle(el).opacity) >= .95;
          }, null, { timeout: 1500 });
          const windCue = await sc.locator('.wind-c').evaluate(el => ({
            opacity: Number(getComputedStyle(el).opacity),
            animation: getComputedStyle(el.querySelector('path')).animationName
          }));
          if (windCue.opacity < .95 || windCue.animation !== 'windFlow')
            fail('wind clue: moving air lines should appear and animate when station C is selected');
          else ok('wind clue: animated air lines appear when station C is selected');
        }
      }
    }
    for (const step of steps) {
      const i = step.si;
      if (only && !only.includes(i)) continue;
      const n = label || String(i + 1).padStart(2, '0') + (step.k ? String.fromCharCode(97 + step.k) : '');
      const cfg = step.config || {};
      // a guess before the experiment: the demo may make it ({c:'predict', v}); otherwise the runner takes the first
      const guess = async pr => { if (!pr) return; const o = p.locator('.predict-opt'); await o.first().waitFor({ state: 'visible', timeout: 9000 }); await settle(); await tap(o.first()); await wait(500); };
      if (step.mechanic === 'sim') {
        if (cfg.predict && !(cfg.demo || []).some(d => d.c === 'predict')) await guess(cfg.predict);
        if (cfg.play === 'comfort-shadow') {
          const shadow = await p.evaluate(() => {
            const svg = document.querySelector('.sim-view svg');
            const wall = svg?.querySelector('.sh-wall');
            return {
              wallShadowVisible: Number(wall?.style.opacity || 0) >= .7,
              wallShadowHasArea: !!wall?.getAttribute('d') && wall.getAttribute('d').length > 20
            };
          });
          if (!shadow.wallShadowVisible || !shadow.wallShadowHasArea)
            fail('comfort shadow: the cast shadow from the wall must be clearly visible on the ground');
          else ok('comfort shadow: the wall casts a visible, high-contrast shadow on the ground');
        }
        await demo(cfg.demo, '.stage', cfg.play, step); await next(`${n}-${cfg.play}`);
      }
      else if (step.mechanic === 'tradeoff') {
        await guess(cfg.predict);
        const isComfortGroup = cfg.title === 'איפה לחכות עם הקבוצה?';
        if (isComfortGroup) {
          const initial = await p.evaluate(() => {
            const svg = document.querySelector('.trade-view svg');
            return {
              canopy: !!svg?.querySelector('.group-canopy image'),
              shadeVisible: Number(getComputedStyle(svg?.querySelector('.shade-r')).opacity) > .9,
              shadeLabel: svg?.querySelector('.shade-label text')?.textContent || '',
              sunVisible: Number(getComputedStyle(svg?.querySelector('.sun-base')).opacity) > .9
            };
          });
          if (!initial.canopy || !initial.shadeVisible || !initial.sunVisible || !initial.shadeLabel.includes('צל מהסוכך'))
            fail('comfort group: the starting scene must visibly show the sun and the canopy casting shade');
          else ok('comfort group: sun, canopy and its cast shadow are visible before choosing');
        }
        const opts = p.locator('.trade-btn');
        for (let k = 0; k < await opts.count(); k++) {
          await tap(opts.nth(k)); await wait(2200);
          if (!k) await shot(`${n}a-option`);
          if (isComfortGroup && k === 1) {
            const moved = await p.evaluate(() => {
              const svg = document.querySelector('.trade-view svg');
              return {
                groupMoved: svg?.querySelector('.group')?.style.transform.includes('600px') || false,
                canopy: !!svg?.querySelector('.group-canopy image'),
                shadeVisible: Number(getComputedStyle(svg?.querySelector('.shade-r')).opacity) > .9
              };
            });
            if (!moved.groupMoved || !moved.canopy || !moved.shadeVisible)
              fail('comfort group: choosing to move must place the group under the visible canopy and its shadow');
            else ok('comfort group: the group moves under the visible canopy and shadow');
            await shot(`${n}b-move-to-shade`);
          }
        }
        if (cfg.need) {   // what matters most: one wrong pick first (it must say why), then the right one
          const ok = cfg.need.options.findIndex(o => o.ok), bad = cfg.need.options.findIndex(o => !o.ok);
          await p.locator('.need-opt').first().waitFor({ state: 'visible', timeout: 9000 });
          if (bad >= 0) { await tap(p.locator(`.need-opt[data-i="${bad}"]`)); await wait(900); }
          await tap(p.locator(`.need-opt[data-i="${ok}"]`)); await wait(900);
        }
        await next(`${n}-decision`);
      } else if (step.mechanic === 'transmission') {
        await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
        await demo(cfg.console.demo, '.tx-console', cfg.console.play, step);
        await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 15000 });
        await shot(`${n}b-story`);
        await matchTwins({ p, tap, wait }, cfg);
        await next(`${n}-space`);
      }
    }
  };
}

(async () => {
  const b = await chromium.launch();
  for (const id of ALL.filter(m => !ONLY.length || ONLY.includes(m))) {
    try { await runMission(b, id); } catch (e) { problems.push(`${id}: ${e.message.split('\n')[0]}`); console.log(`  ✗ FAIL ${e.message.split('\n')[0]}`); }
  }
  await b.close();
  console.log(problems.length ? `FAILED (${problems.length})\n${problems.join('\n')}` : 'PASSED');
  process.exit(problems.length ? 1 : 0);
})();
