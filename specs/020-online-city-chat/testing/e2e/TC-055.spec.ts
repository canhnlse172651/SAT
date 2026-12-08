import { expect, test, type Page } from '@playwright/test';
import { blockAsk, city, closeOpened, evidence, inviteBox, inviteFromList, menu, onlineButton, openCity, optionsButton, player, playersDialog, row, startChat, state, within } from './helpers';

test.afterEach(closeOpened);

/** Records every toast text shown on `page` from now on (window.__toasts). */
async function watchToasts(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__toasts = [];
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll('.toast__msg').forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el);
          w.__toasts.push(el.textContent);
        }
      });
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  });
}
const toasts = (page: Page): Promise<string[]> => page.evaluate(() => (window as any).__toasts ?? []);

test('[020:AC-8.6] TC-055 blocking the partner ends the chat as AC-7.6; blocking the inviter of a pending invitation closes it silently for the blocked (AC-8.5, V26-97 Q3); blocking an HV A invited closes it with "Lời mời đã bị hủy."', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b, c, d] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường', 'Đỗ Dũng']);
  for (const hv of [a!, b!, c!, d!]) await openCity(hv.page);
  // 1. chat, then A blocks B ("Tùy chọn" → "Chặn" → "Chặn")
  await startChat(a!, b!);
  await optionsButton(a!.page).click();
  await menu(a!.page).getByRole('menuitem', { name: 'Chặn' }).click();
  await blockAsk(a!.page, 'Lê Bích').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(b!.page.locator('#city-tabpanel-chat').getByText('Trần An đã rời cuộc trò chuyện.')).toBeVisible();
  await expect.poll(async () => (await state(a!.page)).chat).toBeNull();
  await evidence(b!.page, 'TC-055', 1);

  // 2. C invites A; while the box shows, A blocks C from "Người chơi online"
  await expect.poll(async () => (await player(c!.page, a!.id))?.near, { timeout: 10_000 }).toBe(true);
  await inviteFromList(c!.page, a!.id);
  await expect(inviteBox(a!.page)).toBeVisible();
  await expect(c!.page.getByText('Đang chờ Trần An đồng ý…')).toBeVisible();
  await watchToasts(c!.page);
  await onlineButton(a!.page).click();
  await row(a!.page, c!.id).getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, 'Phạm Cường').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(inviteBox(a!.page)).toHaveCount(0);
  const t2 = await within(async () => (await c!.page.getByText('Đang chờ Trần An đồng ý…').count()) === 0, 5000, 25);
  console.log('TC-055 step 2 waiting line gone ms', t2);
  expect(t2, 'waiting line on C gone').toBeLessThanOrEqual(2000);
  // close the list with its "Đóng" (after the invitation box closed, focus went back to the "Kênh chung" round button,
  // outside the list, so Esc there does not close the list — noted in the report)
  await playersDialog(a!.page).getByRole('button', { name: 'Đóng' }).first().click();
  await expect(playersDialog(a!.page)).toHaveCount(0);

  // 3. A invites D; while it is pending, A blocks D from the list
  await expect.poll(async () => (await player(a!.page, d!.id))?.near, { timeout: 10_000 }).toBe(true);
  await inviteFromList(a!.page, d!.id);
  await expect(inviteBox(d!.page)).toBeVisible();
  await onlineButton(a!.page).click();
  await row(a!.page, d!.id).getByRole('button', { name: 'Chặn', exact: true }).click();
  await blockAsk(a!.page, 'Đỗ Dũng').getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(inviteBox(d!.page)).toHaveCount(0, { timeout: 3000 });
  await expect(a!.page.getByText('Đang chờ Đỗ Dũng đồng ý…')).toHaveCount(0);
  await expect(d!.page.getByText('Lời mời đã bị hủy.')).toBeVisible({ timeout: 3000 });
  await evidence(d!.page, 'TC-055', 3);

  // step 2 continued: C stays silent for 35 s after the block
  await c!.page.waitForTimeout(35_000);
  await expect(c!.page.getByText('Lời mời đã bị hủy.')).toHaveCount(0);
  await expect(c!.page.getByText('Lời mời đã hết hạn.')).toHaveCount(0);
  expect(await toasts(c!.page), 'toasts on C after being blocked').toEqual([]);
  await evidence(c!.page, 'TC-055', 2);
});
