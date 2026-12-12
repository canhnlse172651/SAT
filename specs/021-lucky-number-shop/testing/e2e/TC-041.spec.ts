import { expect, test } from '@playwright/test';
import { buyApi, buyButton, cell, closeOpened, confirmBox, evidence, newHv, openLucky, state, waitLoaded, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-8.6] TC-041 a purchase lost on the network: "Chưa mua được. Vui lòng thử lại.", then the recorded truth', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser);
  // 025 (PWA) registers a service worker with a fetch handler: once it controls the page, page.route no longer sees the
  // page's API requests, so the network is cut at the browser-context level (same effect for the page).
  await wallet(page, 500);
  await openLucky(page);
  // let the 025 service worker take control first: routes set while it claims the page can be bypassed
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, undefined, { timeout: 10_000 }).catch(() => undefined);
  // 1. the request never reaches the system
  await ctx.route('**/api/lucky/tickets', (r) => r.abort());
  await cell(page, 1).click();
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toHaveText('Chưa mua được. Vui lòng thử lại.');
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Số dư: 500 xu', { exact: true })).toBeVisible();
  await expect(page.locator('.lucky-mine').getByText('Bạn chưa mua số nào cho lần quay số này.')).toBeVisible();
  let s = await state(page);
  expect(s.balance).toBe(500);
  expect(s.open.tickets).toEqual([]);
  await evidence(page, 'TC-041', 1);
  await ctx.unroute('**/api/lucky/tickets');
  // 2. the request is recorded but its answer is lost
  await ctx.route('**/api/lucky/tickets', async (r) => {
    await r.fetch();
    await r.abort();
  });
  await cell(page, 1).click(); // unchoose 一
  await cell(page, 2).click();
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toHaveText('Chưa mua được. Vui lòng thử lại.');
  await evidence(page, 'TC-041', 2);
  await ctx.unroute('**/api/lucky/tickets');
  // 3. reload: the balance and tickets as recorded
  await page.reload();
  await waitLoaded(page);
  await expect(page.getByText('Số dư: 400 xu', { exact: true })).toBeVisible();
  expect(await page.locator('.lucky-mine .lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['二']);
  await expect(cell(page, 2)).toHaveAttribute('data-state', 'bought');
  // 4. 二 again (S28 no longer lets it be chosen; the purchase is re-sent as another device would) → AC-8.2, no second debit
  const again = await buyApi(page, [2]);
  expect(again.status).toBe(409);
  expect(again.body.error.message).toBe('Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.');
  s = await state(page);
  expect(s.balance).toBe(400);
  expect(s.open.tickets).toEqual([2]);
  await evidence(page, 'TC-041', 3);
});
