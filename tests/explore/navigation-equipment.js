// "איתור ציוד": bags move during practice · the lens and crouching · what Ori needs · space cargo.
module.exports = async ({ p, tap, expectToast, next, shot, wait, stage, bridge }) => {
  // act 1: watch practice, then tap the bench end where Ori left the bag (surprise)
  await shot('02a-hall');
  await tap(p.locator('.hall-go'));
  await p.locator('.hall-hits .scene-hit').first().waitFor({ state: 'visible', timeout: 15000 });
  await shot('02b-break');
  await tap(p.locator('.hall-hits .scene-hit[data-id=n4]'));
  await expectToast(/הפתעה/, 'hall: surprise at the remembered place');
  await p.locator('.shuffle .insight').waitFor({ state: 'visible', timeout: 9000 });
  await shot('02c-coach');
  await next('02-hall');

  // act 2: a decoy, then Ori's bag standing (coat hides), then crouch
  await tap(p.locator('.row-hits .scene-hit[data-id=p1]')); await wait(500);
  await expectToast(/מחזיק מפתחות/, 'lens: green key fob is a decoy');
  await tap(p.locator('.row-hits .scene-hit[data-id=ori]')); await wait(500);
  await expectToast(/מעיל/, 'lens: the coat hides the handle');
  await shot('03a-lens');
  await tap(p.locator('.row-crouch')); await wait(500);
  await expectToast(/סרט ירוק/, 'lens: from below, the ribbon shows');
  await shot('03b-crouch');
  await next('03-lens');

  // what matters
  await stage(3, '04');

  // space: any bag, a wrong one in the zone, the empty place, then catch the floating bag
  await p.locator('.tx-console').waitFor({ state: 'visible', timeout: 9000 });
  await tap(p.locator('.cargo-hits .scene-hit[data-k="0"]'));
  await expectToast(/דומים/, 'space: all bags look the same');
  await wait(1800);
  await tap(p.locator('.cargo-hits .scene-hit[data-k="10"]')); await wait(300);
  await tap(p.locator('.cargo-hits .scene-hit[data-k="9"]'));
  await expectToast(/ריק/, 'space: the place is empty');
  await p.locator('.cargo-float:not([hidden])').waitFor({ timeout: 8000 });
  await shot('05a-console');
  await tap(p.locator('.cargo-float'));
  await p.locator('.tw-garden').first().waitFor({ state: 'visible', timeout: 12000 });
  await shot('05b-story');
  await bridge(4);
  await next('05-space');
};
