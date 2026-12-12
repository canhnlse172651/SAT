import { test, expect, type Page } from '@playwright/test';
import { clearThrottles, devSession, evidence, newPage, SEED_GV, T11 } from './helpers';

/** No horizontal scrolling, and every visible input has a label that screen readers read. */
async function checkPage(page: Page, labels: string[]) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(0);
  for (const l of labels) {
    await expect(page.getByLabel(l).first()).toBeVisible(); // label text (may carry a required '*')
    await expect(page.getByRole(l === 'Tìm học viên' ? 'searchbox' : 'textbox', { name: l, exact: true }).first()).toBeVisible(); // name read aloud
  }
  const unlabeled = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLInputElement>('input, textarea, select')]
      .filter((el) => el.type !== 'hidden' && el.offsetParent !== null)
      .filter((el) => !(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')))
      .map((el) => el.outerHTML.slice(0, 120)),
  );
  expect(unlabeled, `inputs without a label on ${page.url()}`).toEqual([]);
}

test('[001:NFR-8] TC-080 A01–A05 ở 360/430 px, T11/T12/T17 ở 1024 px, đăng nhập chỉ bằng bàn phím', async ({ browser }) => {
  test.setTimeout(120_000);
  // 1. A01, A02, A03, A05 at 360 and 430 px
  let n = 0;
  for (const width of [360, 430]) {
    const { ctx, page } = await newPage(browser, { width, height: 800 });
    const screens: [string, string[]][] = [
      ['/dang-nhap', ['Email', 'Mật khẩu']],
      ['/dang-ky', ['Họ tên', 'Email', 'Mật khẩu', 'Xác nhận mật khẩu']],
      ['/quen-mat-khau', ['Email']],
      ['/khong-tim-thay', []],
    ];
    for (const [path, labels] of screens) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await checkPage(page, labels);
      if (width === 360) await evidence(page, 'TC-080', ++n);
    }
    await ctx.close();
  }

  // 2. T11, T12, T17 at 1024 px
  const gv = await newPage(browser, { width: 1024, height: 768 });
  await devSession(gv.page, { role: 'GV' });
  await gv.page.goto(T11);
  await expect(gv.page.getByRole('table', { name: 'Danh sách học viên' })).toBeVisible();
  await checkPage(gv.page, ['Tìm học viên']);
  await evidence(gv.page, 'TC-080', ++n);
  await gv.page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  await checkPage(gv.page, ['Họ tên', 'Email', 'Số điện thoại', 'Ghi chú']);
  await gv.page.getByRole('dialog').getByRole('tab', { name: 'Import Excel' }).click();
  await checkPage(gv.page, []);
  await expect(gv.page.getByLabel('Chọn tệp Excel')).toHaveCount(1);
  await evidence(gv.page, 'TC-080', ++n);
  await gv.page.keyboard.press('Escape');
  await gv.page.goto('/gv/tai-khoan');
  await checkPage(gv.page, ['Họ tên', 'Email mới', 'Mật khẩu mới', 'Xác nhận mật khẩu']);
  await evidence(gv.page, 'TC-080', ++n);
  await gv.ctx.close();

  // 3. A01 with the keyboard only
  const { ctx, page } = await newPage(browser, { width: 1280, height: 800 });
  await page.goto('/dang-nhap');
  await clearThrottles(page);
  const email = page.getByRole('textbox', { name: 'Email', exact: true });
  for (let k = 0; k < 15 && !(await email.evaluate((el) => el === document.activeElement)); k++) await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await page.keyboard.type(SEED_GV.email);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Mật khẩu', exact: true })).toBeFocused();
  await page.keyboard.type(SEED_GV.password);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/gv(\/|$)/, { timeout: 15_000 });
  await evidence(page, 'TC-080', ++n);
  await ctx.close();
});
