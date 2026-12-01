import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, evidence, near, newHv, openTemple, temple, veilSpan, waitYou, watchVeil } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-4.3] TC-022 "Vào chánh điện" walks to the hall door, dims ≤ 1 s, shows "Chánh điện" with the chibi inside the door', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await page.waitForTimeout(1000);
  await watchVeil(page);
  // 1. Chọn "Vào chánh điện"
  await page.getByRole('button', { name: 'Vào chánh điện' }).click();
  // walks to the hall's door in the court first
  await waitYou(page, (s) => s.area === 'court' && near(s.you, POINTS.hallOut, 0.4), 20_000);
  await waitYou(page, (s) => s.area === 'hall' && near(s.you, POINTS.hallIn, 0.3), 10_000);
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
  await page.waitForTimeout(1200);
  const v = await veilSpan(page);
  console.log('veil', JSON.stringify(v));
  expect(v.max).toBeGreaterThan(0.3);
  expect(v.open).toBe(false);
  expect(v.span).toBeLessThanOrEqual(1000);
  const st = await temple(page);
  expect(st.you?.pose).toBe('stand');
  await evidence(page, 'TC-022', 1);
});
