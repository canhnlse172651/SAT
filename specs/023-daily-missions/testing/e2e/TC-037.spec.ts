import { expect, test } from '@playwright/test';
import { DESKTOP, clockToVn, closeOpened, evidence, newHv, openMap, openPanel, resetClock } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-6.4] TC-037 "Làm mới sau 16 giờ 29 phút" → "30 phút" → "chưa đầy 1 phút" by the server clock (device clock 10 min off), loss line always there', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await newHv(browser, { viewport: DESKTOP });
  // the device clock is 10 minutes ahead
  await ctx.addInitScript(() => {
    const off = 10 * 60_000;
    const RealDate = Date;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).Date = class extends RealDate {
      constructor(...a: unknown[]) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        super(...((a.length ? a : [RealDate.now() + off]) as [any]));
      }
      static now() {
        return RealDate.now() + off;
      }
    };
  });
  const refresh = page.locator('.missions-panel__refresh');
  try {
    for (const [at, text] of [
      ['07:31:00', 'Làm mới sau 16 giờ 29 phút'],
      ['23:30:00', 'Làm mới sau 30 phút'],
      ['23:59:30', 'Làm mới sau chưa đầy 1 phút'],
    ] as const) {
      await clockToVn(page, at);
      await openMap(page);
      await openPanel(page);
      const got = (await refresh.innerText()).split('\n')[0]!.trim();
      console.log(at, '→', got);
      // within the first minute of `at` the countdown may already read one minute less
      if (at === '07:31:00') expect(['Làm mới sau 16 giờ 29 phút', 'Làm mới sau 16 giờ 28 phút']).toContain(got);
      else if (at === '23:30:00') expect(['Làm mới sau 30 phút', 'Làm mới sau 29 phút']).toContain(got);
      else expect(got).toBe(text);
      await expect(refresh).toContainText('Phần thưởng chưa nhận sẽ mất lúc 00:00.');
      await evidence(page, 'TC-037', at.slice(0, 5).replace(':', ''));
    }
  } finally {
    await resetClock(page);
  }
});
