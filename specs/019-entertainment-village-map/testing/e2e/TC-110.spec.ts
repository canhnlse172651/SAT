/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeExtra, closeOpened, error3d, evidence, expectError3d, loseContext, newHv, paintedColours, restoreContext, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SEL = '.chibi-stage canvas';

test('[019:AC-11.10] TC-110 the lobby figure context comes back: the lobby keeps its settings; never restored → the error screen from 3 s', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await page.goto(RUNNER);
  await expect(page.locator(SEL)).toBeVisible({ timeout: 30_000 });
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 2' });
  const sound = page.getByRole('switch', { name: 'Âm thanh' });
  if ((await sound.getAttribute('aria-checked')) !== 'true') await sound.click();
  await expect(sound).toHaveAttribute('aria-checked', 'true');
  await page.waitForTimeout(1000);
  const box = (await page.locator(SEL).boundingBox())!;
  const mid = [box.x + box.width / 2, box.y + box.height * 0.45] as const;
  const colours0 = await paintedColours(page, mid[0], mid[1]);
  let colours2: number | null = null;
  let coloursLost: number | null = null;
  // 1. lose, restore after 2 s; read every 100 ms for 5 s
  await loseContext(page, SEL);
  const t0 = Date.now();
  let restored = -1;
  const s: any[] = [];
  while (Date.now() - t0 < 5000) {
    if (restored < 0 && Date.now() - t0 >= 2000) {
      await restoreContext(page);
      restored = Date.now() - t0;
    }
    if (coloursLost === null && Date.now() - t0 >= 1000) coloursLost = await paintedColours(page, mid[0], mid[1]);
    if (restored >= 0 && colours2 === null && Date.now() - t0 >= restored + 1900) {
      colours2 = await paintedColours(page, mid[0], mid[1]);
      await evidence(page, 'TC-110', 'restore-2s');
    }
    s.push({
      t: Date.now() - t0,
      err: (await error3d(page).count()) > 0,
      restoreLine: (await page.getByText('Đang tải lại hình…').count()) > 0,
      canvas: (await page.locator(SEL).count()) > 0,
    });
    await page.waitForTimeout(100);
  }
  console.log('[TC-110] samples', s.map((x) => `${x.t}:${x.err ? 'E' : ''}${x.restoreLine ? 'R' : ''}${x.canvas ? 'C' : '-'}`).join(' '));
  expect(s.some((x) => x.err), 'no error screen at any time').toBe(false);
  expect(s.some((x) => x.restoreLine), 'no "Đang tải lại hình…" on S27').toBe(false);
  await evidence(page, 'TC-110', 1);
  await expect(page.getByLabel('Cấp HSK')).toHaveValue('2');
  await expect(sound).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
  // the chibi drawn again ≤ 2 s after the restore: the figure's middle has its colours again (screenshot 1,9 s after)
  console.log('[TC-110] colours in the figure: before', colours0, 'lost', coloursLost, '1,9 s after the restore', colours2);
  expect(colours2, 'the 3D chibi drawn again ≤ 2 s after the restore').not.toBeNull();
  expect(colours2!, 'the 3D chibi drawn again ≤ 2 s after the restore').toBeGreaterThanOrEqual(Math.min(12, colours0 * 0.6));
  // 2. lose again, never restored: the error screen from 3 s (≤ 4 s)
  await loseContext(page, SEL);
  const t1 = Date.now();
  let errAt = -1;
  while (Date.now() - t1 < 5000) {
    if ((await error3d(page).count()) > 0) {
      errAt = Date.now() - t1;
      break;
    }
    await page.waitForTimeout(100);
  }
  console.log('[TC-110] never restored: error screen at', errAt, 'ms');
  expect(errAt).toBeGreaterThanOrEqual(2900);
  expect(errAt).toBeLessThanOrEqual(4000);
  await expectError3d(page);
  await expect(page.locator('.lobby.lobby--error')).toHaveCount(1);
  await evidence(page, 'TC-110', 2);
});
