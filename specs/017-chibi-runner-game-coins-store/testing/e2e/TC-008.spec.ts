import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLobby } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.1] TC-008 sảnh trò chạy của HV mới: nhân vật mặc định, 0 xu, chưa có kỷ lục', async ({ browser }) => {
  const { page } = await newHv(browser);
  await openLobby(page);
  await expect(page.getByRole('img', { name: /Nhân vật: Mặc định/ }).first()).toBeAttached();
  await expect(page.getByText('0 xu', { exact: true })).toBeVisible();
  await expect(page.getByText('Hôm nay: 0/300 xu')).toBeVisible();
  await expect(page.getByText('Kỷ lục: chưa có')).toBeVisible();
  await evidence(page, 'TC-008');
});
