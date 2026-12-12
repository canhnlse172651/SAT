import { expect, test } from '@playwright/test';
import { MAP, apiBet, apiSeq, apiStatus, btn, closeOpened, evidence, newHv, openS25, quietMap, serverClock, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.6] TC-072 Lượt kết thúc khi vắng: "Kết quả" kèm lời báo một lần; lần mở sau về "Thể lệ" bước 1', async () => {
  const { page } = await newHv({ balance: 100 });
  await quietMap(page);
  const r = await apiBet(page, 50);
  await serverClock(page, 4 * 60_000);
  await apiSeq(page, r.body.roundId, 0, 'r');
  await serverClock(page, 60 * 60_000 + 1_000);
  expect(await apiStatus(page)).toBe(false);
  await openS25(page);
  await expect(page.getByRole('heading', { name: 'Bạn đã thua' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi.')).toBeVisible();
  await evidence(page, 'TC-072', 1);
  await btn(page, 'Về Trò chơi').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await expect(page.getByText('Lượt chơi này đã kết thúc khi bạn không ở trong trò chơi.')).toHaveCount(0);
  await evidence(page, 'TC-072', 2);
});
