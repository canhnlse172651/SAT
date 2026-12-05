import { expect, test } from '@playwright/test';
import { api, buyApi, closeOpened, dmy, evidence, historyBox, newHv, openLucky, pause, preset, setVnTimeOn, state, sweep, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.5] TC-058 "Lịch sử quay số": the 7 latest draws, newest first, late mark, winners, tickets, outcome, "Đóng"', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  await openLucky(page); // rules box closed beforehand
  const plan: { day: string; bought: number[]; win: boolean; late: boolean }[] = [];
  for (let i = 1; i <= 8; i++) {
    const day = (await state(page)).open.day as string;
    const bought = i % 2 === 0 ? [i] : [];
    if (bought.length) expect((await buyApi(page, bought)).status).toBe(201);
    const win = i === 4;
    await preset(page, win ? winnersWith([i]) : winnersWith([], [i]));
    const late = i === 6;
    if (late) {
      await pause(page, true);
      try {
        await setVnTimeOn(page, day, '20:10:00');
      } finally {
        await pause(page, false);
      }
      await sweep(page);
    } else {
      await setVnTimeOn(page, day, '20:00:05');
      await sweep(page);
    }
    plan.push({ day, bought, win, late });
  }
  const h = await api(page, 'GET', '/api/lucky/history');
  expect(h.draws).toHaveLength(7);
  await page.reload();
  await openLucky(page);
  await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  const box = historyBox(page);
  const items = box.locator('.lucky-history__item');
  await expect(items).toHaveCount(7, { timeout: 10_000 });
  const want = plan.slice(1).reverse(); // 7 newest, newest first
  for (let k = 0; k < 7; k++) {
    const p = want[k]!;
    const it = items.nth(k);
    await expect(it.getByRole('heading', { name: `Quay số 20:00 · ${dmy(p.day)}` })).toBeVisible();
    await expect(it.getByText(/^Quay muộn lúc \d{2}:\d{2} ngày /)).toHaveCount(p.late ? 1 : 0);
    await expect(it.locator('.lucky-list[aria-label="Số trúng thưởng"] li')).toHaveCount(10);
    if (!p.bought.length) await expect(it.getByText('Bạn không mua số nào.', { exact: true })).toBeVisible();
    else {
      await expect(it.locator('.lucky-list[aria-label="Số của bạn"] .lucky-chip__tag')).toHaveText([p.win ? /Trúng$/ : /Trượt$/]);
      await expect(it.getByText(p.win ? '+1.000 xu' : 'Không trúng', { exact: true })).toBeVisible();
    }
  }
  await evidence(page, 'TC-058');
  await box.getByRole('button', { name: 'Đóng' }).click();
  await expect(box).toHaveCount(0);
});
