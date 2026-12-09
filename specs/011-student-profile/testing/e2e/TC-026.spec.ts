import { expect, test } from '@playwright/test';
import { S12, closeAll, curriculum, evidence, hvPage, newClass, newGv, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-8.4] TC-026 S12: a common class without exercise deadlines shows "—" + "Chưa có bài tập"', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [2]);
  await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-026 HSK1-K12', -1);
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S12(hv2.id));
  const row = page.locator('[data-screen="S12"] li.pf-class');
  await expect(row).toHaveCount(1);
  const text = (await row.innerText()).replace(/\s+/g, ' ');
  console.log(`[TC-026] ${text}`);
  expect(text).toContain('TC-026 HSK1-K12');
  expect(text).toContain('—');
  expect(text).toContain('Chưa có bài tập');
  expect(text).not.toMatch(/\d+%|Bộ bài tập \d/);
  await evidence(page, 'TC-026', 1);
});
