// The play of a game on the new screen (engine/story.js), one language per call, used by tests/explore.browser.js.
// Article → five scenes → back to the article, twice: by mouse with the first answers, then by keyboard alone with the
// last ones and reduced motion. On every card: the words are exactly those of content/<lang>/<id>.js, nothing scrolls,
// is cut or covers the scene, targets are 44px, text is 18px (16px in the scene), axe WCAG 2 AA, no storage, no errors.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const EX = path.join(__dirname, '..', '..', 'challenge', 'explore');
const isStory = id => fs.existsSync(path.join(EX, 'stories', `${id}.js`));
const DOTS = [0, 1, 1, 2, 3];
async function playStory(b, { id, lang, name, W, H, BASE, OUT, axeSource, fail }) {
  console.log(`— ${id} ${lang} ${W}x${H}`);
  const load = async p => (await import(pathToFileURL(path.join(EX, p)))).default;
  const t = await load(`content/${lang}/ui.js`);
  const words = await load(`content/${lang}/${id}.js`), story = await load(`stories/${id}.js`);
  const { segmentsOf } = await import(pathToFileURL(path.join(EX, 'engine/story.js')));
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push(e.message));
  p.on('response', r => { if (r.status() >= 400) errs.push(`${r.status()} ${r.url()}`); });
  p.on('request', r => { if (!r.url().startsWith(BASE) && /^http/.test(r.url())) errs.push(`outside request ${r.url()}`); });
  const base = `${BASE}/challenge/${lang === 'ar' ? 'ar/' : ''}`;
  await p.goto(`${base}${id}.html?lang=${lang}`);
  const entry = p.locator('a.explore-entry');
  if ((await entry.innerText()).trim() !== t.enter) fail(`the article's button says "${await entry.innerText()}"`);
  await entry.click();
  await p.locator('.g-btn').first().waitFor();
  const kept = await p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));

  let shot = 0;
  async function check(where) {
    await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
    await p.waitForTimeout(550);   // the scene's fades end, so contrast and pictures are the final ones
    if (OUT) await p.screenshot({ path: `${OUT}/${name}-${id}-${lang}-${String(++shot).padStart(2, '0')}.png` });
    for (const m of await p.evaluate(() => {
      const out = [], R = e => e.getBoundingClientRect(), card = R(document.querySelector('.g-card')), view = R(document.querySelector('.g-view'));
      const doc = document.documentElement;
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push('the page scrolls');
      if (view.right > card.left) out.push('the card is not beside the scene');
      if (view.bottom > innerHeight || card.bottom > innerHeight) out.push('cut at the bottom');
      const btn = document.querySelector('.g-btn');
      if (btn && R(document.querySelector('.g-words')).bottom > R(btn).top) out.push('the words reach the buttons');
      for (const e of document.querySelectorAll('.g-card, .g-card *, .g-tiles, .g-tiles *')) {
        if (e.closest('.g-face')) continue;   // the round picture shows head and shoulders: cropped on purpose
        if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`cut: ${e.className || e.tagName}`);
        const box = e.closest('.g-card') ? card : view, r = R(e);
        if (r.width && (r.bottom > box.bottom + 1 || r.top < box.top - 1 || r.left < box.left - 1 || r.right > box.right + 1)) out.push(`outside its box: ${e.className || e.tagName}`);
      }
      for (const e of document.querySelectorAll('.g-app a, .g-app button')) if (R(e).width && (R(e).height < 44 || R(e).width < 44)) out.push(`small target: ${e.innerText}`);
      for (const e of document.querySelectorAll('.g-app :is(h1, p, small, strong, a, button)')) if (e.innerText && parseFloat(getComputedStyle(e).fontSize) < 18) out.push(`small text: ${e.innerText}`);
      for (const e of document.querySelectorAll('.g-view svg text')) {
        const r = R(e);
        if (parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a < 16) out.push(`small label: ${e.textContent}`);
        if (r.left < view.left || r.right > view.right || r.bottom > view.bottom) out.push(`label cut by the frame: ${e.textContent}`);
      }
      if (document.querySelector('.g-dot.is-now') !== document.querySelectorAll('.g-dot')[document.querySelectorAll('.g-dot.is-done').length]) out.push('progress dots');
      return out;
    })) fail(`${where}: ${m}`);
    if (lang === 'ar') { const he = await p.evaluate(() => (document.body.innerText + [...document.querySelectorAll('[alt], [aria-label]')].map(e => (e.alt || '') + (e.getAttribute('aria-label') || '')).join(' ')).match(/[א-ת][^\n]*/)?.[0]); if (he) fail(`${where}: Hebrew on the Arabic page: ${he}`); }
    if (axeSource) {
      await p.evaluate(axeSource);
      const v = await p.evaluate(async () => (await window.axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] })).violations.map(x => `${x.id}: ${x.nodes.map(n => n.target).join(' ')}`));
      if (v.length) fail(`${where}: axe ${v.join('; ')}`);
    }
  }
  const labels = () => p.locator('.g-btn').allInnerTexts();
  async function press(btn, keys) {
    if (typeof btn === 'number') btn = p.locator('.g-btn').nth(btn);
    if (!keys) return btn.click();
    for (let n = 0; n < 16 && !(await btn.evaluate(e => e === document.activeElement)); n++) await p.keyboard.press('Tab');
    const ring = await btn.evaluate(e => e === document.activeElement && getComputedStyle(e).outlineStyle !== 'none' && parseFloat(getComputedStyle(e).outlineWidth) >= 3);
    if (!ring) fail(`keyboard: no clear focus ring on "${await btn.getAttribute('aria-label') || await btn.innerText()}"`);
    await p.keyboard.press('Enter');
  }
  const idle = () => p.waitForFunction(() => !document.querySelector('.is-busy'));
  // a press in the scene: every wrong place first (only wrongRetry, nothing moves), then the right ones, each with its own line
  async function pressScene(tap, rows, first, where, keys) {
    const at = Object.keys(tap.at), hit = k => p.locator(`.g-hit[aria-label="${words.names[k]}"]`);
    if (await p.locator('.g-hit').count() !== at.length) fail(`${where}: ${await p.locator('.g-hit').count()} places to press, ${at.length} expected`);
    const need = tap.right ? [tap.right] : tap.order || (keys ? [...tap.all].reverse() : tap.all);
    let said = [];
    for (const [n, k] of need.entries()) {
      if (!tap.all) for (const other of at.filter(x => x !== k)) {
        if (!(await hit(other).count())) continue;
        await press(hit(other), keys);
        same(await p.locator('.g-retry').innerText(), t.wrongRetry, `${where}, wrong place`);
        if (await p.locator('.g-words h1').innerText() !== first) fail(`${where}: the question changed after a wrong press`);
        if (!n) await check(`${where}, after a wrong press`);
      }
      const last = n === need.length - 1, before = await p.locator('.g-card').innerText();
      await press(hit(k), keys);
      if (tap.go !== undefined) { same((await labels()).join('|'), rows[tap.go].choices[0], where); await press(0, keys); await p.waitForTimeout(100); }
      if (tap.say) {
        await idle();
        said = tap.go === undefined ? [...said, rows[tap.say[k]].text] : [rows[tap.say[k]].text];
        const got = await p.locator('.g-said').allInnerTexts();
        same(got.join(' '), said.slice(-got.length).join(' '), `${where}, ${k}`);
        if (!got.length) fail(`${where}: no line after pressing ${k}`);
        await check(`${where}, ${k}`);
        if (last) { same((await labels()).join('|'), t.next, where); await press(0, keys); }
      }
      if (last) await p.waitForFunction(b => !document.querySelector('.is-busy') && document.querySelector('.g-card').innerText !== b, before);
      else await idle();
    }
  }
  const same = (got, want, where) => { const flat = s => s.replace(/\s+/g, ' ').trim(); if (flat(got) !== flat(want)) fail(`${where}: the screen says\n      ${flat(got)}\n    and the approved text is\n      ${flat(want)}`); };

  async function play(keys) {
    for (const [si, step] of Object.keys(words.scenes).entries()) {
      const rows = words.scenes[step], segs = segmentsOf(rows, story.steps[step]?.beats, t.next);
      for (const [k, row] of segs.entries()) {
        const { choices, beat } = row, tap = beat?.tap;
        const want = row.lines.length ? row.lines : segs[k - 1].lines;   // buttons without a line of their own stay under the last question
        const where = `${step} ${k + 1}${keys ? ' (keyboard)' : ''}`;
        let got = '';
        if (step === 'ending') {
          await p.locator('.g-tiles').waitFor();
          await check(where);
          same(await p.evaluate(() => [...document.querySelectorAll('h1, .g-tiles p')].map(e => e.textContent).join(' ')), want.join(' '), where);
          same((await labels()).join('|'), [...choices, t.replay].join('|'), where);
          return;
        }
        for (let part = 0; part < 4; part++) {
          await check(where);
          if (await p.locator('.g-dot.is-done').count() !== DOTS[si]) fail(`${where}: wrong progress dot`);
          got += ' ' + await p.evaluate(() => [...document.querySelectorAll('.g-words h1, .g-words p')].map(e => e.textContent).join(' '));
          const now = (await labels()).join('|');
          const done = got.replace(/\s/g, '').length >= want.join('').replace(/^[^:״«"]{1,30}: (?=[״«"])/, '').replace(/\s/g, '').length - 6;
          if (done) { same(now, tap?.go === undefined ? choices.join('|') : rows[tap.go].choices[0], where); break; }
          if (now !== t.next) { fail(`${where}: "${now}" before the whole text was shown`); break; }
          await press(0, keys); await p.waitForTimeout(100);
        }
        // the speaker's name moves to the character row
        const said = want[0].match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
        if (said) same(await p.locator('.g-name').innerText(), said[1], where);
        const first = said ? said[2] : want[0];
        same(got, [first, ...want.slice(1)].join(' '), where);
        if (step === 'space' && k === segs.length - 1) same(await p.locator('.g-source').innerText(), `${t.source}: ${words.source}`, where);
        const hint = p.locator('.g-hint');
        if (step === 'opening') { if (await hint.isVisible()) fail('opening: no hint is needed'); }
        else if (!keys) { same(await hint.innerText(), t.hint, where); await hint.click(); if (!(await p.locator('.is-lit').count())) fail(`${where}: the hint lights nothing`); }
        if (tap) { await pressScene(tap, rows, first, where, keys); continue; }
        const open = [...choices.keys()].filter(i => !beat?.stay?.[i]);
        let pick = open[keys ? open.length - 1 : 0];
        const stays = async i => { await press(i, keys); await p.waitForTimeout(200); await idle(); if (await p.locator('.g-words h1').innerText() !== first) fail(`${where}: went on too early`); };
        for (const i of Object.keys(beat?.stay || {})) await stays(+i);
        for (let n = 1; n < (beat?.repeat?.length || 1); n++) await stays(0);
        if (row.mode === 'quiz') {   // every wrong answer first: only wrongRetry shows, the question stays
          for (const i of choices.keys()) {
            if (i === row.correct) continue;
            await press(i, keys);
            same(await p.locator('.g-retry').innerText(), t.wrongRetry, where);
            if (!(await p.locator('.g-btn').nth(i).isDisabled())) fail(`${where}: the wrong answer stays open`);
            if (await p.locator('.g-words h1').innerText() !== first) fail(`${where}: the question changed after a wrong answer`);
          }
          await check(`${where}, after wrong answers`);
          if (!(await p.locator('.g-btn').nth(row.correct).evaluate(e => e.classList.contains('is-answer')))) fail(`${where}: the last answer left is not marked`);
          pick = row.correct;
        }
        const before = await p.locator('.g-card').innerText();
        await press(pick, keys);
        await p.waitForFunction(b => !document.querySelector('.is-busy') && document.querySelector('.g-card').innerText !== b, before);
      }
    }
  }
  await play(false);
  await press(1, false);                       // play again
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.keyboard.press('Tab');               // from the mouse to the keyboard: the ring shows from here
  await play(true);
  if (await p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie])) !== kept) fail('the game saved something in the browser');
  same(await p.locator('.g-back').innerText(), t.back, 'top bar');
  await press(0, true);
  await p.waitForURL(u => u.pathname.endsWith(`${lang === 'ar' ? '/ar' : '/challenge'}/${id}.html`));
  if (await p.evaluate(() => document.documentElement.lang) !== lang) fail('back to the article in another language');
  if (errs.length) fail(`errors: ${errs.slice(0, 4).join(' | ')}`);
  console.log('  ✓ played twice, back at the article');
  await ctx.close();
}

module.exports = { isStory, playStory };
