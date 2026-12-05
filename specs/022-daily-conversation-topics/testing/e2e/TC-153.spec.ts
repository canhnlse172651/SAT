/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap3d, seedHv, village } from './helpers';

test.afterEach(closeOpened);

async function stillAndUsable(page: Page, tag: string) {
  const a = await village(page);
  await page.waitForTimeout(2000);
  const b = await village(page);
  console.log('[TC-153]', tag, 'scene', a.scene, b.scene, 'motion', a.motion, b.motion, 'plane', JSON.stringify(a.plane), JSON.stringify(b.plane));
  expect(b.scene, `${tag}: still`).toBe('still');
  expect(b.motion, `${tag}: motion = 0`).toBe(0);
  expect(a.motion, `${tag}: motion = 0 at once`).toBe(0);
  // moving parts stand at the same place after 2 s
  for (const id of ['conv2', 'conv3', 'conv4', 'conv1']) expect(b.parts?.[id], `${tag}: ${id} parts`).toEqual(a.parts?.[id]);
  expect(b.plane).toEqual(a.plane);
  // still usable: "Khách sạn" → S31
  const name = page.locator('.village-label[data-item="conv2"]');
  await name.focus();
  await page.waitForTimeout(500);
  await name.click();
  await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\/khach-san$/, { timeout: 60_000 });
  await evidence(page, 'TC-153', tag);
}

test('[022:AC-22.5] TC-153 reduced motion / a slow map: nothing moves (motion = 0), everything works', async ({ browser }) => {
  test.setTimeout(300_000);
  // reduced motion
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap3d(page);
  const v = await village(page);
  expect(v.scene, 'still (scene = still)').toBe('still');
  await stillAndUsable(page, 'reduced');
  // S26 stopped by a low frame rate
  const slow = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(slow.page);
  const cdp = await slow.page.context().newCDPSession(slow.page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  await expect.poll(async () => (await village(slow.page)).scene, { timeout: 90_000, intervals: [2000] }).toBe('still');
  await slow.page.waitForTimeout(3000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await slow.page.waitForTimeout(1000);
  await stillAndUsable(slow.page, 'slow');
});
