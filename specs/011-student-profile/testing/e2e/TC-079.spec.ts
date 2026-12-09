// Two HVs saving the same figure with different garment colours look exactly alike on S10 and S09, in the Store's item colours.
import { expect, test } from '@playwright/test';
import { judged } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { area, areaImg, body, drawn, fig, k12, saveFigure, stageCodes } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.23] TC-079 same figure, different garment colours sent: identical everywhere, item colours fixed', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE, reducedMotion: true });
  const hv2 = await newHv(browser, { viewport: PHONE, reducedMotion: true });
  const cls = await k12(browser, 'TC-079', [hv1.id, hv2.id]);
  for (const hv of [hv1, hv2]) await own(hv.page, ['top:hoodie', 'bottom:flare']);
  await saveFigure(hv1.page, body('female', { top: 'hoodie', bottom: 'flare', topColor: 'pink', bottomColor: 'white' }));
  await saveFigure(hv2.page, body('female', { top: 'hoodie', bottom: 'flare', topColor: 'blue', bottomColor: 'black' }));
  // 1. S10 of both (still)
  const shots: Buffer[] = [];
  const alts: string[] = [];
  const codes: string[] = [];
  for (const [k, hv] of [hv1, hv2].entries()) {
    await hv.page.goto(S10);
    await drawn(area(hv.page));
    await expect(area(hv.page)).toHaveAttribute('data-animate', 'false');
    await hv.page.mouse.move(1, 1);
    await hv.page.waitForTimeout(1000);
    shots.push(await areaImg(hv.page).screenshot());
    alts.push((await fig(area(hv.page)))!);
    codes.push((await area(hv.page).getAttribute('data-figure-code'))!);
    await evidence(hv.page, 'TC-079', `1-hv${k + 1}`);
  }
  expect(alts[0]).toBe(alts[1]);
  expect(alts[0]).not.toMatch(/Áo hoodie màu|Váy xòe màu/);
  expect(codes[0], 'same figure code').toBe(codes[1]);
  expect(Buffer.compare(shots[0]!, shots[1]!), 'S10 pictures identical').toBe(0);
  // 2. hv1's S09: the two figures
  const s09 = (await stageCodes(hv1.page, cls.id)).filter((c) => c !== '-');
  console.log('[TC-079] S09 codes', s09);
  expect(s09).toHaveLength(2);
  expect(s09[0]).toBe(s09[1]);
  await hv1.page.waitForTimeout(2000);
  await evidence(hv1.page, 'TC-079', 2);
  // 3. S24: Áo hoodie and Váy xòe on the shelf
  await hv1.page.goto('/tu-hoc/cua-hang');
  await expect(hv1.page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const group = (g: string) => hv1.page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: g }).click();
  await group('Áo');
  await hv1.page.waitForTimeout(1000);
  await evidence(hv1.page, 'TC-079', '3-ao');
  await group('Quần / Váy');
  await hv1.page.waitForTimeout(1000);
  await evidence(hv1.page, 'TC-079', '3-vay');
  // QA look at TC-079-1-hv1 / -3-ao / -3-vay (2026-12-09): the hoodie and the flared skirt on the figure have the Store pictures' colours.
  judged('TC-079', { 'hoodie and skirt colours = Store pictures': true });
});
