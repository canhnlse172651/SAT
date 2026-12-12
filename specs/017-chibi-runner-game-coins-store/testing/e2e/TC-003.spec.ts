import { expect, test } from '@playwright/test';
import { closeOpened, newPage, S22, S23, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-1.3] TC-003 chưa đăng nhập → A01 rồi về đúng màn hình', async ({ browser }) => {
  test.setTimeout(120_000);
  const cases: [string, RegExp][] = [
    [S22, /\/giai-tri$/],
    [S24, /\/tu-hoc\/cua-hang$/],
    [S23, /\/giai-tri$/],
  ];
  for (const [path, after] of cases) {
    const { ctx, page } = await newPage(browser);
    await page.goto(path);
    await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/);
    await page.getByLabel('Email').fill('hv1@sat.dev');
    await page.getByLabel('Mật khẩu').fill('HocVien2026');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(after, { timeout: 20_000 });
    await ctx.close();
  }
});
