// "מוצאים נזילה": compare the painted path at two times · soil lab · decision · space console (dials).
module.exports = async ({ p, tap, tapXY, tapAt, expectToast, next, shot, wait, stage, bridge }) => {
  // act 1: slide both ways, guess, probe the three dark areas
  await p.locator('.cmp-range').fill('3'); await p.locator('.cmp-range').fill('97');
  await tap(p.locator('.cmp-ask .btn').first()); await wait(900);
  await shot('02a-probe');
  for (const [x, y] of [[.59, .675], [.47, .82], [.43, .46]]) { await tapAt('.cmp-view', x, y); await wait(400); }
  // compare again inside the yellow outline, then say what you saw: a wrong look first (it must say why)
  await wait(1300);
  await p.locator('.cmp-range').fill('3'); await p.locator('.cmp-range').fill('97');
  await p.locator('.cmp-ask .btn').first().waitFor({ state: 'visible', timeout: 5000 });
  await shot('02b-judge');
  await tap(p.locator('.cmp-ask .btn').first());
  await expectToast(/הקו הצהוב/, 'compare: "grew" says why');
  await tap(p.locator('.cmp-ask .btn').nth(1));
  await next('02-compare');

  // act 2: soil lab, Sahar's guess first (it makes the stain), then two far leaks make the same stain
  const soilTap = async (x, y) => { const [sx, sy] = await p.evaluate(([x, y]) => { const s = document.querySelector('.soil-view svg'); s.scrollIntoView({ block: 'center' }); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]); await tapXY(sx, sy); };
  await soilTap(880, 400); await wait(3600);
  await expectToast(/אולי מים/, 'soil: Sahar\'s leak makes the stain');
  await wait(1800); await shot('03a-soil-sahar');
  await soilTap(200, 300); await wait(5200);
  await expectToast(/אותו כתם/, 'soil: a far leak makes the same stain');
  await soilTap(820, 400); await wait(400);
  await expectToast(/קרוב מדי/, 'soil: a place already tried is refused');
  await soilTap(600, 400); await wait(5500);
  await next('03-soil');

  // what matters
  await stage(3, '04');

  // space: a normal dial first, then the falling one, then the bridge
  await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
  await tap(p.locator('.gauge[data-id=temp]'));
  await expectToast(/תקין/, 'space: normal dial');
  await p.locator('.gauge[data-id=air].is-low').waitFor({ timeout: 15000 });
  await shot('05a-console');
  await tap(p.locator('.gauge[data-id=air]'));
  await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 12000 });
  const spaceStory = await p.locator('.tx-true p').innerText();
  if (!(/ב־2019/.test(spaceStory) && /באוקטובר 2020/.test(spaceStory) && /טמפרטורה/.test(spaceStory) && /קצב הדליפה/.test(spaceStory))) throw new Error('space story: factual explanation is incomplete');
  console.log('  ✓ space story: dates, leak location and temperature explanation');
  await shot('05b-story');
  await bridge(4);
  await next('05-space');
};
