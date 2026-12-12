import { test, expect } from '@playwright/test';
import {
  activeStudent,
  clearThrottles,
  evidence,
  HV_VIEW,
  newGvPage,
  newPage,
  passwordOf,
  resetPathOf,
  row,
  seedGvPage,
  SEED_HV_PASSWORD,
  signIn,
  T11,
  waitMails,
  waitStatus,
} from './helpers';

const WRONG = 'Email hoặc mật khẩu không đúng.';
const LOCKED = 'Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau 15 phút.';

test('[001:AC-4.4] TC-016 Đăng nhập đúng đưa bộ đếm về 0; đặt lại mật khẩu gỡ tạm khóa', async ({ browser }) => {
  const { ctx: gvCtx, page: gv } = await seedGvPage(browser);
  const { ctx, page } = await newPage(browser, HV_VIEW);
  await page.goto('/dang-nhap');
  await clearThrottles(page);

  // 1. hv3: 4 wrong, 1 right, 4 wrong → never locked
  for (let k = 1; k <= 4; k++) {
    await signIn(page, 'hv3@sat.dev', `SaiMatKhau${k}`);
    await expect(page.getByText(WRONG)).toBeVisible();
  }
  await signIn(page, 'hv3@sat.dev', SEED_HV_PASSWORD);
  await expect(page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await ctx.clearCookies();
  for (let k = 1; k <= 4; k++) {
    await signIn(page, 'hv3@sat.dev', `SaiMatKhau${k}`);
    await expect(page.getByText(WRONG)).toBeVisible();
    await expect(page.getByText(LOCKED)).toHaveCount(0);
  }
  await evidence(page, 'TC-016', 1);

  // 2. a new HV: 5 wrong → locked; the GV clicks "Đặt lại mật khẩu"; new password works at once
  const hv = await activeStudent(gv);
  for (let k = 1; k <= 5; k++) await signIn(page, hv.email, `SaiMatKhau${k}`);
  await expect(page.getByText(LOCKED)).toBeVisible();
  await gv.goto(T11);
  await gv.getByRole('searchbox', { name: 'Tìm học viên' }).fill(hv.email);
  await expect(row(gv, hv.name)).toBeVisible();
  await gv.getByRole('button', { name: `Đặt lại mật khẩu ${hv.name}` }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  const [mail] = await waitMails(gv, hv.email, 'new_password');
  await waitStatus(gv, hv.id, 'active');
  await signIn(page, hv.email, passwordOf(mail!));
  await expect(page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await evidence(page, 'TC-016', 2);
  await ctx.clearCookies();

  // 3. a self-registered GV: 5 wrong → locked; reset through A03; new password works at once
  const other = await newGvPage(browser);
  await other.ctx.close();
  await page.setViewportSize({ width: 1280, height: 800 });
  for (let k = 1; k <= 5; k++) await signIn(page, other.gv.email, `SaiMatKhau${k}`);
  await expect(page.getByText(LOCKED)).toBeVisible();
  await page.getByRole('link', { name: 'Quên mật khẩu?' }).click();
  await expect(page.getByRole('heading', { name: 'Quên mật khẩu', level: 1 })).toBeVisible();
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(other.gv.email);
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  const [reset] = await waitMails(page, other.gv.email, 'gv_password_reset');
  await page.goto(resetPathOf(reset!));
  await page.getByRole('textbox', { name: 'Mật khẩu mới', exact: true }).fill('MatKhauMoi456');
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('MatKhauMoi456');
  await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  await expect(page.getByText('Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.')).toBeVisible();
  await signIn(page, other.gv.email, 'MatKhauMoi456');
  await expect(page).toHaveURL(/\/gv(\/|$)/, { timeout: 15_000 });
  await evidence(page, 'TC-016', 3);

  await clearThrottles(page);
  await ctx.close();
  await gvCtx.close();
});
