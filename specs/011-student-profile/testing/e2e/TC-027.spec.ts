import { expect, test } from '@playwright/test';
import { S02, S09, closeAll, curriculum, deadline, evidence, hvPage, newClass, newGv, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-8.5] [011:AC-9.2] TC-027 S12 from S02 "Thành viên" and from S09; "Quay lại" returns there with the class kept', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-027 HSK1-K12', -1);
  const k13 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-027 HSK1-K13', -2);
  for (const k of [k12, k13]) await deadline(gv.page, k.id, cur.sets[0]![0]!);
  const { page } = await hvPage(browser, hv1.id);
  const b = await hvPage(browser, hv2.id);
  for (const k of [k12, k13]) {
    await submit(page, k.id, cur.sets[0]![0]!, 8, 10);
    await submit(b.page, k.id, cur.sets[0]![0]!, 6, 10);
  }
  // 1. S02 of K12 → "Thành viên" → "Học viên Hai"
  await page.goto(S02(k12.id));
  await page.getByRole('button', { name: /^Thành viên \(\d+\)/ }).click();
  await expect(page).toHaveURL(/xem=thanh-vien/);
  await page.getByRole('link', { name: /Học viên Hai/ }).click();
  await expect(page).toHaveURL(new RegExp(`/hv/hoc-vien/${hv2.id}$`));
  await expect(page.locator('[data-screen="S12"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await evidence(page, 'TC-027', 1);
  // 2. "Quay lại" → the "Thành viên" list of S02 K12
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`/hv/lop/${k12.id}\\?xem=thanh-vien$`));
  await expect(page.getByRole('heading', { name: /^Thành viên \(2\)$/ })).toBeVisible();
  await evidence(page, 'TC-027', 2);
  // 3. S09 with K12 chosen → hv2 → "Quay lại" → S09, K12 still chosen
  await page.goto(S09(k12.id));
  const picker = page.getByLabel('Chọn lớp');
  const chosen = () => picker.first().evaluate((e) => (e instanceof HTMLSelectElement ? e.selectedOptions[0]?.textContent ?? '' : e.textContent ?? ''));
  expect(await chosen()).toContain('TC-027 HSK1-K12');
  await page.getByRole('link', { name: /Học viên Hai/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`/hv/hoc-vien/${hv2.id}$`));
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/hv\/xep-hang/);
  await expect.poll(chosen).toContain('TC-027 HSK1-K12');
  await evidence(page, 'TC-027', 3);
});
