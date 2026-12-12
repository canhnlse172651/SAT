import { type Page, expect, test } from '@playwright/test';
import { buyApi, buyButton, buyUi, cell, choose, closeOpened, confirmBox, evidence, openLucky, pause, seedHv, setVnTimeOn, state, sweep, wallet } from './helpers';

test.afterEach(closeOpened);

const live = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('[aria-live]')].filter((e) => e.getAttribute('aria-live') !== 'off').map((e) => (e.textContent ?? '').trim()));

test('[021:AC-16.2] TC-072 live regions: "Đã chọn …", each REQ-5 / 7 / 8 message, a new result; never the countdown', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 2000);
  await openLucky(page);
  // 1. one cell
  await cell(page, 60).click();
  await expect.poll(() => live(page)).toContainEqual(expect.stringMatching(/Đã chọn 1\/\d+/));
  // 2. REQ-5 (limit), REQ-7 (bought), REQ-8 (already bought elsewhere)
  const m = 10 - ((await state(page)).open.tickets as number[]).length;
  await choose(page, Array.from({ length: m }, (_, i) => 61 + i).slice(0, m - 1));
  await cell(page, 90).click();
  await expect.poll(() => live(page)).toContainEqual('Mỗi lần quay số bạn chỉ mua được tối đa 10 số.');
  await choose(page, Array.from({ length: m }, (_, i) => 61 + i).slice(0, m - 1)); // back to 一 cell only (六十)
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect.poll(() => live(page)).toContainEqual(expect.stringMatching(/^Đã mua 1 số cho lần quay số 20:00 · /));
  expect((await buyApi(page, [91])).status).toBe(201);
  await cell(page, 91).click();
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect.poll(() => live(page)).toContainEqual('Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.');
  // 4. the countdown is not in a live region
  const inLive = await page.locator('.lucky-draw__left').evaluate((e) => !!e.closest('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"], [role="timer"][aria-live]'));
  expect(inLive).toBe(false);
  // 3. a result shown while S28 is open: S28 (re)opened at 19:59:50 of the draw's day, the draw comes by itself
  const day = (await state(page)).open.day as string;
  await setVnTimeOn(page, day, '19:59:50');
  await page.reload();
  await page.waitForTimeout(500);
  await expect.poll(() => live(page), { timeout: 45_000 }).toContainEqual('Đã có kết quả quay số.');
  await evidence(page, 'TC-072');
  void buyUi;
  void pause;
  void sweep;
});
