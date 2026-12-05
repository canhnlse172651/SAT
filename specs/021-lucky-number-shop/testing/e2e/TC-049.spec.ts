import { expect, test } from '@playwright/test';
import {
  addDays, api, buyApi, closeOpened, dmy, evidence, historyBox, latest, newHv, nextDay, openLucky, pause, setVnTime, state, sweep, vnDay, wallet,
} from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.6] TC-049 missed draws are held once each, in date order, marked "Quay muộn lúc … ngày …"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page); // rules box closed beforehand
  const t = await setVnTime(page, '15:00:00');
  const day = vnDay(t);
  expect((await buyApi(page, [1, 2])).status).toBe(201);
  await pause(page, true);
  try {
    await setVnTime(page, '20:10:00');
    // 3. S28 while the system is down
    await openLucky(page);
    await expect(latest(page).getByText('Đang quay số…')).toBeVisible();
    await evidence(page, 'TC-049', 'down');
    // 4. back up (the job runs within 5 s; no reload)
    await pause(page, false);
    await expect(latest(page).getByText(/^Quay muộn lúc 20:1\d ngày /)).toBeVisible({ timeout: 30_000 });
    await expect(latest(page).getByText(`Quay muộn lúc ${(await latestLate(page))} ngày ${dmy(day)}`)).toBeVisible();
    await evidence(page, 'TC-049', 'late');
    // 5. down again, two days pass, back up
    await pause(page, true);
    await nextDay(page);
    await nextDay(page);
    await pause(page, false);
    await sweep(page);
    const h = await api(page, 'GET', '/api/lucky/history');
    const days = h.draws.map((d: { day: string }) => d.day);
    expect(days.slice(0, 3)).toEqual([addDays(day, 2), addDays(day, 1), day]);
    expect(new Set(days).size).toBe(days.length);
    const [d2, d1] = h.draws as { lateAt: string | null }[];
    expect(d1!.lateAt).not.toBeNull();
    expect(d2!.lateAt).not.toBeNull();
    expect(new Date(d1!.lateAt!).getTime()).toBeLessThanOrEqual(new Date(d2!.lateAt!).getTime());
    await page.reload();
    await openLucky(page);
    await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
    await expect(historyBox(page).getByText(/^Quay muộn lúc \d{2}:\d{2} ngày /)).toHaveCount(3, { timeout: 10_000 });
    await evidence(page, 'TC-049', 'history');
    void state;
  } finally {
    await pause(page, false);
  }
});

async function latestLate(page: import('@playwright/test').Page) {
  const s = await api(page, 'GET', '/api/lucky');
  const d = new Date(new Date(s.latest.lateAt).getTime() + 7 * 3600_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
