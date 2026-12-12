import { expect, test } from '@playwright/test';
import { addDays, closeOpened, dmy, evidence, hvOf, latest, newWorkspace, openLucky, seedHv, setVnTime, vnDay } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-12.3] TC-056 a workspace created at 21:00: "Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · {ngày mai}."', async ({ browser }) => {
  test.setTimeout(90_000);
  const any = await seedHv(browser, 3);
  const t = await setVnTime(any.page, '21:00:00');
  const b = await newWorkspace(browser);
  const hb = await hvOf(browser, b.page);
  await openLucky(hb.page);
  await expect(latest(hb.page).getByText(`Chưa có lần quay số nào. Lần quay số đầu tiên lúc 20:00 · ${dmy(addDays(vnDay(t), 1))}.`, { exact: true })).toBeVisible();
  await evidence(hb.page, 'TC-056');
});
