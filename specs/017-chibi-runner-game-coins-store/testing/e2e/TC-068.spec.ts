/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

const RESULT = /\/api\/game\/runs\/([^/]+)\/result$/;

test('[017:AC-7.7] TC-068 hộp thư đi theo mã trạng thái: 200 bỏ; 5xx / 408 / 429 / mất kết nối giữ và gửi lại', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page, id } = await newHv(browser);
  const key = `sat.game.outbox.${id}`;
  const hits = new Map<string, number>();
  let mode: number | 'abort' | 'real' = 'real';
  await page.route(RESULT, async (route) => {
    const runId = route.request().url().match(RESULT)![1]!;
    hits.set(runId, (hits.get(runId) ?? 0) + 1);
    const m = (route.request() as any).__mode ?? mode;
    if (m === 'real') return route.continue();
    if (m === 'abort') return route.abort();
    return route.fulfill({ status: m, contentType: 'application/json', body: JSON.stringify({ error: { code: 'X', message: 'x', requestId: 'qa' } }) });
  });
  const outbox = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '[]'), key);
  const pending: string[] = [];
  for (const m of ['real', 500, 503, 408, 429, 'abort'] as const) {
    mode = m;
    await openLobby(page);
    const started = page.waitForResponse((r) => r.url().endsWith('/api/game/runs') && r.request().method() === 'POST');
    await play(page, 'Chế độ đơn giản');
    const runId = (await (await started).json()).runId as string;
    await page.getByRole('button', { name: 'Kết thúc lượt' }).click();
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    if (m === 'real') {
      await expect(panel.getByText(/^Được cộng/)).toBeVisible({ timeout: 15_000 });
      expect(JSON.stringify(await outbox())).not.toContain(runId);
    } else {
      await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
      await expect(panel.getByRole('button', { name: 'Thử lại' })).toBeVisible();
      expect(JSON.stringify(await outbox()), `mã ${m}`).toContain(runId);
      pending.push(runId);
    }
    await evidence(page, 'TC-068', String(m));
  }
  // gửi lại sau 15 giây (hộp thư đi chạy theo chu kỳ)
  const before = new Map(hits);
  await page.waitForTimeout(17_000);
  for (const r of pending) expect(hits.get(r)!, `gửi lại ${r}`).toBeGreaterThan(before.get(r)!);
  // khi có mạng lại (sự kiện online)
  const before2 = new Map(hits);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForTimeout(2000);
  for (const r of pending) expect(hits.get(r)!, `gửi lại khi online ${r}`).toBeGreaterThan(before2.get(r)!);
});
