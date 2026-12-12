import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, TOPICS, closeOpened, evidence, gvPage, seedHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-11.7] TC-062 no GV screen has "Giao tiếp hằng ngày", no way to edit the content on S31', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await gvPage(browser);
  for (const p of ['/gv/kho-tu-hoc', '/gv/kho-tu-hoc/tu-vung', '/gv/kho-tu-hoc/nghe-hoi-thoai', '/gv/kho-tu-hoc/de-thi-thu', '/gv/kho-tu-hoc/chu-han', '/gv/kho-tu-hoc/gia-cua-hang']) {
    await gv.page.goto(p);
    await expect(gv.page.locator('main')).toBeVisible();
    await gv.page.waitForLoadState('networkidle');
    await expect(gv.page.getByText(/Giao tiếp hằng ngày|Phố giao tiếp|Chủ đề giao tiếp/), p).toHaveCount(0);
    for (const t of ['Khách sạn · 酒店', 'Sân bay · 机场', '餐厅 cāntīng']) await expect(gv.page.getByText(t), p).toHaveCount(0);
  }
  await evidence(gv.page, 'TC-062', 'gv');
  const hv = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const t of [...TOPICS.map((x) => TOPIC(x.id)), '/giai-tri/nha-hang']) {
    await hv.page.goto(t);
    await waitPhase(hv.page, ['await', 'finished', 'review']);
    await hv.page.getByRole('button', { name: 'Tùy chọn' }).click();
    await expect(hv.page.getByRole('button', { name: /^(Thêm|Sửa|Ẩn|Xóa|Chỉnh sửa)/ }), t).toHaveCount(0);
    await expect(hv.page.getByRole('menuitem', { name: /^(Thêm|Sửa|Ẩn|Xóa|Chỉnh sửa)/ }), t).toHaveCount(0);
    await hv.page.keyboard.press('Escape');
  }
  await evidence(hv.page, 'TC-062', 'hv');
});
