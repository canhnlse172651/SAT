/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { PHONE, RUNNER, api, closeExtra, closeOpened, evidence, newHv, setBalance } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-8.2] TC-033 the lobby draws the HV\'s own 3D chibi as worn, standing with an idle motion', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // precondition: the HV owns a cap (017) and wears it (011)
  await setBalance(page, 1000);
  const cat = await api(page, 'GET', '/api/store');
  const cap = cat.items.find((i: any) => i.id === 'hat:cap');
  await api(page, 'POST', '/api/store/purchases', { itemId: 'hat:cap', price: cap.price, requestId: crypto.randomUUID() });
  const worn = { ...STARTER_FIGURES.male, hat: 'cap' };
  await api(page, 'PUT', '/api/me/figure', worn);
  // 1. the lobby
  await page.goto(RUNNER);
  const stage = page.locator('.lobby__chibi');
  await expect(stage).toBeVisible({ timeout: 30_000 });
  await expect(stage.locator('canvas')).toBeVisible({ timeout: 30_000 });
  const img = page.locator('.lobby [role="img"]').first();
  // the figure description of the worn figure: base Nam, the cap
  await expect(img).toHaveAttribute('aria-label', /Nhân vật: Nam/);
  await expect(img).toHaveAttribute('aria-label', /Nón: Mũ lưỡi trai/);
  console.log('[TC-033] figure', await img.getAttribute('aria-label'));
  await page.waitForTimeout(1500);
  const box = (await stage.boundingBox())!;
  const a = await page.screenshot({ clip: box });
  await page.waitForTimeout(1000);
  const b = await page.screenshot({ clip: box });
  await evidence(page, 'TC-033', 1);
  expect(a.equals(b), 'two pictures 1 s apart differ (idle motion)').toBe(false);
});
