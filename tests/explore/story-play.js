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
const plain = s => s.replace(/\s+/g, ' ').trim();

// what one game shows beyond its words; called on the cards named here, in both plays (still = reduced motion)
const seen = (p, list) => p.evaluate(l => l.map(s => +getComputedStyle(document.querySelector(`.g-view ${s}`)).opacity), list).then(x => x.join());
const EXTRA = {
  // the call and the line to the Earth are there only where the scene has a connection
  async 'message-calls'(p, where, fail) {
    const want = [[/^experiment1 1/, '.line-on .line-off .map', '0,0,0'], [/^experiment1 2/, '.line-on .line-off .map', '0,1,0'], [/^experiment1 3/, '.line-on .line-off .map', '0,1,1'],
      [/^space 1/, '.link .cut .why', '1,0,0'], [/^space 2/, '.link .cut .why', '0,1,0'], [/^space 3/, '.link .cut .why', '0,1,1'], [/^space 4/, '.link .cut .why', '1,0,1'], [/^experiment2 1/, '.ok', '0'], [/^experiment2 2/, '.ok', '1']].find(([re]) => re.test(where));
    if (want) { const got = await seen(p, want[1].split(' ')); if (got !== want[2]) fail(`${where}: ${want[1]} are ${got}, expected ${want[2]}`); }
  },
  // "a little" still has no signal; the rover reaches the rock before the command
  async 'message-field'(p, where, fail) {
    const want = [[/^experiment1 [234]/, '.met', '0'], [/^experiment1 5/, '.met', '1'], [/^experiment2 2/, '.no .yes .other', '1,0,0'], [/^experiment2 [34]/, '.no .yes .other', '0,1,0'], [/^experiment2 5/, '.no .yes .other', '0,1,1'],
      [/^space 1/, '.stop .fast', '0,0'], [/^space 2/, '.stop .fast', '1,1']].find(([re]) => re.test(where));
    if (want) { const got = await seen(p, want[1].split(' ')); if (got !== want[2]) fail(`${where}: ${want[1]} are ${got}, expected ${want[2]}`); }
  },
  // the bags look the same after the training, without the mark; the ribbon shows only from below; the register's place, then the bag
  async 'navigation-equipment'(p, where, fail) {
    const want = [[/^experiment1 1/, '.nq-store .nq-mine', '1,1'], [/^experiment1 2/, '.nq-store .nq-mine', '1,0'], [/^experiment1 3/, '.nq-mine', '0'], [/^experiment1 4/, '.nq-mine', '1'],
      [/^experiment2 2/, '.nq-near-coat .nq-tip', '1,0'], [/^experiment2 3/, '.nq-near-coat .nq-tip', '0,1'], [/^space 1/, '.nq-there .nq-gap .nq-ok', '1,0,0'], [/^space 2/, '.nq-there .nq-gap .nq-ok', '0,1,0'], [/^space 3/, '.nq-ok', '1']].find(([re]) => re.test(where));
    if (want) { const got = await seen(p, want[1].split(' ')); if (got !== want[2]) fail(`${where}: ${want[1]} are ${got}, expected ${want[2]}`); }
    if (/^experiment2 1[^,]*$/.test(where) && await seen(p, ['.nq-near-key', '.nq-near-bottle', '.nq-near-coat', '.nq-tip']) !== '0,0,0,0') fail(`${where}: a bag is seen close before it was pressed`);
  },
  // the inside of a pot only after the sensor; both seedlings the same until the week passes, then B is taller and thinner
  async 'plants-greenhouse'(p, where, fail) {
    const cuts = [[/^experiment1 (1|2[^,]*$)/, '0,0,0'], [/^experiment1 2.*, a$/, null], [/^experiment1 3/, '1,1,1']].find(([re]) => re.test(where));
    if (cuts?.[1]) { const got = await seen(p, ['.pg-cut-a', '.pg-cut-b', '.pg-word']); if (got !== cuts[1]) fail(`${where}: the inside of the pots is ${got}`); }
    if (/^experiment2/.test(where)) {
      const s = await p.evaluate(() => { const b = c => document.querySelector(`.g-view ${c}`).getBoundingClientRect(), o = c => +getComputedStyle(document.querySelector(`.g-view ${c}`)).opacity; return { a: b('.pg-a').height, b: b('.pg-b').height, tall: b('.pg-tall').height, on: [o('.pg-b'), o('.pg-tall')].join(), day: document.querySelector('.pg-day').textContent }; });
      if (/^experiment2 3/.test(where) ? !(s.on === '0,1' && s.tall > s.a * 1.2 && s.day === '7') : !(s.on === '1,0' && Math.abs(s.a - s.b) < 1 && s.day === '0')) fail(`${where}: the seedlings are ${JSON.stringify(s)}`);
    }
  },
  // the light follows the lamps that were chosen; the cloud comes only after a good choice
  async 'reuse-lights'(p, where, fail) {
    if (/^experiment1 1/.test(where) && await seen(p, ['.rl-m-win', '.rl-m-mid', '.rl-m-corner', '.rl-word']) !== '0,0,0,0') fail(`${where}: a measurement before the press`);
    if (/^experiment2/.test(where)) {
      const s = await p.evaluate(() => { const o = c => +document.querySelector(`.g-view ${c}`).style.opacity; return { cloud: !o('.rl-sun'), dark: Math.max(o('.rl-dark-win'), o('.rl-dark-side')) > 0, power: document.querySelectorAll('.rl-e[fill="#ffb547"]').length }; });
      if (s.cloud !== /^experiment2 3/.test(where)) fail(`${where}: the cloud is ${s.cloud ? 'already' : 'not'} there`);
      if (/^experiment2 2/.test(where) && (s.dark || s.power > 3)) fail(`${where}: not enough light, or nothing saved: ${JSON.stringify(s)}`);
      if (/too dark$|^experiment2 3/.test(where) && !s.dark) fail(`${where}: it is not dark`);
    }
    if (/^space/.test(where)) { const mode = await p.evaluate(() => document.querySelector('.rl-tint').style.fill), warm = mode === 'rgb(255, 157, 69)'; if (warm !== /^space 2/.test(where)) fail(`${where}: the light is ${mode}`); }
  },
  // the three stations: the sun, the shade and the wind from the start, nothing that tells the answer before the measurement;
  // then the shade that moves with the time, and the range that moves it by hand
  async 'cool-comfort'(p, where, fail, still) {
    const wind = () => p.evaluate(() => ['.flag', '.branch', '.wind path', '.leaves path'].map(s => { const e = document.querySelector(`.g-view ${s}`); return e.getAttribute('d')?.slice(0, 60) + e.getAttribute('transform') + e.getAttribute('stroke-dashoffset'); }));
    const yard = () => p.evaluate(() => { const o = s => +getComputedStyle(document.querySelector(`.g-view ${s}`)).opacity, seen = s => Math.max(...[...document.querySelectorAll(`.g-view ${s}`)].map(e => +getComputedStyle(e).opacity)), v = document.querySelector('.g-view svg');
      return { therm: ['a', 'b', 'c'].map(k => o(`.therm-${k}`)), text: [...document.querySelectorAll('.g-view .th-text')].map(e => e.textContent).join(), sweat: seen('.drop'), rest: document.querySelector('.kid-b').getAttribute('transform'), cold: o('.shiver'), felt: v.felt.join(), lines: seen('.wind path'), flag: document.querySelector('.flag').getBBox().width }; });
    if (/^experiment1 1[^,]*$/.test(where)) {
      const y = await yard(), w1 = await wind();
      if (y.sweat || y.cold || !/rotate\((-?)0 /.test(y.rest)) fail(`${where}: a child reacts before anyone listened to them`);
      if (y.therm.some(Boolean) || y.text !== ',,') fail(`${where}: thermometers before the measurement`);
      if (y.flag < 70 || !y.lines) fail(`${where}: the wind at station C is not seen`);
      await p.waitForTimeout(300);
      const w2 = await wind(), moved = w1.map((x, i) => x !== w2[i]);
      if (still ? moved.some(Boolean) : !moved.every(Boolean)) fail(`${where}: wind ${still ? 'moves with reduced motion' : 'does not move'} (flag, branch, lines, leaves: ${moved})`);
      const at = await p.evaluate(() => { const x = s => { const r = [...document.querySelectorAll(`.g-view ${s}`)].map(e => e.getBoundingClientRect()); return Math.min(...r.map(b => b.left)); }; return Math.min(x('.wind path'), x('.flag'), x('.branch')) - document.querySelector('.st-c').getBoundingClientRect().left; });
      if (at < -30) fail(`${where}: a sign of wind outside station C`);
    }
    if (/^experiment1 1.*, [abc]$/.test(where) && (await yard()).therm.some(Boolean)) fail(`${where}: thermometers before the measurement`);
    if (/^experiment1 2/.test(where) && (await yard()).therm.some(Boolean)) fail(`${where}: thermometers before the choice`);
    if (/^experiment1 3/.test(where)) { const y = await yard(); if (y.text !== '24°,23°,23°' || y.therm.some(o => o < 1)) fail(`${where}: the thermometers show ${y.text}`); }
    const shadow = () => p.evaluate(() => {
      const box = s => document.querySelector(`.g-view ${s}`).getBBox(), over = (s, x, w) => { const b = box(s); return Math.max(0, Math.min(b.x + b.width, x + w) - Math.max(b.x, x)) / w; };
      return { wall: over('.sh-wall', 450, 190), tree: over('.sh-tree', 765, 190), clock: document.querySelector('.clock-t').textContent, shown: +getComputedStyle(document.querySelector('.g-view .sh')).opacity, sun: document.querySelector('.sun-g').getAttribute('transform'), ghost: document.querySelector('.ghost').getAttribute('opacity') };
    });
    const morning = s => s.clock === '9:00' && s.wall > .9 && s.tree < .3, noon = s => s.clock === '12:00' && s.wall < .2 && s.tree > .9;
    if (/^experiment2 1[^,]*$/.test(where) && !morning(await shadow())) fail(`${where}: at 9:00 the shade is not on the middle bench: ${JSON.stringify(await shadow())}`);
    if (/^experiment2 2/.test(where)) { const s = await shadow(); if (s.clock !== '12:00' || s.shown) fail(`${where}: the shadows tell the answer of the guess`); }
    if (/^experiment2 3[^,]*$/.test(where)) { const s = await shadow(); if (!noon(s) || s.shown !== 1 || s.ghost === '0') fail(`${where}: at 12:00 the shade is not on the bench by the tree: ${JSON.stringify(s)}`); }
    if (/^experiment2 4/.test(where)) {
      const r = p.locator('.g-time input'), seen = [await shadow()];
      await r.focus();
      await p.keyboard.press('Home'); seen.push(await shadow());
      for (let i = 0; i < 30; i++) await p.keyboard.press('ArrowRight');
      seen.push(await shadow());
      if (!noon(seen[0]) || !morning(seen[1]) || new Set(seen.map(s => s.clock)).size !== 3 || new Set(seen.map(s => s.sun)).size !== 3 || new Set(seen.map(s => s.wall)).size !== 3) fail(`${where}: the range does not move the clock, the sun and the shade together: ${JSON.stringify(seen)}`);
      if (await r.getAttribute('aria-valuetext') !== seen[2].clock) fail(`${where}: the range does not say the time`);
      await p.keyboard.press('End');
    }
  },
  // the four cameras stand on the banks, not in the water
  async 'inspect-bridge'(p, where, fail) {
    if (!/^experiment2 1[^,]*$/.test(where)) return;
    const { p1, p2, p3, p4 } = (await import(pathToFileURL(path.join(EX, 'art/inspect-bridge.js')))).POINT_AT;
    if (!(p1[0] <= 120 && p1[1] <= 380 && p2[0] <= 80 && p2[1] >= 390 && p2[1] <= 440 && p3[0] >= 920 && p3[1] >= 390 && p3[1] <= 440 && p4[0] >= 880 && p4[1] <= 380)) fail('a camera is not on dry ground on the banks');
  }
};
async function playStory(b, { id, lang, name, W, H, BASE, OUT, axeSource, fail }) {
  console.log(`— ${id} ${lang} ${W}x${H}`);
  const load = async p => (await import(pathToFileURL(path.join(EX, p)))).default;
  const t = await load(`content/${lang}/ui.js`);
  const words = await load(`content/${lang}/${id}.js`), story = await load(`stories/${id}.js`);
  const { segmentsOf, pagesOf, piece, sentences, FOUND } = await import(pathToFileURL(path.join(EX, 'engine/story.js')));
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

  let shot = 0, still = false;
  async function check(where) {
    await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
    await p.waitForTimeout(still ? 60 : 550);   // the scene's fades end, so contrast and pictures are the final ones
    if (OUT) await p.screenshot({ path: `${OUT}/${name}-${id}-${lang}-${String(++shot).padStart(2, '0')}.png` });
    for (const m of await p.evaluate(() => {
      const out = [], R = e => e.getBoundingClientRect(), card = R(document.querySelector('.g-card')), view = R(document.querySelector('.g-view'));
      const doc = document.documentElement;
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push('the page scrolls');
      if (view.right > card.left && !document.querySelector('.is-ending')) out.push('the card is not beside the scene');   // the ending lies over the whole room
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
    // numbers are isolated, and the bold line is one or two short sentences; "what did we find out?" stands alone
    const text = await p.evaluate(() => {
      const out = [], w = document.createTreeWalker(document.querySelector('.g-app'), NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const e = w.currentNode.parentElement; if (/\d/.test(w.currentNode.data) && !e.closest('svg, bdi, .g-time')) out.push(`number without isolation: ${w.currentNode.data}`); }
      for (const b of document.querySelectorAll('bdi')) if (getComputedStyle(b).unicodeBidi !== 'isolate' || !/^\d/.test(b.textContent)) out.push(`number: ${b.textContent}`);
      const h1 = document.querySelector('h1'), lines = Math.round(h1.offsetHeight / parseFloat(getComputedStyle(h1).lineHeight));
      return { out, head: h1.textContent, lines, regular: h1.className === 'is-text' };
    });
    text.out.forEach(m => fail(`${where}: ${m}`));
    if (!text.regular && text.lines > 4) fail(`${where}: the bold line has ${text.lines} lines`);
    if (sentences(text.head).length > 2 || (sentences(text.head).length > 1 && sentences(text.head).some(x => FOUND.test(x)))) fail(`${where}: too much in the bold line: ${text.head}`);
    await EXTRA[id]?.(p, where, fail, still);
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
  const asked = () => p.evaluate(() => [...document.querySelectorAll('.g-words h1, .g-words p:not(.g-said, .g-retry)')].map(e => e.textContent).join(' '));
  const idle = () => p.waitForFunction(() => !document.querySelector('.is-busy'));
  // a press in the scene: every wrong place first (only wrongRetry, nothing moves), then the right ones, each with its own line
  async function pressScene(tap, rows, first, where, keys) {
    const at = Object.keys(tap.at), hit = k => p.locator(`.g-hit[aria-label="${tap.names === undefined ? words.names[k] : rows[tap.names].choices[at.indexOf(k)]}"]`);
    if (await p.locator('.g-hit').count() !== at.length) fail(`${where}: ${await p.locator('.g-hit').count()} places to press, ${at.length} expected`);
    const blocked = await p.evaluate(() => [...document.querySelectorAll('.g-hit')].filter(b => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== b; }).map(b => b.ariaLabel));
    if (blocked.length) fail(`${where}: covered places: ${blocked}`);
    const need = tap.right ? [tap.right] : tap.order || (keys ? [...tap.all].reverse() : tap.all);
    let said = [];
    for (const [n, k] of need.entries()) {
      if (!tap.all) for (const other of at.filter(x => x !== k)) {
        if (!(await hit(other).count())) continue;
        await press(hit(other), keys);
        same(await p.locator('.g-retry').innerText(), t.wrongRetry, `${where}, wrong place`);
        if (plain(await asked()) !== first) fail(`${where}: the question changed after a wrong press`);
        if (!n) await check(`${where}, after a wrong press`);
      }
      const last = n === need.length - 1, before = await p.locator('.g-card').innerText();
      await press(hit(k), keys);
      if (tap.go !== undefined) { same((await labels()).join('|'), rows[tap.go].choices[0], where); await press(0, keys); await p.waitForTimeout(100); }
      if (tap.say) {
        await idle();
        said = tap.go === undefined ? [...said, piece(rows, tap.say[k])] : [piece(rows, tap.say[k])];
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
  const leaves = async (i, keys) => { const before = await p.locator('.g-card').innerText(); await press(i, keys); await p.waitForFunction(b => !document.querySelector('.is-busy') && !document.querySelector('.g-buttons [aria-pressed]') && document.querySelector('.g-card').innerText !== b, before); };
  const on = i => p.locator('.g-btn').nth(i).getAttribute('aria-pressed');
  // a message made of parts: every part on (too long), back under the limit, then the parts it needs
  async function pressBuild({ choices, beat: { build } }, rows, first, where, keys) {
    const count = list => list.map(i => choices[i]).join(' ').split(/\s+/).length, extra = [...choices.keys()].filter(i => !build.need.includes(i));
    const chosen = [];
    for (const i of [...extra, build.need[0]]) {
      await press(i, keys); chosen.push(i);
      if (await on(i) !== 'true') fail(`${where}: "${choices[i]}" is not marked`);
      const over = count(chosen) > build.max;
      same(await asked(), over ? rows[build.long].text : first, `${where}, ${count(chosen)} words`);
      if (over || i === extra.at(-1)) await check(`${where}, ${count(chosen)} words`);
    }
    if (count(chosen) <= build.max) fail(`${where}: the long message was not tried`);
    if (build.need.length && count([...chosen, build.need[1]]) > build.max) { await press(build.need[1], keys); chosen.push(build.need[1]); same(await asked(), rows[build.long].text, `${where}, all the parts`); await check(`${where}, all the parts`); }
    await press(build.need[1], keys);
    for (const i of extra.slice(1)) { await press(i, keys); if (await on(i) !== 'false') fail(`${where}: "${choices[i]}" stays marked`); }
    await press(extra[0], keys);
    same(await asked(), first, `${where}, short again`);
    await leaves(build.need[1], keys);
  }
  // one button from each row: every wrong pair says wrongRetry and stays, then the right pair
  async function pressPair({ choices, beat: { pair } }, rows, first, where, keys) {
    const [a, b] = pair.rows.map(r => rows[r]), at = b.choices.map((_, j) => a.choices.length + j);
    for (const i of a.choices.keys()) for (const j of b.choices.keys()) {
      if (i === a.correct && j === b.correct) continue;
      // never through the right pair on the way: the wrong one of the two is pressed first
      for (const x of i !== a.correct ? [i, at[j]] : [at[j], i]) await press(x, keys);
      same(await p.locator('.g-retry').innerText(), t.wrongRetry, `${where}, ${choices[i]} + ${choices[at[j]]}`);
      if (plain(await asked()) !== first) fail(`${where}: the question changed after a wrong pair`);
      if (await p.locator('.g-btn[aria-pressed=true]').count() !== 2) fail(`${where}: one button from each row expected`);
      await check(`${where}, wrong pair`);
    }
    if (await on(a.correct) !== 'true') await press(a.correct, keys);
    if (await p.locator('.g-pair').count()) await leaves(at[b.correct], keys);
  }
  // two rows of lamps with more than one good pair: every pair that does not go on is tried, then one that does
  async function pressJudged({ choices, beat: { pair } }, rows, first, where, keys) {
    const [a, b] = pair.rows.map(r => rows[r].choices.length), all = [...Array(a).keys()].flatMap(i => [...Array(b).keys()].map(j => [i, j]));
    const stay = all.filter(x => pair.judge(x) !== 'ok'), good = all.filter(x => pair.judge(x) === 'ok'), now = [null, null];
    if (!['bad', ''].every(v => stay.some(x => pair.judge(x) === v)) || good.length < 2) fail(`${where}: the pairs do not cover every answer`);
    same((await p.locator('.g-pair > span').allInnerTexts()).join('|'), pair.rows.map(r => rows[r].label).join('|'), where);
    const move = async (n, i) => { if (now[n] !== i) { await press(n ? a + i : i, keys); now[n] = i; } };
    const passes = x => !x.includes(null) && pair.judge(x) === 'ok';
    for (const x of stay) {
      const n = passes([x[0], now[1]]) ? 1 : 0;   // never through a good pair on the way
      await move(n, x[n]); await move(1 - n, x[1 - n]);
      const bad = pair.judge(x) === 'bad', at = `${where}, ${choices[x[0]]} + ${choices[a + x[1]]}`;
      same(await p.locator('.g-retry').innerText(), bad ? rows[pair.bad].text : '', at);
      if (plain(await asked()) !== first || await p.locator('.g-btn[aria-pressed=true]').count() !== 2) fail(`${at}: the choice is not open any more`);
      await check(`${at}${bad ? ', too dark' : ''}`);
    }
    const x = good.at(keys ? -1 : 0);
    if (passes([x[0], now[1]])) { if (now[0] !== x[0]) return leaves(x[0], keys); }
    await move(0, x[0]);
    await leaves(a + x[1], keys);
  }
  const same = (got, want, where) => { const flat = s => s.replace(/\s+/g, ' ').trim(); if (flat(got) !== flat(want)) fail(`${where}: the screen says\n      ${flat(got)}\n    and the approved text is\n      ${flat(want)}`); };

  async function play(keys) {
    for (const [si, step] of Object.keys(words.scenes).entries()) {
      const rows = words.scenes[step], segs = segmentsOf(rows, story.steps[step]?.beats, t.next);
      for (const [k, row] of segs.entries()) {
        const { choices, beat } = row, tap = beat?.tap;
        const want = row.lines.length ? row.lines : segs[k - 1].lines;   // buttons without a line of their own stay under the last question
        const where = `${step} ${k + 1}${keys ? ' (keyboard)' : ''}`;
        if (step === 'ending') {
          await p.locator('.g-tiles').waitFor();
          await check(where);
          same(await p.evaluate(() => [...document.querySelectorAll('h1, .g-tiles p')].map(e => e.textContent).join(' ')), want.join(' '), where);
          same((await labels()).join('|'), [...choices, t.replay].join('|'), where);
          return;
        }
        // the speaker's name moves to the character row
        const said = want[0].match(/^([^:״«"]{1,30}): ([״«"].*)$/s);
        const pages = row.lines.length ? pagesOf(row) : [pagesOf(segs[k - 1]).at(-1)];   // what is left on the card
        if (said) pages[0][0] = said[2];
        for (const [n, page] of pages.entries()) {   // the same screens in both languages (explore-budget.mjs compares their number)
          const last = n === pages.length - 1, spot = pages.length > 1 ? `${where}, screen ${n + 1}` : where;
          await check(spot);
          if (await p.locator('.g-dot.is-done').count() !== DOTS[si]) fail(`${spot}: wrong progress dot`);
          same(await asked(), page.join(' '), spot);
          same((await labels()).join('|'), !last ? t.next : tap ? (tap.go === undefined ? '' : rows[tap.go].choices[0]) : choices.join('|'), spot);
          if (!last) { await press(0, keys); await p.waitForTimeout(100); }
        }
        if (said) same(await p.locator('.g-name').innerText(), said[1], where);
        const first = plain(pages.at(-1).join(' '));
        if (step === 'space' && k === segs.length - 1) {
          same(await p.locator('.g-source').innerText(), `${t.source}: ${words.source}`, where);
          if (story.source && await p.locator('.g-source a').getAttribute('href') !== story.source) fail(`${where}: the source is not linked`);
        }
        const hint = p.locator('.g-hint');
        if (step === 'opening') { if (await hint.isVisible()) fail('opening: no hint is needed'); }
        else if (!keys) { same(await hint.innerText(), t.hint, where); await hint.click(); if (!(await p.locator('.is-lit').count())) fail(`${where}: the hint lights nothing`); }
        if (beat?.drag) {   // the line moves the picture, by mouse or by the arrow keys
          const r = p.locator('.g-range'), cut = () => p.evaluate(() => document.querySelector('.g-view svg').innerHTML.match(/class="cut" x="([\d.]+)/)?.[1]), before = await cut();
          if (await r.getAttribute('aria-label') !== words.names.line) fail(`${where}: the line has no name`);
          if (keys) { await r.focus(); for (let i = 0; i < 20; i++) await p.keyboard.press('ArrowRight'); }
          else { const b = await r.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + 200); await p.mouse.down(); await p.mouse.move(b.x + b.width * .8, b.y + 200, { steps: 5 }); await p.mouse.up(); }
          if (await cut() === before) fail(`${where}: the line does not move`);
          await check(`${where}, line moved`);
        }
        if (beat?.each) {   // each button once, in any order; its own line, and only then on
          const { need = choices.length, say } = beat.each, order = keys ? [...choices.keys()].reverse() : [...choices.keys()], said = [];
          let before;
          for (let n = 1; n <= need; n++) {
            const i = order[n - 1], ref = say?.(i, n);
            before = await p.locator('.g-card').innerText();
            await press(i, keys);
            if (n === need && ref === undefined) break;
            await idle();
            if (ref !== undefined) said.push(piece(rows, ref));
            same((await p.locator('.g-said').allInnerTexts()).join(' '), said.join(' '), `${where}, ${choices[i]}`);
            if (plain(await asked()) !== first) fail(`${where}: went on too early`);
            if (n < need && !(await p.locator('.g-btn').nth(i).isDisabled())) fail(`${where}: "${choices[i]}" can be pressed again`);
            await check(`${where}, ${choices[i]}`);
            if (n === need) { same((await labels()).join('|'), t.next, where); await press(0, keys); }
          }
          await p.waitForFunction(b => !document.querySelector('.is-busy') && document.querySelector('.g-card').innerText !== b, before);
          continue;
        }
        if (tap) { await pressScene(tap, rows, first, where, keys); continue; }
        if (beat?.pair?.judge) { await pressJudged(row, rows, first, where, keys); continue; }
        if (beat?.build || beat?.pair) { await (beat.build ? pressBuild : pressPair)(row, rows, first, where, keys); continue; }
        const open = [...choices.keys()].filter(i => !beat?.stay?.[i]);
        let pick = open[keys ? open.length - 1 : 0];
        const stays = async i => { await press(i, keys); await p.waitForTimeout(200); await idle(); if (plain(await asked()) !== first) fail(`${where}: went on too early`); };
        for (const i of Object.keys(beat?.stay || {})) await stays(+i);
        for (let n = 1; n < (beat?.repeat?.length || 1); n++) await stays(0);
        if (row.mode === 'quiz') {   // every wrong answer first: only wrongRetry shows, the question stays
          for (const i of choices.keys()) {
            if (i === row.correct) continue;
            await press(i, keys);
            same(await p.locator('.g-retry').innerText(), t.wrongRetry, where);
            if (!(await p.locator('.g-btn').nth(i).isDisabled())) fail(`${where}: the wrong answer stays open`);
            if (plain(await asked()) !== first) fail(`${where}: the question changed after a wrong answer`);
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
  still = true;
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
