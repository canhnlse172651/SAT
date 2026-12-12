import { expect, test } from '@playwright/test';
import { api, apiStatus, closeOpened, evidence, newHv, S25 } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.3] [018:AC-14.6] [018:AC-14.7] [018:NFR-7] TC-089 Không WebGL: màn hình lỗi 3D thay toàn bộ S25, "Về trang chủ" → S01, không lượt / không trừ xu', async () => {
  const { page } = await newHv({ balance: 100, noWebGL: true });
  // 1. mở thẳng S25 (S26 cũng chỉ hiện màn hình lỗi 3D khi không có WebGL)
  await page.goto(S25);
  const err = page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  // 2. màn hình, cây trợ năng, tiêu điểm
  await expect(err.locator('.scene3d-error__skeleton')).toBeAttached();
  const title = page.getByRole('heading', { name: 'Không tải được hình 3D' });
  await expect(title).toBeVisible();
  await expect(title).toBeFocused();
  await expect(page.getByRole('alert').filter({ hasText: 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(page.locator('[data-quiz-state]')).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Lời MC' })).toHaveCount(0);
  await expect(page.getByText(/Thể lệ · Bước/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toHaveCount(0);
  await expect(page.getByText(/^Câu \d+\/20$/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Kết quả|Bạn đã thua|Bạn đã thắng/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
  await expect(page.getByText('Thiết bị của bạn không hiển thị được trường quay 3D. Bạn vẫn chơi được đầy đủ.')).toHaveCount(0);
  await evidence(page, 'TC-089', 1);
  // 3. "Về trang chủ"
  await page.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page).toHaveURL(/\/hv$/);
  await evidence(page, 'TC-089', 2);
  // 4.
  expect(await apiStatus(page)).toBe(false);
  const g = await api(page, 'GET', '/api/game');
  console.log('GET /api/game balance', g.balance ?? g.wallet?.balance);
  expect(g.balance ?? g.wallet?.balance).toBe(100);
});
