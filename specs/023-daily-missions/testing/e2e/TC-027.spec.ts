import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, newHv, openMap, preset, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-5.1] TC-027 the daily box "Nhiệm vụ hôm nay" after the rules box: date, line, 3 rows Chủ đề / Hoạt động / Trò chơi, bonus line, buttons', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await preset(page, ['topic@khach-san', 'temple', 'quiz-1'], undefined, false);
  const t = await today(page);
  const [y, m, d] = t.day.split('-');
  // 1. S26, "Tôi đã hiểu"
  await openMap(page, { keepBox: true });
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 8000 });
  await expect(box.getByText(`Hôm nay · ${d}/${m}/${y}`, { exact: true })).toBeVisible();
  await expect(box.getByText('Hoàn thành nhiệm vụ để nhận xu. Nhớ nhận thưởng trước 00:00 — phần thưởng chưa nhận sẽ mất khi sang ngày mới.', { exact: true })).toBeVisible();
  const rows = box.locator('.mission-row');
  await expect(rows).toHaveCount(3);
  expect((await rows.locator('.mission-row__tier').allInnerTexts()).map((s) => s.trim().toLowerCase())).toEqual(['chủ đề', 'hoạt động', 'trò chơi']);
  await expect(rows.locator('.mission-row__name')).toHaveText(['Hoàn thành chủ đề Khách sạn', 'Cầu nguyện và cúng dường ở Chùa', 'Chơi 1 lượt AI là triệu phú']);
  await expect(rows.locator('.mission-row__xu')).toHaveText(['+50 xu', '+40 xu', '+30 xu']);
  await expect(rows.locator('.mission-row__count')).toHaveText(['0/5', '0/2', '0/1']);
  for (const s of ['easy', 'medium', 'hard']) await expect(box.locator(`.mission-row__icon--${s}`)).toBeVisible();
  await expect(box.getByText('Hoàn thành cả 3 nhiệm vụ: +50 xu', { exact: true })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Xem nhiệm vụ' })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Để sau' })).toBeVisible();
  await evidence(page, 'TC-027', 1);
});
