import { expect, test } from '@playwright/test';
import { classWithSet, closeOpened, evidence, gv, headerLayout, hvOf, newPage } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.1] TC-167 S05: nút "Cửa hàng" ở mép phải, không chồng lấn; không cuộn ngang ở 360 px', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await gv(browser);
  const h = await hvOf(browser, g.page);
  const { cls, set } = await classWithSet(g.page, [h.id]);
  const cookies = await h.ctx.cookies();
  const fails: string[] = [];
  for (const width of [360, 1280]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: 800 } });
    await ctx.addCookies(cookies);
    await page.goto(`/hv/lop/${cls}/bai-tap/${set}`);
    await expect(page.getByRole('link', { name: 'Cửa hàng' }).or(page.getByRole('button', { name: 'Cửa hàng' })).first()).toBeVisible({ timeout: 20_000 });
    await page.waitForLoadState('networkidle');
    const l = await headerLayout(page);
    console.log(width, JSON.stringify(l));
    if (!l) fails.push(`${width}: không có giỏ hàng`);
    else {
      if (!l.cart.rightmost) fails.push(`${width}: không ở mép phải (cách ${l.cart.right})`);
      if (l.overlaps.length) fails.push(`${width}: chồng ${l.overlaps.join(', ')}`);
      if (l.outside.length) fails.push(`${width}: ra ngoài ${l.outside.join(', ')}`);
      if (width === 360 && l.overflow > 0) fails.push(`360: cuộn ngang ${l.overflow}`);
    }
    await evidence(page, 'TC-167', width);
    await ctx.close();
  }
  expect(fails).toEqual([]);
});
