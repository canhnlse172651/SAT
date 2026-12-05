import { expect, test } from '@playwright/test';
import { buyApi, closeOpened, dmy, evidence, latest, newHv, openLucky, preset, setVnTime, state, sweep, vnDay, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.1] TC-054 "Kết quả mới nhất" for a winner, a loser and an HV without ticket', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await newHv(browser);
  const b = await newHv(browser);
  const c = await newHv(browser);
  for (const x of [a, b, c]) await wallet(x.page, 500);
  expect((await buyApi(a.page, [7, 77])).status).toBe(201);
  expect((await buyApi(b.page, [8])).status).toBe(201);
  await preset(a.page, winnersWith([7], [77, 8]));
  const day = (await state(a.page)).open.day as string;
  // 1. the draw
  const t = await setVnTime(a.page, '20:00:05');
  expect(vnDay(t)).toBe(day);
  await sweep(a.page);
  const lines: Record<string, string> = {
    A: 'Bạn trúng 1 số: +1.000 xu',
    B: 'Lần này bạn chưa trúng số nào.',
    C: 'Bạn không mua số nào ở lần quay số này.',
  };
  for (const [k, x] of Object.entries({ A: a, B: b, C: c })) {
    await openLucky(x.page); // closes "Cách chơi" and the result box
    const l = latest(x.page);
    await expect(l.getByText(`Quay số 20:00 · ${dmy(day)}`, { exact: true })).toBeVisible();
    await expect(l.getByText('Số trúng thưởng', { exact: true })).toBeVisible();
    await expect(l.locator('.lucky-list[aria-label="Số trúng thưởng"] li')).toHaveCount(10);
    await expect(l.getByText(lines[k]!, { exact: true })).toBeVisible();
    if (k === 'C') await expect(l.getByText('Số của bạn', { exact: true })).toHaveCount(0);
    else {
      await expect(l.getByText('Số của bạn', { exact: true })).toBeVisible();
      for (const li of await l.locator('.lucky-list[aria-label="Số của bạn"] li').all())
        await expect(li.locator('.lucky-chip__tag')).toHaveText(/(Trúng|Trượt)$/);
    }
    await evidence(x.page, 'TC-054', k);
  }
  await expect(latest(a.page).locator('.lucky-list[aria-label="Số của bạn"] li').filter({ hasText: '七十七' }).locator('.lucky-chip__tag')).toHaveText(/Trượt$/);
});
