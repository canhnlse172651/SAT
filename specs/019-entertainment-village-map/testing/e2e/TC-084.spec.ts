/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-14.6] TC-084 "Lịch sử xu" or an invitation closes the menu; the walk goes on', async ({ browser }) => {
  test.setTimeout(300000);
  const a = await newHv(browser, { viewport: HD });
  const b = await newHv(browser, { viewport: HD });
  await openMap(b.page);
  await openMap(a.page);
  // precondition: A and B near each other, A walking — both walk the same long way (the dairy farm), B just behind
  await Promise.all([guideTo(b.page, 'Trang trại bò sữa'), guideTo(a.page, 'Trang trại bò sữa')]);
  await expect.poll(async () => (await village(a.page)).player.walking, { timeout: 5000 }).toBe(true);
  const menu = a.page.locator('#village-guide-menu');
  // 1. A: menu, then "Lịch sử xu"
  await clickAt(a.page, guideButton(a.page));
  await expect(menu).toBeVisible();
  await clickAt(a.page, a.page.getByRole('button', { name: 'Lịch sử xu' }));
  const hist = a.page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(hist).toBeVisible();
  await expect(menu).toBeHidden();
  await evidence(a.page, 'TC-084', 'history');
  expect((await village(a.page)).player.walking, '1: A still walking').toBe(true);
  // 2. close the history, open the menu again; B invites A
  await a.page.keyboard.press('Escape');
  await expect(hist).toBeHidden();
  await clickAt(a.page, guideButton(a.page));
  await expect(menu).toBeVisible();
  const va = await village(a.page);
  const vb = await village(b.page);
  console.log('[TC-084] distance A–B', Math.hypot(va.player.x - vb.player.x, va.player.z - vb.player.z).toFixed(2));
  // the floating button rides on A's walking chibi: B reaches it by keyboard (focus + Enter)
  const inv = b.page.getByRole('button', { name: `Trò chuyện với ${a.name}` }).first();
  await inv.focus();
  await b.page.keyboard.press('Enter');
  const invite = a.page.getByText(`${b.name} muốn trò chuyện với bạn.`).first();
  await expect(invite).toBeVisible({ timeout: 10_000 });
  await expect(menu).toBeHidden();
  await evidence(a.page, 'TC-084', 'invite');
  expect((await village(a.page)).player.walking, '2: A still walking').toBe(true);
});
