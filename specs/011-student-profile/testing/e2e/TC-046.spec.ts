// Save keeps the dialog open and updates S10 at once; discard; last save wins across two browsers; S09 draws it; S12 / GV never.
import { expect, test } from '@playwright/test';
import { api, newPage } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { HD, PHONE, S10, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import {
  SAVED, area, discardBtn, drawn, fig, k12, myFigure, openDialog, preview, radio, resetBtn, saveBtn, stageCodes,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.8] [011:AC-17.1] [011:AC-17.3] [011:AC-17.7] [011:AC-18.1] TC-046 save, discard, last save wins, S09 draws it, S12 / GV show no figure', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-046', [hv1.id, hv2.id]);
  const page = hv1.page;
  // 1. dialog: "Đặt lại mặc định" off
  await openDialog(page);
  await expect(resetBtn(page)).toBeDisabled();
  // 2. Nữ, Tóc búi, Lưu
  await radio(page, 'Nữ').click();
  await radio(page, 'Tóc búi').click();
  const chosen = await fig(preview(page));
  await saveBtn(page).click();
  await expect(page.getByText(SAVED, { exact: true })).toBeVisible();
  await expect(wardrobe(page)).toBeVisible();
  await expect(resetBtn(page)).toBeEnabled();
  await expect(saveBtn(page)).toBeDisabled();
  await expect(discardBtn(page)).toBeDisabled();
  await expect(area(page), '2: S10 area changed at once').toHaveAttribute('data-figure', chosen!);
  expect((await area(page).getAttribute('data-figure-code'))!.length, '2: 13-character code').toBe(13);
  await evidence(page, 'TC-046', 2);
  // 3. Màu tóc: Đỏ, "Hủy thay đổi" → the saved figure, nothing saved
  await radio(page, 'Màu tóc: Đỏ').click();
  await expect(preview(page)).toHaveAttribute('data-figure', /Tóc búi màu Đỏ/);
  await discardBtn(page).click();
  await expect(preview(page)).toHaveAttribute('data-figure', chosen!);
  expect((await myFigure(page)).figure.hairColor, '3: nothing saved').toBe('black');
  // 4. second browser saves "Tóc bob", then browser 1 saves "Tóc buộc hai bên"
  const b2 = await newPage(browser, { viewport: HD });
  await api(b2.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv1.id }, 201);
  await openDialog(b2.page);
  await radio(b2.page, 'Tóc bob').click();
  await saveBtn(b2.page).click();
  await expect(b2.page.getByText(SAVED, { exact: true })).toBeVisible();
  await radio(page, 'Tóc buộc hai bên').click();
  await saveBtn(page).click();
  await expect(page.getByText(SAVED, { exact: true }).first()).toBeVisible();
  // 5. reload both: the last save is the figure everywhere
  for (const p of [page, b2.page]) {
    await p.goto(S10);
    await drawn(area(p));
    await expect(area(p)).toHaveAttribute('data-figure', /Tóc buộc hai bên màu Đen/);
  }
  const code = (await area(page).getAttribute('data-figure-code'))!;
  expect((await myFigure(page)).figure.hair).toBe('twin');
  await evidence(page, 'TC-046', 5);
  // 6. hv2: S09 K12 draws hv1 as saved; S12 of hv1 shows no figure; GV T11 / T04 show no figure
  const codes = await stageCodes(hv2.page, cls.id);
  console.log('[TC-046] S09 data-figures', codes, 'hv1', code);
  expect(codes).toContain(code);
  await evidence(hv2.page, 'TC-046', '6-S09');
  await hv2.page.goto(`/hv/hoc-vien/${hv1.id}`);
  await expect(hv2.page.locator('[data-screen="S12"]')).toBeVisible({ timeout: 20_000 });
  await hv2.page.waitForTimeout(1500);
  await expect(hv2.page.locator('[data-figure], [data-figures]')).toHaveCount(0);
  await expect(hv2.page.getByRole('img', { name: /Nhân vật: / })).toHaveCount(0);
  await evidence(hv2.page, 'TC-046', '6-S12');
  for (const path of ['/gv/hoc-vien', `/gv/lop-hoc/${cls.id}`]) {
    await cls.gv.goto(path);
    await cls.gv.waitForLoadState('networkidle');
    await cls.gv.waitForTimeout(1000);
    await expect(cls.gv.locator('[data-figure], [data-figures]'), path).toHaveCount(0);
    await expect(cls.gv.getByRole('img', { name: /Nhân vật: / }), path).toHaveCount(0);
    await expect(cls.gv.getByText(/nhân vật/i), path).toHaveCount(0);
  }
  await evidence(cls.gv, 'TC-046', '6-T04');
});
