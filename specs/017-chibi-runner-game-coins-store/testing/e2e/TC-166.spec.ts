import { expect, test } from '@playwright/test';
import { closeOpened, evidence, headerStore, newHv, newPage } from './helpers';

test.afterAll(closeOpened);

// V26-105: AC-17.1 is negative — no cart icon and no "Cửa hàng" button / link on the HV header at any width.
test('[017:AC-17.1] TC-166 không có biểu tượng giỏ hàng hay nút "Cửa hàng" trên thanh đầu trang của S01, S09, S10, S13 (390 và 1280 px)', async ({ browser }) => {
  test.setTimeout(120_000);
  const h = await newHv(browser);
  const cookies = await h.ctx.cookies();
  const fails: string[] = [];
  const seen: Record<string, unknown> = {};
  for (const width of [390, 1280]) {
    const { ctx, page } = await newPage(browser, { viewport: { width, height: 844 } });
    await ctx.addCookies(cookies);
    for (const [id, path, name] of [['S01', '/hv', 'Lớp của tôi'], ['S09', '/hv/xep-hang', 'Bảng xếp hạng lớp'], ['S10', '/hv/ho-so', 'Hồ sơ của tôi'], ['S13', '/tu-hoc', 'Tự học']]) {
      await page.goto(path!);
      await expect(page.locator('header.hv-head h1')).toHaveText(name!, { timeout: 20_000 });
      await page.waitForLoadState('networkidle').catch(() => undefined);
      const l = await headerStore(page);
      seen[`${id}@${width}`] = l && { controls: l.controls.map((c) => `${c.name}${c.title ? ` (${c.title})` : ''} [${c.icons.join(',')}]`), store: l.store, shellLinks: l.shellLinks, title: l.title };
      if (!l) {
        fails.push(`${id}@${width}: không thấy thanh đầu trang của HV`);
        continue;
      }
      if (l.store.length) fails.push(`${id}@${width}: thanh đầu trang có lối vào Cửa hàng: ${l.store.join(' | ')}`);
      if (!l.title.visible || l.title.text !== name) fails.push(`${id}@${width}: tên màn hình "${l.title.text}" không hiển thị đủ`);
      if (l.outside.length) fails.push(`${id}@${width}: nút ra ngoài cửa sổ: ${l.outside.join(', ')}`);
      await expect(page.locator('header.hv-head').getByRole('link', { name: 'Cửa hàng' })).toHaveCount(0);
      await expect(page.locator('header.hv-head').getByRole('button', { name: 'Cửa hàng' })).toHaveCount(0);
      await evidence(page, 'TC-166', `${id}-${width}`);
    }
    await ctx.close();
  }
  console.log(JSON.stringify(seen));
  expect(fails).toEqual([]);
});
