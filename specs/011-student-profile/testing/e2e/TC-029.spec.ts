import { expect, test } from '@playwright/test';
import { S02, S09, S12, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-9.3] [011:AC-10.4] TC-029 own row on S09, own row in "Thành viên", own S12 address → S10', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-029 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const { page } = await hvPage(browser, hv1.id);
  const b = await hvPage(browser, hv2.id);
  await submit(page, k12.id, cur.sets[0]![0]!, 8, 10);
  await submit(b.page, k12.id, cur.sets[0]![0]!, 6, 10);
  const isS10 = async () => {
    await expect(page).toHaveURL(/\/hv\/ho-so$/);
    await expect(page.locator('[data-screen="S10"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Một');
  };
  // 1. S09: own row
  await page.goto(S09(k12.id));
  await page.getByRole('link', { name: /Học viên Một/ }).first().click();
  await isS10();
  await evidence(page, 'TC-029', 1);
  // 2. S02 "Thành viên": own row
  await page.goto(S02(k12.id));
  await page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await page.getByRole('link', { name: /Học viên Một/ }).click();
  await isS10();
  await evidence(page, 'TC-029', 2);
  // 3. /hv/hoc-vien/<hv1>
  await page.goto(S12(hv1.id));
  await isS10();
  await evidence(page, 'TC-029', 3);
});
