import { expect, test } from '@playwright/test';
import { HD, PHONE, closeOpened, evidence, newHv } from './helpers';

test.afterEach(closeOpened);
const ORDER = ['Lớp của tôi', 'Bài thi', 'Tự học', 'Giải trí', 'Xếp hạng', 'Tài khoản'];

test('[019:AC-1.1] TC-001 "Giải trí" right after "Tự học" in the HV tab bar / sidebar', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const vp of [PHONE, HD]) {
    const { page } = await newHv(browser, { viewport: vp });
    for (const path of ['/hv', '/hv/bai-thi', '/hv/xep-hang', '/hv/ho-so']) {
      await page.goto(path);
      const nav = page.getByRole('navigation', { name: 'Thanh tab' });
      await expect(nav).toBeVisible();
      const names = (await nav.getByRole('link').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
      expect(names, `${path} @ ${vp.width}`).toEqual(ORDER);
      await expect(nav.getByRole('link', { name: 'Giải trí' })).toHaveAttribute('href', '/giai-tri');
    }
    await evidence(page, 'TC-001', vp.width);
  }
});
