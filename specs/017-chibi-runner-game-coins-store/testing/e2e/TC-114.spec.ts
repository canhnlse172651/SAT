import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play, simpleOne, voc30Words } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.9] TC-114 câu trả lời không gửi được: giữ câu hỏi, "Thử lại" gửi lại cùng choice và answerId', async ({ browser }) => {
  test.setTimeout(120_000);
  const vocab = voc30Words();
  const { page } = await newHv(browser);
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simpleOne(page, vocab, true);
  await simpleOne(page, vocab, true);
  await expect(page.getByText('Câu 3/10')).toBeVisible();
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/answers')) sent.push(r.postData() ?? '');
  });
  let aborted = 0;
  await page.route('**/api/game/runs/*/answers', async (route) => {
    if (aborted++ === 0) return route.abort();
    return route.continue();
  });
  const prompt = await page.locator('.simple-run__prompt').innerText();
  await page.waitForTimeout(1650);
  await page.getByRole('group', { name: 'Đáp án' }).getByRole('button').nth(1).click();
  await expect(page.getByText('Chưa gửi được câu trả lời. Vui lòng thử lại.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  expect(await page.locator('.simple-run__prompt').innerText()).toBe(prompt);
  await expect(page.getByText('Câu 3/10')).toBeVisible();
  await expect(page.locator('.simple-run__option--right, .simple-run__option--wrong')).toHaveCount(0);
  await evidence(page, 'TC-114', 1);
  await page.unroute('**/api/game/runs/*/answers');
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.locator('.simple-run__option--right')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Câu tiếp' })).toBeVisible();
  expect(sent.length).toBe(2);
  const [a, b] = sent.map((s) => JSON.parse(s));
  expect(b.choice).toBe(a.choice);
  expect(b.answerId).toBe(a.answerId);
  expect(a.i).toBe(2);
  await evidence(page, 'TC-114', 2);
});
