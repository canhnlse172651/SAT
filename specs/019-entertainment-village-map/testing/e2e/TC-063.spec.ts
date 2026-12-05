/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.1] TC-063 the HV’s 3D chibi stands on the plaza, idling', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let k = 0; k < 40 && (await zin.isEnabled()); k++) await zin.click();
  await page.waitForTimeout(800);
  const v = await village(page);
  expect(v.player.walking).toBe(false);
  const clip = { x: v.player.sx - 90, y: v.player.sy - 150, width: 180, height: 220 };
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(1000);
  const b = await page.screenshot({ clip });
  expect(a.equals(b), 'idle motion: two pictures differ').toBe(false);
  await evidence(page, 'TC-063', 1);
});
