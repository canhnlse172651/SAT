import { expect, test } from '@playwright/test';
import { apiBet, apiNext, apiSeq, balanceOf, btn, closeOpened, evidence, mcBubble, newHv, openS25, playUi, quizState } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.7] TC-114 Bỏ qua câu 1, sai 2 câu, đúng 17: chưa thua ở "Sai 2/2"; câu 20 đúng → thua vì ít hơn 18', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 50);
  // questions 1 – 19 (skip, wrong, wrong, right × 16) through the API, then the HV goes on on S25
  await apiSeq(page, r.body.roundId, 0, 'sww' + 'r'.repeat(16));
  await openS25(page);
  await expect(page.getByText('Câu 19/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Sai 2/2', { exact: true })).toBeVisible();
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  expect((await quizState(page)).status).toBe('active');
  await evidence(page, 'TC-114', 1);
  await btn(page, 'Câu tiếp').click();
  await expect(page.getByText('Câu 20/20', { exact: true })).toBeVisible();
  await playUi(page, 'r');
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  expect((await quizState(page)).status).toBe('lost');
  await expect(mcBubble(page)).toHaveText('Rất tiếc, bạn dừng bước ở câu 20. Hẹn gặp lại!');
  expect(await balanceOf(page)).toBe(50);
  await evidence(page, 'TC-114', 2);
  expect(apiNext).toBeDefined();
});
