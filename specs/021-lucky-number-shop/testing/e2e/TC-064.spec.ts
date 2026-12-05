import { expect, test } from '@playwright/test';
import { S28, closeOpened, evidence, newHv, openLucky, rulesBox, sameHvOtherDevice, specRules, waitLoaded } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-14.1] TC-064 "Cách chơi" opens by itself the first time only (any device)', async ({ browser }) => {
  test.setTimeout(90_000);
  const rules = specRules();
  expect(rules).toHaveLength(5);
  const a = await newHv(browser);
  await openLucky(a.page, { keepRules: true });
  const box = rulesBox(a.page);
  await expect(box).toBeVisible();
  await expect(box.locator('li')).toHaveText(rules);
  await expect(box.getByRole('button', { name: 'Tôi đã hiểu' })).toBeVisible();
  await evidence(a.page, 'TC-064');
  await box.getByRole('button', { name: 'Tôi đã hiểu' }).click();
  await a.page.reload();
  await waitLoaded(a.page);
  await a.page.waitForTimeout(1500);
  await expect(rulesBox(a.page)).toHaveCount(0);
  const b = await sameHvOtherDevice(browser, a.ctx);
  await b.page.goto(S28);
  await waitLoaded(b.page);
  await b.page.waitForTimeout(1500);
  await expect(rulesBox(b.page)).toHaveCount(0);
});
