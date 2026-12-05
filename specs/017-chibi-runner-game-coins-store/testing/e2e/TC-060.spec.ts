import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.9] TC-060 hai câu trả lời đến nhanh: lượt chạy tới hết rồi "Không ghi nhận được kết quả lượt chơi này."', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  const w0 = (await api(page, 'GET', '/api/game')).wallet;
  const tx0 = await api(page, 'GET', '/api/game/transactions');
  // giữ phản hồi câu 1 tới khi câu 2 được gửi, rồi nhả cùng lúc
  let release: (() => void) | null = null;
  let n = 0;
  await page.route(/\/api\/game\/runs\/[^/]+\/answers$/, async (route) => {
    n++;
    if (n === 1) {
      const resp = await route.fetch();
      await new Promise<void>((res) => (release = res));
      await route.fulfill({ response: resp });
    } else {
      const resp = await route.fetch();
      release?.();
      await route.fulfill({ response: resp });
    }
  });
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
  await page.waitForTimeout(1650);
  await opts.nth(0).click();
  // phản hồi câu 1 còn bị giữ: người dùng chọn tiếp ngay khi có thể (≤ 0,3 giây sau câu 1)
  await page.waitForTimeout(300);
  release?.();
  await page.getByRole('button', { name: 'Câu tiếp' }).click();
  await opts.nth(0).click();
  await page.getByRole('button', { name: 'Câu tiếp' }).click();
  for (let i = 2; i < 10; i++) {
    await page.waitForTimeout(1650);
    await opts.nth(0).click();
    await page.getByRole('button', { name: /^(Câu tiếp|Xem kết quả)$/ }).click();
  }
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('Không ghi nhận được kết quả lượt chơi này.')).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-060');
  expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w0);
  expect(await api(page, 'GET', '/api/game/transactions')).toEqual(tx0);
});
