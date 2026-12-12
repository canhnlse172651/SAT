import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.10][017:AC-7.12] TC-061 tối đa 120 lượt bắt đầu mỗi 60 phút, không 5xx', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  try {
    const all = await Promise.all(Array.from({ length: 121 }, () => startRun(page, { level: 1, sound: false })));
    const by: Record<string, number> = {};
    for (const r of all) by[r.status + (r.body?.error?.code ? ' ' + r.body.error.code : '')] = (by[r.status + (r.body?.error?.code ? ' ' + r.body.error.code : '')] ?? 0) + 1;
    console.log(JSON.stringify(by));
    const ok = all.filter((r) => r.status === 201);
    const limited = all.filter((r) => r.status === 429);
    expect(all.filter((r) => r.status >= 500).length, 'không 5xx').toBe(0);
    expect(ok.length).toBe(120);
    expect(limited.length).toBe(1);
    expect(limited[0]!.body.error.code).toBe('RATE_LIMITED');
    expect(limited[0]!.body.error.message).toBe('Bạn đã bắt đầu quá nhiều lượt trong một giờ. Vui lòng thử lại sau.');
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 3_660_000 });
    const again = await startRun(page, { level: 1, sound: false });
    expect(again.status).toBe(201);
  } finally {
    await serverClockReset(page);
  }
});
