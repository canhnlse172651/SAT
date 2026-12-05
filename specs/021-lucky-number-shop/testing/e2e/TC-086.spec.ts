import { expect, test } from '@playwright/test';
import { api, balanceOf, buyButton, cell, closeOpened, confirmBox, evidence, newHv, openLucky, openMap, selectBar, setVnTime, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.6] TC-086 a purchase completes "Mua số may mắn": the 023 notice at the top of S28, no focus taken, once only', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await setVnTime(page, '15:00:00');
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic', 'lucky', 'run-1'], boxSeen: true });
  await openLucky(page);
  // 1. 八 → "Mua" → "Xác nhận mua"
  await cell(page, 8).click();
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toContainText('Đã mua 1 số');
  const notice = page.locator('.mission-notice');
  await expect(notice.locator('.mission-notice__text')).toHaveText('Hoàn thành nhiệm vụ "Mua số may mắn"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu.');
  await expect(notice.getByRole('button', { name: 'Đóng' })).toBeVisible();
  const n = (await notice.boundingBox())!;
  const bar = (await selectBar(page).boundingBox())!;
  expect(n.y, 'at the top edge').toBeLessThan(120);
  const overlapY = Math.max(0, Math.min(n.y + n.height, bar.y + bar.height) - Math.max(n.y, bar.y));
  expect(overlapY, 'the notice does not cover the selection bar').toBe(0);
  await evidence(page, 'TC-086', 'notice');
  // 2. 九 right away; the focus is not on the notice
  const t0 = Date.now();
  await cell(page, 9).click();
  await expect(cell(page, 9)).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => !!document.activeElement?.closest('.mission-notice'))).toBe(false);
  // it hides by itself after ≈ 6 s
  await expect(notice).toHaveCount(0, { timeout: 10_000 });
  const hidden = Date.now() - t0;
  console.log('notice gone after', hidden, 'ms (since the click on 九)');
  // 3. buy 九: no second notice
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toContainText('Đã mua 1 số');
  await page.waitForTimeout(1500);
  await expect(page.locator('.mission-notice')).toHaveCount(0);
  // 4. the mission
  const today = await api(page, 'GET', '/api/missions/today');
  expect(today.missions[1]).toMatchObject({ id: 'lucky', progress: 1, target: 1, state: 'done' });
  // 5. S26 → "Nhiệm vụ"
  const bal = await balanceOf(page);
  await openMap(page);
  await page.getByRole('button', { name: /^Nhiệm vụ/ }).click();
  const row = page.locator('[data-mission="lucky"]');
  await expect(row).toContainText('Mua số may mắn');
  await expect(row).toContainText('Hoàn thành');
  await expect(row.getByRole('button', { name: 'Nhận thưởng' })).toBeVisible();
  expect(await balanceOf(page)).toBe(bal);
  await evidence(page, 'TC-086', 'panel');
});
