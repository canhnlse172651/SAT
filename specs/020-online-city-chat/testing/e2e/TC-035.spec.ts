import { expect, test } from '@playwright/test';
import { city, closeOpened, evidence, inviteBox, openCity, within } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-6.2] TC-035 "Trò chuyện" at B: A waits ("Đang chờ {B} đồng ý…" + "Hủy lời mời"), B gets "{A} muốn trò chuyện với bạn." with "Đồng ý" / "Từ chối" within 1 s', async ({ browser }) => {
  test.setTimeout(150_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích']);
  await openCity(a!.page);
  await openCity(b!.page);
  const chat = a!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' });
  await expect(chat).toBeVisible();
  await chat.click();
  const t0 = Date.now();
  const ms = await within(async () => inviteBox(b!.page).isVisible(), 3000, 20);
  console.log('TC-035', ms, Date.now() - t0);
  expect(ms).toBeLessThanOrEqual(1000);
  await expect(a!.page.getByText('Đang chờ Lê Bích đồng ý…', { exact: true })).toBeVisible();
  await expect(a!.page.getByRole('button', { name: 'Hủy lời mời' })).toBeVisible();
  await expect(inviteBox(b!.page)).toContainText('Trần An muốn trò chuyện với bạn.');
  await expect(inviteBox(b!.page).getByRole('button', { name: 'Đồng ý' })).toBeVisible();
  await expect(inviteBox(b!.page).getByRole('button', { name: 'Từ chối' })).toBeVisible();
  await evidence(a!.page, 'TC-035', 1);
  await evidence(b!.page, 'TC-035', 2);
});
