/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, api, call, closeOpened, evidence, newHv, openMap3d, stagesViaApi } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-10.6] TC-189 after 00:00 VN every "today" is 0: "Hôm nay 0/5" Khách sạn, "Hôm nay 0/4" Sân bay; no per-situation wording', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await stagesViaApi(page, 'khach-san', 1);
  await stagesViaApi(page, 'san-bay', 2);
  const before = await api(page, 'GET', '/api/conversation/stories');
  console.log('[TC-189] before', JSON.stringify(before).slice(0, 400));
  try {
    // past the next 00:00:00 VN: one day ahead
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 24 * 3600_000 });
    const after = await api(page, 'GET', '/api/conversation/stories');
    console.log('[TC-189] after', JSON.stringify(after).slice(0, 600));
    const all = JSON.stringify(after);
    const todays = [...all.matchAll(/"today":(\[[^\]]*\]|\d+)/g)].map((m) => m[1]);
    expect(todays.length).toBeGreaterThan(0);
    for (const t of todays) expect(['0', '[]']).toContain(t);
    await openMap3d(page);
    await expect(page.locator('.village-label[data-item="conv2"] .village-label__count')).toHaveText('Hôm nay 0/5');
    await expect(page.locator('.village-label[data-item="airport"] .village-label__count')).toHaveText('Hôm nay 0/4');
    await expect(page.getByText(/Hôm nay đã hoàn thành \d\/3 tình huống/)).toHaveCount(0);
    const labels = await page.locator('.village-label__count').allInnerTexts();
    console.log('[TC-189] labels', JSON.stringify(labels));
    await evidence(page, 'TC-189', 1);
  } finally {
    await call(page, 'DELETE', '/api/dev/clock');
  }
});
