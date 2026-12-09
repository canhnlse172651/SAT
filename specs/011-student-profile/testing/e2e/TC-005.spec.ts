import { expect, test } from '@playwright/test';
import { S10, S12, T11, closeAll, curriculum, evidence, hvPage, newClass, newGv, student, watch } from './part-a';

test.afterEach(closeAll);

test('[011:AC-1.5] TC-005 the GV edits Họ tên / Số điện thoại on T11 → new values on S10 and S12 after reload', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-005 HSK1-K12', -1);
  const a = await hvPage(browser, hv1.id);
  const errors = watch(a.page);
  await a.page.goto(S10);
  await expect(a.page.locator('[data-screen="S10"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Một');

  // 1. the GV edits hv1 on T11
  await gv.page.goto(T11);
  await gv.page.getByRole('button', { name: 'Sửa Học viên Một', exact: true }).click();
  const dlg = gv.page.getByRole('dialog', { name: 'Sửa thông tin học viên' });
  await dlg.getByLabel('Họ tên').fill('Trần Minh Anh');
  await dlg.getByLabel('Số điện thoại').fill('0987654321');
  await dlg.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(dlg).toHaveCount(0);
  await expect(gv.page.getByText('Trần Minh Anh').first()).toBeVisible();
  await evidence(gv.page, 'TC-005', 1);

  // 2. hv1 reloads S10
  await a.page.reload();
  const s10 = a.page.locator('[data-screen="S10"]');
  await expect(s10.getByRole('heading', { level: 1 })).toHaveText('Trần Minh Anh');
  const info = s10.getByRole('region', { name: 'Thông tin cá nhân' });
  await expect(info.locator('dd')).toHaveText(['Trần Minh Anh', hv1.email, '0987654321']);
  await evidence(a.page, 'TC-005', 2);

  // 3. hv2 opens S12 of hv1
  const b = await hvPage(browser, hv2.id);
  await b.page.goto(S12(hv1.id));
  await expect(b.page.locator('[data-screen="S12"]').getByRole('heading', { level: 1 })).toHaveText('Trần Minh Anh');
  await evidence(b.page, 'TC-005', 3);
  expect(errors, 'no console / server errors').toEqual([]);
});
