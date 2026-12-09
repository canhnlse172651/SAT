import { expect, test } from '@playwright/test';
import { S10, closeAll, curriculum, evidence, hvPage, newClass, newGv, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-3.1] [011:AC-3.2] TC-009 class name opens S02; "Xem xếp hạng" opens S09 with the class chosen', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id], 'TC-009 HSK1-K12', -1);
  await newClass(gv.page, cur.id, [hv1.id], 'TC-009 HSK1-K13', -2); // a second class, so S09 has a class picker
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  // 1. tap the class name
  await page.getByRole('link', { name: 'TC-009 HSK1-K12', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/hv/lop/${k12.id}$`));
  await expect(page.locator('[data-screen="S02"]').getByRole('heading', { name: 'TC-009 HSK1-K12' })).toBeVisible();
  await evidence(page, 'TC-009', 1);
  // 2. back, "Xem xếp hạng" of K12
  await page.goBack();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  const row = page.locator('li.pf-class', { has: page.getByRole('link', { name: 'TC-009 HSK1-K12', exact: true }) });
  await row.getByRole('link', { name: 'Xem xếp hạng' }).click();
  await expect(page).toHaveURL(/\/hv\/xep-hang/);
  const picker = page.getByRole('combobox', { name: 'Chọn lớp' }).or(page.getByLabel('Chọn lớp'));
  await expect(picker.first()).toBeVisible();
  const chosen = await picker.first().evaluate((e) =>
    e instanceof HTMLSelectElement ? e.selectedOptions[0]?.textContent ?? '' : (e.textContent ?? ''),
  );
  expect(chosen).toContain('TC-009 HSK1-K12');
  await evidence(page, 'TC-009', 2);
});
