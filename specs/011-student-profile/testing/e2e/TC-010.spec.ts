import { expect, test } from '@playwright/test';
import { S10, closeAll, evidence, hvPage, newGv, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-3.3] TC-010 an HV without a class: empty "Lớp đang học" message and "Chưa có lớp đang học"', async ({ browser }) => {
  test.setTimeout(120_000);
  const gv = await newGv(browser);
  const hv3 = await student(gv.page, 'Học viên Ba');
  const { page } = await hvPage(browser, hv3.id);
  await page.goto(S10);
  const s10 = page.locator('[data-screen="S10"]');
  const block = s10.getByRole('region', { name: 'Lớp đang học' });
  await expect(block.getByText('Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, lớp sẽ hiển thị tại đây.', { exact: true })).toBeVisible();
  await expect(block.locator('li.pf-class')).toHaveCount(0);
  await expect(s10.locator('.pf-line')).toHaveText('Chưa có lớp đang học');
  await block.scrollIntoViewIfNeeded();
  await evidence(page, 'TC-010', 1);
});
