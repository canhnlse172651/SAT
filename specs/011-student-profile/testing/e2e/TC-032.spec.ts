import { expect, test } from '@playwright/test';
import { NOT_FOUND, S10, S12, closeAll, curriculum, evidence, loginA01, newClass, newCtx, newGv, setOwnPassword, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-10.5] [011:AC-10.6] TC-032 a GV is sent to T01; a signed-out visitor goes to A01 and back to S12 (or A05 without the right)', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const hv3 = await student(gv.page, 'Học viên Ba');
  const cur = await curriculum(gv.page, [1]);
  await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-032 HSK1-K12', -1);
  await setOwnPassword(browser, hv1, 'HocVien2026');
  await setOwnPassword(browser, hv3, 'HocVien2026');
  // 1. the GV opens /hv/ho-so and /hv/hoc-vien/<hv2>
  for (const path of [S10, S12(hv2.id)]) {
    await gv.page.goto(path);
    await expect(gv.page).toHaveURL(/\/gv$/);
    await expect(gv.page.locator('[data-screen="S10"], [data-screen="S12"]')).toHaveCount(0);
  }
  await evidence(gv.page, 'TC-032', 1);
  // 2. signed out → /hv/hoc-vien/<hv2> → A01 → hv1 signs in → S12 of hv2
  const a = await newCtx(browser);
  await a.page.goto(S12(hv2.id));
  await expect(a.page).toHaveURL(/\/dang-nhap\?returnTo=/);
  await evidence(a.page, 'TC-032', 2);
  await loginA01(a.page, hv1.email, 'HocVien2026');
  await expect(a.page).toHaveURL(new RegExp(`/hv/hoc-vien/${hv2.id}$`));
  await expect(a.page.locator('[data-screen="S12"]').getByRole('heading', { level: 1 })).toHaveText('Học viên Hai');
  await evidence(a.page, 'TC-032', 3);
  // 3. signed out → same address → hv3 signs in → A05
  const b = await newCtx(browser);
  await b.page.goto(S12(hv2.id));
  await expect(b.page).toHaveURL(/\/dang-nhap\?returnTo=/);
  await loginA01(b.page, hv3.email, 'HocVien2026');
  await expect(b.page.getByText(NOT_FOUND, { exact: true })).toBeVisible();
  await expect(b.page.getByText('Học viên Hai')).toHaveCount(0);
  await evidence(b.page, 'TC-032', 4);
});
