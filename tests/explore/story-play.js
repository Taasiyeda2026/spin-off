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
// quizAt: turn that game's first guess into a quiz, to check the quiz itself before a game with one is converted
async function playStory(b, { id, lang, name, W, H, BASE, OUT, axeSource, fail, quizAt }) {
  console.log(`— ${id} ${lang} ${W}x${H}`);
  const load = async p => (await import(pathToFileURL(path.join(EX, p)))).default;
  const t = await load(`content/${lang}/ui.js`);
  const words = structuredClone(await load(`content/${lang}/${id}.js`)), story = await load(`stories/${id}.js`);
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  if (quizAt) {
    Object.assign(words.scenes[quizAt].find(r => r.mode === 'predict'), { mode: 'quiz', correct: 1 });
    await ctx.route(`**/content/${lang}/${id}.js`, r => r.fulfill({ contentType: 'text/javascript', body: `export default ${JSON.stringify(words)}` }));
  }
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
      if (R(document.querySelector('.g-words')).bottom > R(document.querySelector('.g-btn')).top) out.push('the words reach the buttons');
      for (const e of document.querySelectorAll('.g-card, .g-card *, .g-tiles, .g-tiles *')) {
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
  async function press(i, keys) {
    const btn = p.locator('.g-btn').nth(i);
    if (!keys) return btn.click();
    for (let n = 0; n < 12 && !(await btn.evaluate(e => e === document.activeElement)); n++) await p.keyboard.press('Tab');
    const ring = await btn.evaluate(e => e === document.activeElement && getComputedStyle(e).outlineStyle !== 'none' && parseFloat(getComputedStyle(e).outlineWidth) >= 3);
    if (!ring) fail(`keyboard: no clear focus ring on "${await btn.innerText()}"`);
    await p.keyboard.press('Enter');
  }
  const same = (got, want, where) => { const flat = s => s.replace(/\s+/g, ' ').trim(); if (flat(got) !== flat(want)) fail(`${where}: the screen says\n      ${flat(got)}\n    and the approved text is\n      ${flat(want)}`); };

  async function play(keys) {
    for (const [si, step] of Object.keys(words.scenes).entries()) {
      const segs = [];
      let lines = [];
      for (const r of words.scenes[step]) { if (r.choices) { segs.push([lines, r.choices, r]); lines = []; } else lines.push(r.text); }
      if (lines.length) segs.push([lines, [t.next], {}]);
      for (const [k, [want, choices, row]] of segs.entries()) {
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
          if (done) { same(now, choices.join('|'), where); break; }
          if (now !== t.next) { fail(`${where}: "${now}" before the whole text was shown`); break; }
          await press(0, keys); await p.waitForTimeout(100);
        }
        // the speaker's name moves to the character row
        const said = want[0].match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
        if (said) same(await p.locator('.g-name').innerText(), said[1], where);
        const first = said ? said[2] : want[0];
        same(got, [first, ...want.slice(1)].join(' '), where);
        if (step === 'space' && k === segs.length - 1) same(await p.locator('.g-source').innerText(), `${t.source}: ${story.steps.space.source}`, where);
        const hint = p.locator('.g-hint');
        if (step === 'opening') { if (await hint.isVisible()) fail('opening: no hint is needed'); }
        else if (!keys) { same(await hint.innerText(), t.hint, where); await hint.click(); if (!(await p.locator('.g-btn.is-lit').count())) fail(`${where}: the hint lights nothing`); }
        let pick = keys ? choices.length - 1 : 0;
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
        const before = await p.locator('.g-words').innerText();
        await press(pick, keys);
        await p.waitForFunction(b => !document.querySelector('.is-busy') && document.querySelector('.g-words').innerText !== b, before);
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
