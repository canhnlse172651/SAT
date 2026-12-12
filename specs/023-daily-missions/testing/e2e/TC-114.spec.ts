import { expect, test } from '@playwright/test';
import { DESKTOP, arriveAt, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.1] [023:AC-13.2] TC-114 "Đi tới" of the activity → temple door (west outskirts), S32 not opened; lucky → lucky door; quiz → "AI là triệu phú" door; nothing opens', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  await openMap(page);
  // 1. "Hoạt động"
  await openPanel(page);
  await row(page, 'temple').getByRole('button', { name: 'Đi tới' }).click();
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('temple');
  await expect.poll(async () => (await village(page)).highlight, { timeout: 5000 }).toBe('temple');
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-114', 1);
  // 2. arrival
  await arriveAt(page, 'temple', 120_000);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
  await evidence(page, 'TC-114', 2);
  // 3. run 2: "Mua số may mắn", then "Chơi 1 lượt AI là triệu phú"
  await preset(page, ['topic@nha-hang', 'lucky', 'quiz-1']);
  await openMap(page);
  await openPanel(page);
  await row(page, 'lucky').getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('lucky');
  await arriveAt(page, 'lucky');
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-114', 3);
  await openPanel(page);
  await row(page, 'quiz-1').getByRole('button', { name: 'Đi tới' }).click();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('quiz');
  await arriveAt(page, 'quiz');
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-114', 4);
});
