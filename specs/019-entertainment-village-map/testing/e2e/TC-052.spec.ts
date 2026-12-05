/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, closeExtra, closeOpened, newHv, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.4] TC-052 no WebGL: the lobby shows the 2D figure, everything works', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await voc30(page);
  await page.goto(RUNNER);
  await expect(page.locator('.lobby-figure2d')).toBeVisible();
  await expect(page.locator('.chibi-stage')).toHaveCount(0);
  await page.getByLabel('Cấp HSK').selectOption({ label: 'HSK 1' });
  await page.getByRole('switch', { name: 'Âm thanh' }).click();
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/\/tu-hoc\/tro-choi\//);
  await expect(page.getByRole('button', { name: 'Kết thúc lượt' })).toBeVisible();
});
