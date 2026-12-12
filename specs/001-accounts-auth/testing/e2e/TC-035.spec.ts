import { test, expect } from '@playwright/test';
import { api, evidence, freshEmail, newGvPage, newStudent, seedGvPage, T11 } from './helpers';

test('[001:AC-8.4] TC-035 T12 từ chối e-mail đã dùng (HV, GV khác, HV chưa kích hoạt); bấm hai lần chỉ thêm một', async ({ browser }) => {
  const other = await newGvPage(browser, 'Cô B Thứ Hai');
  await other.ctx.close();
  const { ctx, page } = await seedGvPage(browser);
  const pending = await newStudent(page);
  await page.goto(T11);
  await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const dlg = page.getByRole('dialog');
  const name = dlg.getByRole('textbox', { name: 'Họ tên', exact: true });
  const email = dlg.getByRole('textbox', { name: 'Email', exact: true });
  const add = dlg.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' });

  let n = 0;
  for (const used of ['HV1@SAT.DEV', other.gv.email, pending.email]) {
    await name.fill('Học viên Trùng');
    await email.fill(used);
    await add.click();
    await expect(email).toHaveAccessibleDescription('Email này đã được sử dụng.');
    await expect(dlg.getByRole('list', { name: 'Học viên vừa thêm' })).toHaveCount(0);
    await evidence(page, 'TC-035', ++n);
  }

  // 4. "Thêm học viên" twice in a row with a new e-mail
  const fresh = freshEmail('doubleclick');
  await name.fill('Học viên Bấm Hai Lần');
  await email.fill(fresh);
  await add.dblclick();
  await expect(dlg.getByRole('list', { name: 'Học viên vừa thêm' })).toContainText(fresh);
  await page.waitForTimeout(2_000);
  expect((await api(page, 'GET', `/api/students?q=${encodeURIComponent(fresh)}`)).total).toBe(1);
  await evidence(page, 'TC-035', ++n);
  await ctx.close();
});
