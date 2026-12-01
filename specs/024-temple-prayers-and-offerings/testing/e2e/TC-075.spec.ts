import { type Page, expect, test } from '@playwright/test';
import { HD, closeOpened, enterHall, evidence, nameLog, newHv, openTemple, seesName, sitOn, waitYou, watchNames } from './helpers';

test.afterEach(closeOpened);

/** ms from t0 until `name` vanished from Hai's S32 (hidden or removed), or Infinity within `within` ms. */
async function goneAfter(page: Page, name: string, t0: number, within: number) {
  const end = Date.now() + within;
  while (Date.now() < end) {
    const e = (await nameLog(page)).find((x) => x.name === name && x.t >= t0 && !x.vis);
    if (e) return e.t - t0;
    await page.waitForTimeout(100);
  }
  return Infinity;
}
/** Hai (standing) takes the cushion Một left, then stands up again: the cushion is free. */
async function cushionFree(hai: Page, id: number) {
  await sitOn(hai, id);
  await hai.getByRole('button', { name: 'Đứng dậy' }).click();
  await waitYou(hai, (s) => s.you?.pose === 'stand');
  return true;
}

test('[024:AC-11.4] TC-075 Một leaves S32: gone from Hai\'s S32 ≤ 2 s ("Quay lại"), ≤ 10 s (tab closed / network off), cushion free again', async ({ browser }) => {
  test.setTimeout(300_000);
  const mot = await newHv(browser, { viewport: HD });
  const hai = await newHv(browser, { viewport: HD });
  await openTemple(hai.page);
  await enterHall(hai.page);
  await watchNames(hai.page);
  // Một đang ngồi (bồ đoàn 3), Hai xem
  await openTemple(mot.page);
  await enterHall(mot.page);
  await sitOn(mot.page, 3);
  await expect.poll(() => seesName(hai.page, mot.name)).toBe(true);
  await evidence(hai.page, 'TC-075', 1);
  // 1. Một chọn "Quay lại"
  let t0 = Date.now();
  await mot.page.getByRole('button', { name: 'Quay lại' }).click();
  const back = await goneAfter(hai.page, mot.name, t0, 12_000);
  await evidence(hai.page, 'TC-075', 2);
  const free1 = await cushionFree(hai.page, 3);
  // 2. Một mở lại, ngồi, rồi đóng hẳn thẻ
  await mot.page.waitForURL('**/giai-tri');
  await openTemple(mot.page);
  await enterHall(mot.page);
  await sitOn(mot.page, 4);
  await expect.poll(() => seesName(hai.page, mot.name), { timeout: 10_000 }).toBe(true);
  t0 = Date.now();
  await mot.page.close();
  const closed = await goneAfter(hai.page, mot.name, t0, 15_000);
  await evidence(hai.page, 'TC-075', 3);
  const free2 = await cushionFree(hai.page, 4);
  // … and once more with the network off (no "leave" can reach the server)
  const p2 = await mot.ctx.newPage();
  await openTemple(p2);
  await enterHall(p2);
  await sitOn(p2, 5);
  await expect.poll(() => seesName(hai.page, mot.name), { timeout: 10_000 }).toBe(true);
  t0 = Date.now();
  await mot.ctx.setOffline(true);
  const offline = await goneAfter(hai.page, mot.name, t0, 15_000);
  await evidence(hai.page, 'TC-075', 4);
  const free3 = await cushionFree(hai.page, 5);
  console.log('gone after ms', JSON.stringify({ back, closed, offline }));
  expect(back, '"Quay lại" → gone ≤ 2 s').toBeLessThanOrEqual(2000);
  expect(closed, 'tab closed → gone ≤ 10 s').toBeLessThanOrEqual(10_000);
  expect(offline, 'network off → gone ≤ 10 s').toBeLessThanOrEqual(10_000);
  expect([free1, free2, free3]).toEqual([true, true, true]);
});
