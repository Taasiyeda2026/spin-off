// "מוצאים נזילה": compare the painted path at two times · soil lab · decision · space console (dials).
module.exports = async ({ p, tap, tapXY, tapAt, expectToast, next, shot, wait }) => {
  // act 1: slide both ways, guess, probe the three dark areas
  await p.locator('.cmp-range').fill('3'); await p.locator('.cmp-range').fill('97');
  await tap(p.locator('.cmp-ask .btn').first()); await wait(900);
  await shot('02a-probe');
  for (const [x, y] of [[.59, .675], [.47, .82], [.43, .46]]) { await tapAt('.cmp-view', x, y); await wait(400); }
  await next('02-compare');

  // act 2: soil lab, Sahar's guess first (surprise), then a leak higher up
  const soilTap = async (x, y) => { const [sx, sy] = await p.evaluate(([x, y]) => { const s = document.querySelector('.soil-view svg'); s.scrollIntoView({ block: 'center' }); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]); await tapXY(sx, sy); };
  await soilTap(880, 400); await wait(4200);
  await expectToast(/הפתעה/, 'soil: surprise after Sahar\'s guess');
  await shot('03a-soil-surprise');
  await soilTap(200, 300); await wait(5500);
  await next('03-soil');

  // what matters
  await tap(p.locator('.trade-btn').first()); await wait(2200); await shot('04a-close');
  await tap(p.locator('.trade-btn').nth(1)); await wait(2200);
  await next('04-decision');

  // space: a normal dial first, then the falling one, then the bridge
  await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
  await tap(p.locator('.gauge[data-id=temp]'));
  await expectToast(/תקין/, 'space: normal dial');
  await p.locator('.gauge[data-id=air].is-low').waitFor({ timeout: 15000 });
  await shot('05a-console');
  await tap(p.locator('.gauge[data-id=air]'));
  await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 12000 });
  await shot('05b-story');
  for (let i = 0; i < 2; i++) { await tap(p.locator('.tw-garden:not(.is-linked)').first()); await wait(700); }
  await next('05-space');
};
