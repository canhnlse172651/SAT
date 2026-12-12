import { test } from '@playwright/test';
import { closeOpened, evidence, expectFullWindowStore, newHv, newPage, S24, storeFromMap, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-105: no cart icon — S24 is opened from the S26 building "Cửa hàng" and by its direct link.
test('[017:AC-17.2] TC-168 S24 (từ công trình "Cửa hàng" của S26 và đường dẫn trực tiếp) chỉ có giao diện Cửa hàng, "Quay lại" góc trên trái, không nút giỏ hàng', async ({ browser }) => {
  test.setTimeout(180_000);
  const h = await newHv(browser);
  await wallet(h.page, { balance: 1250 });
  const cookies = await h.ctx.cookies();
  for (const width of [390, 1280]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: 844 } });
    await ctx.addCookies(cookies);
    // 1. S26 → công trình "Cửa hàng"
    await storeFromMap(page);
    await expectFullWindowStore(page);
    await evidence(page, 'TC-168', `${width}-map`);
    // 2. đóng S24 ("Quay lại"), mở /tu-hoc/cua-hang trực tiếp
    await page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first().click();
    await page.waitForURL((u) => !u.pathname.endsWith('/tu-hoc/cua-hang'), { timeout: 15_000 });
    await page.goto(S24);
    await expectFullWindowStore(page);
    await evidence(page, 'TC-168', `${width}-link`);
    await ctx.close();
  }
});
