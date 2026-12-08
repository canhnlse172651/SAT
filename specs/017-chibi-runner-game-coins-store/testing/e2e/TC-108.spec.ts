import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, LOBBY, newHv } from './helpers';

test.afterAll(closeOpened);

const LINE = 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.';

async function expectOnlyError(page: Page) {
  const err = page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await expect(err.getByText(LINE)).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' }).or(err.getByRole('link', { name: 'Về trang chủ' }))).toBeVisible();
  await expect(page.getByLabel('Cấp HSK')).toHaveCount(0);
  await expect(page.getByRole('switch', { name: 'Âm thanh' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
  await expect(page.getByRole('img', { name: /^Nhân vật/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
}

// V26-96: WebGL tắt → sảnh trò chạy chỉ là màn hình lỗi 3D.
test('[017:AC-12.14] TC-108 WebGL tắt: sảnh trò chạy chỉ hiển thị màn hình lỗi 3D', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { noWebGL: true });
  const starts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/game/runs')) starts.push(r.url());
  });
  // Bước 1 (test case sửa 2026-12-05): chỉ mở sảnh bằng đường dẫn — với WebGL tắt S26 cũng là màn hình lỗi 3D (019 V26-96).
  await page.goto(LOBBY);
  await expectOnlyError(page);
  // Bước 2: theo dõi yêu cầu mạng thêm một lúc — không có POST /api/game/runs.
  await page.waitForTimeout(3000);
  await expectOnlyError(page);
  await evidence(page, 'TC-108', 1);
  expect(starts, 'không POST /api/game/runs').toEqual([]);
});
