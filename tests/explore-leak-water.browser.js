// Acceptance playthrough of the "מוצאים נזילה" exploration space (Node + Playwright).
// Serve the repo root (python3 -m http.server 8123), then:
//   node tests/explore-leak-water.browser.js desk 1280 800
//   node tests/explore-leak-water.browser.js phone 0 0 "iPhone 13"
// Env: BASE (server URL), OUT (screenshot folder, optional), AXE=1 to audit every step with axe-core.
// Checks: entry from the article, every step played by tap/touch, wrong-answer feedback, hints, replay,
// restart, back to the article, RTL, no horizontal overflow, touch targets >= 44px, no storage writes,
// no console errors. Exits non-zero on any failure.
const { chromium, devices } = require('playwright');
const [,, name = 'desk', W = '1280', H = '800', device = ''] = process.argv;
const BASE = process.env.BASE || 'http://localhost:8123';
const OUT = process.env.OUT || '';
const problems = [];
const fail = msg => { problems.push(msg); console.log('  ✗ ' + msg); };
const ok = msg => console.log('  ✓ ' + msg);
let axeSource = null;
if (process.env.AXE) { try { axeSource = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { console.log('  (axe-core not installed: accessibility audit skipped)'); } }

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(device ? { ...devices[device] } : { viewport: { width: +W, height: +H } });
  await ctx.addInitScript(() => {
    window.__writes = [];
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (a, v) { window.__writes.push('storage:' + a); return orig.call(this, a, v); };
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', { get() { return d.get.call(document); }, set(v) { window.__writes.push('cookie:' + v); d.set.call(document, v); } });
    const oo = indexedDB.open.bind(indexedDB); indexedDB.open = (...a) => { window.__writes.push('idb'); return oo(...a); };
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errs.push('REQFAIL ' + r.url()); });
  const touch = !!device;
  const tap = loc => touch ? loc.tap() : loc.click();
  const tapXY = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const shot = async n => { if (OUT) await p.screenshot({ path: `${OUT}/${name}-${n}.png` }); };
  const tapAt = async (sel, fx, fy) => { await p.locator(sel).scrollIntoViewIfNeeded(); const bb = await p.locator(sel).boundingBox(); await tapXY(bb.x + bb.width * fx, bb.y + bb.height * fy); };
  const toast = () => p.locator('.toast').innerText().catch(() => '');

  async function audit(step) {
    // touch targets: every visible control in the mission should be at least 44×44 CSS px
    const small = await p.evaluate(() => [...document.querySelectorAll('#app button, #app a, #app [role=button], #app input')]
      .filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && r.height && cs.visibility !== 'hidden' && !e.closest('[hidden]') && !e.classList.contains('spot-btn'); })
      .map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || e.className).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) }; })
      .filter(x => x.w < 44 || x.h < 44));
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
    await tap(nb);
    await p.waitForTimeout(1500);
    ok(step);
  }

  const t0 = Date.now();
  await p.goto(BASE + '/challenge/leak-water.html');
  await shot('00-article');
  await tap(p.locator('.explore-entry'));
  await p.waitForURL(/explore\.html.*#leak-water/);
  await p.waitForSelector('.brief-go:not(.pending)');
  ok(`article → mission, briefing ready in ${Date.now() - t0} ms`);
  await shot('01-brief'); await audit('briefing');
  await tap(p.locator('.brief-go')); await p.waitForTimeout(1500);

  // hotspots: a miss, then the 4 clues
  await tapAt('.scan-pane', .3, .55);
  for (const [x, y] of [[.66, .66], [.80, .35], [.14, .40], [.48, .22]]) { await tapAt('.scan-pane', x, y); await p.waitForTimeout(450); }
  await next('02-hotspots');

  // compare: slide both ways, guess, probe the three dark areas
  await p.locator('.cmp-range').fill('3'); await p.locator('.cmp-range').fill('97');
  await tap(p.locator('.cmp-ask .btn').first()); await p.waitForTimeout(900);
  await shot('03a-probe');
  for (const [x, y] of [[.68, .66], [.47, .83], [.77, .35]]) { await tapAt('.cmp-view', x, y); await p.waitForTimeout(400); }
  if (await p.locator('.probe-mark').count() !== 3) fail('compare: 3 probe marks expected');
  await next('03b-compare');

  // soil lab
  const soilTap = async (x, y) => { const [sx, sy] = await p.evaluate(([x, y]) => { const s = document.querySelector('.soil-view svg'); s.scrollIntoView({ block: 'center' }); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]); await tapXY(sx, sy); };
  await soilTap(700, 330); await p.waitForTimeout(4200);
  if (!/הפתעה/.test(await toast())) fail('soil: surprise feedback expected after Sahar\'s guess');
  await shot('04a-soil-surprise');
  await soilTap(820, 380); await p.waitForTimeout(3600);
  await soilTap(200, 240); await p.waitForTimeout(5500);
  await next('04b-soil');

  // mornings: flip all, one wrong pick, then the two right ones
  for (let i = 0; i < 4; i++) { await tap(p.locator('.mcard:not(.is-flipped)').first()); await p.waitForTimeout(300); }
  await p.waitForTimeout(1100);
  await tap(p.locator('.night-row[data-day=wed][data-key=rain]'));
  if (!/לא הגשם/.test(await toast())) fail('mornings: rain feedback expected');
  await shot('05a-mornings');
  await tap(p.locator('.night-row[data-day=wed][data-key=irrigation]')); await p.waitForTimeout(400);
  await tap(p.locator('.night-row[data-day=wed][data-key=wash]'));
  await next('05b-mornings');

  // decision
  await tap(p.locator('.trade-btn').first()); await p.waitForTimeout(2200); await shot('06a-wilt');
  await tap(p.locator('.trade-btn').nth(1)); await p.waitForTimeout(2200);
  await next('06b-decision');

  // space transmission
  await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
  await tap(p.locator('.gauge[data-id=temp]'));
  if (!/תקין/.test(await toast())) fail('space: normal-gauge feedback expected');
  await p.locator('.gauge[data-id=air].is-low').waitFor({ timeout: 15000 });
  await shot('07a-console');
  await tap(p.locator('.gauge[data-id=air]'));
  await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 12000 });
  await shot('07b-story');
  for (let i = 0; i < 3; i++) { await tap(p.locator('.tw-garden:not(.is-linked)').first()); await p.waitForTimeout(700); }
  await next('07c-space');

  // summary
  await p.waitForTimeout(2600);
  const cards = await p.locator('.rep-card').count();
  if (cards !== 5) fail(`summary: 5 discoveries expected, got ${cards}`); else ok('summary shows the 5 discoveries');
  if (await p.locator('.case-n').innerText() !== '5') fail('investigation file should count 5');
  await shot('08-summary'); await audit('summary');
  const [dir, overflow] = await p.evaluate(() => [document.documentElement.dir, document.documentElement.scrollWidth - window.innerWidth]);
  if (dir !== 'rtl') fail('page is not RTL'); if (overflow > 0) fail(`horizontal overflow ${overflow}px`);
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
  await p.waitForURL(/leak-water\.html/); ok('back to the article');
  if (errs.length) fail('console errors: ' + errs.slice(0, 5).join(' | ')); else ok('no console errors');
  await b.close();
  console.log(problems.length ? `FAILED (${problems.length})` : 'PASSED');
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
