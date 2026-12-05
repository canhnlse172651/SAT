import { expect, test } from '@playwright/test';
import { closeOpened, evidence, headerLayout, newHv, newPage } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.1] TC-166 nút giỏ hàng "Cửa hàng" ở góc phải thanh đầu trang của S01, S09, S10, S13', async ({ browser }) => {
  test.setTimeout(120_000);
  const h = await newHv(browser);
  const cookies = await h.ctx.cookies();
  const fails: string[] = [];
  const seen: Record<string, unknown> = {};
  for (const width of [390, 1280]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: 844 } });
    await ctx.addCookies(cookies);
    for (const [id, path] of [['S01', '/hv'], ['S09', '/hv/xep-hang'], ['S10', '/hv/ho-so'], ['S13', '/tu-hoc']]) {
      await page.goto(path!);
      await expect(page.getByRole('link', { name: 'Cửa hàng' }).or(page.getByRole('button', { name: 'Cửa hàng' })).first()).toBeVisible({ timeout: 20_000 });
      const l = await headerLayout(page);
      seen[`${id}@${width}`] = l;
      if (!l) {
        fails.push(`${id}@${width}: không có nút giỏ hàng trên thanh đầu trang`);
        continue;
      }
      if (!l.cart.rightmost) fails.push(`${id}@${width}: giỏ hàng không ở góc phải (cách mép ${Math.round(l.cart.right)} px)`);
      if (l.cart.w < 44 || l.cart.h < 44) fails.push(`${id}@${width}: vùng chạm ${Math.round(l.cart.w)}×${Math.round(l.cart.h)}`);
      if (l.overlaps.length) fails.push(`${id}@${width}: chồng ${l.overlaps.join(', ')}`);
      if (l.outside.length) fails.push(`${id}@${width}: ra ngoài ${l.outside.join(', ')}`);
      if (!l.title?.visible) fails.push(`${id}@${width}: tên màn hình không hiển thị đủ`);
      await evidence(page, 'TC-166', `${id}-${width}`);
    }
    await ctx.close();
  }
  console.log(JSON.stringify(seen));
  expect(fails).toEqual([]);
});
