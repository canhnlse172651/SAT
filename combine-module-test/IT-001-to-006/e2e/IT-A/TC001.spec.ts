import { expect, test } from '@playwright/test';
import { ORIGIN, call, shot, wizardStep1 } from './helpers';

test.use({ viewport: { width: 1280, height: 800 } });

test('TC001 [001:AC-1.1] [002:AC-3.4] [003:AC-6.4] [001:AC-11.5] [006:AC-1.4] [001:AC-20.2] [003:AC-3.6] [003:AC-4.6] GV mới đăng ký ở A02 vào T01 với workspace trống ở mọi module và Kho tự học có Bộ nội dung mẫu HSK', async ({
  page,
}) => {
  // 1. A02 → T01.
  await page.request.delete('/api/dev/throttles', { headers: { Origin: ORIGIN } });
  await page.goto('/dang-ky');
  await page.getByLabel('Họ tên').fill('Thầy Bình');
  await page.getByLabel('Email').fill('binh.it@sat.dev');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('BinhHSK2026');
  await page.getByLabel('Xác nhận mật khẩu').fill('BinhHSK2026');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(page).toHaveURL(/\/gv$/);
  await expect.soft(page.getByText('Thầy Bình').first()).toBeVisible();
  await shot(page, 'TC001', 1);

  // 2. T05 empty.
  await page.goto('/gv/giao-trinh');
  await expect.soft(page.getByText('Bạn chưa có giáo trình nào', { exact: true })).toBeVisible();
  await expect.soft(page.getByRole('button', { name: 'Tạo giáo trình' }).first()).toBeVisible();
  await expect.soft(page.getByText(/HSK1 Giao tiếp IT-/)).toHaveCount(0);
  await shot(page, 'TC001', 2);

  // 3. T02 empty.
  await page.goto('/gv/lop-hoc');
  await expect
    .soft(
      page.getByText('Bạn chưa có lớp nào. Tạo lớp đầu tiên để bắt đầu giảng dạy.', {
        exact: true,
      }),
    )
    .toBeVisible();
  await expect
    .soft(
      page
        .getByRole('main')
        .getByRole('button', { name: 'Tạo lớp' })
        .or(page.getByRole('main').getByRole('link', { name: 'Tạo lớp' }))
        .first(),
    )
    .toBeVisible();
  await shot(page, 'TC001', 3);

  // 4. T11 empty.
  await page.goto('/gv/hoc-vien');
  await expect.soft(page.getByText('Chưa có học viên nào.', { exact: true })).toBeVisible();
  await expect.soft(page.getByRole('button', { name: 'Thêm học viên' }).first()).toBeVisible();
  await expect.soft(page.getByRole('button', { name: 'Import Excel' }).first()).toBeVisible();
  await expect.soft(page.getByText(/hv[123]@sat\.dev/)).toHaveCount(0);
  await shot(page, 'TC001', 4);

  // 5. T10 empty.
  await page.goto('/gv/bai-thi');
  await expect.soft(page.getByText('Chưa có bài thi nào', { exact: true })).toBeVisible();
  await expect
    .soft(
      page
        .getByRole('button', { name: 'Tạo bài thi' })
        .or(page.getByRole('link', { name: 'Tạo bài thi' }))
        .first(),
    )
    .toBeVisible();
  await shot(page, 'TC001', 5);

  // 6. Sidebar "Kho tự học" (no "Tự học") → T23 with the starter HSK set.
  const nav = page.getByRole('navigation').first();
  await expect.soft(nav.getByRole('link', { name: 'Kho tự học' })).toBeVisible();
  await expect.soft(nav.getByRole('link', { name: 'Tự học', exact: true })).toHaveCount(0);
  await nav.getByRole('link', { name: 'Kho tự học' }).click();
  await expect.soft(page).toHaveURL(/\/gv\/kho-tu-hoc$/);
  await page.waitForLoadState('networkidle');
  await shot(page, 'TC001', 6);
  const t23 = (await page.getByRole('main').innerText()).replace(/\s+/g, ' ');
  test.info().annotations.push({ type: 'T23', description: t23.slice(0, 300) });
  await expect.soft(page.getByText('Đang xây dựng', { exact: false })).toHaveCount(0);
  await expect.soft(page.getByText(/Bộ nội dung mẫu HSK|HSK/).first()).toBeVisible();

  // 7. T03 step 2 / step 3 empty states.
  await wizardStep1(page, 'Lớp HSK1-A Sáng', '2026-10-30');
  await expect.soft(page.getByText('Bạn chưa có học viên nào.', { exact: true })).toBeVisible();
  await expect.soft(page.getByRole('button', { name: 'Tạo học viên mới' }).first()).toBeVisible();
  await shot(page, 'TC001', '7a');
  await page.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await expect
    .soft(
      page.getByText('Bạn chưa có giáo trình nào. Hãy tạo giáo trình trước để gán cho lớp.', {
        exact: true,
      }),
    )
    .toBeVisible();
  await expect.soft(page.getByRole('button', { name: 'Tải lại danh sách' })).toBeVisible();
  await shot(page, 'TC001', '7b');
  expect((await call(page, 'GET', '/session')).body.user.displayName).toBe('Thầy Bình');
});
