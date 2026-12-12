import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simplePlay, simpleOne, voc30Words, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.4] TC-107 bảng "Kết thúc lượt" của Chế độ đơn giản; kết thúc sớm cộng theo câu đúng', async ({ browser }) => {
  test.setTimeout(240_000);
  const vocab = voc30Words();
  const { page } = await newHv(browser);
  await wallet(page, { balance: 0, best: 860 });
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, vocab, 7);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('Được cộng: 35 xu')).toBeVisible({ timeout: 15_000 });
  await expect(panel.getByText('Câu đúng', { exact: true })).toBeVisible();
  await expect(panel.getByText('7/10')).toBeVisible();
  await expect(panel.getByText('Ôn lại từ trong lượt')).toBeVisible();
  await expect(panel.getByText('Xu nhặt được')).toHaveCount(0);
  await expect(panel.getByText('Kỷ lục mới!')).toHaveCount(0);
  await expect(panel.locator('.run-result__distance')).toHaveCount(0);
  await expect(panel.getByText(/^\d+ m$/)).toHaveCount(0);
  await evidence(page, 'TC-107', 1);
  // 2. lượt khác: "Kết thúc lượt" ở câu 4 (2 đúng, 1 sai trước đó)
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simpleOne(page, vocab, true);
  await simpleOne(page, vocab, false);
  await simpleOne(page, vocab, true);
  await expect(page.getByText('Câu 4/10')).toBeVisible();
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
  await expect(panel.getByText('Được cộng: 10 xu')).toBeVisible({ timeout: 15_000 });
  await expect(panel.getByText('2/3')).toBeVisible();
  await evidence(page, 'TC-107', 2);
});
