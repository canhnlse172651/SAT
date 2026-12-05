import { expect, test } from '@playwright/test';
import {
  buyApi, closeOpened, dmy, drawNow, evidence, newHv, openLucky, preset, resultBox, sameHvOtherDevice, setVnTime, state, sweep, waitLoaded, wallet, winnersWith,
} from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.4] TC-057 the result box once per draw on any device; it also opens when the result comes while S28 is open', async ({ browser }) => {
  test.setTimeout(180_000);
  const a = await newHv(browser);
  await wallet(a.page, 500);
  await openLucky(a.page); // rules box closed beforehand
  const day = (await state(a.page)).open.day as string;
  expect((await buyApi(a.page, [8, 18, 38])).status).toBe(201);
  await preset(a.page, winnersWith([38], [8, 18]));
  await drawNow(a.page);
  // 1. open S28
  await a.page.reload();
  await waitLoaded(a.page);
  const box = resultBox(a.page);
  await expect(box).toBeVisible({ timeout: 10_000 });
  await expect(box.getByRole('heading', { name: `Kết quả quay số 20:00 · ${dmy(day)}` })).toBeVisible();
  await expect(box.locator('.lucky-list[aria-label="Số trúng thưởng"] li')).toHaveCount(10);
  await expect(box.locator('.lucky-list[aria-label="Số của bạn"] li')).toHaveCount(3);
  await expect(box.locator('.lucky-list[aria-label="Số của bạn"] .lucky-chip__tag')).toHaveText([/Trượt$/, /Trượt$/, /Trúng$/]);
  await expect(box.getByText('Chúc mừng! Bạn trúng 1 số.', { exact: true })).toBeVisible();
  await expect(box.getByText('+1.000 xu đã được cộng vào ví.', { exact: true })).toBeVisible();
  await evidence(a.page, 'TC-057', 'box');
  // 2. "Đóng" → reload: no box
  await box.getByRole('button', { name: 'Đóng' }).click();
  await a.page.reload();
  await waitLoaded(a.page);
  await a.page.waitForTimeout(1500);
  await expect(resultBox(a.page)).toHaveCount(0);
  // 3. another device
  const other = await sameHvOtherDevice(browser, a.ctx);
  await other.page.goto('/giai-tri/so-may-man');
  await waitLoaded(other.page);
  await other.page.waitForTimeout(1500);
  await expect(resultBox(other.page)).toHaveCount(0);
  // 4. next day: one losing number, S28 open from 19:59:50 through the draw
  expect((await buyApi(a.page, [44])).status).toBe(201);
  await preset(a.page, winnersWith([1], [44]));
  await setVnTime(a.page, '19:59:50');
  await a.page.reload();
  await waitLoaded(a.page);
  await expect(resultBox(a.page)).toHaveCount(0);
  await a.page.waitForTimeout(12_000);
  await sweep(a.page);
  await expect(resultBox(a.page)).toBeVisible({ timeout: 30_000 });
  await expect(resultBox(a.page).getByText('Lần này bạn chưa trúng số nào. Chúc bạn may mắn lần sau!', { exact: true })).toBeVisible();
  await evidence(a.page, 'TC-057', 'lost');
});
