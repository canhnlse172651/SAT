import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HD, POINTS, closeOpened, enterHall, evidence, near, newHv, openTemple, panelButtons, sitOn, tapWorld, temple, waitYou, veilSpan, watchVeil } from './helpers';

test.afterEach(closeOpened);

/** Expected result of step 2 (and 3, 4): stands up first, walks to the door, dims ≤ 1 s, "Sân chùa" in front of the hall's door. */
async function backInCourt(page: Page, tc: string, n: number) {
  await waitYou(page, (s) => s.you?.pose === 'run' || s.you?.pose === 'stand', 5_000);
  await waitYou(page, (s) => s.area === 'court' && near(s.you, POINTS.hallOut, 0.3), 25_000);
  await expect(page.locator('.temple-bar__area')).toHaveText('Sân chùa');
  await page.waitForTimeout(1200);
  const v = await veilSpan(page);
  console.log(`step ${n} veil`, JSON.stringify(v));
  expect(v.max).toBeGreaterThan(0.3);
  expect(v.span).toBeLessThanOrEqual(1000);
  expect((await temple(page)).you?.pose).toBe('stand');
  await evidence(page, tc, n);
}
async function tabTo(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true });
  for (let i = 0; i < 40; i++) {
    if (await b.evaluate((e) => e === document.activeElement).catch(() => false)) return;
    await page.keyboard.press('Tab');
  }
  await expect(b).toBeFocused();
}

test('[024:AC-4.4] TC-024 kneeling: 4 buttons without "Ra sân chùa"; tapping the door, "Đứng dậy" → "Ra sân chùa" (keyboard), or "Ra sân chùa" standing go back to "Sân chùa"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await enterHall(page);
  // Đang quỳ trên bồ đoàn
  await sitOn(page, 20);
  expect((await temple(page)).you?.pose).toBe('kneel');
  // 1. Đọc các nút của bảng dưới
  expect(await panelButtons(page)).toEqual(['Lạy Phật', 'Cầu nguyện', 'Cúng dường', 'Đứng dậy']);
  await expect(page.getByRole('button', { name: 'Ra sân chùa' })).toHaveCount(0);
  await evidence(page, 'TC-024', 1);
  // 2. Chạm cửa chánh điện
  await watchVeil(page);
  await tapWorld(page, { x: POINTS.hallIn.x, z: 6.6 });
  await backInCourt(page, 'TC-024', 2);
  // 3. Vào lại, ngồi lên một bồ đoàn; chỉ bàn phím: Tab tới "Đứng dậy", Enter, Tab tới "Ra sân chùa", Enter
  await enterHall(page);
  await sitOn(page, 14);
  await tabTo(page, 'Đứng dậy');
  await page.keyboard.press('Enter');
  await waitYou(page, (s) => s.you?.pose === 'stand', 10_000);
  await expect(page.getByRole('button', { name: 'Ra sân chùa' })).toBeVisible();
  await tabTo(page, 'Ra sân chùa');
  await watchVeil(page);
  await page.keyboard.press('Enter');
  await backInCourt(page, 'TC-024', 3);
  // 4. Vào lại, đứng (không ngồi), chọn "Ra sân chùa"
  await enterHall(page);
  expect((await temple(page)).you?.pose).toBe('stand');
  await watchVeil(page);
  await page.getByRole('button', { name: 'Ra sân chùa' }).click();
  await backInCourt(page, 'TC-024', 4);
});
