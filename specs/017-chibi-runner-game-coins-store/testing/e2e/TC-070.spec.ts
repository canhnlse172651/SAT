import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, openLobby, play, voc30Words } from './helpers';

test.afterAll(closeOpened);

const RESULT = /\/api\/game\/runs\/([^/]+)\/result$/;

test('[017:AC-7.7] TC-070 401 / 403 giữ kết quả; sau khi gỡ, gửi lại và cộng đúng một lần', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page, id } = await newHv(browser);
  const key = `sat.game.outbox.${id}`;
  let n = 0;
  await page.route(RESULT, (route) => {
    n++;
    if (n === 1) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'x', requestId: 'qa' } }) });
    if (n === 2) return route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ error: { code: 'FORBIDDEN', message: 'x', requestId: 'qa' } }) });
    return route.continue();
  });
  await openLobby(page);
  const started = page.waitForResponse((x) => x.url().endsWith('/api/game/runs') && x.request().method() === 'POST');
  await play(page, 'Chế độ đơn giản');
  const runId = (await (await started).json()).runId as string;
  // 2 câu đúng rồi "Kết thúc lượt" → 10 xu
  const vocab = voc30Words();
  for (let i = 0; i < 2; i++) {
    const prompt = (await page.locator('.simple-run__prompt').innerText()).replace(/\s+/g, ' ').trim();
    const opts = page.getByRole('group', { name: 'Đáp án' }).getByRole('button');
    const texts = (await opts.allInnerTexts()).map((t) => t.trim());
    const pm = prompt.match(/^Chọn chữ Hán của: (.+)$/);
    const h = prompt.split(' · ')[0]!.trim();
    const ok = pm ? texts.findIndex((t) => vocab.some((w) => w.hanzi === t && w.meaning === pm[1])) : texts.findIndex((t) => vocab.some((w) => w.hanzi === h && w.pinyin === t));
    await page.waitForTimeout(1650);
    await opts.nth(ok).click();
    await page.getByRole('button', { name: 'Câu tiếp' }).click();
  }
  await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).toContain(runId); // sau 401
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
  expect(n).toBe(2);
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).toContain(runId); // sau 403
  await evidence(page, 'TC-070', 1);
  // 3. gỡ chặn: gửi lại, cộng đúng một lần
  await page.unroute(RESULT);
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel.getByText('Được cộng: 10 xu')).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(17_000);
  expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(10);
  expect(((await api(page, 'GET', '/api/game/transactions')).items ?? []).length).toBe(1);
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).not.toContain(runId);
  await evidence(page, 'TC-070', 2);
});
