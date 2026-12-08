import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, shortRun } from './helpers';

test.afterAll(closeOpened);

const RESULT = /\/api\/game\/runs\/([^/]+)\/result$/;

test('[017:AC-7.6] TC-069 hộp thư đi: 400 / 404 / 409 / 422 bỏ mục, "Không ghi nhận được kết quả lượt chơi này."', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page, id } = await newHv(browser);
  const key = `sat.game.outbox.${id}`;
  const hits = new Map<string, number>();
  let reply: { status: number; code: string; reason?: string } = { status: 400, code: 'VALIDATION_ERROR' };
  await page.route(RESULT, (route) => {
    const runId = route.request().url().match(RESULT)![1]!;
    hits.set(runId, (hits.get(runId) ?? 0) + 1);
    return route.fulfill({
      status: reply.status,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: reply.code, message: 'x', details: reply.reason ? { reason: reply.reason } : undefined, requestId: 'qa' } }),
    });
  });
  const replies = [
    { status: 400, code: 'VALIDATION_ERROR' },
    { status: 404, code: 'NOT_FOUND' },
    { status: 409, code: 'CONFLICT' },
    { status: 422, code: 'RUN_REJECTED', reason: 'tooFast' },
    { status: 422, code: 'RUN_REJECTED', reason: 'tooLate' },
  ];
  const ids: string[] = [];
  for (const r of replies) {
    reply = r;
    // V26-96: lượt 3D ngắn, "Tạm dừng" > "Kết thúc lượt"
    const runId = (await shortRun(page)).runId as string;
    ids.push(runId);
    await page.clock.runFor(500);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText('Không ghi nhận được kết quả lượt chơi này.')).toBeVisible({ timeout: 15_000 });
    expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).not.toContain(runId);
    await evidence(page, 'TC-069', `${r.status}${r.reason ?? ''}`);
  }
  await page.clock.resume();
  await page.waitForTimeout(17_000);
  for (const r of ids) expect(hits.get(r), `không gửi lại ${r}`).toBe(1);
});
