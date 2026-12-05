import { test } from '@playwright/test';
import { closeOpened, evidence, expectFullWindowStore, newHv, newPage, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-17.2] TC-168 giỏ hàng ở S09 mở S24 chỉ có giao diện Cửa hàng, "Quay lại" góc trên trái', async ({ browser }) => {
  test.setTimeout(90_000);
  const h = await newHv(browser);
  await wallet(h.page, { balance: 1250 });
  const cookies = await h.ctx.cookies();
  for (const width of [390, 1280]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: 844 } });
    await ctx.addCookies(cookies);
    await page.goto('/hv/xep-hang');
    await page.getByRole('link', { name: 'Cửa hàng' }).click();
    await expectFullWindowStore(page);
    await evidence(page, 'TC-168', width);
    await ctx.close();
  }
});
