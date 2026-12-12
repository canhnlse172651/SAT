import { expect, test } from '@playwright/test';
import { call, closeOpened, evidence, gvPage } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.4] TC-004 a GV gets A05 on every S31 link and 404 from the progress APIs', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await gvPage(browser);
  for (const p of ['/giai-tri/giao-tiep/khach-san', '/giai-tri/giao-tiep/khach-san/1', '/giai-tri/giao-tiep/san-bay', '/giai-tri/nha-hang']) {
    await page.goto(p);
    await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.'), p).toBeVisible();
    await expect(page.locator('[data-screen="S31"], [data-screen="S29"], [data-screen="S30"], [data-story]'), p).toHaveCount(0);
    await expect(page.getByText(/Chặng \d\/|Hôm nay \d\/|酒店|机场|餐厅/), p).toHaveCount(0);
  }
  await evidence(page, 'TC-004', 1);
  for (const p of ['/api/conversation/progress', '/api/conversation/story?topic=khach-san', '/api/conversation/stories'])
    expect((await call(page, 'GET', p)).status, p).toBe(404);
});
