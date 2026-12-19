// "שתייה בטיול": touch then measure · a fair comparison of each thing · backpack decision · space orbit.
module.exports = async ({ p, tap, expectToast, next, shot, wait, stage, bridge }) => {
  // act 1: touch both, the hot rock, touch a bottle again (surprise), measure
  await tap(p.locator('.rest-hits .scene-hit[data-k=a]')); await wait(300);
  await tap(p.locator('.rest-hits .scene-hit[data-k=b]')); await wait(2100);
  await shot('02a-feel');
  await tap(p.locator('.rest-hits .scene-hit[data-k=rock]')); await wait(400);
  await tap(p.locator('.rest-hits .scene-hit[data-k=a]'));
  await expectToast(/הפתעה/, 'touch: both feel cool after the hot rock');
  await p.locator('.rest-measure:not([hidden])').waitFor({ timeout: 5000 });
  await tap(p.locator('.rest-measure'));
  await next('02-touch');

  // act 2: a guess, the first walk (3 differences), then a fair test of each thing in turn
  await tap(p.locator('.predict-opt[data-v=place]')); await wait(300);
  await tap(p.locator('.ft-walk')); await wait(4200);
  await shot('03a-first');
  await tap(p.locator('.ft-a .ft-chip[data-f=color]')); await tap(p.locator('.ft-a .ft-chip[data-f=water]')); await wait(200);
  await tap(p.locator('.ft-walk')); await wait(3200);
  await expectToast(/רק המקום/, 'fairtest: a fair comparison of the place');
  await tap(p.locator('.ft-a .ft-chip[data-f=place]')); await tap(p.locator('.ft-a .ft-chip[data-f=color]')); await wait(200);
  await tap(p.locator('.ft-walk')); await wait(3200);
  await expectToast(/רק הצבע/, 'fairtest: a fair comparison of the colour');
  await tap(p.locator('.ft-a .ft-chip[data-f=color]')); await tap(p.locator('.ft-a .ft-chip[data-f=water]')); await wait(200);
  await tap(p.locator('.ft-walk')); await wait(3200);
  await expectToast(/רק כמות/, 'fairtest: a fair comparison of the water');
  await p.locator('.ft-row').first().waitFor({ timeout: 6000 });
  await next('03-fair');

  // what matters
  await stage(3, '04');

  // space: measure both faces in the sun, then orbit into Earth's shadow
  await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
  await tap(p.locator('.of-face[data-k=sun]')); await wait(300);
  await tap(p.locator('.of-face[data-k=shade]'));
  await p.locator('.of-go:not([hidden])').waitFor({ timeout: 5000 });
  await shot('05a-console');
  for (let i = 0; i < 2; i++) { await tap(p.locator('.of-go')); await wait(1100); }
  await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 12000 });
  await shot('05b-story');
  await bridge(4);
  await next('05-space');
};
