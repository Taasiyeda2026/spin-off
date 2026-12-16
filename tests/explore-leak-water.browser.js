// Acceptance playthrough of the "מוצאים נזילה" exploration space (Node + Playwright).
// Serve the repo root (python3 -m http.server 8123), then: node tests/explore-leak-water.browser.js desk 1280 800
// or with a device profile: node tests/explore-leak-water.browser.js phone 0 0 "iPhone 13"
// Checks: entry from the article, every step played by tap/touch, wrong-answer feedback, hints,
// replay, restart, back to the article, RTL, no horizontal overflow, no storage writes, no console errors.
const { chromium, devices } = require('playwright');
const [,, name = 'desk', W = '1280', H = '800', touch = ''] = process.argv;
const OUT = process.env.OUT || '.'; const shot = n => `${OUT}/${name}-${n}.png`;
(async () => {
  const b = await chromium.launch();
  const ctxOpts = touch ? { ...devices[touch] } : { viewport: { width: +W, height: +H } };
  const ctx = await b.newContext(ctxOpts);
  await ctx.addInitScript(() => {
    window.__writes = [];
    for (const k of ['localStorage', 'sessionStorage']) {
      const st = window[k]; const orig = st.setItem.bind(st);
      Storage.prototype.setItem = function (a, v) { window.__writes.push(k + ':' + a); return orig(a, v); };
    }
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', { get() { return d.get.call(document); }, set(v) { window.__writes.push('cookie:' + v); d.set.call(document, v); } });
    const oo = indexedDB.open.bind(indexedDB); indexedDB.open = (...a) => { window.__writes.push('idb'); return oo(...a); };
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()));
  const tap = async (loc) => touch ? loc.tap() : loc.click();
  const tapXY = async (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const next = async (n) => { const nb = p.locator('.next-btn'); await nb.waitFor({ state: 'visible', timeout: 20000 }); await p.screenshot({ path: shot(n), fullPage: false }); await tap(nb); await p.waitForTimeout(1500); };
  const t0 = Date.now();
  await p.goto((process.env.BASE || 'http://localhost:8123') + '/challenge/leak-water.html');
  await p.screenshot({ path: shot('00-article') });
  await tap(p.locator('.explore-entry'));
  await p.waitForURL(/explore\.html.*#leak-water/);
  await p.waitForSelector('.brief-go:not(.pending)');
  console.log('load+brief ms', Date.now() - t0);
  await p.screenshot({ path: shot('01-brief') });
  await tap(p.locator('.brief-go'));
  await p.waitForTimeout(1500);
  // hotspots — first a miss, then the 5 clues
  const pane = await p.locator('.scan-pane').boundingBox();
  await tapXY(pane.x + pane.width * .3, pane.y + pane.height * .55);
  const spots = [[.66,.66],[.80,.35],[.14,.40],[.48,.22],[.47,.86]];
  for (const [x, y] of spots) { await p.locator('.scan-pane').scrollIntoViewIfNeeded(); const bb = await p.locator('.scan-pane').boundingBox(); await tapXY(bb.x + bb.width * x, bb.y + bb.height * y); await p.waitForTimeout(500); }
  console.log('clues', await p.locator('.clue-slot.is-filled').count());
  await next('02-hotspots');
  // compare
  await p.locator('.cmp-range').fill('3'); await p.locator('.cmp-range').fill('97');
  await p.screenshot({ path: shot('03a-compare') });
  await tap(p.locator('.cmp-ask .btn').first());
  await p.waitForTimeout(900);
  for (const [x, y] of [[.5,.62],[.33,.74],[.77,.48]]) { await p.locator('.cmp-view').scrollIntoViewIfNeeded(); const bb = await p.locator('.cmp-view').boundingBox(); await tapXY(bb.x + bb.width * x, bb.y + bb.height * y); await p.waitForTimeout(400); }
  await p.screenshot({ path: shot('03b-probe') });
  await next('03c-compare-done');
  // soil lab
  const svgPt = async (x, y) => p.evaluate(([x, y]) => { const s = document.querySelector('.soil-view svg'); s.scrollIntoView({ block: 'center' }); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
  const soilTap = async (x, y) => { const [sx, sy] = await svgPt(x, y); await tapXY(sx, sy); };
  await soilTap(700, 330); await p.waitForTimeout(4500);
  await p.screenshot({ path: shot('04a-soil-sahar') });
  await soilTap(820, 380); await p.waitForTimeout(3500);   // a miss
  await soilTap(200, 240); await p.waitForTimeout(5500);
  await soilTap(450, 280); await p.waitForTimeout(5500);
  await p.screenshot({ path: shot('04b-soil-two') });
  await p.locator('.tool-btn').first().waitFor({ state: 'visible', timeout: 8000 });
  await tap(p.locator('.tool-btn[data-id=rain]')); await p.waitForTimeout(2600);
  await tap(p.locator('.tool-btn[data-id=wash]')); await p.waitForTimeout(3000);
  await next('04c-soil-done');
  // suspects
  for (let i = 0; i < 4; i++) { await tap(p.locator('.log-cover').first()); await p.waitForTimeout(250); }
  await p.waitForTimeout(900);
  await p.screenshot({ path: shot('05a-board') });
  const verdict = { rain: 'לא מסביר', wash: 'חסר מידע', pipe: 'מתאים' };
  await tap(p.locator('.suspect[data-id=rain]'));
  await tap(p.locator('.v-btn', { hasText: 'מתאים' })); // wrong on purpose
  await p.waitForTimeout(500);
  console.log('wrong verdict toast:', await p.locator('.toast').innerText());
  await p.screenshot({ path: shot('05b-board-wrong') });
  for (const [id, v] of Object.entries(verdict)) { await tap(p.locator(`.suspect[data-id=${id}]`)); await tap(p.locator('.v-btn', { hasText: v })); await p.waitForTimeout(400); }
  await next('05c-board-done');
  // sort — one wrong first
  await tap(p.locator('.sort-card', { hasText: 'צינור שבור' })); await tap(p.locator('.bin[data-bin=seen]'));
  console.log('sort wrong toast:', await p.locator('.toast').innerText());
  const sortAns = { 'השביל רטוב': 'seen', 'צינור שבור': 'guess', 'ביום שלישי': 'seen', 'עובדת הניקיון': 'guess', 'הקרקע משופעת': 'seen', 'המים מגיעים': 'guess' };
  for (const [txt, bin] of Object.entries(sortAns)) { await tap(p.locator('.sort-card', { hasText: txt })); await tap(p.locator(`.bin[data-bin=${bin}]`)); await p.waitForTimeout(250); }
  await next('06-sort-done');
  // tradeoff
  await tap(p.locator('.trade-btn').first()); await p.waitForTimeout(2200);
  await p.screenshot({ path: shot('07a-wilt') });
  await tap(p.locator('.trade-btn').nth(1)); await p.waitForTimeout(2000);
  await next('07b-trade-done');
  // telemetry
  await p.waitForTimeout(3000);
  const ch = p.locator('.tl-chart');
  let bb = await ch.nth(0).boundingBox(); await tapXY(bb.x + bb.width * .5, bb.y + bb.height * .6);
  await p.waitForTimeout(300);
  console.log('planned toast:', await p.locator('.toast').innerText());
  await tap(p.locator('.plan-toggle'));
  await ch.nth(1).scrollIntoViewIfNeeded(); bb = await ch.nth(1).boundingBox(); await tapXY(bb.x + bb.width * .85, bb.y + bb.height * .6);
  await next('08-telemetry-done');
  // match — one wrong pair first
  await tap(p.locator('.m-left[data-id=sign]')); await tap(p.locator('.m-right[data-id=plan]'));
  for (const id of ['sign', 'plan', 'who']) { await tap(p.locator(`.m-left[data-id=${id}]`)); await tap(p.locator(`.m-right[data-id=${id}]`)); await p.waitForTimeout(300); }
  await next('09-match-done');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: shot('10-summary'), fullPage: true });
  const dir = await p.evaluate(() => [document.documentElement.dir, getComputedStyle(document.body).direction]);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log('dir', dir, 'h-overflow', overflow);
  // hint button works
  await tap(p.locator('.hud-hint'));
  // replay
  await tap(p.locator('.rep-actions .btn-primary'));
  await p.waitForSelector('.brief', { timeout: 5000 });
  console.log('replay → briefing ok; progress now:', await p.locator('.dot.is-now .dot-label').innerText());
  // restart dialog from mid-game
  await tap(p.locator('.brief-go')); await p.waitForTimeout(1500);
  await tap(p.locator('.hud-icon').nth(1)); await tap(p.locator('.dialog .btn-primary'));
  await p.waitForSelector('.brief');
  console.log('storage writes inside explore:', await p.evaluate(() => window.__writes));
  // back to article
  await tap(p.locator('.hud-back'));
  await p.waitForURL(/leak-water\.html/);
  console.log('back to article ok:', p.url());
  console.log('storage writes from explore:', await p.evaluate(() => window.__writes));
  console.log('errors', errs);
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
