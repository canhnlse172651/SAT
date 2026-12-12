import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simpleOne, simpleRightIndex, voc30Words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.2] TC-105 chấm câu: đúng "Đúng! +5 xu", sai đánh dấu và dòng từ, "Câu tiếp" / "Xem kết quả"', async ({ browser }) => {
  test.setTimeout(180_000);
  const vocab = voc30Words();
  const { page } = await newHv(browser);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
  // 1. đúng
  let ok = await simpleOne(page, vocab, true, false);
  await expect(opts.nth(ok)).toHaveClass(/simple-run__option--right/);
  await expect(page.getByText('Đúng! +5 xu')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Câu tiếp' })).toBeVisible();
  await evidence(page, 'TC-105', 1);
  await page.getByRole('button', { name: 'Câu tiếp' }).click();
  // 2. sai
  const prompt = (await page.locator('.simple-run__prompt').innerText()).replace(/\s+/g, ' ').trim();
  ok = await simpleRightIndex(page, vocab);
  const wrong = (ok + 1) % 3;
  await page.waitForTimeout(1650);
  await opts.nth(wrong).click();
  await expect(opts.nth(ok)).toHaveClass(/simple-run__option--right/);
  await expect(opts.nth(wrong)).toHaveClass(/simple-run__option--wrong/);
  const pm = prompt.match(/^Chọn chữ Hán của: (.+)$/);
  const w = pm ? vocab.find((x) => x.meaning === pm[1])! : vocab.find((x) => x.hanzi === prompt.split(' · ')[0]!.trim())!;
  await expect(page.locator('.simple-run__word')).toHaveText(`${w.hanzi} · ${w.pinyin} · ${w.meaning}`);
  await expect(page.getByText('Đúng! +5 xu')).toHaveCount(0);
  await evidence(page, 'TC-105', 2);
  await page.getByRole('button', { name: 'Câu tiếp' }).click();
  // 3. tới câu 10
  for (let i = 2; i < 9; i++) await simpleOne(page, vocab, true);
  await expect(page.getByText('Câu 10/10')).toBeVisible();
  await simpleOne(page, vocab, true, false);
  await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Câu tiếp' })).toHaveCount(0);
  await evidence(page, 'TC-105', 3);
});
