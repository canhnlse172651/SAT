import { expect, test } from '@playwright/test';
import { channelInput, city, closeOpened, evidence, inviteBox, openChannel, openCity } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-11.2] TC-072 an invitation moves focus to "Đồng ý" and is announced "{A} muốn trò chuyện với bạn."; closing it returns focus to the "Kênh chung" input', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  await openChannel(b!.page);
  await channelInput(b!.page).focus();
  await a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).click();
  await expect(inviteBox(b!.page)).toBeVisible();
  await expect(inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' })).toBeFocused();
  // announced: an alertdialog named by the line (read on appearance) or a live region with it
  const named = await inviteBox(b!.page).getAttribute('aria-labelledby').then(async (id) => (id ? b!.page.locator(`[id="${id}"]`).innerText() : ''));
  const live = await b!.page.locator('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]').allInnerTexts();
  console.log('TC-072 label', named, '| live', JSON.stringify(live));
  expect(named === 'Trần An muốn trò chuyện với bạn.' || live.some((t) => t.includes('Trần An muốn trò chuyện với bạn.'))).toBe(true);
  await expect(inviteBox(b!.page)).toHaveAccessibleName('Trần An muốn trò chuyện với bạn.');
  await evidence(b!.page, 'TC-072', 1);
  await inviteBox(b!.page).getByRole('button', { name: 'Từ chối' }).click();
  await expect(channelInput(b!.page)).toBeFocused();
});
