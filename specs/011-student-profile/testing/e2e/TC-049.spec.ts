// Save / reset without network keep X and the unsaved choices; a failed figure load shows an error with "Thử lại".
import { expect, test } from '@playwright/test';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv } from './helpers';
import {
  LOAD_ERROR, SAVE_FAILED, area, body, describeFigure, drawn, fig, myFigure, openBtn, openDialog, preview, radio, resetBtn,
  saveBtn, saveFigure,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-17.5] [011:AC-17.8] TC-049 offline save / reset fail safely; figure load error with "Thử lại"', async ({ browser }) => {
  test.setTimeout(150_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  const X = body('female', { hair: 'bun' });
  await saveFigure(page, X);
  const saved = await myFigure(page);
  // 1. change the hair, offline, "Lưu"
  await openDialog(page);
  await radio(page, 'Tóc buộc hai bên').click();
  const unsaved = await fig(preview(page));
  await ctx.setOffline(true);
  await saveBtn(page).click();
  await expect(page.getByRole('alert').filter({ hasText: SAVE_FAILED }).first()).toBeVisible();
  await expect(preview(page)).toHaveAttribute('data-figure', unsaved!);
  await evidence(page, 'TC-049', 1);
  // 2. offline, "Đặt lại mặc định" + confirm
  await resetBtn(page).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: SAVE_FAILED }).first()).toBeVisible();
  await expect(preview(page)).toHaveAttribute('data-figure', unsaved!);
  await evidence(page, 'TC-049', 2);
  await ctx.setOffline(false);
  expect(await myFigure(page), '1–2: X kept').toEqual(saved);
  // 3. GET /api/me/figure → 500, open S10
  await page.route('**/api/me/figure', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ status: 500, body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}', contentType: 'application/json' }) : route.continue(),
  );
  await page.goto(S10);
  const section = page.getByRole('region', { name: 'Nhân vật của tôi' });
  await expect(section.getByText(LOAD_ERROR, { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(section.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(section.locator('[data-figure]'), 'no default figure as if it were the HV’s').toHaveCount(0);
  await expect(section.getByRole('img', { name: /Nhân vật: / })).toHaveCount(0);
  await expect(openBtn(page)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Đổi ảnh đại diện' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Đổi ảnh bìa' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Đổi mật khẩu', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Đổi ảnh đại diện' }).click();
  await expect(page.getByText('Chọn ảnh từ thiết bị').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await evidence(page, 'TC-049', 3);
  // 4. unblock, "Thử lại"
  await page.unroute('**/api/me/figure');
  await section.getByRole('button', { name: 'Thử lại' }).click();
  await drawn(area(page));
  await expect(area(page)).toHaveAttribute('data-figure', describeFigure(X));
  await expect(openBtn(page)).toBeEnabled();
  await evidence(page, 'TC-049', 4);
});
