import { expect, test } from '@playwright/test';
import { T11, closeAll, evidence, hvPage, newGv, savePhoto, serverNow, student } from './part-a';

test.afterEach(closeAll);

/** dd/mm/yyyy HH:mm in Vietnam time. */
const vn = (d: Date) => {
  const s = new Date(d.getTime() + 7 * 3600_000).toISOString();
  return `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)} ${s.slice(11, 16)}`;
};

test('[011:AC-12.3] TC-038 GV photo viewer on T11: "Học viên cập nhật lúc dd/mm/yyyy HH:mm" (VN) + "Gỡ ảnh" + "Đóng"; default avatar without "Gỡ ảnh"', async ({ browser }) => {
  test.setTimeout(180_000);
  test.info().annotations.push({
    type: 'precondition',
    description: 'The case\'s "saved at 10:15 today" is adapted to the actual save time (the shared server clock is not moved); the expected VN time is computed from the server clock around the save.',
  });
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  await student(gv.page, 'Học viên Hai');
  const one = await hvPage(browser, hv1.id);
  await one.page.goto('/hv');
  const t0 = await serverNow(one.page);
  expect((await savePhoto(one.page, 'avatar', '#2ca02c')).status).toBe(201);
  const t1 = await serverNow(one.page);
  const allowed = [...new Set([vn(t0), vn(t1)])].map((t) => `Học viên cập nhật lúc ${t}`);
  // 1. the GV on T11 chooses hv1's avatar
  const g = gv.page;
  await g.goto(T11);
  await g.getByRole('button', { name: 'Ảnh đại diện · Học viên Một', exact: true }).click();
  const dlg = g.getByRole('dialog', { name: 'Ảnh đại diện · Học viên Một' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('img', { name: 'Ảnh đại diện của Học viên Một' })).toBeVisible();
  const line = (await dlg.getByText(/^Học viên cập nhật lúc /).innerText()).trim();
  console.log(`[TC-038] viewer: "${line}" (expected one of ${allowed.join(' | ')})`);
  expect(allowed).toContain(line);
  await expect(dlg.getByRole('button', { name: 'Gỡ ảnh', exact: true })).toBeVisible();
  const close = dlg.locator('button.btn', { hasText: /^Đóng$/ }); // the footer button (the title bar's X is also named "Đóng")
  await expect(close).toBeVisible();
  await evidence(g, 'TC-038', 1);
  // 2. close, choose hv2's
  await close.click();
  await expect(dlg).toBeHidden();
  await g.getByRole('button', { name: 'Ảnh đại diện · Học viên Hai', exact: true }).click();
  const d2 = g.getByRole('dialog', { name: 'Ảnh đại diện · Học viên Hai' });
  await expect(d2.getByText('Học viên đang dùng ảnh đại diện mặc định.', { exact: true })).toBeVisible();
  await expect(d2.getByRole('button', { name: 'Gỡ ảnh' })).toHaveCount(0);
  await expect(d2.locator('button.btn', { hasText: /^Đóng$/ })).toBeVisible();
  await evidence(g, 'TC-038', 2);
});
