import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, RUNNER, closeExtra, closeOpened, evidence, newHv, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

export const ERROR_BODY = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';

test('[019:AC-11.8] TC-042 no WebGL: the whole S27 is the 3D error screen', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await voc30(page);
  for (const [n, path] of [[1, RUNNER], [2, QUIZ]] as const) {
    await page.goto(path);
    const t0 = Date.now();
    const err = page.locator('[data-scene3d="error"]');
    await expect(err).toBeVisible({ timeout: 3000 });
    console.log('[TC-042]', path, 'error screen', Date.now() - t0, 'ms after load');
    await expect(page.locator('.lobby.lobby--error')).toHaveCount(1);
    await expect(err.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
    await expect(err.getByText(ERROR_BODY)).toBeVisible();
    await expect(err.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
    await expect(err.locator('[class*="skeleton"]').first()).toBeVisible();
    // nothing of the lobby
    await expect(page.locator('.chibi-stage, .lobby-figure2d')).toHaveCount(0);
    await expect(page.getByLabel('Cấp HSK')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
    await expect(page.getByText('Chế độ đơn giản')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
    await evidence(page, 'TC-042', n);
  }
});
