import { type Page, expect, test } from '@playwright/test';
import { addDays, closeOpened, dmy, evidence, openLucky, seedHv, serverNow, setVnTime, state, vnDay, waitLoaded } from './helpers';

test.afterEach(closeOpened);

const shownLeftMs = async (page: Page) => {
  const t = (await page.locator('.lucky-draw__left').textContent())!;
  const m = t.match(/^Còn (\d{2}):(\d{2}):(\d{2})$/);
  expect(m, t).toBeTruthy();
  return (Number(m![1]) * 3600 + Number(m![2]) * 60 + Number(m![3])) * 1000;
};

test('[021:AC-6.2] TC-029 "Quay số lúc 20:00", "Hôm nay · …", "Còn hh:mm:ss" by the server clock, even with a wrong device clock', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2);
  const t = await setVnTime(page, '15:00:00');
  await openLucky(page);
  const day = vnDay(t);
  await expect(page.getByText('Quay số lúc 20:00', { exact: true })).toBeVisible();
  await expect(page.locator('.lucky-draw__day')).toHaveText(`Hôm nay · ${dmy(day)}`);
  const drawAt = new Date((await state(page)).open.drawAt).getTime();
  let left = drawAt - (await serverNow(page));
  expect(Math.abs((await shownLeftMs(page)) - left)).toBeLessThanOrEqual(1500);
  expect(await page.locator('.lucky-draw__left').textContent()).toMatch(/^Còn 0[45]:[0-5]\d:[0-5]\d$/);
  await evidence(page, 'TC-029', 1);
  // 2. the device clock 10 minutes ahead, reload
  await page.clock.install({ time: new Date(Date.now() + 10 * 60_000) });
  await page.reload();
  await waitLoaded(page);
  left = drawAt - (await serverNow(page));
  const shown = await shownLeftMs(page);
  console.log('left', left, 'shown', shown);
  expect(Math.abs(shown - left)).toBeLessThanOrEqual(1500);
  await expect(page.locator('.lucky-draw__day')).toHaveText(`Hôm nay · ${dmy(day)}`);
  await evidence(page, 'TC-029', 2);
  // 3. 20:00:05 → "Ngày mai · …"
  await setVnTime(page, '20:00:05');
  await page.reload();
  await waitLoaded(page);
  await expect(page.locator('.lucky-draw__day')).toHaveText(`Ngày mai · ${dmy(addDays(day, 1))}`);
  await evidence(page, 'TC-029', 3);
});
