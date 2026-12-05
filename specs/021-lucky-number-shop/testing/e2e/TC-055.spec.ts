import { expect, test } from '@playwright/test';
import { buyApi, closeOpened, dmy, evidence, latest, lucky, newHv, openLucky, pause, setVnTimeOn, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.2] TC-055 "Đang quay số…" with the tickets unlabelled, then the result within 30 s without reloading', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page); // rules box closed beforehand
  const day = (await state(page)).open.day as string;
  expect((await buyApi(page, [5, 15])).status).toBe(201);
  await pause(page, true);
  try {
    await setVnTimeOn(page, day, '20:00:30'); // 20:00:30 of the tickets' draw
    await openLucky(page);
    const l = latest(page);
    await expect(l.getByText(`Quay số 20:00 · ${dmy(day)}`, { exact: true })).toBeVisible();
    await expect(l.getByText('Đang quay số…', { exact: true })).toBeVisible();
    await expect(l.locator('.lucky-list[aria-label="Số của bạn"] li')).toHaveCount(2);
    await expect(l.locator('.lucky-chip__tag')).toHaveCount(0);
    await expect(l.getByText('Số trúng thưởng')).toHaveCount(0);
    await evidence(page, 'TC-055', 'drawing');
    // 2. back up, no reload
    const t0 = Date.now();
    await pause(page, false);
    await expect.poll(async () => (await lucky(page)).latest.status, { timeout: 30_000 }).toBe('done');
    console.log('result shown after', Date.now() - t0, 'ms');
    await expect(l.getByText('Số trúng thưởng', { exact: true })).toBeVisible();
    await expect(l.locator('.lucky-chip__tag')).toHaveCount(2);
    await evidence(page, 'TC-055', 'done');
  } finally {
    await pause(page, false);
  }
});
