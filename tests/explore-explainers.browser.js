// Interactive illustrations (explainer/explainer.js), in Hebrew and Arabic: from the article's button to the page, every
// mark and tab shows its approved words and its close-up, nothing is cut or covered, the ending comes after the last mark,
// and the way back leads to the article in the same language. The first half of the marks by mouse, the rest by keyboard.
// Usage: node tests/explore-explainers.browser.js [W H]   (BASE=http://localhost:8123, OUT=dir for screenshots, ONLY=id,id)
const { chromium } = require('playwright');
const path = require('path');
const { pathToFileURL } = require('url');
const BASE = process.env.BASE || 'http://localhost:8123';
const OUT = process.env.OUT || '';
const [W, H] = [+(process.argv[2] || 1366), +(process.argv[3] || 657)];
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const IDS = ['plants-roof', 'plants-vacation', 'observe-sport', 'observe-nature', 'reuse-water', 'reuse-materials'].filter(id => !ONLY.length || ONLY.includes(id));
const EX = path.join(__dirname, '..', 'challenge', 'explore');
const load = async p => (await import(pathToFileURL(path.join(EX, p)))).default;
const problems = [];

async function run(b, id, lang) {
  const fail = m => { problems.push(m); console.log(`  ✗ ${id} ${lang} ${W}x${H}: ${m}`); };
  const same = (got, want, what) => { const n = x => x.replace(/\s+/g, ' ').trim(); if (n(got) !== n(want)) fail(`${what}: "${n(got)}", expected "${n(want)}"`); };
  const [cfg, words, ui] = await Promise.all([load(`explainers/${id}.js`), load(`explainers/${lang}/${id}.js`), load(`content/${lang}/ui.js`)]);
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errs.push(`${r.status()} ${r.url()}`); });
  await p.goto(`${BASE}/challenge/${lang === 'ar' ? 'ar/' : ''}${id}.html?lang=${lang}`);
  const entry = p.locator('.explore-entry--explainer');
  same(await entry.innerText(), lang === 'ar' ? 'محاكاة تفاعلية' : 'להמחשה', "the article's button");
  await entry.click();
  await p.locator('.xp-mark').first().waitFor();
  const marks = p.locator('.xp-mark'), n = words.points.length;
  if (await marks.count() !== n || cfg.points.length !== n) fail(`${await marks.count()} marks, ${n} texts`);
  same(await p.locator('.g-photo').getAttribute('alt'), words.image, 'the picture');

  let shot = 0;
  async function check(where, found, text) {
    await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
    await p.waitForTimeout(500);   // the highlighted place moves to its mark
    if (OUT) await p.screenshot({ path: `${OUT}/${W}-${id}-${lang}-${shot++}.png` });
    same(await p.locator('.g-words').evaluate(e => [...e.querySelectorAll('h1, .xp-tab, p')].map(x => x.textContent).join(' ')), text, where);
    same(await p.locator('.xp-count').textContent(), ui.found.replace('{n}', found).replace('{total}', n), `${where}, counter`);
    if (await p.locator('.xp-mark.is-seen').count() !== found) fail(`${where}: ${found} marks should be ticked`);
    for (const m of await p.evaluate(() => {
      const out = [], R = e => e.getBoundingClientRect(), view = R(document.querySelector('.g-view')), card = R(document.querySelector('.g-card'));
      const inside = (r, box) => r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
      const doc = document.documentElement;
      if (doc.scrollWidth > innerWidth || doc.scrollHeight > innerHeight) out.push('the page scrolls');
      if (view.right > card.left) out.push('the card is not beside the picture');
      if (Math.max(view.bottom, card.bottom) > innerHeight) out.push('cut at the bottom');
      if (Math.abs(view.width / view.height - 16 / 9) > .01) out.push(`the picture is cropped (${(view.width / view.height).toFixed(2)})`);
      const r = [...document.querySelectorAll('.xp-mark')].map(m => {
        if (!inside(R(m), view)) out.push(`mark outside the picture: ${m.innerText}`);
        if (m.scrollWidth > m.clientWidth + 1) out.push(`mark cut: ${m.innerText}`);
        return R(m);
      });
      r.forEach((a, i) => r.slice(i + 1).forEach(c => { if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) out.push('marks overlap'); }));
      for (const e of document.querySelectorAll('.g-card *')) {
        if (e.closest('.xp-shot')) continue;   // a close-up is cropped on purpose
        if (R(e).width && !inside(R(e), card)) out.push(`outside the card: ${e.className || e.tagName}`);
        if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`cut: ${e.className || e.tagName}`);
      }
      for (const e of document.querySelectorAll('.xp-shot')) if (R(e).height < 90) out.push(`the close-up is only ${Math.round(R(e).height)}px high`);
      const btn = document.querySelector('.g-btn');
      if (btn && [...document.querySelectorAll('.g-words > *')].some(e => R(e).bottom > R(btn).top)) out.push('the words reach the button');
      for (const e of document.querySelectorAll('.g-app a, .g-app button')) if (R(e).height < 44 || R(e).width < 44) out.push(`small target: ${e.innerText}`);
      for (const e of document.querySelectorAll('.g-app :is(h1, p, a, button, .xp-count)')) if (parseFloat(getComputedStyle(e).fontSize) < 18) out.push(`small text: ${e.innerText}`);
      if ([...document.querySelectorAll('.xp-count bdi')].length !== 2) out.push('the numbers of the counter are not isolated');
      return out;
    })) fail(`${where}: ${m}`);
    if (lang === 'ar') { const he = await p.evaluate(() => (document.body.textContent + [...document.querySelectorAll('[alt], [aria-label]')].map(e => (e.alt || '') + (e.getAttribute('aria-label') || '')).join(' ')).replace(/\/\*[^]*?\*\//g, '').match(/[א-ת][^\n]*/)?.[0]); if (he) fail(`${where}: Hebrew on the Arabic page: ${he}`); }
  }
  // by keyboard: Tab (or Shift+Tab) reaches it, with a clear ring
  async function press(btn, keys, tab = 'Tab') {
    if (!keys) return btn.click();
    for (let i = 0; i < 14 && !(await btn.evaluate(e => e === document.activeElement)); i++) await p.keyboard.press(tab);
    if (!(await btn.evaluate(e => e === document.activeElement && getComputedStyle(e).outlineStyle !== 'none'))) fail(`keyboard: no focus ring on "${await btn.innerText()}"`);
    await p.keyboard.press('Enter');
  }

  await check('opening', 0, `${words.opening.title} ${words.opening.text}`);
  for (const [i, point] of words.points.entries()) {
    const keys = i >= n / 2, tabs = cfg.points[i].tabs;
    if (keys && i - 1 < n / 2) await p.keyboard.press('Shift+Tab');   // from the mouse to the keyboard: the ring shows from here
    await press(marks.nth(i), keys);
    if (await marks.nth(i).getAttribute('aria-pressed') !== 'true' || !(await p.locator('.xp-area').isVisible())) fail(`${point.title}: its place is not marked`);
    const labels = tabs ? point.tabs?.map(t => t.label) || [ui.before, ui.after] : [];
    for (const k of tabs ? tabs.keys() : [0]) {
      if (k) await press(p.locator('.xp-tab').nth(k), keys);
      const shots = tabs ? [tabs[k].shot].filter(Boolean) : cfg.points[i].shots, imgs = p.locator('.xp-shot img');
      await check(`${point.title}${tabs ? `, ${labels[k]}` : ''}`, i + 1, [point.title, ...labels, point.tabs?.[k].text, point.text].filter(Boolean).join(' '));
      const got = await imgs.evaluateAll(l => l.map(e => [e.src.split('/explore/')[1], e.alt].join(' ')));
      same(got.join(' | '), shots.map(s => `${s.src} ${labels[k] || point.title}`).join(' | '), `${point.title}: close-ups`);
    }
    same(await p.locator('.g-btn').innerText(), ui.more, point.title);
    await press(p.locator('.g-btn'), keys, 'Shift+Tab');
    if (await p.locator('.xp-area').isVisible()) fail(`${point.title}: the whole picture does not come back`);
    if (i < n - 1) await check(`after ${point.title}`, i + 1, `${words.opening.title} ${words.opening.text}`);
  }
  await check('ending', n, `${words.ending.found} ${words.ending.question}`);
  same(await p.locator('.g-btn').innerText(), ui.back, 'ending');
  await p.locator('.g-btn').click();
  await p.waitForURL(u => u.pathname.endsWith(`${lang === 'ar' ? '/ar' : '/challenge'}/${id}.html`)).catch(() => fail('back to the article'));
  if (await p.evaluate(() => document.documentElement.lang) !== lang) fail('back to the article in another language');
  if (errs.length) fail(`errors: ${errs.slice(0, 3).join(' | ')}`);
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  for (const id of IDS) await Promise.all(['he', 'ar'].map(lang => run(b, id, lang).catch(e => { problems.push(id); console.log(`  ✗ ${id} ${lang}: ${e.message.split('\n')[0]}`); })));
  await b.close();
  console.log(problems.length ? `FAILED (${problems.length})` : `PASSED: ${IDS.length} illustrations, Hebrew and Arabic, ${W}x${H}`);
  process.exit(problems.length ? 1 : 0);
})();
