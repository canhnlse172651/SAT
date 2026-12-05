import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HD, PRAYERS, api, closeOpened, dismissMapBoxes, enterHall, evidence, gv, newHv, openPrayer, openTemple, panelMessage, prayerBox, prayerField, prayerRows, setBalance, sitOn } from './helpers';

test.afterEach(closeOpened);

const NOTICE = 'Hoàn thành nhiệm vụ "Cầu nguyện ở Chùa"! Mở Nhiệm vụ trên bản đồ để nhận +40 xu.';
const today = (page: Page) => api(page, 'GET', '/api/missions/today');
const balance = async (page: Page) => (await api(page, 'GET', '/api/game')).wallet.balance as number;

async function pray(page: Page, text: string) {
  await openPrayer(page);
  await prayerField(page).fill(text);
  await prayerBox(page).getByRole('button', { name: 'Gửi lời cầu nguyện' }).click();
  await expect(prayerBox(page)).toHaveCount(0);
  await expect(panelMessage(page)).toHaveText('Lời cầu nguyện của bạn đã được gửi.');
}

test('[024:AC-8.6] TC-114 a saved prayer completes "Cầu nguyện ở Chùa" once: notice at the top of S32, no focus, no second notice, reward only on claim', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, name } = await newHv(browser, { viewport: HD });
  await setBalance(page, 5);
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic', 'temple-pray', 'run-1'], progress: [0, 0, 0] });
  await openTemple(page);
  await enterHall(page);
  await sitOn(page, 9);
  // 1. "Cầu nguyện", gõ lời, "Gửi lời cầu nguyện"
  const text = 'Con cầu cho cả nhà bình an.';
  await pray(page, text);
  const notice = page.locator('.mission-notice');
  await expect(notice).toBeVisible({ timeout: 5000 });
  const shownAt = Date.now();
  await expect(notice.locator('.mission-notice__text')).toHaveText(NOTICE);
  await expect(notice.getByRole('button', { name: 'Đóng' })).toBeVisible();
  // at the top edge, never over the bottom panel
  const nb = (await notice.boundingBox())!;
  const pb = (await page.locator('.temple-panel').boundingBox())!;
  console.log('notice', JSON.stringify(nb), 'panel', JSON.stringify(pb));
  expect(nb.y).toBeLessThan(HD.height / 3);
  expect(nb.y + nb.height).toBeLessThanOrEqual(pb.y);
  await evidence(page, 'TC-114', 1);
  // 2. Ngay sau đó chọn "Lạy Phật", đọc phần tử có tiêu điểm
  const bow = page.getByRole('button', { name: 'Lạy Phật' });
  await bow.click({ timeout: 8000 });
  const active = await page.evaluate(() => ({
    inNotice: !!document.activeElement?.closest('.mission-notice, .mission-notice-slot'),
    text: (document.activeElement?.textContent ?? '').trim().slice(0, 40),
  }));
  console.log('focus after bow', JSON.stringify(active));
  expect(active.inNotice).toBe(false);
  await expect.poll(async () => (await page.locator('[data-you]').first().getAttribute('data-you'))?.split(',')[2], { timeout: 3000 }).toMatch(/pray|kneel/);
  await evidence(page, 'TC-114', 2);
  // the notice hides by itself after ≈ 6 s
  await expect(notice).toHaveCount(0, { timeout: 9000 });
  const hiddenAfter = Date.now() - shownAt;
  console.log('notice hidden after', hiddenAfter, 'ms');
  expect(hiddenAfter).toBeGreaterThan(4500);
  // 3. Gửi lời cầu nguyện thứ hai → no second notice
  await pray(page, 'Lời cầu nguyện thứ hai.');
  await page.waitForTimeout(3000);
  await expect(notice).toHaveCount(0);
  // 4. GET /api/missions/today
  const t = await today(page);
  console.log('missions[1]', JSON.stringify(t.missions[1]));
  expect(t.missions[1].id).toBe('temple-pray');
  expect(t.missions[1].progress).toBe(1);
  expect(t.missions[1].state).toBe('done');
  expect(await balance(page)).toBe(5);
  // 5. "Quay lại" → S26 → "Nhiệm vụ"
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await dismissMapBoxes(page);
  await page.getByRole('button', { name: /^Nhiệm vụ/ }).first().click();
  const row = page.locator('.mission-row[data-mission="temple-pray"]');
  await expect(row.locator('.mission-row__name')).toHaveText('Cầu nguyện ở Chùa');
  await expect(row.locator('.mission-row__state')).toHaveText('Hoàn thành');
  await expect(row.getByRole('button', { name: 'Nhận thưởng' })).toBeVisible();
  expect(await balance(page)).toBe(5);
  await evidence(page, 'TC-114', 5);
  // GV on T29: the prayer, no mission
  const g = await gv(browser);
  await g.page.goto(PRAYERS);
  await expect(g.page.locator('.prayers-table tbody tr').first()).toBeVisible({ timeout: 15_000 });
  const rows = await prayerRows(g.page);
  expect(rows.some((r) => r.student.includes(name) && r.text === text)).toBe(true);
  await expect(g.page.getByText(/Nhiệm vụ|Cầu nguyện ở Chùa|Hoàn thành nhiệm vụ/)).toHaveCount(0);
  await evidence(g.page, 'TC-114', 'gv');
});
