import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, historyText, newHv, openTopic, panelHead, playStage } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-11.11] TC-194 Khách sạn stage 1 is "Nhận phòng" verbatim; next stages as the test case lists them', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'khach-san');
  expect(await panelHead(page)).toBe('Chặng 1/5 · Nhận phòng 入住 rùzhù');
  // 1. Learn stage 1.  2. "Lịch sử hội thoại".
  await playStage(page);
  const h = await historyText(page);
  expect(h).toContain('您好！欢迎光临。请问有什么可以帮您？');
  await evidence(page, 'TC-194', 1);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  // Expected (test case): stage 2 "Báo phòng có vấn đề" (then stage 3 "Trả phòng").
  await afterInterlude(page);
  await evidence(page, 'TC-194', 2);
  expect(await panelHead(page)).toContain('Chặng 2/5 · Báo phòng có vấn đề');
});
