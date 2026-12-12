import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gv, T28 } from './helpers';

test.afterAll(closeOpened);

// chờ 016: T23 – T27 are still placeholders ("Đang xây dựng") without the Kho tự học navigation.
test('[017:AC-14.1] TC-124 T23 → "Giá Cửa hàng" → T28 → các mục khác mở T23 – T27 thật', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await gv(browser);
  await page.goto('/gv/kho-tu-hoc');
  await evidence(page, 'TC-124', 1);
  await expect(page.getByText(/Đang xây dựng/)).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Kho tự học' }).getByRole('link', { name: 'Giá Cửa hàng' }).click();
  await expect(page).toHaveURL(new RegExp(`${T28}$`));
  for (const name of ['Tổng quan', 'Từ vựng tự học', 'Nghe & hội thoại', 'Đề thi thử HSK', 'Chữ Hán & bộ thủ']) {
    await page.goto(T28);
    await page.getByRole('navigation', { name: 'Kho tự học' }).getByRole('link', { name }).click();
    await expect(page.getByText(/Đang xây dựng/)).toHaveCount(0);
  }
});
