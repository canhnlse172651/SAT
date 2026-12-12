import { test, expect } from '@playwright/test';
import { evidence, loginApi, newGvPage, newPage } from './helpers';

// Precondition "GV seed": a fresh GV is used instead, so a password change can never touch the shared seed account.
test('[001:AC-15.2] [001:AC-15.4] [001:AC-2.3] [001:AC-2.4] TC-061 Đổi mật khẩu bị từ chối: sai hiện tại, trùng, yếu, xác nhận không khớp', async ({ browser }) => {
  const { ctx, page, gv } = await newGvPage(browser, 'Cô Mật Khẩu');
  await page.goto('/gv/tai-khoan');
  const card = page.getByRole('region', { name: 'Đổi mật khẩu' });
  const cur = card.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true });
  const next = card.getByRole('textbox', { name: 'Mật khẩu mới', exact: true });
  const conf = card.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true });
  const tries: [string, string, string, string][] = [
    ['SaiHienTai1', 'MatKhauMoi9', 'MatKhauMoi9', 'Mật khẩu hiện tại không đúng.'],
    [gv.password, gv.password, gv.password, 'Mật khẩu mới phải khác mật khẩu hiện tại.'],
    [gv.password, 'abc', 'abc', 'Mật khẩu phải có 8–64 ký tự, gồm ít nhất một chữ cái và một chữ số.'],
    [gv.password, 'MatKhauMoi9', 'MatKhauKhac9', 'Mật khẩu xác nhận không khớp.'],
  ];
  let n = 0;
  for (const [c, nw, cf, msg] of tries) {
    await cur.fill(c);
    await next.fill(nw);
    await conf.fill(cf);
    await card.getByRole('button', { name: 'Đổi mật khẩu' }).click();
    await expect(card.getByText(msg)).toBeVisible();
    await evidence(page, 'TC-061', ++n);
  }
  await expect(page.getByText('Đã đổi mật khẩu thành công.')).toHaveCount(0);
  const p = await newPage(browser);
  expect((await loginApi(p.page, gv.email, gv.password)).status).toBe(200);
  await p.ctx.close();
  await ctx.close();
});
