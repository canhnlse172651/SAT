/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.2] TC-050 keyboard focus on a building off-screen brings it into view', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let k = 0; k < 40 && (await zin.isEnabled()); k++) await zin.click();
  await page.waitForTimeout(600);
  const b0 = (await label(page, 'soon3').boundingBox())!;
  const vp = page.viewportSize()!;
  console.log('[TC-050] soon3 before', JSON.stringify(b0));
  await label(page, 'soon2').focus();
  await page.keyboard.press('ArrowRight');
  await expect(label(page, 'soon3')).toBeFocused();
  await expect.poll(async () => (await village(page)).highlight).toBe('soon3');
  await page.waitForTimeout(1200);
  const v = await village(page);
  const d = v.doors.soon3 as number[];
  const b = (await label(page, 'soon3').boundingBox())!;
  console.log('[TC-050] soon3 after', JSON.stringify(b), 'door', d);
  for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y + b.height], [d[2], d[3]]]) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(vp.width);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(vp.height);
  }
});
