/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeExtra, closeOpened, newHv } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-9.4] TC-042 no WebGL: "3D" off, "Chế độ đơn giản" chosen, a line says why', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await page.goto(RUNNER);
  await expect(page.getByRole('radio', { name: '3D' })).toBeDisabled();
  await expect(page.getByRole('radio', { name: 'Chế độ đơn giản' })).toBeChecked();
  await expect(page.getByText('Thiết bị của bạn không chạy được trò chơi 3D. Hãy dùng Chế độ đơn giản.')).toBeVisible();
});
