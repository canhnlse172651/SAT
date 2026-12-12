import { expect, test } from '@playwright/test';
import { NOT_FOUND, S10, S12, closeAll, curriculum, evidence, hvPage, newClass, newGv, removeFromClass, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-11.1] [011:AC-11.2] TC-033 removed from a common class: it leaves S12 on reload; none left → A05; gone from the HV\'s S10', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-033 HSK1-K12', -1);
  const k14 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-033 K14', -2);
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S12(hv2.id));
  const s12 = page.locator('[data-screen="S12"]');
  await expect(s12.getByRole('heading', { name: 'Lớp học chung (2)' })).toBeVisible();
  // 1. the GV removes hv2 from K14; 2. hv1 reloads
  await removeFromClass(gv.page, k14.id, hv2.id);
  await page.reload();
  await expect(s12.getByRole('heading', { name: 'Lớp học chung (1)' })).toBeVisible();
  await expect(s12.locator('li.pf-class')).toHaveCount(1);
  await expect(s12.getByText('TC-033 K14')).toHaveCount(0);
  await expect(s12.locator('li.pf-class')).toContainText('TC-033 HSK1-K12');
  await evidence(page, 'TC-033', 1);
  // 3. removed from K12 too; 4. reload → A05
  await removeFromClass(gv.page, k12.id, hv2.id);
  await page.reload();
  await expect(page.getByText(NOT_FOUND, { exact: true })).toBeVisible();
  await evidence(page, 'TC-033', 2);
  // 5. hv2's S10 no longer lists K12 or K14
  const b = await hvPage(browser, hv2.id);
  await b.page.goto(S10);
  const block = b.page.locator('[data-screen="S10"]').getByRole('region', { name: 'Lớp đang học' });
  await expect(block).toBeVisible();
  await expect(block.getByText('TC-033 HSK1-K12')).toHaveCount(0);
  await expect(block.getByText('TC-033 K14')).toHaveCount(0);
  await expect(block.getByText('Bạn chưa thuộc lớp nào. Khi giáo viên thêm bạn vào lớp, lớp sẽ hiển thị tại đây.')).toBeVisible();
  await evidence(b.page, 'TC-033', 3);
});
