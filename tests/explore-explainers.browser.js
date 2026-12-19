// Interactive illustrations (explainer/explainer.js): from the article's entry to the page, every point opens its
// area and explanation, the closeups load, nothing overlaps or overflows, the open question comes last, back to the article.
// Usage: node tests/explore-explainers.browser.js [W H]   (BASE=http://localhost:8123, OUT=dir for screenshots)
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8123';
const OUT = process.env.OUT || '';
const [W, H] = [+(process.argv[2] || 1366), +(process.argv[3] || 657)];
const IDS = ['plants-roof', 'plants-vacation', 'observe-sport', 'observe-nature', 'reuse-water', 'reuse-materials'];
const problems = [];

(async () => {
  const b = await chromium.launch();
  for (const id of IDS) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    const errs = [], bad = [];
    const fail = m => { problems.push(`${id} ${W}x${H}: ${m}`); console.log(`  ✗ ${m}`); };
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
    console.log(`— ${id} ${W}x${H}`);
    await p.goto(`${BASE}/challenge/${id}.html`);
    const entry = p.locator('.explore-entry--explainer');
    if (!(await entry.innerText()).includes('המחשה אינטראקטיבית')) fail('the article entry should say it is an interactive illustration');
    await entry.click();
    await p.waitForSelector('.xp-mark');
    await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
    const n = await p.locator('.xp-mark').count();
    if (n < 3) fail(`only ${n} discovery points`);
    if (id === 'plants-roof') {
      const img = await p.locator('.xp-img').getAttribute('src');
      if (!img.includes('rooftop-aerial-map.svg')) fail('the rooftop overview must be an overhead illustration, not an angled photo');
      if (await p.locator('.xp-mark[data-k="wind"] .xp-mark-glyph').count() !== 1) fail('the wind marker needs a visible animated wind symbol');
    }
    if (await p.locator('.coach, .coach-hand, .predict-opt').count()) fail('an illustration has no guide hand and no quiz');
    const geo = () => p.evaluate(() => {
      const fig = document.querySelector('.xp-figure').getBoundingClientRect();
      const r = [...document.querySelectorAll('.xp-mark')].map(m => m.getBoundingClientRect());
      const out = r.filter(m => m.left < fig.left - 1 || m.right > fig.right + 1 || m.top < fig.top - 1 || m.bottom > fig.bottom + 1).length;
      let overlap = 0;
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
        if (r[i].left < r[j].right && r[j].left < r[i].right && r[i].top < r[j].bottom && r[j].top < r[i].bottom) overlap++;
      const side = document.querySelector('.xp-side').getBoundingClientRect();
      return { out, overlap, sideOverFigure: side.left < fig.right && side.right > fig.left && side.top < fig.bottom,
        figH: fig.height, scrollX: document.documentElement.scrollWidth - innerWidth, figBottom: fig.bottom, vh: innerHeight };
    });
    const g = await geo();
    if (g.out) fail(`${g.out} markers outside the picture`);
    if (g.overlap) fail(`${g.overlap} markers overlap`);
    if (g.sideOverFigure) fail('the explanation covers the picture');
    if (g.scrollX > 0) fail(`horizontal overflow ${g.scrollX}px`);
    if (g.figBottom > g.vh + 1) fail(`the picture does not fit the screen (${Math.round(g.figBottom)} > ${g.vh})`);
    if (OUT) await p.screenshot({ path: `${OUT}/${W}-${id}-0.png` });
    for (let i = 0; i < n; i++) {
      const m = p.locator('.xp-mark').nth(i);
      await m.click(); await p.waitForTimeout(400);
      await p.waitForFunction(() => [...document.querySelectorAll('.xp-card img')].every(i => i.complete && i.naturalWidth));
      if (await p.locator('.xp-area[hidden]').count()) fail(`point ${i + 1}: its area is not highlighted`);
      if ((await p.locator('.xp-text').innerText()).length < 20) fail(`point ${i + 1}: no explanation`);
      if (await m.getAttribute('aria-pressed') !== 'true') fail(`point ${i + 1}: not marked as chosen`);
      if (id === 'plants-roof' && (await m.getAttribute('data-k')) === 'wind') {
        if (await p.locator('.xp-figure').getAttribute('data-fx') !== 'wind') fail('the wind point should activate the wind-flow illustration');
      }
      if (await p.locator('.xp-sw').count()) { const was = await p.locator('.xp-shot img').getAttribute('src');
        await p.locator('.xp-sw[data-v="after"]').click(); await p.waitForTimeout(300);
        if (await p.locator('.xp-shot img').getAttribute('src') === was) fail(`point ${i + 1}: the switch does not change the picture`); }
      if (i < n - 1 && await p.locator('.xp-q').isVisible()) fail('the open question shows before all points are found');
      if (OUT) await p.screenshot({ path: `${OUT}/${W}-${id}-${i + 1}.png` });
    }
    if (await p.locator('.xp-mark.is-seen').count() !== n) fail('every found point should be marked');
    if (!(await p.locator('.xp-q').isVisible())) fail('the open question should show at the end');
    const qb = await p.locator('.xp-side').evaluate(e => e.getBoundingClientRect().bottom);
    if (qb > H + 1) fail(`the explanation needs scrolling (${Math.round(qb)} > ${H})`);
    if (errs.length) fail(`console: ${errs.slice(0, 2).join(' | ')}`);
    if (bad.length) fail(`failed requests: ${bad.slice(0, 2).join(' | ')}`);
    if (!(await p.locator('.xp-actions').isVisible())) fail('the way back should show at the end');
    await p.locator('.xp-actions .btn-primary').click();
    await p.waitForURL(new RegExp(`${id}\\.html`)).catch(() => fail('back to the article'));
    console.log(problems.some(x => x.startsWith(`${id} ${W}`)) ? '  failed' : '  ✓ all points, closeups, end question, back to the article');
    await p.close();
  }
  await b.close();
  console.log(problems.length ? `FAILED (${problems.length})` : 'PASSED');
  process.exit(problems.length ? 1 : 0);
})();
