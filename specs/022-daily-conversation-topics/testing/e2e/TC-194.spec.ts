import { expect, test } from '@playwright/test';
import { DESKTOP, afterInterlude, closeOpened, evidence, historyText, newHv, openTopic, panelHead, playStage } from './helpers';

test.afterEach(closeOpened);

const STAGES = [
  'Chặng 1/5 · Nhận phòng 入住 rùzhù',
  'Chặng 2/5 · Gặp nhân viên buồng phòng 客房服务 kèfáng fúwù',
  'Chặng 3/5 · Báo phòng có vấn đề 房间有问题 fángjiān yǒu wèntí',
  'Chặng 4/5 · Gọi đồ ăn lên phòng 叫送餐 jiào sòngcān',
  'Chặng 5/5 · Trả phòng 退房 tuìfáng',
];

test('[022:AC-11.13] TC-194 Khách sạn stage 1 is "Nhận phòng" verbatim; stages 2 – 5 as the table "Câu chuyện Khách sạn"', async ({ browser }) => {
  test.setTimeout(420_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openTopic(page, 'khach-san');
  expect(await panelHead(page)).toBe(STAGES[0]);
  // 1. Learn stage 1.  2. "Lịch sử hội thoại".
  await playStage(page);
  const h = await historyText(page);
  expect(h).toContain('您好！欢迎光临。请问有什么可以帮您？');
  await evidence(page, 'TC-194', 1);
  await page.getByRole('button', { name: 'Lịch sử hội thoại' }).click();
  // Stages 2 – 5: the stage head of each, in the order of the table.
  for (let s = 2; s <= 5; s++) {
    await afterInterlude(page);
    expect(await panelHead(page)).toBe(STAGES[s - 1]);
    if (s === 2) await evidence(page, 'TC-194', 2);
    if (s < 5) await playStage(page);
  }
  await evidence(page, 'TC-194', 3);
});
